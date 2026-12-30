// Shared tools: the camera frame, picture loading, one shader for every layer, and "swarms" (hundreds of petals or sparks in one draw).
import * as T from 'three';
import art from './art.json';

export const D = 2400; // camera distance at which one unit is one design pixel. Design frame: 1080 x 1920; z is depth (plus = nearer)
export const view = { W: 960, H: 1920, cy: 960, foot: 0, spread: 1, wide: false };
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
export const ease = t => (t = clamp(t), t * t * (3 - 2 * t)), smooth = t => (t = clamp(t), t * t * t * (t * (t * 6 - 15) + 10));
export const rnd = n => { const v = Math.sin(n * 91.7 + 47.3) * 43758.5453; return v - Math.floor(v); };
export const world = (x, y, z = 0, o = new T.Vector3()) => { const k = (D - z) / D; return o.set((x - 540) * k, -(y - view.cy) * k, z); };
export const rgb = c => { const k = new T.Color(c); return [k.r, k.g, k.b]; };
T.ColorManagement.enabled = false;

const cv = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const setup = (t, mips = true) => { t.premultiplyAlpha = true; t.colorSpace = T.NoColorSpace; t.generateMipmaps = mips; t.minFilter = mips ? T.LinearMipmapLinearFilter : T.LinearFilter; return t; };
const drawn = c => setup(new T.CanvasTexture(c));
export const glowT = (() => { const c = cv(128, 128), x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); [[0, 1], [.25, .5], [.6, .12], [1, 0]].forEach(([p, a]) => g.addColorStop(p, `rgba(255,255,255,${a})`)); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return drawn(c); })();
export const starT = (() => { const c = cv(256, 256), x = c.getContext('2d'); x.globalCompositeOperation = 'lighter'; for (const [l, w, a] of [[126, 3.2, 0], [126, 3.2, Math.PI / 2], [52, 2.6, Math.PI / 4], [52, 2.6, -Math.PI / 4]]) { x.save(); x.translate(128, 128); x.rotate(a); x.scale(l, w); const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, '#fff'); g.addColorStop(.3, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 1, 0, 7); x.fill(); x.restore(); } return drawn(c); })();
export const petalT = (() => { const c = cv(96, 128), x = c.getContext('2d'), g = x.createLinearGradient(0, 120, 60, 0); g.addColorStop(0, '#d3163f'); g.addColorStop(1, '#ff5d73'); x.fillStyle = g; x.beginPath(); x.moveTo(48, 124); x.bezierCurveTo(-8, 78, 8, 8, 44, 14); x.quadraticCurveTo(50, 22, 56, 12); x.bezierCurveTo(92, 10, 98, 82, 48, 124); x.fill(); return drawn(c); })();
export const rayT = (() => { const c = cv(512, 512), x = c.getContext('2d'); x.translate(256, 256); for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283 + rnd(i) * .09, w = .012 + rnd(i + 9) * .035, g = x.createRadialGradient(0, 0, 10, 0, 0, 150 + rnd(i + 5) * 104); g.addColorStop(0, `rgba(255,255,255,${.1 + rnd(i + 3) * .3})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 256, a - w, a + w); x.fill(); } return drawn(c); })();
export const rippleT = (() => { const c = cv(512, 512), x = c.getContext('2d'); for (const [w, a] of [[16, .12], [8, .25], [2.5, .8]]) { x.strokeStyle = `rgba(190,255,235,${a})`; x.lineWidth = w; x.beginPath(); x.arc(256, 256, 236, 0, 7); x.stroke(); } return drawn(c); })();

// pictures: asked for by name, downloaded once
const store = {}; export const pictures = { renderer: null, base: 'assets/art/', failed: 0 };
export function picture(name, backdrop) {
  if (store[name]) return store[name];
  const i = new Image(), t = setup(new T.Texture(i), !backdrop), info = art[name] || { k: 1, box: [0, 0, 1, 1] };
  if (backdrop) t.wrapS = t.wrapT = T.MirroredRepeatWrapping; else t.anisotropy = 4;
  const p = { t, k: info.k, box: info.box, ready: null }; store[name] = p; let go; p.load = () => p.ready || (p.ready = (async () => {
    i.decoding = 'async'; i.src = pictures.base + name + '.webp'; try { await i.decode(); } catch { await new Promise((ok, no) => { i.onload = ok; i.onerror = no; i.src = pictures.base + name + '.webp?2'; }); }
    t.needsUpdate = true; pictures.renderer.initTexture(t); await new Promise(r => setTimeout(r)); })()); return p;
}

export const quad = new T.PlaneGeometry(1, 1);
export const wideQuad = new T.PlaneGeometry(3, 3); wideQuad.attributes.uv.array.forEach((v, i, a) => { a[i] = v * 3 - 1; }); // backdrop repeated as mirror images on every side, so the camera can travel past it
const blend = { transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor };
const layer = `varying vec2 u;uniform sampler2D map;uniform float a,add,time;uniform vec3 tint;void main(){vec2 p=u;
#ifdef WATER
p+=vec2(sin(p.y*34.+time*.8)+sin(p.y*21.-time*.55+p.x*9.),sin(p.x*27.+time*.6)+sin(p.x*15.+p.y*18.-time*.7))*.0022;
#endif
vec4 c=texture2D(map,p);
#ifdef WATER
vec2 q=mod(p*vec2(12.,21.),6.2832)-250.,i=q;float g=1.,T=time*.35+20.;for(int n=0;n<4;n++){float t=T*(1.-3.5/float(n+1));i=q+vec2(cos(t-i.x)+sin(t+i.y),sin(t-i.y)+cos(t+i.x));g+=1./length(vec2(q.x/(sin(i.x+t)*200.),q.y/(cos(i.y+t)*200.)));}g=1.17-pow(g*.25,1.4);c.rgb+=vec3(.08,.3,.25)*min(1.,pow(abs(g),8.))*.55;
#endif
float m=a;
gl_FragColor=vec4(c.rgb*tint,c.a*(1.-add))*m;}`;
export const mat = (map, add, defines = {}) => new T.ShaderMaterial({ ...blend, defines, uniforms: { map: { value: map }, a: { value: 1 }, add: { value: add ? 1 : 0 }, tint: { value: new T.Color(1, 1, 1) }, time: { value: 0 } },
  vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: layer });

const sm = {}, M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), S = new T.Vector3();
export function swarm(root, map, max, order, add) {
  const key = map.uuid + !!add, m = sm[key] || (sm[key] = new T.ShaderMaterial({ ...blend, uniforms: { map: { value: map }, add: { value: add ? 1 : 0 } }, vertexShader: 'attribute vec4 tone;varying vec2 u;varying vec4 c;void main(){u=uv;c=tone;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;varying vec4 c;uniform sampler2D map;uniform float add;void main(){vec4 k=texture2D(map,u);gl_FragColor=vec4(k.rgb*c.rgb,k.a*(1.-add))*c.a;}' }));
  const g = quad.clone(), tone = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4).setUsage(T.DynamicDrawUsage), o = new T.InstancedMesh(g, m, max); g.setAttribute('tone', tone); o.instanceMatrix.setUsage(T.DynamicDrawUsage); o.frustumCulled = false; o.renderOrder = order; o.count = 0; root.add(o); let n = 0;
  return { mesh: o, begin() { n = 0; }, put(v, w, h, a, c, rx = 0, ry = 0, rz = 0) { if (a <= .004 || n >= max) return; const k = (D - v.z) / D; M.compose(v, rx || ry || rz ? Q.setFromEuler(E.set(rx, ry, rz)) : Q.identity(), S.set(w * k, h * k, 1)); M.toArray(o.instanceMatrix.array, n * 16); const i = n * 4, t = tone.array; t[i] = c[0]; t[i + 1] = c[1]; t[i + 2] = c[2]; t[i + 3] = a; n++; },
    end() { o.count = n; o.visible = n > 0; if (n) { o.instanceMatrix.clearUpdateRanges(); o.instanceMatrix.addUpdateRange(0, n * 16); o.instanceMatrix.needsUpdate = true; tone.clearUpdateRanges(); tone.addUpdateRange(0, n * 4); tone.needsUpdate = true; } } };
}
export const GOLD = ['#ffd070', '#ffb03c', '#fff0c0'].map(rgb), WHITE = [1, 1, 1];
// one free-standing glow, star or ray quad
export const spark = (root, map, c, order) => { const p = new T.Mesh(quad, mat(map, true)); p.material.uniforms.tint.value.set(c); p.renderOrder = order; p.visible = false; root.add(p); return { m: p, put(v, w, h, a) { p.visible = a > .004; if (!p.visible) return; const k = (D - v.z) / D; p.position.copy(v); p.scale.set(w * k, h * k, 1); p.material.uniforms.a.value = a; } }; };
