// Draws every illustration on the site as SVG and saves it as WebP in ../assets.
// Run: npm i sharp && node build-art.mjs [name ...]      names: gate garland hills back lamp backwater boat
import sharp from 'sharp';
import { fileURLToPath } from 'url';
const OUT = fileURLToPath(new URL('../assets/', import.meta.url));

const rng = s => () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
const f = n => +n.toFixed(2);
const pts = a => a.map(p => f(p[0]) + ',' + f(p[1])).join(' ');
// smooth line through points
function smooth(a) {
  let d = `M${f(a[0][0])} ${f(a[0][1])}`;
  for (let i = 0; i < a.length - 1; i++) {
    const p0 = a[i - 1] || a[i], p1 = a[i], p2 = a[i + 1], p3 = a[i + 2] || p2;
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d;
}
const GOLD = `<linearGradient id="gold" x1="0" x2="1"><stop offset="0" stop-color="#7a4d14"/><stop offset=".22" stop-color="#d79b3a"/><stop offset=".42" stop-color="#fff0b8"/><stop offset=".6" stop-color="#e0a645"/><stop offset="1" stop-color="#74460f"/></linearGradient>`;

// ---- hills -------------------------------------------------------------
function ridge(r, W, H, { y, amp, valley = 0, vx = W / 2, vw = W * .23, fill, trees = 0, tcol }) {
  const w = [...Array(5)].map((_, i) => [(i + 1) * (.7 + r() * .7), r() * 6.28, 1 / (i + 1)]);
  const at = x => y + amp * w.reduce((s, [q, p, a]) => s + Math.sin(x / W * 5 * q + p) * a, 0) * .6 + valley * Math.exp(-(((x - vx) / vw) ** 2));
  const a = []; for (let x = -10; x <= W + 10; x += 9) a.push([x, at(x) + (r() - .5) * amp * .12]);
  let s = `<path d="${smooth(a)}L${W + 10} ${H}L-10 ${H}Z" fill="${fill}"/>`;
  for (let i = 0; i < trees; i++) { const x = r() * W, h = 5 + r() * 9; s += pine(r, x, at(x) + 2, h, h * .3, tcol, 5); }
  return s;
}
function pine(r, x, yb, h, w, col, n = Math.round(h / 11)) {
  let s = `<path d="M${f(x - h * .008 - .3)} ${yb}L${x} ${f(yb - h)}L${f(x + h * .008 + .3)} ${yb}Z" fill="${col}"/><path d="M${x} ${f(yb - h)}L${f(x + w * .5)} ${f(yb - h * .06)}L${f(x - w * .5)} ${f(yb - h * .06)}Z" fill="${col}"/>`;
  for (let i = 0; i < n; i++) {
    const t = i / n, y = yb - h + t * h * .9;
    for (const k of [-1, 1]) {
      const L = w * (.12 + .88 * t) * (.72 + r() * .42), dy = L * (.28 + r() * .2), teeth = Math.max(3, Math.round(L / 5));
      const a = [[x, y - h / n * .55], [x + k * L * .5, y + dy * .35], [x + k * L, y + dy]];
      for (let j = teeth; j > 0; j--) { const q = j / teeth; a.push([x + k * L * (q - .06), y + dy * q + h / n * (.5 + r() * .55)], [x + k * L * (q - .5 / teeth), y + dy * q * .9 + h / n * .22]); }
      a.push([x, y + h / n * .6]); s += `<polygon points="${pts(a)}" fill="${col}"/>`;
    }
  }
  return s;
}
const mist = (x, y, rx, ry, c, o) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" opacity="${o}" filter="url(#mist)"/>`;
const birds = l => l.map(([x, y, s]) => `<path d="M${x - 6 * s} ${y - 2 * s}Q${x - 2.6 * s} ${y - 4 * s} ${x} ${y}Q${x + 2.6 * s} ${y - 4 * s} ${x + 6 * s} ${y - 2 * s}" fill="none" stroke="#3a2f5e" stroke-width="${1.05 * s}" stroke-linecap="round"/>`).join('');

// a tea row: a chain of round bushes, lit from behind
function teaRow(a, s, base, light) {
  const d = smooth(a), dash = `stroke-dasharray=".01 ${f(s * .56)}" stroke-linecap="round" fill="none"`;
  return `<g transform="translate(0 ${f(s * .3)})"><path d="${d}" stroke="#101c33" stroke-width="${f(s * 1.12)}" ${dash}/></g><path d="${d}" stroke="${base}" stroke-width="${f(s)}" ${dash}/>
  <g transform="translate(${f(s * .06)} ${f(-s * .19)})"><path d="${d}" stroke="${light}" stroke-width="${f(s * .56)}" opacity=".42" ${dash}/></g><g transform="translate(0 ${f(-s * .3)})"><path d="${d}" stroke="#ffd9a0" stroke-width="${f(s * .34)}" opacity=".2" ${dash}/></g>`;
}
const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');

function flower(x, y, s, rot, col, eye, sh) {
  let o = `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f(s)})">`;
  for (let i = 0; i < 5; i++) o += `<path transform="rotate(${i * 72})" d="M0 0C-5.5-3-5.5-10 0-12.5C5.5-10 5.500-3 0 0Z" fill="${col}"/><path transform="rotate(${i * 72})" d="M0-1.500L0-7" stroke="${sh}" stroke-width=".7" stroke-linecap="round"/>`;
  return o + `<circle r="2" fill="${eye}"/></g>`;
}
const leaf = (x, y, L, rot, c1, c2) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})"><path d="M0 0C${-L * .3} ${-L * .3} ${-L * .24} ${-L * .75} 0 ${-L}C${L * .24} ${-L * .75} ${L * .3} ${-L * .3} 0 0Z" fill="${c1}"/><path d="M0 0L0 ${-L * .9}" stroke="${c2}" stroke-width=".8"/></g>`;
function bouquet(r, cx, cy, sx, sy, n, k = 1) {
  let s = '';
  for (let i = 0; i < n * 1.3; i++) { const a = r() * 6.28, d = Math.sqrt(r()); s += leaf(cx + Math.cos(a) * d * sx, cy + Math.sin(a) * d * sy, (20 + r() * 16) * k, r() * 150 - 75, r() < .5 ? '#1f4a4a' : '#2f6350', '#6fa07c'); }
  const l = []; for (let i = 0; i < n; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * .92; l.push([cx + Math.cos(a) * d * sx, cy + Math.sin(a) * d * sy]); }
  l.sort((a, b) => a[1] - b[1]).forEach(([x, y]) => { const o = r() < .55, z = (.72 + r() * .5) * k; s += o ? flower(x, y, z, r() * 72, r() < .5 ? '#ee7440' : '#e2602c', '#ffd98a', '#b8431a') : flower(x, y, z * .92, r() * 72, '#fff8ea', '#e9b85a', '#dcc9a6'); });
  return s;
}

const COUPLE = `
<g>
  <path d="M-33 97C-36 140-54 180-66 215L74 215C62 180 38 140 32 97Z" fill="url(#shade)"/>
  <!-- bride -->
  <path d="M-23 47C-28 66-33 84-35 97Q-18 101-1 97C-2 82-3 64-6 47Z" fill="#fdf4e1"/>
  <path d="M-23 47C-28 66-33 84-35 97Q-31 98-27 98.500C-25 82-22 64-18 47Z" fill="#dccbb4"/>
  <path d="M-34.300 91Q-18 95.500-1.400 91.500L-1 97Q-18 101-35 97Z" fill="#d79a34"/>
  <path d="M-12 50C-13 66-14 82-15 94M-8 50C-7 66-7 82-7 94" stroke="#dccbb4" stroke-width=".9" fill="none"/>
  <path d="M-25 27C-21 23.500-9 23.500-5 27L-6 48Q-14 50-23 48Z" fill="#c9482b"/>
  <path d="M-24.500 28C-28 34-29 42-26.500 50L-23.500 49C-25 42-24 36-21.500 31Z" fill="#a86a48"/>
  <path d="M-5.500 28C-3 34-1 42 .8 50L-1.800 51.500C-4.500 45-7 38-8 32Z" fill="#a86a48"/>
  <path d="M-25 26.500L-16 24.500L-5 45C-4 50-5 53-8 54L-23 52Q-24 47-14 44Z" fill="#fdf4e1"/>
  <path d="M-16 24.500L-5 45L-7.500 47L-18.800 25Z" fill="#d79a34"/>
  <path d="M-25 27L-17 25.500L-19 76Q-25 78-30 75Z" fill="#fff9ec"/><path d="M-29.700 70Q-24.500 73-18.800 71L-19 76Q-25 78-30 75Z" fill="#d79a34"/><path d="M-25 27L-30 75" stroke="#d79a34" stroke-width="1.500"/>
  <path d="M-17.500 19L-12.500 19L-12 25L-18 25Z" fill="#a86a48"/>
  <ellipse cx="-15" cy="12.500" rx="6.600" ry="7.800" fill="#1d1530"/><circle cx="-15" cy="17" r="5.700" fill="#2a1d3d"/>
  <g fill="#fffdf4">${[...Array(12)].map((_, i) => { const a = Math.PI * (.02 + i / 11 * .96) + Math.PI; return `<circle cx="${f(-15 + Math.cos(a) * 6.300)}" cy="${f(17 + Math.sin(a) * 5.600)}" r="1.450"/>`; }).join('')}</g>
  <!-- groom -->
  <path d="M3 49L28 49C30 66 32 84 33 97Q17 101 0 97C1 82 2 64 3 49Z" fill="#fff8e8"/>
  <path d="M28 49C30 66 32 84 33 97Q30 98 27 98.300C26 82 24 64 22 49Z" fill="#dccbb4"/>
  <path d="M.4 92.500Q17 96.500 32.600 92.500L33 97Q17 101 0 97Z" fill="#d79a34"/><path d="M10 51C9 68 8.500 82 8 95" stroke="#d79a34" stroke-width="1.700" fill="none"/>
  <path d="M4 22.500C9 18.500 22 18.500 27 22.500L30 54Q16 57 1.500 54Z" fill="#f6ead2"/>
  <path d="M27 22.500L30 54Q26 55.300 22 55.600L21 21Z" fill="#dccbb4"/><path d="M15.500 24L15.500 52" stroke="#e2d2b8" stroke-width=".8"/>
  <path d="M27 22.500C31 28 33 36 33 45L29.500 46C29 39 28 34 25.500 30Z" fill="#e4d5bc"/><path d="M33 45C33 49 32.500 53 31.500 56L28.800 55.500L29.500 46Z" fill="#8f5637"/>
  <path d="M4 22.500C1 28-1 34-1.500 40L2 41.500C3 36 4 32 6 29Z" fill="#f6ead2"/><path d="M-1.500 40C-1.800 44-1.500 48-1.200 51L1.300 51.500L2 41.500Z" fill="#8f5637"/>
  <path d="M12.500 15L18.500 15L19 21.500L12 21.500Z" fill="#8f5637"/><ellipse cx="15.500" cy="8.500" rx="6.700" ry="8" fill="#1d1530"/><path d="M8.600 9.500Q8 12 9.300 13.500M22.400 9.500Q23 12 21.700 13.500" stroke="#8f5637" stroke-width="1.700" fill="none" stroke-linecap="round"/>
</g>`;

function sceneHills(front) {
  const W = 390, H = 844, r = rng(front ? 41 : 7);
  const defs = `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#191f49"/><stop offset=".2" stop-color="#2d3069"/><stop offset=".38" stop-color="#5d4a86"/><stop offset=".52" stop-color="#b9698a"/><stop offset=".61" stop-color="#ee9677"/><stop offset=".7" stop-color="#fdc98c"/><stop offset=".8" stop-color="#ffe6b4"/></linearGradient>
  <radialGradient id="glow"><stop offset="0" stop-color="#fff2c4" stop-opacity=".95"/><stop offset=".35" stop-color="#ffd08c" stop-opacity=".55"/><stop offset="1" stop-color="#ffb27a" stop-opacity="0"/></radialGradient>
  <linearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbe6"/><stop offset="1" stop-color="#ffd27c"/></linearGradient>
  <linearGradient id="r1" gradientUnits="userSpaceOnUse" x1="0" y1="500" x2="0" y2="660"><stop offset="0" stop-color="#a9759a"/><stop offset="1" stop-color="#f3b395"/></linearGradient>
  <linearGradient id="r2" gradientUnits="userSpaceOnUse" x1="0" y1="530" x2="0" y2="690"><stop offset="0" stop-color="#7c6299"/><stop offset="1" stop-color="#d99a9c"/></linearGradient>
  <linearGradient id="r3" gradientUnits="userSpaceOnUse" x1="0" y1="560" x2="0" y2="700"><stop offset="0" stop-color="#4f4d86"/><stop offset="1" stop-color="#9a7da0"/></linearGradient>
  <linearGradient id="path" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6c394"/><stop offset="1" stop-color="#9b6a6c"/></linearGradient>
  <linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a2044" stop-opacity=".5"/><stop offset="1" stop-color="#1a2044" stop-opacity="0"/></linearGradient><filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.100" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 .95 0 0 0 0 .9 0 0 0 1.400 -.45"/></filter>
  <filter id="mist" x="-60%" y="-200%" width="220%" height="500%"><feGaussianBlur stdDeviation="9"/></filter></defs>`;
  let s = '';
  if (!front) {
    s += `<rect width="${W}" height="${H}" fill="url(#sky)"/>`;
    for (let i = 0; i < 46; i++) { const y = r() * 270; s += `<circle cx="${f(r() * W)}" cy="${f(y)}" r="${f(.35 + r() * .75)}" fill="#fff4d6" opacity="${f((1 - y / 300) * (.35 + r() * .6))}"/>`; }
    for (const [x, y, w, o] of [[60, 432, 120, .34], [352, 446, 110, .3], [250, 462, 90, .3], [118, 486, 100, .35], [345, 498, 80, .3]]) s += `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="4.500" fill="#ffd7b0" opacity="${o}" filter="url(#mist)"/><ellipse cx="${x + 14}" cy="${y + 2}" rx="${w * .6}" ry="1.500" fill="#fff0cf" opacity="${o}"/>`;
    s += `<circle cx="195" cy="586" r="235" fill="url(#glow)"/><circle cx="195" cy="586" r="76" fill="url(#sun)"/>`;
    s += ridge(r, W, H, { y: 560, amp: 26, valley: 62, fill: 'url(#r1)' }) + mist(80, 612, 130, 13, '#ffe3c0', .7) + mist(320, 606, 120, 12, '#ffe3c0', .65);
    s += ridge(r, W, H, { y: 588, amp: 24, valley: 48, fill: 'url(#r2)', trees: 30, tcol: '#77609a' }) + mist(200, 654, 190, 13, '#ffd9b8', .7);
    s += ridge(r, W, H, { y: 612, amp: 20, valley: 34, fill: 'url(#r3)', trees: 46, tcol: '#494880' }) + mist(60, 662, 130, 12, '#f8c4ae', .6) + mist(340, 666, 120, 11, '#f8c4ae', .6);
    s += `<rect width="${W}" height="${H}" filter="url(#grain)" opacity=".1"/>`; s += birds([[118, 520, 1], [134, 510, .8], [148, 522, .7], [285, 498, .8], [300, 507, .65]]);
  } else {
    const t = '#1c2450', t2 = '#2b3466';
    s += pine(r, 52, 690, 215, 42, t2) + pine(r, 345, 692, 240, 44, t2) + pine(r, 14, 720, 345, 62, t) + pine(r, 380, 722, 325, 60, t);
    const crest = x => 652 + 26 * ((x - 195) / 195) ** 2;
    const a = []; for (let x = -10; x <= 400; x += 20) a.push([x, crest(x)]);
    s += `<path d="${smooth(a)}L400 844L-10 844Z" fill="#23314f"/>`;
    const L = y => { const k = (y - 648) / 196; return 195 - 15 - 42 * k * k - 12 * k + 26 * Math.sin(k * 3) * k; }, R = y => { const k = (y - 648) / 196; return 195 + 17 + 66 * k * k + 12 * k + 26 * Math.sin(k * 3) * k; };
    const lp = [], rp = []; for (let y = 648; y <= 880; y += 12) { lp.push([L(y), y]); rp.unshift([R(y), y]); }
    s += `<path d="${smooth(lp)}L${smooth(rp).slice(1)}Z" fill="url(#path)"/>`;
    let y = 657, sz = 7.500;
    for (let i = 0; y < 870; i++) {
      const c = mix('#4c7a68', '#1d4148', Math.min(1, i / 8)), l = mix('#a9b775', '#4f8566', Math.min(1, i / 8)), g = [], h = [];
      const at = x => y + (crest(x) - 652) * (1 - i * .05) + Math.sin(x / 47 + i) * 1.600;
      for (let x = L(y) - sz * .55; x > -30; x -= 22) g.push([x, at(x)]); for (let x = R(y) + sz * .55; x < 420; x += 22) h.push([x, at(x)]);
      if (g.length > 1) s += teaRow(g, sz, c, l); if (h.length > 1) s += teaRow(h, sz, c, l);
      y += sz * .92; sz *= 1.155;
    }
    s += `<g transform="translate(196 565) scale(.93)">${COUPLE}</g>`;
    s += bouquet(r, 8, 822, 78, 52, 24, 1.050) + bouquet(r, 384, 824, 78, 50, 24, 1.050);
  }
  return [`<svg xmlns="http://www.w3.org/2000/svg" width="1170" height="2532" viewBox="0 0 ${W} ${H}">${defs}${s}</svg>`];
}

// ---- brass lamp for the wedding card ------------------------------------
function lamp(cx, top, h) {
  const p = [[0, .002], [.03, .012], [.065, .03], [.095, .012], [.12, .02], [.16, .05], [.195, .016], [.235, .022], [.248, .215], [.268, .222], [.29, .17], [.315, .062], [.335, .03], [.36, .05], [.383, .025], [.45, .034], [.5, .062], [.545, .03], [.62, .027], [.66, .054], [.695, .028], [.77, .036], [.825, .066], [.86, .046], [.885, .1], [.925, .165], [.955, .245], [.985, .26], [1, .255]];
  const R = p.map(([t, w]) => [cx + w * h, top + t * h]), L = p.map(([t, w]) => [cx - w * h, top + t * h]).reverse();
  let s = `<path d="${smooth(R)}L${smooth(L).slice(1)}Z" fill="url(#gold)"/>`;
  for (const [t, w] of [[.258, .218], [.5, .06], [.66, .052], [.825, .064], [.925, .165], [.97, .252]]) s += `<path d="M${f(cx - w * h)} ${f(top + t * h)}Q${cx} ${f(top + (t + w * .09) * h)} ${f(cx + w * h)} ${f(top + t * h)}" fill="none" stroke="#6b3f0c" stroke-opacity=".55" stroke-width="1"/>`;
  for (const k of [-.2, -.105, .105, .2]) { const x = cx + k * h, y = top + .245 * h; s += `<circle cx="${f(x)}" cy="${f(y - 11)}" r="34" fill="url(#fl)"/><path d="M${f(x)} ${f(y + 1)}C${f(x - 7)} ${f(y - 5)} ${f(x - 4)} ${f(y - 14)} ${f(x)} ${f(y - 25)}C${f(x + 4)} ${f(y - 14)} ${f(x + 7)} ${f(y - 5)} ${f(x)} ${f(y + 1)}Z" fill="#ffb03a"/><path d="M${f(x)} ${f(y - 1)}C${f(x - 3.500)} ${f(y - 5)} ${f(x - 2)} ${f(y - 10)} ${f(x)} ${f(y - 16)}C${f(x + 2)} ${f(y - 10)} ${f(x + 3.500)} ${f(y - 5)} ${f(x)} ${f(y - 1)}Z" fill="#fff6cf"/>`; }
  return s;
}
function string(a, b, sag, n, r, s = .42) { // garland between two points
  let o = ''; for (let i = 0; i <= n; i++) { const t = i / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t + sag * 4 * t * (1 - t); const m = i % 6 === 3; o += flower(x, y, m ? s * 1.150 : s, r() * 72, m ? '#ee7440' : '#fff8ea', m ? '#ffd98a' : '#e9b85a', m ? '#b8431a' : '#dcc9a6'); } return o;
}
function sceneLamp() {
  const W = 300, H = 380, r = rng(19);
  const defs = `<defs>${GOLD}<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e98d74"/><stop offset=".45" stop-color="#fdc98c"/><stop offset="1" stop-color="#fff0cb"/></linearGradient><radialGradient id="fl"><stop offset="0" stop-color="#fff0b0" stop-opacity=".9"/><stop offset="1" stop-color="#ffb84a" stop-opacity="0"/></radialGradient>
  <linearGradient id="fg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#34406f"/><stop offset="1" stop-color="#1a2048"/></linearGradient><filter id="mist" x="-60%" y="-200%" width="220%" height="500%"><feGaussianBlur stdDeviation="7"/></filter></defs>`;
  let s = `<rect width="${W}" height="${H}" fill="url(#sky)"/><circle cx="150" cy="150" r="92" fill="#fff3cd" opacity=".55"/><circle cx="150" cy="150" r="74" fill="#fffbe6"/>`;
  s += ridge(r, W, H, { y: 214, amp: 22, valley: 20, fill: '#d58f92' }) + mist(80, 246, 110, 9, '#ffe9c8', .8) + ridge(r, W, H, { y: 246, amp: 18, valley: 16, fill: '#9a7199', trees: 22, tcol: '#8d6893' }) + mist(230, 276, 110, 9, '#ffdcc0', .7) + ridge(r, W, H, { y: 276, amp: 12, valley: 10, fill: '#5e5788', trees: 30, tcol: '#565082' });
  s += pine(r, 16, 330, 165, 34, '#343c6c') + pine(r, 286, 332, 185, 36, '#343c6c') + `<path d="M-5 318Q150 300 305 318L305 385L-5 385Z" fill="url(#fg)"/>`;
  s += `<ellipse cx="150" cy="357" rx="92" ry="12" fill="#10142f" opacity=".5"/>` + lamp(150, 84, 272);
  s += bouquet(r, 36, 366, 52, 26, 18, .78) + bouquet(r, 264, 366, 52, 26, 18, .78);
  s += string([-6, 6], [100, 6], 34, 24, r) + string([100, 6], [200, 6], 34, 24, r) + string([200, 6], [306, 6], 34, 24, r) + string([100, 6], [100, 74], 0, 14, r) + string([200, 6], [200, 74], 0, 14, r);
  return [`<svg xmlns="http://www.w3.org/2000/svg" width="960" height="1216" viewBox="0 0 ${W} ${H}">${defs}${s}</svg>`];
}

// ---- backwaters for the reception card ----------------------------------
function palm(r, x, yb, h, lean, c1, c2, L) {
  const tx = x + lean, ty = yb - h, w = h * .018 + 1; let s = `<path d="M${f(x - w * 1.300)} ${yb}Q${f(x + lean * .15)} ${f(yb - h * .5)} ${f(tx - w * .5)} ${ty}L${f(tx + w * .5)} ${ty}Q${f(x + lean * .15 + w * 1.700)} ${f(yb - h * .5)} ${f(x + w * 1.300)} ${yb}Z" fill="${c1}"/>`;
  const n = 13; for (let i = 0; i < n; i++) {
    const a = -Math.PI * (1.120 - 1.240 * (i / (n - 1))) , l = L * (.8 + r() * .3), ex = tx + Math.cos(a) * l, ey = ty + Math.sin(a) * l * .62 + l * .34, mx = tx + Math.cos(a) * l * .55, my = ty + Math.sin(a) * l * .8 - l * .06, col = i % 2 ? c1 : c2;
    let q = ''; const N = 17; for (let j = 1; j <= N; j++) { const t = j / N, u = 1 - t, px = u * u * tx + 2 * u * t * mx + t * t * ex, py = u * u * ty + 2 * u * t * my + t * t * ey, dx = 2 * u * (mx - tx) + 2 * t * (ex - mx), dy = 2 * u * (my - ty) + 2 * t * (ey - my), m = Math.hypot(dx, dy) || 1, ll = L * .25 * Math.sin(Math.PI * (.14 + t * .8)); for (const k of [-1, 1]) q += `M${f(px)} ${f(py)}l${f((dx / m * .75 - k * dy / m * .55) * ll)} ${f((dy / m * .75 + k * dx / m * .55) * ll + ll * .42)}`; }
    s += `<path d="M${f(tx)} ${f(ty)}Q${f(mx)} ${f(my)} ${f(ex)} ${f(ey)}${q}" stroke="${col}" stroke-width="${f(L * .026 + .25)}" fill="none" stroke-linecap="round"/>`;
  }
  return s + [[-3, 3], [3, 4], [0, 6]].map(([a, b]) => `<circle cx="${f(tx + a * L / 45)}" cy="${f(ty + b * L / 45)}" r="${f(L * .055)}" fill="#c98a3a"/>`).join('');
}
const HOUSEBOAT = `<path d="M-96 6C-84 24-62 31-20 32L52 32C82 31 98 20 108-6C100 4 88 9 70 10L-66 11C-80 11-90 9-96 6Z" fill="#33203a"/><path d="M-92 11C-82 14-74 15-64 15L72 14C86 13 97 8 104 1" stroke="#d79a34" stroke-width="1.800" fill="none"/>
<path d="M-62 11L-62-22L62-22L62 11Z" fill="#6b3d2c"/><g fill="#ffd98a">${[-50, -30, -10, 10, 30].map(x => `<path d="M${x} 6L${x}-9Q${x + 6.500}-19 ${x + 13}-9L${x + 13} 6Z"/>`).join('')}</g>
<path d="M-74-18C-70-46-52-55-28-56L30-56C54-55 70-44 76-18Q0-12-74-18Z" fill="#c98f45"/><g stroke="#8d5a26" stroke-width="1" fill="none" opacity=".8">${[-60, -45, -30, -15, 0, 15, 30, 45, 60].map(x => `<path d="M${x}-16Q${x * .86}-40 ${x * .72}-55"/>`).join('')}<path d="M-71-29Q0-24 73-29M-64-41Q0-37 66-41"/></g>
<path d="M-26-56C-22-68-12-72 0-72C14-72 24-68 28-56Z" fill="#dba556"/><path d="M-26-56Q0-53 28-56" stroke="#8d5a26" stroke-width="1.200" fill="none"/><path d="M-75-18Q0-12 77-18" stroke="#f3cd7c" stroke-width="2.200" fill="none"/>
<path d="M62 11L62-16M82 8L78-17" stroke="#6b3d2c" stroke-width="2"/>`;
function sceneBackwater() {
  const W = 300, H = 380, r = rng(88), hz = 206;
  const defs = `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3d7c"/><stop offset=".5" stop-color="#d47a86"/><stop offset="1" stop-color="#ffd79c"/></linearGradient><linearGradient id="wt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffcf98"/><stop offset=".3" stop-color="#d98a8c"/><stop offset="1" stop-color="#2b3168"/></linearGradient>
  <filter id="mist" x="-60%" y="-200%" width="220%" height="500%"><feGaussianBlur stdDeviation="6"/></filter></defs>`;
  let s = `<rect width="${W}" height="${hz}" fill="url(#sky)"/><rect y="${hz}" width="${W}" height="${H - hz}" fill="url(#wt)"/><circle cx="208" cy="168" r="50" fill="#fff0c0" opacity=".4"/><circle cx="208" cy="168" r="33" fill="#fff8df"/>`;
  let shore = `<path d="M-5 ${hz + 2}L-5 186Q40 178 80 187T170 192T250 188T305 186L305 ${hz + 2}Z" fill="#5a4a80"/>`; for (let i = 0; i < 16; i++) { const x = i * 20 + r() * 12; if (Math.abs(x - 208) > 26) shore += palm(r, x, 196, 22 + r() * 20, r() * 8 - 4, '#54467c', '#5f5088', 11 + r() * 4); }
  s += shore + mist(120, 200, 130, 5, '#ffe3c0', .65) + `<g transform="translate(0 ${hz * 2 + 4}) scale(1 -1)" opacity=".3">${shore}</g>`;
  for (let i = 0; i < 54; i++) { const t = r(), y = hz + 8 + t * 165, w = (6 + r() * 26) * (.5 + t); const n = r() < .5; s += `<path d="M${f(n ? 208 + (r() - .5) * (26 + t * 70) - w / 2 : r() * 300)} ${f(y)}h${f(w)}" stroke="${n ? '#fff3cd' : '#ffc9a6'}" stroke-width="${f(.7 + t * 1.300)}" stroke-linecap="round" opacity="${n ? .6 : .28}"/>`; }
  s += `<g transform="translate(168 268) scale(1.060)"><g transform="translate(0 64) scale(1 -.72)" opacity=".24">${HOUSEBOAT}</g>${HOUSEBOAT}</g>`;
  for (let i = 0; i < 9; i++) s += `<path d="M${f(60 + r() * 60)} ${f(302 + i * 3.500)}h${f(60 + r() * 80)}" stroke="#ffd9b0" stroke-width="1.100" stroke-linecap="round" opacity=".35"/>`;
  s += palm(r, 24, 352, 250, 26, '#1b2148', '#2a3263', 66) + palm(r, -2, 356, 176, 22, '#232a56', '#323b70', 54) + palm(r, 290, 360, 206, -12, '#1b2148', '#2a3263', 56);
  s += `<path d="M-5 344Q50 330 96 352T200 366T305 346L305 385L-5 385Z" fill="#1a2048"/>` + bouquet(r, 34, 366, 56, 22, 17, .78) + bouquet(r, 268, 368, 48, 20, 15, .78);
  s += birds([[96, 74, .9], [112, 66, .7], [124, 76, .6]]);
  return [`<svg xmlns="http://www.w3.org/2000/svg" width="960" height="1216" viewBox="0 0 ${W} ${H}">${defs}${s}</svg>`];
}

// ---- snake boat for the family section ----------------------------------
function sceneBoat() {
  const W = 420, H = 170, r = rng(5), top = x => 128 - 9 * ((x - 190) / 190) ** 2 - (x > 330 ? ((x - 330) / 70) ** 2 * 58 : 0);
  let s = `<defs>${GOLD}</defs>`, men = '', oars = '';
  for (let i = 0; i < 15; i++) {
    const x = 42 + i * 19.500, y = top(x); if (i === 7) continue;
    const sk = ['#8f5637', '#a86a48', '#7a4830'][i % 3];
    oars += `<path d="M${f(x + 13)} ${f(y - 22)}L${f(x - 5)} ${f(y + 27)}" stroke="#c98f45" stroke-width="1.900" stroke-linecap="round"/><path d="M${f(x - 3)} ${f(y + 20)}L${f(x - 8)} ${f(y + 34)}" stroke="#e0a645" stroke-width="4.600" stroke-linecap="round"/>`;
    men += `<path d="M${f(x - 7)} ${f(y + 3)}Q${f(x - 7)} ${f(y - 9)} ${f(x)} ${f(y - 10)}Q${f(x + 9)} ${f(y - 8)} ${f(x + 9)} ${f(y + 3)}Z" fill="#fff8e8"/><path d="M${f(x - 5)} ${f(y - 8)}Q${f(x - 3)} ${f(y - 24)} ${f(x + 4)} ${f(y - 26)}Q${f(x + 9)} ${f(y - 24)} ${f(x + 6)} ${f(y - 8)}Z" fill="${sk}"/><path d="M${f(x + 4)} ${f(y - 23)}L${f(x + 13)} ${f(y - 18)}L${f(x + 11.500)} ${f(y - 14)}" stroke="${sk}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M${f(x - 1)} ${f(y - 23)}Q${f(x + 5)} ${f(y - 18)} ${f(x + 5.500)} ${f(y - 9)}" stroke="#e2602c" stroke-width="2.200" fill="none"/><circle cx="${f(x + 5.500)}" cy="${f(y - 31)}" r="4.600" fill="${sk}"/><path d="M${f(x + 1)} ${f(y - 30)}A4.800 4.800 0 0 1 ${f(x + 10)} ${f(y - 33)}Q${f(x + 5)} ${f(y - 33)} ${f(x + 1)} ${f(y - 30)}Z" fill="#1d1530"/>`;
  }
  const a = [], b = []; for (let x = 8; x <= 402; x += 14) { a.push([x, top(x)]); b.unshift([x, top(x) + Math.max(2, 17 - Math.abs(x - 190) / 190 * 9 - (x > 350 ? 3 : 0))]); }
  const ux = 42 + 7 * 19.500 + 2, uy = top(ux);
  const umb = `<path d="M${ux} ${uy + 4}L${ux} 28" stroke="#e0a645" stroke-width="2.400"/><path d="M${ux - 42} 50C${ux - 38} 22 ${ux - 16} 14 ${ux} 14C${ux + 16} 14 ${ux + 38} 22 ${ux + 42} 50Q${ux} 42 ${ux - 42} 50Z" fill="#e2602c"/><path d="M${ux - 14} 46.500C${ux - 13} 28 ${ux - 6} 17 ${ux} 14C${ux + 6} 17 ${ux + 13} 28 ${ux + 14} 46.500Q${ux} 44 ${ux - 14} 46.500Z" fill="#f58a55"/><path d="M${ux - 42} 50Q${ux} 42 ${ux + 42} 50" stroke="url(#gold)" stroke-width="4" fill="none"/>${[...Array(15)].map((_, i) => { const x = ux - 40 + i * 80 / 14; return `<path d="M${f(x)} ${f(50 - 4 * (1 - ((x - ux) / 42) ** 2))}v7" stroke="#f3cd7c" stroke-width="1.500" stroke-linecap="round"/>`; }).join('')}<circle cx="${ux}" cy="11" r="3.400" fill="#f3cd7c"/>`;
  s += umb + men + `<path d="${smooth(a)}L${smooth(b).slice(1)}Z" fill="#2a1a33"/><path d="${smooth(a)}" stroke="#d79a34" stroke-width="2.200" fill="none"/>` + oars;
  s += [0, 1, 2, 3].map(i => { const x = 358 + i * 11; return `<circle cx="${x}" cy="${f(top(x) + 6)}" r="2.200" fill="#f3cd7c"/>`; }).join('') + `<path d="M402 ${f(top(402))}q7-9 3-17q-9 4-8 14z" fill="#e0a645"/>`;
  return [`<svg xmlns="http://www.w3.org/2000/svg" width="1260" height="510" viewBox="0 0 ${W} ${H}">${s}</svg>`];
}

// ---- opening: kasavu curtains tied back on a wedding mandapam; the middle is see-through ----
function bananaLeaf(x, y, L, rot, a, b) {
  let v = ''; for (let i = 2; i < 15; i++) { const t = i / 15, w = L * .135 * Math.sin(Math.PI * Math.min(1, t * 1.05)) ; v += `M0 ${f(-L * t)}L${f(-w)} ${f(-L * t - L * .05)}M0 ${f(-L * t)}L${f(w)} ${f(-L * t - L * .05)}`; }
  return `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M0 0C${f(-L * .19)} ${f(-L * .22)} ${f(-L * .19)} ${f(-L * .78)} 0 ${-L}Z" fill="${a}"/><path d="M0 0C${f(L * .19)} ${f(-L * .22)} ${f(L * .19)} ${f(-L * .78)} 0 ${-L}Z" fill="${b}"/><path d="${v}" stroke="#12353a" stroke-opacity=".35" stroke-width=".9" fill="none"/><path d="M0 4L0 ${f(-L * .97)}" stroke="#cfe0a0" stroke-width="2.2" stroke-linecap="round"/></g>`;
}
function hangingLamp(x, y0, y) {
  let c = ''; for (let k = y0; k < y - 14; k += 6) c += `<ellipse cx="${x}" cy="${k}" rx="1.7" ry="3.1" fill="none" stroke="#c98a2e" stroke-width="1.3"/>`;
  return c + `<circle cx="${x}" cy="${y + 12}" r="36" fill="url(#fl)"/><g transform="translate(${x} ${y})"><path d="M0-18C3-13 9-9 10-3L-10-3C-9-9-3-13 0-18Z" fill="url(#gold)"/><path d="M-9-3L-15 20M9-3L15 20" stroke="#c98a2e" stroke-width="1.6"/><path d="M0 17C-5 13-3 5 0-1C3 5 5 13 0 17Z" fill="#ffb03a"/><path d="M0 16C-2.500 13-1.500 9 0 5C1.500 9 2.500 13 0 16Z" fill="#fff6cf"/><path d="M-20 18L20 18C18 29 9 34 4 35L3 40L0 46L-3 40L-4 35C-9 34-18 29-20 18Z" fill="url(#gold)"/><path d="M-20 18.500Q0 23 20 18.500" stroke="#6b3f0c" stroke-opacity=".5" fill="none"/></g>`;
}
function sceneGate() {
  const W = 472, H = 844, r = rng(77);
  const K = [[-10, 236], [62, 236], [90, 228], [120, 205], [155, 168], [200, 138], [260, 118], [330, 106], [400, 98], [440, 95], [480, 100], [560, 112], [660, 119], [760, 123], [860, 125]];
  const inner = y => { let i = 1; while (i < K.length - 2 && K[i + 1][0] < y) i++; const [a, b, c, d] = [K[i - 1], K[i], K[i + 1], K[Math.min(i + 2, K.length - 1)]], t = (y - b[0]) / (c[0] - b[0]), m1 = (c[1] - a[1]) / (c[0] - a[0]) * (c[0] - b[0]), m2 = (d[1] - b[1]) / ((d[0] - b[0]) || 1) * (c[0] - b[0]); return (2 * t ** 3 - 3 * t ** 2 + 1) * b[1] + (t ** 3 - 2 * t ** 2 + t) * m1 + (-2 * t ** 3 + 3 * t ** 2) * c[1] + (t ** 3 - t ** 2) * m2; };
  const outer = y => -14 + 12 * Math.exp(-(((y - 440) / 70) ** 2));
  const at = (t, y) => outer(y) + (inner(y) - outer(y)) * t, ys = []; for (let y = 40; y <= 850; y += 9) ys.push(y);
  const strip = (a, b, c) => `<polygon points="${pts([...ys.map(y => [at(a, y), y]), ...ys.map(y => [at(b, y), y]).reverse()])}" fill="${c}" stroke="${c}" stroke-width=".5"/>`;
  let c = `<path d="M${ys.map(y => f(at(1, y) + 5) + ' ' + (y + 4)).join('L')}L-20 850L-20 40Z" fill="#1c1440" opacity=".5" filter="url(#sh)"/>`;
  const N = 54; for (let i = 0; i < N; i++) { const t = i / N * .82, w = .5 + .5 * Math.sin(i / N * Math.PI * 2 * 6.5); c += strip(t, (i + 1.1) / N * .82, mix('#fffaf0', '#d8c39c', w ** 1.7)); }
  c += strip(.82, .835, '#c9461a') + ['#a8701f', '#c98a2e', '#e9bd66', '#ffe9ae', '#f3cd7c', '#d39a3c', '#b97a26'].map((q, i) => strip(.835 + i * .0172, .835 + (i + 1.05) * .0172, q)).join('') + strip(.955, .968, '#c9461a') + strip(.968, 1, '#e9bd66');
  for (let y = 66; y < 846; y += 15) { if (Math.abs(y - 440) < 20) continue; const x = at(.895, y), w = (inner(y) - outer(y)) * .042, d = Math.atan2(inner(y + 6) - inner(y - 6), 12) * -57.3; c += `<path transform="translate(${f(x)} ${y}) rotate(${f(d)})" d="M0-5.500L${f(w)} 0L0 5.500L${f(-w)} 0Z" fill="none" stroke="#7a4d14" stroke-width="1.200"/>`; }
  for (let y = 100; y < 840; y += 46) for (const [t, o] of [[.2, 0], [.42, 23], [.64, 0]]) { const x = at(t, y + o), k = (inner(y + o) - outer(y + o)) / 130; if (Math.abs(y + o - 440) > 44) c += `<path transform="translate(${f(x)} ${y + o}) scale(${f(Math.min(1, k))} 1)" d="M0-7C4-2 4 2 0 5.500C-4 2-4-2 0-7ZM-7 0C-3 0-1 2 0 5.500C-4 5-6.500 3-7 0ZM7 0C3 0 1 2 0 5.500C4 5 6.500 3 7 0Z" fill="#c08a35"/>`; }
  c += `<path d="M${f(outer(440) - 6)} 428Q52 446 ${f(inner(440) + 3)} 431L${f(inner(440) + 4)} 447Q52 463 ${f(outer(440) - 6)} 445Z" fill="url(#gold)" stroke="#7a4d14" stroke-width=".8"/><path d="M${f(outer(440) - 4)} 436Q52 454 ${f(inner(440) + 2)} 439" stroke="#c9461a" stroke-width="2.400" fill="none"/>`;
  c += `<path d="M88 448L88 474" stroke="#d39a3c" stroke-width="2.200"/><path d="M83 474L93 474L96 502L80 502Z" fill="url(#gold)"/><path d="M82.500 480L93.500 480" stroke="#c9461a" stroke-width="2.500"/>`;
  const side = c, flip = g => `<g transform="translate(${W} 0) scale(-1 1)">${g}</g>`;
  let s = side + flip(side) + bouquet(r, 90, 440, 17, 11, 8, .72) + bouquet(r, W - 90, 440, 17, 11, 8, .72);
  s += hangingLamp(132, 40, 158) + hangingLamp(W - 132, 40, 158);
  // valance and garlands
  const n = 6, w = W / n; let v = 'M0-5L0 46', e = 'M0 46'; for (let i = 0; i < n; i++) { v += `Q${f((i + .5) * w)} 78 ${f((i + 1) * w)} 46`; e += `Q${f((i + .5) * w)} 78 ${f((i + 1) * w)} 46`; } v += `L${W}-5Z`;
  s += `<path d="${v}" transform="translate(0 6)" fill="#1c1440" opacity=".4" filter="url(#sh)"/>`;
  for (let i = 0; i < n; i++) s += string([i * w, 48], [(i + 1) * w, 48], 31, 21, r, .44);
  s += `<path d="${v}" fill="#fbf2df"/>`; for (let i = 0; i < 48; i++) s += `<path d="M${f(i * W / 48 + 5)}-5Q${f(i * W / 48 + 3)} 26 ${f(i * W / 48 + 5)} 56" stroke="#c9ae7c" stroke-width="3" opacity="${i % 2 ? .22 : .4}" fill="none" clip-path="url(#val)"/>`;
  s += `<path d="${e}" stroke="#c9461a" stroke-width="13" fill="none"/><path d="${e}" stroke="#a8701f" stroke-width="10" fill="none"/><path d="${e}" stroke="#f3cd7c" stroke-width="7" fill="none"/><path d="${e}" stroke="#8a5512" stroke-width="3" stroke-dasharray=".1 7" stroke-linecap="round" fill="none"/>`;
  s += `<rect y="-2" width="${W}" height="15" fill="url(#rod)"/><path d="M0 14.500H${W}" stroke="#c9461a" stroke-width="2.400"/>`;
  for (let i = 0; i <= n; i++) { const long = i === 2 || i === 4 ? 26 : i === 3 ? 38 : 60; s += string([i * w, 44], [i * w, 44 + long], 0, Math.round(long / 5.400), r, .44) + flower(i * w, 50 + long, .8, 20, '#ee7440', '#ffd98a', '#b8431a') + flower(i * w, 42, .95, 8, '#ee7440', '#ffd98a', '#b8431a'); }
  // floor, leaves, lamps, flowers
  const lv = bananaLeaf(64, 806, 262, -9, '#3f7d5c', '#2a5f50') + bananaLeaf(58, 812, 215, -30, '#2f6350', '#1f4a4a') + bananaLeaf(78, 812, 190, 13, '#4c8a62', '#2f6350'); s += lv + flip(lv);
  s += `<path d="M-5 800Q${W / 2} 782 ${W + 5} 800L${W + 5} 850L-5 850Z" fill="#2d2a5e"/><path d="M-5 800Q${W / 2} 782 ${W + 5} 800" stroke="#f3cd7c" stroke-width="2.600" fill="none"/><path d="M-5 822Q${W / 2} 806 ${W + 5} 822L${W + 5} 850L-5 850Z" fill="#191f49"/><path d="M-5 822Q${W / 2} 806 ${W + 5} 822" stroke="#c98a2e" stroke-width="2" fill="none"/>`;
  s += lamp(112, 612, 204) + lamp(W - 112, 612, 204) + bouquet(r, 60, 830, 62, 26, 22, .86) + bouquet(r, W - 60, 830, 62, 26, 22, .86);
  const defs = `<defs>${GOLD}<radialGradient id="fl"><stop offset="0" stop-color="#fff0b0" stop-opacity=".9"/><stop offset="1" stop-color="#ffb84a" stop-opacity="0"/></radialGradient><linearGradient id="rod" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9ae"/><stop offset=".55" stop-color="#c98a2e"/><stop offset="1" stop-color="#7a4d14"/></linearGradient><filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter><clipPath id="val"><path d="${v}"/></clipPath></defs>`;
  return [`<svg xmlns="http://www.w3.org/2000/svg" width="1416" height="2532" viewBox="0 0 ${W} ${H}">${defs}${s}</svg>`];
}

// jasmine garland, repeats sideways
function sceneGarland() {
  const r = rng(12); let g = '';
  for (const x of [0, 130, 260]) g += string([x, 7], [x + 130, 7], 30, 26, r, .46);
  for (const x of [0, 130, 260]) g += string([x, 7], [x, 66], 0, 10, r, .46) + flower(x, 74, .82, 10, '#ee7440', '#ffd98a', '#b8431a');
  return [`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1170" height="258" viewBox="0 0 390 86"><g id="g">${g}</g><g transform="translate(390 0)">${g}</g><g transform="translate(-390 0)">${g}</g></svg>`];
}

const ALL = { gate: ['gate', sceneGate, 84], garland: ['garland', sceneGarland, 88],  back: ['hills-back', () => sceneHills(false), 84], hills: ['hills-front', () => sceneHills(true), 86], lamp: ['wedding', sceneLamp, 86], backwater: ['reception', sceneBackwater, 86], boat: ['boat', sceneBoat, 88] };
const pick = process.argv.slice(2);
await Promise.all(Object.entries(ALL).filter(([k]) => !pick.length || pick.includes(k)).map(async ([, [name, draw, q]]) => {
  const i = await sharp(Buffer.from(draw()[0])).webp({ quality: q, alphaQuality: 92 }).toFile(OUT + name + '.webp');
  console.log(name, i.width + 'x' + i.height, Math.round(i.size / 1024) + ' KB');
}));
