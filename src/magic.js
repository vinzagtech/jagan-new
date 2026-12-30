// One special moment per scene: butterflies around the bride, a petal swirl around the groom, threads of light for the ceremony.
import * as T from 'three';
import { mix, clamp, ease, rnd, world, glowT, starT, petalT, rippleT, swarm, spark, mat, quad, picture, GOLD, rgb, D } from './kit.js';

export function butterflies(root, o) { // a real monarch, cut into wings and body
  const pics = ['wingl', 'wingr', 'body'].map(n => picture(n)), tall = pics[0].k, dust = o.paths.map(p => swarm(root, glowT, 40, p.order - .02, true)), at = o.at, curveAt = new T.Vector3();
  const flies = o.paths.map((p, i) => { const g = new T.Group(), [l, r, b] = pics.map(q => { const m = new T.Mesh(quad, mat(q.t)); m.renderOrder = p.order; g.add(m); return m; }); b.renderOrder = p.order + .01; root.add(g); return { ...p, g, l, r, b, i, curve: new T.CatmullRomCurve3(p.pts.map(q => new T.Vector3(...q)), false, 'centripetal') }; });
  const where = (f, t) => { const p = clamp((t - at - f.start) / f.dur), e = f.rest ? 1 - (1 - p) ** 1.7 : p, v = f.curve.getPoint(e, curveAt.clone()), free = f.rest === 'sit' ? 1 - ease((p - .8) / .2) : 1; v.x += Math.sin(t * 2.3 + f.i * 2) * 16 * free; v.y += (Math.sin(t * 5.1 + f.i) * 13 + Math.sin(t * 1.9 + f.i) * 12) * free; return { p, v, free }; };
  const step = t => flies.forEach((f, j) => { const T0 = f.rest ? t : at + f.start + ((t - at - f.start) % (f.dur + 4)); // passers-by come again
    const on = t > at + f.start && (f.rest || T0 < at + f.start + f.dur), d = dust[j]; f.g.visible = on; d.begin();
    if (on) { const { v, free } = where(f, T0), n = where(f, T0 + .05).v, k = (D - v.z) / D;
      const fl = f.rest === 'sit' ? mix(.75 + .5 * Math.sin(t * 2.6), .55 + .8 * Math.sin(t * 27 + f.i * 1.7), free) : .5 + .8 * Math.sin(t * (25 + f.i) + f.i * 1.7) * (.62 + .38 * Math.sin(t * 2.1 + f.i * 1.3)), move = clamp(Math.hypot(n.x - v.x, n.y - v.y) / 14), lean = clamp(Math.atan2(-(n.x - v.x), Math.max(4, -(n.y - v.y) + 12)), -1.15, 1.15);
      world(v.x, v.y, v.z, f.g.position); f.g.scale.setScalar(f.size * k); f.g.rotation.set(-.62, 0, mix(f.face || .3, lean, move), 'ZXY');
      for (const [m, s] of [[f.r, 1], [f.l, -1]]) { m.scale.set(s, tall, 1); m.rotation.y = -s * fl; m.position.set(Math.cos(fl) * .5 * s, 0, Math.sin(fl) * .5); m.material.uniforms.tint.value.setScalar(.8 + .5 * Math.cos(fl - .25 * s)); }
      f.b.scale.set(1, tall, 1); f.b.position.z = .02; }
    const local = T0 - at - f.start; if (local < f.dur + 1.4) for (let i = 0; i < 38; i++) { const born = i / 38 * f.dur, g = local - born, l = g / mix(.6, 1.3, rnd(i + j)); if (l < 0 || l > 1) continue; const { v } = where(f, at + f.start + born), z = mix(8, 20, rnd(i + .4)); d.put(world(v.x + (rnd(i + .2) - .5) * 60, v.y + (rnd(i + .7) - .5) * 40 + 70 * g * g, v.z), z, z, (1 - l) * .8, GOLD[i % 3]); }
    d.end(); });
  step.pics = pics; return step;
}

export function swirl(root, o) { // petals and gold dust wind up around him, passing behind and in front
  const { at, dur, under, over } = o, sets = [swarm(root, petalT, 200, under), swarm(root, glowT, 90, under - .1, true), swarm(root, petalT, 200, over), swarm(root, glowT, 90, over + .1, true)], N = 230, M = 110, tones = Array.from({ length: N }, (_, i) => { const q = mix(.72, 1.12, rnd(i + .8)); return [q, q, q]; }), life = 2.5, v = new T.Vector3();
  return t => { sets.forEach(s => s.begin()); const lap = Math.max(0, Math.floor((t - at) / 9)), T0 = t - lap * 9; // it comes back every nine seconds
    if (T0 > at && T0 < at + dur + life) for (let i = 0; i < N + M; i++) { const petal = i < N, j = petal ? i : i - N, born = at + j / (petal ? N : M) * dur, l = (T0 - born) / life; if (l < 0 || l > 1) continue;
      const e = l ** .85, a = -born * 1.1 + e * 9.2 + (j % 2) * Math.PI + (rnd(j) - .5) * .55, r = mix(500, 400, Math.sin(l * Math.PI)) + 170 * ease((l - .65) / .35) + (rnd(j + .3) - .5) * 60, y = mix(1790, 800, e) + (rnd(j + .6) - .5) * 64, z = Math.sin(a) * r * .7, front = z > 0, q = petal ? mix(30, 62, rnd(j + .1) ** 1.4) : mix(10, 30, rnd(j + .1) ** 2);
      world(o.x + Math.cos(a) * r, y + Math.sin(a) * 75, z, v); const al = ease(l / .1) * ease((1 - l) / .25) * (front ? ease((y - 1010) / 130) : 1);
      if (petal) sets[front ? 2 : 0].put(v, q * .75, q, al, tones[j], t * mix(2, 5, rnd(j + 2)) + j, t * mix(1.5, 4, rnd(j + 3)), a + rnd(j + 4) * 6); else sets[front ? 3 : 1].put(v, q, q, al * .8, GOLD[j % 3]); }
    sets.forEach(s => s.end()); };
}

export function threads(root, o) { // a gold and a red thread of light weave together and tie at the thaali
  const { at, dur, under, over } = o, N = 170, ring = o.ring, top = o.from, strands = [[rgb('#ffc65a'), -100, 0], [rgb('#ff5a64'), 1180, Math.PI]], line = swarm(root, glowT, 560, over, true), bits = swarm(root, glowT, 130, over + .1, true), core = rgb('#fff1d0'), v = new T.Vector3();
  const flash = spark(root, glowT, '#ffe3a6', over + .1), glint = spark(root, starT, '#fff6e0', over + .2), twinkle = spark(root, starT, '#ffffff', over + .2), waves = [0, 1, 2, 3].map(() => spark(root, rippleT, '#ffffff', under - 2.2));
  const path = (x0, ph, u, ry) => { const r = 215 * Math.sin(Math.PI * clamp(u)) ** 1.2, a = 4.2 * Math.PI * u + ph; return world(mix(x0, ring[0], ease(u / .72)) + r * Math.cos(a), mix(top, ry, ease((u - .4) / .6)) + r * .4 * Math.sin(a), 60, v); };
  return (t, foot) => { const h = (t - at) / dur, ry = ring[1] + foot, rx = ring[0]; line.begin(); bits.begin();
    if (h > 0 && h < 1.45) for (const [c, x0, ph] of strands) { for (let i = 0; i < N; i++) { const f = i / (N - 1), u = h - .42 * (1 - f); if (u <= 0 || u > 1) continue; path(x0, ph, u, ry); const q = .35 + .65 * f; line.put(v, 21 * q, 21 * q, .75 * f, core); if (i % 2) line.put(v, 84 * q, 84 * q, .4 * f, c); } if (h < 1) line.put(path(x0, ph, h, ry), 110, 110, ease(h / .08), core); }
    const g = t - at - dur, c = world(rx, ry, 70), f = g > -.1 ? Math.exp(-Math.max(0, g) * 3.6) * ease((g + .1) / .1) : 0; flash.put(c, 760 + 400 * g, 760 + 400 * g, f * .85); glint.put(c, 900, 900, f);
    if (g > 0 && g < 2) for (let i = 0; i < 80; i++) { const l = g / mix(.7, 1.9, rnd(i + 5.3)); if (l > 1) continue; const a = rnd(i + 5.6) * 6.28, q = (1 - (1 - l) ** 3) * mix(.3, 1, rnd(i + 5.9)) * 420, z = mix(8, 26, rnd(i + 5.1) ** 2); bits.put(world(rx + Math.cos(a) * q, ry + Math.sin(a) * q + 60 * g * g, 60, v), z, z, (1 - l) * (.7 + .3 * Math.sin(g * 21 + i * 2)), GOLD[i % 3]); }
    if (g > 0) for (let i = 0; i < 36; i++) { const a = i / 36 * 6.283 + t * 1.5, r = 105 + 16 * Math.sin(i * 2.4 + t * 2), q = mix(7, 17, rnd(i)); bits.put(world(rx + Math.cos(a) * r, ry + Math.sin(a) * r * .5, 70, v), q, q, ease(g / .8) * (.5 + .4 * Math.sin(t * 6 + i * 1.9)), GOLD[i % 3]); }
    line.end(); bits.end(); const cyc = g > 0 ? g % 4 : -9, w = Math.max(...[1.1, 1.9, 2.7].map(q => Math.exp(-(((cyc - q) / .17) ** 2)))); twinkle.put(c, 170 + 190 * w, 170 + 190 * w, w); twinkle.m.rotation.z = t * .5;
    waves.forEach((m, i) => { const l = g > i * .9 ? ((g - i * .9) % 3.6) / 3 : -1, r = 1240 * clamp(l) ** .8; m.put(world(rx, ry - 60, -300, v), r, r * .62, l > 0 && l < 1 ? (1 - l) ** 1.4 * .6 : 0); }); };
}
