// The wedding thaali of the first scene: a real 3D gold leaf pendant with a ruby, on a twisted yellow thread. Two lights fly in from
// both sides, pass behind the Lord, come round to the front and meet in a burst of gold; the thaali appears there and stays floating.
import * as T from 'three';
import { mix, clamp, ease, rnd, world, glowT, starT, swarm, spark, GOLD, rgb } from './kit.js';
const light = `
vec3 room(vec3 d){vec3 c=mix(vec3(.03,.012,.005),vec3(.30,.14,.055),smoothstep(-.7,.8,d.y));
c+=vec3(1.5,.72,.28)*exp(-pow(abs((d.y+.04)/.16),2.));
c+=vec3(5.,4.4,3.5)*smoothstep(.80,.92,dot(d,normalize(vec3(-.35,.8,.55))));
c+=vec3(2.6,2.1,1.5)*smoothstep(.10,.03,abs(d.x-.72))*smoothstep(-.35,.1,d.y)*step(-.2,d.z);
c+=vec3(1.8,1.2,.7)*smoothstep(.09,.03,abs(d.x+.8))*smoothstep(-.5,0.,d.y);
c+=vec3(9.,5.5,2.4)*(exp((dot(d,normalize(vec3(.62,-.15,.75)))-1.)/.006)+exp((dot(d,normalize(vec3(-.62,-.15,.75)))-1.)/.006));
c+=vec3(1.6,.85,.35)*smoothstep(.6,1.,dot(d,normalize(vec3(0.,.3,-1.))));return c;}
vec3 film(vec3 c){return pow(1.-exp(-c*1.15),vec3(1./2.2));}`;
const surface = body => new T.ShaderMaterial({ transparent: true, depthTest: true, depthWrite: true, blending: T.NoBlending, side: T.DoubleSide, vertexShader: 'varying vec3 n,p;void main(){vec4 q=modelMatrix*vec4(position,1.);p=q.xyz;n=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*q;}',
  fragmentShader: `varying vec3 n,p;${light}void main(){vec3 N=normalize(n),V=normalize(p-cameraPosition);if(dot(N,V)>0.)N=-N;float f=pow(1.-max(0.,-dot(N,V)),5.),l=max(0.,dot(N,normalize(vec3(-.3,.8,.6))));vec3 r=reflect(V,N),c=vec3(0.);${body}gl_FragColor=vec4(film(c),1.);}` });
const goldM = surface(`vec3 g=vec3(1.,.69,.25),a=normalize(cross(r,vec3(.3,1.,.2))),b=cross(r,a);for(int i=0;i<4;i++){float q=float(i)*1.57;c+=room(normalize(r+(a*cos(q)+b*sin(q))*.07));}c/=4.;c=c*mix(g*vec3(1.,.93,.8),vec3(1.),f)+g*g*(.12+.42*l);`);
const threadM = surface(`c=vec3(1.,.47,.012)*(.34+1.3*l+.4*max(0.,dot(N,vec3(.5,-.1,.8))))+room(r)*.035;`);
const rubyM = surface(`float d=-dot(N,V);c=vec3(.75,.012,.05)*(.25+.9*l+1.1*pow(1.-d,2.))+vec3(1.,.05,.09)*.5*smoothstep(.2,1.,dot(N,normalize(vec3(.3,-.6,.6))))+room(r)*(.10+.7*f);`);

function build() {
  const all = new T.Group(), add = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); all.add(o); return o; }, V = (x, y, z = 0) => new T.Vector3(x, y, z);
  // the thread: a drop-shaped loop, three strands twisted together; the pendant hangs at its lowest point
  const loop = u => { const a = u * 2 * Math.PI, s = Math.sin(a / 2); return V(112 * Math.sin(a) * s ** .75, 172 * s ** 1.35, 16 * Math.sin(a) - 26 * s * s); };
  const line = new T.CatmullRomCurve3(Array.from({ length: 72 }, (_, i) => loop(.012 + i / 71 * .976)));
  for (let k = 0; k < 3; k++) { const pts = [], n = 520; for (let i = 0; i <= n; i++) { const u = i / n, c = line.getPoint(u), t = line.getTangent(u), side = V(0, 0, 1).cross(t).normalize(), up = t.clone().cross(side), a = u * 2 * Math.PI * 30 + k * 2.094; pts.push(c.addScaledVector(side, Math.cos(a) * 2.7).addScaledVector(up, Math.sin(a) * 2.7)); } add(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 900, 3.1, 7), threadM); }
  for (const s of [-1, 1]) [[.052, 8.4], [.088, 7], [.119, 5.8]].forEach(([d, r]) => { const u = s > 0 ? d : 1 - d, c = line.getPoint(u), b = add(new T.SphereGeometry(r, 24, 16), goldM, c.x, c.y, c.z); b.scale.y = .86; b.quaternion.setFromUnitVectors(V(0, 1, 0), line.getTangent(u)); });
  // the pendant: the outline of a peepal leaf
  const half = [[0, -12], [17, -9], [39, -22], [49, -50], [40, -80], [20, -106], [7, -124], [0, -143]], edge = new T.CatmullRomCurve3([...half, ...half.slice(1, -1).reverse().map(([x, y]) => [-x, y])].map(q => V(...q)), true, 'catmullrom', .5), rim = edge.getSpacedPoints(150);
  const shape = new T.Shape(rim.map(q => new T.Vector2(q.x, q.y))), plate = new T.ExtrudeGeometry(shape, { depth: 4, bevelEnabled: true, bevelThickness: 3, bevelSize: 2, bevelSegments: 4, steps: 1 }); add(plate, goldM, 0, 0, -2);
  const R = 14, n = rim.length - 1, pos = [], idx = []; for (let r = 0; r <= R; r++) for (let i = 0; i < n; i++) { const q = r / R; pos.push(rim[i].x * q, -60 + (rim[i].y + 60) * q, 5 + 17 * (1 - q * q)); if (r < R) { const a = r * n + i, b = r * n + (i + 1) % n; idx.push(a, a + n, b, b, a + n, b + n); } }
  const swell = new T.BufferGeometry(); swell.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); swell.setIndex(idx); swell.computeVertexNormals(); add(swell, goldM); // the front of the leaf is gently rounded, so light glides over it
  const dome = new T.SphereGeometry(1, 48, 32), high = (x, y) => { let q = 0; for (let i = 0; i < n; i++) q = Math.max(q, (x * rim[i].x + (y + 60) * (rim[i].y + 60)) / (rim[i].x ** 2 + (rim[i].y + 60) ** 2)); return 5 + 17 * (1 - Math.min(1, q) ** 2); };
  add(new T.TubeGeometry(edge, 220, 3.3, 10, true), goldM, 0, 0, 4);
  const inner = new T.CatmullRomCurve3(rim.filter((_, i) => i % 5 === 0).map(q => V(q.x * .82, -62 + (q.y + 62) * .82)), true), dots = inner.getSpacedPoints(46), one = new T.SphereGeometry(2.7, 10, 8); dots.slice(0, 46).forEach(q => add(one, goldM, q.x, q.y, high(q.x, q.y) + .6));
  const ruby = add(dome, rubyM, 0, -54, 21); ruby.scale.set(12.5, 15.5, 8); const seat = add(new T.TorusGeometry(14, 2.1, 10, 48), goldM, 0, -54, 22); seat.scale.y = 1.22;
  for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * Math.PI; add(one, goldM, Math.cos(a) * 21, -54 + Math.sin(a) * 25, high(Math.cos(a) * 21, -54 + Math.sin(a) * 25) + .6); }
  const drop = add(dome, rubyM, 0, -103, high(0, -103) + 1); drop.scale.set(4.6, 7, 4.5);
  const bail = add(new T.CylinderGeometry(9.5, 9.5, 27, 28, 1), goldM, 0, 0, 1); bail.rotation.z = Math.PI / 2; for (const x of [-14, 14]) { const c = add(new T.TorusGeometry(8.8, 3, 10, 32), goldM, x, 0, 1); c.rotation.y = Math.PI / 2; }
  all.ruby = ruby; return all;
}

export default function thaali(root, o) { // o: at = the lights enter, meet = they join, x and y = where the thaali floats
  const it = build(), body = new T.Group(); body.add(it); it.position.y = -14; root.add(body); it.traverse(m => { if (m.isMesh) m.renderOrder = 450; });
  const pool = spark(root, glowT, '#ff9d38', 449), halo = spark(root, glowT, '#ffb650', 449), flash = spark(root, glowT, '#ffe3a6', 470), star = spark(root, starT, '#fff6e0', 471), glint = spark(root, starT, '#ffffff', 472);
  const behind = swarm(root, glowT, 260, 1.6, true), front = swarm(root, glowT, 360, 451, true), top = new T.Vector3(), N = 170, TAIL = 40, core = rgb('#fff3d6'), warm = rgb('#ffb244');
  const place = (t, side) => { // side 1 enters left, -1 enters right
    const p = clamp((t - o.at) / (o.meet - o.at)), e = 1 - (1 - p) ** 1.3, a = Math.PI * (1 + 1.5 * e), r = mix(740, 260, e) + 125 * Math.exp(-(((e - .667) / .13) ** 2)), k = ease((p - .62) / .38), x = o.x + side * Math.cos(a) * r, y = mix(800 + side * 45, o.y, e), z = Math.sin(a) * r * .8;
    return { back: a < 2 * Math.PI, pos: world(mix(x, o.x, k), mix(y, o.y, k), mix(z, 60, k)) }; };
  return t => {
    const gone = t - o.meet, up = ease(gone / .9), c = world(o.x, o.y, 70); body.visible = gone > 0;
    if (gone > 0) { const s = 1 - Math.exp(-5.2 * gone) * Math.cos(gone * 7.5), left = Math.exp(-2.6 * gone); body.position.copy(world(o.x, o.y + Math.sin(gone * 1.7) * 11 * ease(gone / .8), 60)); body.scale.setScalar((o.size || 1) * Math.max(.001, s)); body.rotation.set(.04 + .05 * Math.sin(gone * 1.1), Math.sin(gone * 1.25) * .5 * ease(gone / 1.2) + left * 9, Math.sin(gone * 1.7 + .6) * .035); }
    pool.put(world(o.x, 1810, 0), 760, 170, .4 * up); halo.put(world(o.x, o.y, 0), 780, 780, (.34 + .05 * Math.sin(t * 3)) * up);
    const f = gone > -.12 ? Math.exp(-Math.max(0, gone) * 4.2) * ease((gone + .12) / .12) : 0; flash.put(c, 900 + gone * 500, 900 + gone * 500, f * .95); star.put(c, 1000, 1000, f * .9);
    body.updateMatrixWorld(true); it.ruby.getWorldPosition(top); top.z += 30; const cyc = gone > 1 ? gone % 3.6 : -9, w = Math.max(...[.75, 1.75, 2.6].map(x => Math.exp(-(((cyc - x) / .16) ** 2)))); glint.put(top, 130 + 170 * w, 130 + 170 * w, w); glint.m.rotation.z = t * .5;
    behind.begin(); front.begin();
    if (t > o.at && gone < .35) for (const side of [1, -1]) for (let i = 0; i < TAIL; i++) { const b = place(t - i * .013, side), q = 1 - i / TAIL, on = (b.back ? behind : front), al = q * q * ease((t - i * .013 - o.at) / .15) * (1 - ease(gone / .35)); on.put(b.pos, 30 + 26 * q, 30 + 26 * q, al * .7, core); if (i % 2 === 0) on.put(b.pos, 60 + 110 * q, 60 + 110 * q, al * .34, warm); }
    if (gone < 1.5) for (let i = 0; i < N; i++) { const born = mix(o.at, o.meet, (i + rnd(i)) / N), age = t - born, life = mix(.6, 1.35, rnd(i + .3)); if (age < 0 || age > life) continue;
      const b = place(born, i % 2 ? 1 : -1), a = rnd(i + .6) * 6.28, v = b.pos, l = age / life; v.x += Math.cos(a) * (50 + 50 * l * rnd(i + .9)); v.y += Math.sin(a) * (50 + 40 * l) - 95 * age * age; const z = mix(9, 30, rnd(i + .2) ** 2); (b.back ? behind : front).put(v, z, z, (1 - l) * (.75 + .25 * Math.sin(t * 24 + i)), GOLD[i % 3]); }
    if (gone > 0 && gone < 2.1) for (let i = 0; i < 90; i++) { const l = gone / mix(.7, 2.1, rnd(i + 5.3)); if (l > 1) continue; const a = rnd(i + 5.6) * 6.28, r = (1 - (1 - l) ** 3) * mix(120, 430, rnd(i + 5.9)), v = c.clone(); v.x += Math.cos(a) * r; v.y += Math.sin(a) * r * .8 - 70 * gone * gone; const z = mix(9, 32, rnd(i + 5.1) ** 2); front.put(v, z, z, (1 - l) * (.7 + .3 * Math.sin(t * 21 + i * 2)), GOLD[i % 3]); }
    behind.end(); front.end();
  };
}
