// The 3D stage: one camera, eight scenes, a temple door in front. Everything the guest sees behind the words is drawn here.
import * as T from 'three';
import plan from './scenes.js'; import makeThaali from './thaali.js'; import { butterflies, swirl, threads } from './magic.js';
import { D, view, clamp, mix, ease, smooth, rnd, world, glowT, rayT, petalT, picture, pictures, quad, wideQuad, mat, swarm, spark, GOLD } from './kit.js';

const GATE = 1500, DOOR = 1.3, FLY = [.5, 1.7], IN = FLY[0] + FLY[1] * .8, AMP = 150; // where the door stands; seconds: doors swing, the doorway starts to pass by us and how long that lasts (the scene behind it comes forward a little with it); how far the view follows the pointer

export default function stage(canvas, frame, { still, onScene, onPose }) {
  const R = new T.WebGLRenderer({ canvas, antialias: true, alpha: false, stencil: false, powerPreference: 'high-performance' }); R.outputColorSpace = T.LinearSRGBColorSpace; R.setClearColor(0x140803, 1); pictures.renderer = R; R.debug.checkShaderErrors = false;
  const cam = new T.PerspectiveCamera(40, 1, 20, 9000), v = new T.Vector3(); let W = 1, H = 1, quality = 1, foot = 0;

  /* ---- building ---- */
  const item = (o, root, list, order) => { const pivot = new T.Group(); let m; pivot.renderOrder = 0;
    if (o.glow) { m = new T.Mesh(quad, mat(glowT, true)); m.material.uniforms.tint.value.set(o.glow); m.scale.set(o.w, o.w, 1); }
    else { const p = picture(o.art, o.wide), [bx, by, bw, bh] = p.box, h = o.w * p.k, f = o.flip ? -1 : 1, def = {}; if (o.water) def.WATER = 1; m = new T.Mesh(o.wide ? wideQuad : quad, mat(p.t, false, def));
      if (o.crop) { m.geometry = quad.clone(); m.geometry.attributes.uv.array.forEach((q, i, a) => { if (i % 2) a[i] = q * o.crop; }); m.scale.set(o.w * bw, h * bh * o.crop, 1); m.position.y = -h * bh * o.crop / 2; }
      else { m.scale.set(bw * o.w * f, bh * h, 1); m.position.set((bx + bw / 2 - .5) * o.w * f, ((o.ay ?? .5) - (by + bh / 2)) * h, 0); } }
    m.renderOrder = order; m.frustumCulled = !o.wide; pivot.add(m); root.add(pivot); const it = { o, pivot, m, u: m.material.uniforms }; list.push(it); return it; };
  const vignette = root => { const m = new T.Mesh(quad, new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { k: { value: .5 } }, vertexShader: 'varying vec2 u;void main(){u=position.xy;gl_Position=vec4(position.xy*2.,0.,1.);}', fragmentShader: 'varying vec2 u;uniform float k;void main(){gl_FragColor=vec4(0.,0.,0.,smoothstep(.28,.85,length(u*vec2(.85,1.)))*k);}' })); m.renderOrder = 2000; m.frustumCulled = false; root.add(m); return m.material.uniforms.k; };
  const S = plan.map((o, n) => { const root = new T.Scene(), s = { ...o, n, root, items: [], t0: 0, zoom: 1 }; o.layers.forEach((l, i) => item(l, root, s.items, i)); s.vig = vignette(root);
    s.art = [...new Set(o.layers.filter(l => l.art).map(l => l.art))].map(a => picture(a)); s.thaali = o.thaali && makeThaali(root, o.thaali); s.magic = o.fly ? butterflies(root, o.fly) : o.swirl ? swirl(root, o.swirl) : o.threads ? threads(root, o.threads) : null; if (o.fly) s.art.push(...s.magic.pics);
    s.petals = swarm(root, petalT, 60, 498); s.dust = swarm(root, glowT, 80, 499, true); return s; });
  const load = async s => { for (const a of s.art) await a.load(); s.ok = true; };

  /* ---- the temple door ---- */
  const door = (() => { const root = new T.Group(), items = [], Z = GATE, a = { door: picture('door'), portal: picture('portal'), marigold: picture('marigold'), string: picture('string1'), lamp: picture('lamp') }; S[0].root.add(root); a.portal.t.wrapS = T.MirroredRepeatWrapping;
    const plain = new T.DataTexture(new Uint8Array([16, 7, 3, 255]), 1, 1); plain.needsUpdate = true;
    for (const s of [-1, 1]) { const m = new T.Mesh(quad, mat(plain)); m.renderOrder = 602; world(540 + s * 2300, 960, Z - 8, m.position); m.scale.set(2800 * .375, 4000 * .375, 1); root.add(m); m.userData.x = 540 + s * 2300; items.push({ fixed: m }); }
    const inner = spark(root, glowT, '#ffbe72', 600), rays = spark(root, rayT, '#ffd08a', 601), seam = spark(root, glowT, '#ffb648', 612), bloom = spark(root, glowT, '#ffc873', 640);
    const leaves = [-1, 1].map(s => { const g = new T.Group(), m = new T.Mesh(quad, mat(a.door.t)); m.scale.set(300 * -s, 1320, 1); m.position.x = -s * 150; m.renderOrder = 610; g.add(m); root.add(g); return { g, s, u: m.material.uniforms }; });
    const pg = new T.PlaneGeometry(3, 1.4); pg.attributes.uv.array.forEach((q, i, r) => { r[i] = i % 2 ? q * 1.4 - .2 : q * 3 - 1; }); const wall = new T.Mesh(pg, mat(a.portal.t)); wall.renderOrder = 611; wall.frustumCulled = false; root.add(wall);
    [.66, .54, .43, .35, .31, .35, .43, .54, .66].forEach((c, i) => item({ art: 'marigold', crop: c, x: 262 + i * 69.5, y: 392, w: 46, z: Z + 8, ay: 0, sway: .02, phase: i * .7, gust: 1 }, root, items, 613 + i * .1));
    [-1, 1].forEach(s => { const x = 540 + s * 435; item({ art: 'lamp', x, y: 1850, w: 205, z: Z + 30, ay: 1, side: 2 }, root, items, 616); item({ glow: '#ff9a30', x, y: 1385, w: 620, z: Z + 32, a: .5, flicker: 1, side: 2 }, root, items, 617); item({ glow: '#ffd27a', x, y: 1385, w: 190, z: Z + 33, a: .6, flicker: 1, side: 2, phase: 2 }, root, items, 617);
      item({ art: 'string1', x: 540 + s * 496, y: -30, w: 74, z: Z + 60, ay: 0, sway: .02, side: 2, flip: s > 0, phase: s, gust: 1 }, root, items, 620); });
    const petals = swarm(root, petalT, 130, 630), sparks = swarm(root, glowT, 90, 631, true); let gone = false;
    return { root, items, near: g => g < 0 ? 0 : 1000 * smooth((g - FLY[0]) / FLY[1]), ready: () => Promise.all(Object.values(a).map(p => p.load())), get gone() { return gone; }, pose(g, t, near) { // g: seconds since the tap, or below 0; near: how far the doorway has come towards us
        if (gone) return; if (g > FLY[0] + FLY[1] * .72) { gone = true; root.visible = false; return; } root.visible = true; root.position.z = near;
        const o = smooth((g - .1) / DOOR), swing = 1.74 * o + (g > 0 && g < .3 ? .012 * Math.sin(g * 60) * (1 - g / .3) : 0), lit = g < 0 ? 0 : ease(g / .9), k = (D - Z) / D;
        for (const { g: l, s, u } of leaves) { world(540 + s * 300, 1060, Z - 4, l.position); l.scale.setScalar((D - Z + 4) / D); l.rotation.y = -s * swing; const q = 1 - .5 * Math.sin(Math.min(1.57, swing)); u.tint.value.setRGB(q * .96, q * .9, q * .84); }
        world(540, 960, Z, wall.position); wall.scale.set(1840 * k, 2440 * k, 1); wall.material.uniforms.tint.value.setRGB(.94, .88, .82); items.forEach(i => { if (i.fixed) i.fixed.position.y = world(0, 960, Z - 8, v).y; });
        const breath = .5 + .5 * Math.sin(t * 1.9); seam.put(world(540, 1060, Z + 2), 46 + 10 * breath + 500 * lit * (1 - o), 1420, (.34 + .2 * breath) * (1 - ease((g - .5) / .5)));
        const pour = lit * (1 - ease((g - 1) / .75)); inner.put(world(540, 1040, Z - 260), 1400, 2000, pour * .8); rays.put(world(540, 1000, Z - 240), 2300, 2300, pour); rays.m.rotation.z = t * .12; bloom.put(world(540, 1060, Z + 40), 1500, 2100, .42 * pour * o);
        petals.begin(); sparks.begin(); if (g > .3 && g < 2.4) for (let i = 0; i < 200; i++) { const l = g - .3 - rnd(i) * .5; if (l < 0) continue; const an = rnd(i + .2) * 6.283, sp = mix(120, 760, rnd(i + .4)), y = 1050 + Math.sin(an) * sp * 1.15 * l + 90 * l * l, x = 540 + Math.cos(an) * sp * l, z = Z - 140 + l * mix(260, 620, rnd(i + .6)), al = ease(l / .12) * clamp((cam.position.z - root.position.z - z - 40) / 120) * (1 - ease((l - 1.2) / .7)); world(x, y, z, v);
          if (i < 120) petals.put(v, mix(16, 32, rnd(i + .8)), mix(24, 44, rnd(i + .8)), al, [.95, .9, .9], i + t * mix(2, 6, rnd(i + 2)), i * 2 + t * mix(2, 5, rnd(i + 3)), i); else { const q = mix(8, 24, rnd(i + .1) ** 2); sparks.put(v, q, q, al * .9, GOLD[i % 3]); } } petals.end(); sparks.end();
      } }; })();

  /* ---- camera and movement ---- */
  const look = { x: 0, y: 0, tx: 0, ty: 0, n: 0, tn: 0, page: 0, tp: 0 }; let tap = -1, clock = 0;
  const settle = (t, k) => 1 - (1 + k * t) * Math.exp(-k * t);
  function pose(s, t, go = 0, push = 1) {
    const g = s.n === 0 && !door.gone ? (tap < 0 ? -1 : clock - tap) : 99, inside = g > IN - .001 || g === 99, f = s.from, since = s.n ? 99 : tap < 0 ? 0 : clock - tap, e = settle(Math.max(0, t), still ? 9 : 2.7), away = still ? 0 : Math.log(f.zoom);
    let z = Math.exp(mix(away, 0, e)) * (f.steady ? (still ? 1 : mix(f.steady, 1, smooth((since - .4) / 2.5))) : 1.03 + .035 * smooth(t / 8)) * push, roll = still ? 0 : f.roll * (1 - settle(Math.max(0, t), 2.9)) + Math.sin(clock * .9) * .006 * e, pivot = 0;
    if (!inside) { roll = 0; pivot = (GATE + D / z - D) * (1 - ease(g / .7)); }
    const k = clamp((1 - push / z) / (1 - 1 / f.zoom || 1)); z *= 1 + .1 * Math.abs(look.n) * e; s.zoom = z;
    const cz = D / z, reach = (cz - pivot) / D, sway = still ? 0 : 1, calm = f.steady && tap >= 0 ? 1 - ease(since / .4) + ease((since - 1.7) / 1.8) : 1, ox = calm * (look.x * AMP + Math.sin(clock * .55) * 46 * sway) * reach, oy = calm * (-look.y * AMP * .6 + Math.cos(clock * .43) * 26 * sway) * reach;
    const px = (mix(540, f.x, k) - 540) + go * Math.min(view.W, 1500) / z, py = -(mix(view.cy, f.y, k) - view.cy) - look.n * 110 * e - (s.tall ? look.page * 1500 : 0);
    cam.position.set(px + ox, py + oy, cz); cam.rotation.set(-Math.atan2(oy, cz - pivot), Math.atan2(ox, cz - pivot), roll, 'YXZ'); cam.updateMatrixWorld();
    const paint = (list, near = 0) => { for (const it of list) { if (it.fixed) continue; const { o, pivot: p, m, u } = it, ph = (o.phase || 0) + o.x * .01, dz = o.z || 0, q = (D - dz) / D;
      const x = o.side === 3 ? o.x + (o.x < 540 ? 1 : -1) * (540 - view.W / 2 - 60 + 40) : o.side ? 540 + (o.x - 540) * (o.side > 1 ? Math.min(view.spread, 1.3) : view.spread) : o.x, y = o.y + (o.bob ? Math.sin(clock * 1.5 + ph) * o.bob : 0) + (o.rise ? (1 - smooth((t - o.rise[0]) / o.rise[1])) * o.rise[2] : 0) - ((o.ay === 0 && o.side) || o.top ? view.extra : 0) + (o.foot ? foot : 0);
      world(x, f.steady && o.ay === 0 && !near ? view.cy - (view.cy - y) * (cz - dz) / (D - dz) : y, dz, p.position); // what hangs stays at the top edge while the scene comes forward
      p.rotation.z = (o.sway ? Math.sin(clock * 1.7 + ph) * o.sway * (1 + 1.6 * Math.exp(-Math.max(0, t)) + (o.gust && g > 0 && g < 9 ? 5 * Math.exp(-(((g - .9) / .5) ** 2)) : 0)) : 0) + (o.lean ? Math.sin(clock * 1.2) * o.lean : 0);
      p.scale.set(q, q * (o.breathe ? 1 + Math.sin(clock * 2.1 + ph) * o.breathe : 1), 1);
      let a = o.glow ? o.a * (o.flicker ? .82 + .12 * Math.sin(clock * 11 + ph) + .08 * Math.sin(clock * 17.3 + ph * 3) : 1) : 1; if (dz > 60) a *= clamp((cz - near - dz - (dz > 1000 ? 40 : 150)) / (dz > 1000 ? 120 : 350));
      u.a.value = a; m.visible = a > .004; if (o.water) u.time.value = clock; } };
    const hidden = s.n === 0 && g < .06; for (const it of s.items) it.pivot.visible = !hidden; paint(s.items); if (s.n === 0 && !door.gone) { const near = door.near(g) + cz - D; paint(door.items, near); door.pose(g, clock, near); }
    s.vig.value = hidden || g < 9 ? mix(.95, .5, clamp(g / 2)) : .5;
    if (s.thaali) s.thaali(inside ? t : -1); if (s.magic) s.magic(t, foot);
    const span = Math.max(1, view.W / 1080), many = span > 1.3 ? 1.7 : 1, P = s.petals, B = s.dust; P.begin(); B.begin();
    if (!hidden) { for (let i = 0; i < 32 * many; i++) { const r = q => rnd(i * 9.7 + q + s.n * 31), pz = mix(-500, 1000, r(2)), sz = mix(15, 30, r(1)), hx = s.edges ? .1 + (r(3) < .5 ? r(3) * .24 : .68 + (r(3) - .5) * .24) : r(3), y = ((r(4) + clock * mix(90, 190, r(5)) / 2300) % 1) * 2500 - 390;
        world(540 + (hx * 1300 - 650) * span + Math.sin(clock * 1.1 + r(6) * 6.3) * 60, y, pz, v); if (s.tall) v.y -= look.page * 1500; P.put(v, sz * .75, sz, .9 * clamp((cz - pz - 200) / 300), [1, 1, 1], clock * mix(.8, 2.4, r(7)) + r(8) * 6, clock * mix(.5, 1.8, r(9)), r(10) * 6.3 + clock * .7); }
      for (let i = 0; i < 42 * many; i++) { const r = q => rnd(i * 5.3 + q + 77 + s.n * 17), pz = mix(-500, 900, r(2)), sz = mix(8, 26, r(1) ** 3), q = (D - pz) / D; v.set(((r(3) * 1300 - 650) * span + Math.sin(clock * .6 + r(5) * 6) * 40) * q, (((r(4) + clock * .02) % 1) * 2400 - 1200) * q - (s.tall ? look.page * 1500 : 0), pz);
        B.put(v, sz, sz, Math.max(0, Math.sin(clock * mix(1, 2.6, r(6)) + r(7) * 6.3)) * .85 * clamp((cz - pz - 200) / 300), GOLD[0]); } } P.end(); B.end();
  }
  // the words are ordinary page text; this tells the page where a flat sheet at depth z is, so they move with the scene
  const spot = (x, y, z, near) => { world(x, y, z, v).z += near; v.project(cam); return [(v.x * .5 + .5) * W, (.5 - v.y * .5) * H]; };
  const sheet = (z, near = 0) => { const s = view.s, o = spot(60, 0, z, near), a = spot(1060, 0, z, near), b = spot(60, 1000, z, near), n = 1000 * s; return [(a[0] - o[0]) / n, (a[1] - o[1]) / n, (b[0] - o[0]) / n, (b[1] - o[1]) / n, o[0] - (W / 2 - 480 * s), o[1] + (1920 - view.Hs) * s]; };

  /* ---- scene changes: one eased camera move carries on from the old scene into the new one, with blur that follows the real speed ---- */
  const target = () => { const t = new T.WebGLRenderTarget(8, 8, { generateMipmaps: false }); t.texture.wrapS = T.MirroredRepeatWrapping; return t; }, A = target(), B = target(), flat = new T.OrthographicCamera(-.5, .5, .5, -.5, 0, 1), post = new T.Scene();
  const pm = new T.ShaderMaterial({ depthTest: false, depthWrite: false, blending: T.NoBlending, uniforms: { m: { value: A.texture }, m2: { value: B.texture }, s: { value: 0 }, k: { value: 0 }, zb: { value: 0 }, mb: { value: 0 }, dir: { value: 0 }, seed: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy*2.,0.,1.);}',
    fragmentShader: `varying vec2 u;uniform sampler2D m,m2;uniform float s,k,zb,mb,dir,seed;void main(){vec3 c=vec3(0.);float j=fract(52.9829189*fract(dot(gl_FragCoord.xy+seed,vec2(.06711056,.00583715))));float x=dir<0.?1.-u.x:u.x,q=dir==0.?k:smoothstep(-.34,.34,x-mix(1.34,-.34,s));
    for(int i=0;i<12;i++){float t=(float(i)+j)/12.-.5;vec2 p=u+vec2(mb*t,0.)+(u-.5)*zb*t;vec3 a=texture2D(m,p).rgb,b=texture2D(m2,p).rgb;c+=mix(a*a,b*b,q);}gl_FragColor=vec4(sqrt(c/12.),1.);}` }); const pq = new T.Mesh(quad, pm); pq.frustumCulled = false; post.add(pq);
  let cur = 0, want = 0, tr = null;
  const start = () => { const a = cur, b = want, fwd = b > a, via = S[Math.max(a, b)].via, near = Math.abs(a - b) === 1; S[b].t0 = clock; tr = { a, b, p: 0, x: still || !near ? 0 : (via.x || 0) * (fwd ? 1 : -1), zoom: still ? 0 : near ? via.zoom || 0 : 1 }; look.n = look.tn = 0; onScene(b, a); };
  function render(dt) {
    if (!tr && want !== cur && S[want].ok) start();
    if (!tr) { const s = S[cur]; pose(s, clock - s.t0); onPose(cur, sheet(40), door.gone ? null : sheet(GATE + 6, door.root.position.z)); R.setRenderTarget(null); R.render(s.root, cam); return; }
    const dur = still ? .7 : 1.24; tr.p += dt / dur * (want !== tr.b ? 1.9 : 1); const sp = d => smooth(tr.p + d), q = sp(0), rate = (sp(.016) - sp(-.016)) / .032 / dur * .03, u = pm.uniforms; if (tr.p >= 1) { cur = tr.b; tr = null; return render(0); }
    const a = S[tr.a], b = S[tr.b]; pose(a, clock - a.t0, tr.x * q, Math.exp(tr.zoom * q)); onPose(tr.a, sheet(40)); R.setRenderTarget(A); R.render(a.root, cam);
    pose(b, clock - b.t0, tr.x * (q - 1), Math.exp(tr.zoom * .4 * (q - 1))); onPose(tr.b, sheet(40)); R.setRenderTarget(B); R.render(b.root, cam);
    u.s.value = q; u.k.value = tr.zoom ? smooth((tr.p - .3) / .4) : q; u.mb.value = tr.x * rate * Math.min(view.W, 1500) / view.W; u.zb.value = tr.zoom * rate; u.dir.value = Math.sign(tr.x); u.seed.value = Math.floor(clock * 60) % 64 * 5.588; R.setRenderTarget(null); R.render(post, flat);
  }

  /* ---- size, speed, loop ---- */
  function size() { W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight; const sv = frame.clientHeight || H, s = Math.min(sv / 1920, W / 960);
    Object.assign(view, { s, W: W / s, H: H / s, Hs: sv / s, cy: 1920 - sv / s + H / s / 2, extra: sv / s - 1920, spread: clamp(W / s / 1080, .9, 1.9) }); cam.fov = 2 * Math.atan(view.H / 2 / D) * 180 / Math.PI; cam.aspect = W / H; cam.updateProjectionMatrix();
    const dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2.6e6 / (W * H))) * quality; R.setPixelRatio(dpr); R.setSize(W, H, false); A.setSize(canvas.width, canvas.height); B.setSize(canvas.width, canvas.height); }
  let raf = 0, last = 0, slow = 0, count = 0, dead = false;
  function loop(now) { raf = requestAnimationFrame(loop); const ms = now - last; if (ms < 11) return; last = now; const dt = Math.min(ms, 100) / 1000; clock += dt;
    if (!tr && ms < 200) { slow += ms; if (++count === 50) { if (slow / count > 25 && quality > .55) { quality *= .8; size(); } slow = count = 0; } }
    const f = 1 - Math.exp(-dt * 5); look.x += (look.tx - look.x) * f; look.y += (look.ty - look.y) * f; if (!tr) look.n += (look.tn - look.n) * f; look.page += (look.tp - look.page) * f * 1.4; foot += (clamp((innerHeight - (frame.clientHeight || innerHeight)) / view.s, 0, 400) - foot) * f;
    render(dt); }
  const run = on => { cancelAnimationFrame(raf); raf = 0; if (on && !dead) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  document.addEventListener('visibilitychange', () => run(!document.hidden)); let rs; addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(size, 120); });
  if (!still) { addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { look.tx = e.clientX / innerWidth * 2 - 1; look.ty = e.clientY / innerHeight * 2 - 1; } }, { passive: true }); let g0, b0; // tilting the phone moves the view a little (where the phone allows it without asking)
    addEventListener('deviceorientation', e => { if (e.gamma == null) return; g0 = g0 == null ? e.gamma : g0 + (e.gamma - g0) * .01; b0 = b0 == null ? e.beta : b0 + (e.beta - b0) * .01; look.tx = clamp((e.gamma - g0) / 16, -1, 1); look.ty = clamp((e.beta - b0) / 16, -1, 1); }, { passive: true }); }

  const ready = (async () => { size(); await Promise.all([door.ready(), load(S[0])]); await R.compileAsync(S[0].root, cam).catch(() => { }); tap = -1; render(0); run(!document.hidden); (async () => { for (const s of S) if (!s.ok) await load(s).catch(() => { s.ok = true; }); })(); })();
  return { ready, R, lost(f) { let t; // a phone may drop the picture while the page rests; wait for it to come back, else use still pictures
      canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); run(false); clearTimeout(t); const give = () => { if (document.hidden) { t = setTimeout(give, 3000); return; } dead = true; f(); }; t = setTimeout(give, 5000); });
      canvas.addEventListener('webglcontextrestored', () => { clearTimeout(t); if (dead) return; size(); run(!document.hidden); }); },
    open() { tap = clock; S[0].t0 = clock + (still ? 0 : IN); return still ? 0 : IN; }, go(i) { want = i; }, get at() { return tr ? tr.b : cur; }, loaded: i => S[i].ok, nudge(n) { look.tn = still ? 0 : clamp(n, -.6, .6); }, page(p) { look.tp = p; }, stop() { dead = true; run(false); },
    // makes the pictures in assets/still: one scene (or the closed door, -1) on a fixed 1840 x 2440 sheet
    async photo(n, t) { run(false); dead = true; const i = Math.max(0, n); await load(S[i]); tr = null; Object.assign(view, { s: .5, W: 1840, H: 2440, Hs: 1920, cy: 960, extra: 225, spread: 1 }); foot = 130; cam.fov = 2 * Math.atan(1220 / D) * 180 / Math.PI; cam.aspect = 1840 / 2440; cam.updateProjectionMatrix(); R.setPixelRatio(1); R.setSize(920, 1220, false); Object.assign(look, { x: 0, y: 0, n: 0, page: 0 });
      if (n < 0) { tap = -1; clock = .8; } else { tap = 0; clock = 30; door.pose(99, 0); } if (n >= 0) for (let q = 0; q <= t; q += .1) { clock = 30 + q; pose(S[i], q); } else pose(S[0], 0); R.setRenderTarget(null); R.render(S[i].root, cam); return canvas.toDataURL('image/png'); } };
}
