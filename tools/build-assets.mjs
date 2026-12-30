// Cuts the video's layers down to phone size: trims empty edges, shrinks, saves to ../assets/art and writes ../src/art.json
// Run from this folder: node build-assets.mjs "<path to invi video>"     (needs: npm i sharp)
// The Tirupati, thaali and garland pictures are made by cut-photos.mjs instead.
import sharp from 'sharp'; import fs from 'fs'; import { fileURLToPath } from 'url';
const V = process.argv[2], out = fileURLToPath(new URL('../assets/art/', import.meta.url)), json = fileURLToPath(new URL('../src/art.json', import.meta.url));
// name: [layer, scale, quality, [crop x, y, w, h] or 1 = trim automatically]
const L = { court: ['nCourt', .7, 80], hall: ['bGanesha', .7, 78], arch: ['bSave', .55, 76], water: ['bHands', .56, 76],
  groom: ['nGroom', .6, 88, 1], bride: ['nBride', .58, 88, 1], couple: ['nCouple', .62, 88, 1],
  close: ['pSave', .62, 88, [286, 1095, 1575, 2150]], lotusa: ['pLotusA', .8, 84, 1], lotusb: ['pLotusB', .8, 84, 1],
  bowll: ['nBowll', .66, 84, 1], bowlr: ['nBowlr', .66, 84, 1], bell: ['pBell', .8, 86, 1], string1: ['nString1', .72, 84, 1], string2: ['nString2', .72, 84, 1], string3: ['nString3', .72, 84, 1], marigold: ['pString', 1, 84, 1],
  lamp: ['pLampR', 1, 88, 1], wingl: ['nWingL', .3, 88, [0, 0, 750, 1019]], wingr: ['nWingR', .3, 88, [0, 0, 750, 1019]], body: ['nFly', .3, 88, [0, 0, 750, 1019]], shadow: ['nShadow', .4, 70], logo: ['nLogo', .26, 90] };
const table = fs.existsSync(json) ? JSON.parse(fs.readFileSync(json, 'utf8')) : {}; let sum = 0;
await Promise.all(Object.entries(L).map(async ([name, [src, k, q, cut]]) => {
  const png = await sharp(`${V}/layers/${src}.webp`).png().toBuffer(), m = await sharp(png).metadata(); let box = [0, 0, m.width, m.height];
  if (Array.isArray(cut)) box = cut; else if (cut) { const { info } = await sharp(png).trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 6 }).toBuffer({ resolveWithObject: true }); box = [-info.trimOffsetLeft, -info.trimOffsetTop, info.width, info.height].map(v => Math.max(0, v)); }
  const [left, top, width, height] = box, r = await sharp(png).extract({ left, top, width, height }).resize(Math.round(width * k)).webp({ quality: q, alphaQuality: 90, effort: 6 }).toFile(`${out}${name}.webp`); sum += r.size;
  const f = v => +v.toFixed(5); table[name] = { k: f(m.height / m.width), box: [f(left / m.width), f(top / m.height), f(width / m.width), f(height / m.height)] }; // k: shape of the full layer; box: the part that was kept
}));
fs.writeFileSync(json, JSON.stringify(Object.fromEntries(Object.entries(table).sort()), null, 0).replace(/\},/g, '},\n') + '\n'); console.log(Object.keys(L).length, 'pictures,', Math.round(sum / 1024), 'KB');
