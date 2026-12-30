// The scenes of the invitation video. Positions are pixels on a 1080 x 1920 frame; z is depth (minus = further away).
// from: where the camera starts (x, y it looks at, zoom, roll). via: how the camera travels into the scene (x: sideways, zoom: pushes through).
// steady: no close-up; the scene starts at this size (1 = full) and comes forward a little while the doorway passes.
// side: spreads outwards on wide screens; hanging things (ay: 0) stay attached to the top of the screen. The words are in index.html.
const flank = (o, dx) => [{ ...o, side: 1 }, { ...o, side: 1, x: 1080 - o.x + (dx || 0), flip: !o.flip, sway: o.sway && -o.sway, phase: (o.phase || 0) + 1.7 }];
const back = (art, flip) => ({ art, x: 540, y: 960, w: 1700, z: -500, flip, wide: 1 });
// a figure cut from its picture: k = size (1 = as large as in the picture), x and y = where the picture's bottom middle lands
const figure = (art, k, x, y, more) => ({ art, x, y: y + 288 * k, w: 1404 * k, z: 0, ay: 1, ...more });
// a picture cut with tools/cut-photos.mjs: w = width of the whole picture, mid = middle of the people in it (0..1), end = where they end (0..1); x and y = where that point lands
const person = (art, w, k, mid, end, x, y, more) => ({ art, x: x + (.5 - mid) * w, y: y + (1 - end) * w * k, w, z: 0, ay: 1, ...more });
const shadow = (x, y, w) => ({ art: 'shadow', x, y, w, z: -10 });
const garland = y2 => [...flank({ art: 'string1', x: 48, y: -30, w: 74, z: 200, ay: 0, sway: .022 }), ...flank({ art: 'string2', x: 160, y: y2, w: 70, z: 110, ay: 0, sway: .028, phase: 1 }), ...flank({ art: 'string3', x: 255, y: -30, w: 56, z: 40, ay: 0, sway: .034, phase: 2 })];
const bowls = (y = 1935, z = 300) => [{ art: 'bowll', x: -69, y, w: 737, z, ay: 1, side: 1 }, { art: 'bowlr', x: 1149, y, w: 725, z, ay: 1, side: 1 }];
const lampLight = x => ({ glow: '#ffa040', x, y: 890, w: 420, z: -480, a: .5, flicker: 1 });

export default [
  { from: { x: 540, y: 960, zoom: 1, roll: 0, steady: .88 }, thaali: { at: .55, meet: 3.1, x: 540, y: 1616, size: 1.1 }, layers: [ // 0: Lord Venkateswara of Tirupati
    back('hall'), { glow: '#ffb648', x: 540, y: 900, w: 1250, z: -300, a: .32 }, person('tirupati', 859, 1.5, .5, .974, 540, 1800),
    ...flank({ glow: '#ffb03a', x: 325, y: 1385, w: 260, z: 20, a: .5, flicker: 1 }).map(o => ({ ...o, side: 0 })), ...flank({ art: 'diya', x: 146, y: 1822, w: 158, z: 40, ay: 1 }).map(o => ({ ...o, side: 0 })), ...flank({ glow: '#ffb03a', x: 146, y: 1718, w: 320, z: 45, a: .5, flicker: 1 }).map(o => ({ ...o, side: 0 })),
    ...flank({ art: 'marigold', x: 40, y: -60, w: 92, z: 200, ay: 0, sway: .03 }) ] },
  { from: { x: 580, y: 960, zoom: 2.4, roll: .26 }, via: { x: 1.05 }, edges: 1, swirl: { at: .9, dur: 3.2, x: 540, under: 3.5, over: 4.5 }, layers: [ // 1: the groom
    back('court', true), lampLight(874), { glow: '#ffb060', x: 540, y: 1100, w: 1300, z: -200, a: .16 }, shadow(540, 1690, 960),
    { art: 'groom', x: 540, y: 1735, w: 660, z: 0, ay: 1, breathe: .003, lean: .003 },
    ...flank({ art: 'bell', x: 105, y: -130, w: 165, z: 220, ay: 0, sway: .05 }), ...flank({ art: 'bell', x: 255, y: -80, w: 120, z: 60, ay: 0, sway: .04, phase: 1 }), ...bowls() ] },
  { from: { x: 520, y: 960, zoom: 2.4, roll: -.26 }, via: { x: -1.05 }, edges: 1, // 2: the bride
    fly: { at: .7, paths: [ // each point is [x, y, depth]; rest: hover or sit at the last point
      { start: 0, dur: 2.7, size: 98, order: 3.5, rest: 'hover', face: .45, pts: [[-140, 1240, 60], [120, 1010, 60], [330, 800, 40], [560, 1010, -60], [800, 1000, 0], [885, 800, 40], [800, 730, 60]] },
      { start: .35, dur: 2.6, size: 92, order: 12.5, rest: 'sit', face: -.3, pts: [[1220, 1300, 320], [960, 1180, 320], [800, 1390, 320], [520, 1560, 320], [280, 1330, 310], [150, 1472, 305]] },
      { start: .9, dur: 3.6, size: 74, order: 12.5, pts: [[-120, 1700, 200], [160, 1240, 180], [420, 1500, 180], [900, 1420, 160], [960, 1050, 120], [1240, 760, 100]] },
      { start: .2, dur: 5, size: 60, order: 2.5, pts: [[1180, 700, -300], [900, 900, -300], [760, 780, -320], [250, 720, -320], [120, 950, -320], [-160, 700, -320]] }] }, layers: [
    back('court'), lampLight(206), { glow: '#ffb060', x: 540, y: 1100, w: 1300, z: -200, a: .16 }, shadow(540, 1690, 980),
    { art: 'bride', x: 540, y: 1735, w: 700, z: 0, ay: 1, breathe: .003, lean: .003 }, ...garland(-440), ...bowls() ] },
  { from: { x: 560, y: 900, zoom: 1.01, roll: -.06 }, via: { zoom: 1 }, edges: 1, threads: { at: 2.1, dur: 1.9, from: 1840, ring: [695, 1639], under: 3.5, over: 5.5 }, layers: [ // 3: the date, over the lotus pond
    { art: 'water', x: 540, y: 960, w: 1720, z: -400, wide: 1, water: 1 }, { glow: '#2fb39a', x: 540, y: 700, w: 1700, z: -380, a: .16 },
    { art: 'lotusa', x: 150, y: 90, w: 620, z: -120, bob: 6, sway: .015, side: 3, top: 1 }, { art: 'lotusb', x: 960, y: 145, w: 600, z: -60, bob: 7, sway: .02, side: 3, top: 1 },
    person('thaali', 1260, .66667, .496, 1, 540, 1960, { rise: [.4, 1.7, 420], foot: 1 }), { glow: '#ffdf9a', x: 695, y: 1639, w: 110, z: 60, a: .32, flicker: 1, rise: [.4, 1.7, 420], foot: 1 } ] },
  { from: { x: 540, y: 1000, zoom: 1.01, roll: .05 }, via: { zoom: 1 }, edges: 1, layers: [ // 4: the wedding venue
    back('court'), lampLight(206), { glow: '#ffb060', x: 540, y: 1200, w: 1400, z: -200, a: .16 }, ...flank(shadow(105, 1690, 330)), shadow(540, 1722, 620),
    ...flank({ art: 'lamp', x: 105, y: 1700, w: 205, z: -80, ay: 1 }), ...flank({ glow: '#ffb03a', x: 105, y: 1235, w: 360, z: -70, a: .55, flicker: 1 }),
    person('garland', 696, 1.5, .5425, .978, 540, 1742, { breathe: .003, lean: .003 }),
    ...flank({ art: 'string1', x: 48, y: -290, w: 74, z: 200, ay: 0, sway: .022 }), ...flank({ art: 'string2', x: 150, y: -420, w: 70, z: 110, ay: 0, sway: .028, phase: 1 }) ] },
  { from: { x: 560, y: 1100, zoom: 2.2, roll: .16 }, via: { x: 1.05 }, edges: 1, layers: [ // 5: the reception
    back('arch'), { glow: '#ffb45a', x: 540, y: 1000, w: 1500, z: -300, a: .3 }, ...flank({ glow: '#ff9a3a', x: 90, y: 760, w: 300, z: -200, a: .35, flicker: 1 }),
    figure('close', .8, 527, 2030, { foot: 1, breathe: .003, lean: .003 }), ...flank({ art: 'marigold', x: 40, y: -60, w: 92, z: 200, ay: 0, sway: .03 }), ...flank({ art: 'marigold', x: 138, y: -500, w: 74, z: 90, ay: 0, sway: .035, phase: 1 }) ] },
  { from: { x: 520, y: 1080, zoom: 2.3, roll: -.16 }, via: { x: -1.05 }, edges: 1, layers: [ // 6: save the date
    back('court', true), lampLight(874), { glow: '#ffc070', x: 540, y: 1150, w: 1300, z: -200, a: .28 }, shadow(540, 1612, 1160),
    { art: 'couple', x: 540, y: 1660, w: 820, z: 0, ay: 1, breathe: .003, lean: .003 }, ...garland(-30), ...bowls(2060, 380) ] },
  { from: { x: 540, y: 960, zoom: 1.01, roll: 0 }, via: { zoom: 1 }, edges: 1, tall: 1, layers: [ // 7: the lotus pond behind the rest of the page; the camera moves down it while the page is scrolled
    { art: 'water', x: 540, y: 960, w: 1720, z: -400, wide: 1, water: 1 }, { glow: '#2fb39a', x: 540, y: 900, w: 1900, z: -380, a: .16 },
    ...[[190, 250, 620], [900, 900, 560], [170, 1560, 600], [910, 2050, 620], [180, 2560, 560], [890, 3000, 600]].map(([x, y, w], i) => ({ art: 'lotusa', x, y, w, z: i % 2 ? -60 : -200, bob: 6 + i % 3, sway: .016, phase: i * 2, side: 3, flip: x > 540 })) ] },
];
