// The page around the 3D stage: words, music, opening tap, scrolling, countdown and wishes.
const MUHURTHAM = '2027-01-31T11:09:00+05:30';
const WISHES = 'https://yaseen-jumana-wedding-default-rtdb.firebaseio.com/grandlia-jaganlal-anju-v1/wishes';
const LAST = 7, STAY = [8.5, 6.6, 6.8, 7.6, 6.6, 6.2, 7.2]; // the seventh scene is the pond behind the page; seconds the slow tour rests on each scene

const $ = id => document.getElementById(id), root = document.documentElement, all = (q, e = document) => [...e.querySelectorAll(q)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, stageEl = $('stage'), cover = $('cover'), coverMv = cover.querySelector('.mv'), scenes = all('#stage .sc');
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; scrollTo(0, 0);

/* ---- gold lettering, drawn like in the video: dark raised rim, bright upper-left edge, shaded lower-right edge, polished face ---- */
function leaf(text, family, size, max) {
  const cv = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.ceil(w), height: Math.ceil(h) }), m = cv(8, 8).getContext('2d'), K = Math.min(devicePixelRatio || 1, 3); m.font = `100px ${family}`; const wide = m.measureText(text).width / 100; if (!wide || m.measureText(text).actualBoundingBoxAscent === undefined) return null; if (max && wide * size > max) size = max / wide;
  const w = wide * size, pad = size * .3 + 4, c = cv((w + 2 * pad) * K, size * 1.7 * K), x = c.getContext('2d'), s = size * K, px = pad * K, py = c.height / 2, font = `${s}px ${family}`, fat = s * .016, e = s * .0075; x.font = font; x.textBaseline = 'middle'; x.lineJoin = 'round';
  const sheet = f => { const k = cv(c.width, c.height), y = k.getContext('2d'); y.font = font; y.textBaseline = 'middle'; y.lineJoin = 'round'; f(y); return k; }, letters = (y, dx, dy, lw = fat) => { y.fillText(text, px + dx, py + dy); y.lineWidth = lw; y.strokeText(text, px + dx, py + dy); };
  const g = x.createLinearGradient(0, py - s * .42, s * .12, py + s * .42); [[0, '#fff8d8'], [.24, '#ffe6a0'], [.42, '#eebb57'], [.5, '#fff6cf'], [.6, '#fbd988'], [.8, '#dda040'], [1, '#fbe3a0']].forEach(v => g.addColorStop(...v));
  const shape = sheet(y => letters(y, 0, 0)), face = sheet(y => { y.fillStyle = y.strokeStyle = g; letters(y, 0, 0); y.globalCompositeOperation = 'destination-in'; for (const d of [e, -e]) y.drawImage(shape, d, d); });
  const metal = sheet(y => { y.fillStyle = y.strokeStyle = '#fffbe2'; letters(y, 0, 0); y.globalCompositeOperation = 'source-atop'; y.fillStyle = y.strokeStyle = '#9a5a14'; letters(y, e, e); y.drawImage(face, 0, 0); });
  x.fillStyle = x.strokeStyle = '#2a1104'; x.shadowColor = 'rgba(255,170,60,.38)'; x.shadowBlur = s * .16; letters(x, 0, 0); x.shadowColor = 'rgba(12,3,0,.85)'; x.shadowBlur = s * .05; x.shadowOffsetY = s * .025; letters(x, 0, 0, fat * 2.2); x.shadowColor = 'transparent'; letters(x, e * .7, e * 1.1, fat * 1.7); x.drawImage(metal, 0, 0);
  c.style.width = c.width / K + 'px'; c.style.height = c.height / K + 'px'; c.setAttribute('aria-hidden', 'true'); return { c, w };
}
let f = 0, drawnAt = 0;
function fit() { // size of one design pixel on this screen
  const h = stageEl.clientHeight || innerHeight, w = root.clientWidth; f = Math.min(h / 1920, w / 960); root.style.setProperty('--f', f + 'px'); root.style.setProperty('--lift', Math.min(110, (h / f - 1920) * .38) * f + 'px');
  if (Math.abs(f / drawnAt - 1) > .04 || !drawnAt) { drawnAt = f; gild(); } }
function gild() { for (const el of all('.g')) { const text = el.dataset.t || (el.dataset.t = el.textContent.trim()), over = el.classList.contains('t'), fam = el.classList.contains('name') ? 'Name' : 'Script', n = +el.dataset.s; el.style.setProperty('--gs', n);
  try { const r = leaf(text, fam, over ? n * f : Math.min(n * 30, innerWidth * .155 * n / 1.9), over ? el.dataset.m * f : root.clientWidth * .9); if (!r) continue; const sr = document.createElement('span'); sr.className = 'vh'; sr.textContent = text; el.replaceChildren(sr, r.c); el.classList.add('drawn'); const half = r.w / 2; el.style.setProperty('--x0', `calc(50% - ${half}px)`); el.style.setProperty('--x1', `calc(50% + ${half}px)`); if (!over) el.style.minHeight = parseFloat(r.c.style.height) * .86 + 'px'; } catch (e) { /* plain gold text stays */ } } }
fit(); if (document.fonts && document.fonts.load) Promise.all(['Script', 'Name'].map(n => document.fonts.load(`80px ${n}`, 'Ab0'))).then(gild, () => { });
let rs, sizing = false; addEventListener('resize', () => { sizing = true; clearTimeout(rs); rs = setTimeout(() => { fit(); sizing = false; if (opened && cur < LAST && !tc && !moving) scrollTo(0, cur * H()); sync(); }, 140); });

/* ---- music: starts with the opening tap, rests while the page is hidden ---- */
const song = $('song'), mb = $('music'); let wanted = false; song.volume = .6;
const play = () => { const p = song.play(); if (p && p.catch) p.catch(() => { }); }, label = () => { mb.classList.toggle('on', !song.paused); mb.setAttribute('aria-label', song.paused ? 'Play music' : 'Pause music'); };
song.addEventListener('play', label); song.addEventListener('pause', label); mb.addEventListener('click', () => { wanted = song.paused; if (wanted) play(); else song.pause(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) song.pause(); else if (wanted) play(); }); addEventListener('pagehide', () => song.pause());

/* ---- scenes: scrolling picks the scene, the stage plays the change ---- */
let st = null, flat = false, opened = false, cur = 0, shownSc = -1, low = 0, peak = 0;
function show(i, from) { if (shownSc === i) return; const old = scenes[shownSc], now = scenes[i]; if (old) { old.classList.add('off'); clearTimeout(old.x); old.x = setTimeout(() => old.classList.remove('on', 'off'), 300); } if (now) { clearTimeout(now.x); now.classList.remove('on', 'off'); void now.offsetWidth; now.classList.add('on'); } shownSc = i; if (flat) all('.still').forEach(s => s.classList.toggle('on', +s.dataset.i === i)); }
const mv = scenes.map(s => s.querySelector('.mv')), css = m => `matrix(${m.map(v => v.toFixed(5)).join()})`, place = (i, m, gate) => { if (mv[i]) mv[i].style.transform = css(m); if (gate && coverMv.isConnected) coverMv.style.transform = css(gate); };
function sync() { if (!opened || sizing) return; const h = stageEl.clientHeight || innerHeight, y = scrollY / h; d = y - cur; let i = cur; low = Math.min(low, y); peak = Math.max(peak, y); // changes early, in the direction of travel
  if (Math.abs(d) >= 1) i = Math.round(y); else if (d > .28 && y > low + .06) i++; else if (d < -.28 && y < peak - .06) i--; i = Math.max(0, Math.min(LAST, i)); if (i !== cur) { cur = i; low = peak = y; if (flat) show(i); else st.go(i); }
  if (st) { st.nudge(i < LAST ? y - i : 0); const end = root.scrollHeight - innerHeight - LAST * h; st.page(Math.max(0, Math.min(1, (scrollY - LAST * h) / Math.max(1, end))) * Math.min(1, end / (1.5 * h))); } }
let anim = 0, moving = false, touring = false, rest = 0, tc = null;
const H = () => stageEl.clientHeight || innerHeight, halt = () => { cancelAnimationFrame(anim); moving = false; };
function glide(to, ms, soft, then) { halt(); moving = true; const from = scrollY, t0 = performance.now(), step = t => { const p = Math.min(1, Math.max(0, (t - t0) / ms)), e = soft ? (p < .5 ? 4 * p * p * p : 1 - (2 - 2 * p) ** 3 / 2) : 1 - (1 - p) ** 3; scrollTo(0, from + (to - from) * e); if (p < 1) anim = requestAnimationFrame(step); else { moving = false; if (then) then(); } }; anim = requestAnimationFrame(step); }
const goTo = i => glide(Math.max(0, Math.min(LAST, i)) * H(), still ? 1 : 560);
addEventListener('scroll', () => { sync(); clearTimeout(rest); if (!moving && !touring && !tc) rest = setTimeout(() => { const y = scrollY / H(); if (opened && !moving && y < LAST - .01 && Math.abs(y - cur) > .01) goTo(cur); }, 170); }, { passive: true });
/* one swipe, one wheel turn or one key = one scene; below the scenes the page scrolls as usual */
for (const box of [$('story'), $('wishes')]) {
  box.addEventListener('touchstart', e => { tc = null; if (!opened || e.touches.length > 1) return; const y = scrollY / H(), t = e.touches[0]; if (y > LAST + .02 || /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return; tc = { y: t.clientY, at: e.timeStamp, top: scrollY, base: Math.round(y), story: y < LAST - .01, on: null, d: 0 }; if (tc.story) halt(); }, { passive: true });
  box.addEventListener('touchmove', e => { if (!tc) return; if (e.touches.length > 1) { tc = null; return; } const d = tc.y - e.touches[0].clientY; if (tc.on === null && d) tc.on = tc.story || d < 0; if (!tc.on) return; if (e.cancelable) e.preventDefault(); tc.d = d; const h = H(); scrollTo(0, Math.max((tc.base - 1) * h, Math.min((tc.base + 1) * h, tc.top + d))); }, { passive: false });
  const up = e => { if (tc && tc.on) { const far = Math.abs(tc.d) > H() * .09 || (Math.abs(tc.d) > 22 && Math.abs(tc.d) / Math.max(1, e.timeStamp - tc.at) > .3); goTo(tc.base + (far ? Math.sign(tc.d) : 0)); } else if (tc && tc.story && Math.abs(scrollY / H() - cur) > .01) goTo(cur); tc = null; }; box.addEventListener('touchend', up); box.addEventListener('touchcancel', up);
  let last = 0, lock = 0; box.addEventListener('wheel', e => { if (!opened || e.ctrlKey) return; const y = scrollY / H(), now = performance.now(), fresh = now - last > 160; last = now; const mine = y < LAST - .01 || (y <= LAST + .02 && e.deltaY < 0); if (!mine) { if (moving || now < lock) e.preventDefault(); return; } e.preventDefault(); if (moving || now < lock || Math.abs(e.deltaY) < 4 || !(fresh || Math.abs(e.deltaY) >= 100 || e.deltaMode)) return; lock = now + 800; goTo(Math.round(y) + Math.sign(e.deltaY)); }, { passive: false });
}
addEventListener('keydown', e => { const tag = e.target.tagName; if (!opened || e.altKey || e.ctrlKey || e.metaKey || /^(INPUT|TEXTAREA)$/.test(tag) || (e.key === ' ' && /^(A|BUTTON)$/.test(tag))) return; const dir = ['ArrowDown', 'PageDown', ' '].includes(e.key) ? (e.shiftKey ? -1 : 1) : ['ArrowUp', 'PageUp'].includes(e.key) ? -1 : 0, y = scrollY / H(); if (!dir || (dir > 0 ? y > LAST - .01 : y > LAST + .02)) return; e.preventDefault(); if (!moving) goTo(Math.round(y) + dir); });
document.addEventListener('focusin', e => { const s = e.target.closest && e.target.closest('#stage .sc'); if (s && +s.dataset.i !== cur) scrollTo(0, s.dataset.i * stageEl.clientHeight); });

/* ---- 3D, or still pictures when this phone or browser cannot show it ---- */
cover.classList.add('wait'); let go3; const three = new Promise(r => { go3 = r; });
function flatten() { if (flat) return; flat = true; if (st) { st.stop(); st = null; } root.classList.remove('live'); root.classList.add('flat'); const box = $('stills'); for (let i = LAST; i >= 0; i--) { const m = new Image(); m.className = 'still'; m.dataset.i = i; m.alt = ''; m.src = `assets/still/${i}.webp`; box.prepend(m); } [...mv, coverMv].forEach(s => { s.style.transform = ''; }); if (opened) { shownSc = -1; show(cur); box.lastElementChild.classList.remove('on'); } cover.classList.remove('wait'); go3(); }
const can3d = () => { try { const g = document.createElement('canvas').getContext('webgl2'); if (!g) return false; const x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); return true; } catch (e) { return false; } };
(async () => { try { if (!can3d()) throw new Error('no 3D here'); const { default: make } = await import(new URL('stage.js', document.baseURI).href); st = make($('gl'), stageEl, { still, onScene: show, onPose: place }); st.lost(flatten); window.stage3d = st; await st.ready; if (flat) return; root.classList.add('live'); cover.classList.remove('wait'); go3(); } catch (e) { console.info('Still pictures are shown: ' + e.message); flatten(); } })();
setTimeout(() => { if (cover.classList.contains('wait') && cover.classList.contains('open')) flatten(); }, 20000);

/* ---- opening ---- */
cover.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
cover.addEventListener('click', async () => { if (cover.classList.contains('open')) return; cover.classList.add('open'); cover.blur(); mb.hidden = false; wanted = true; play(); await three;
  let wait = 0; if (flat) { all('.still[data-i="0"]').forEach(s => s.classList.add('on')); const d = $('stills').lastElementChild; d.classList.add('pass'); d.classList.remove('on'); wait = still ? .1 : 1.2; } else wait = st.open();
  setTimeout(() => { opened = true; root.classList.remove('covered'); if (shownSc < 0) show(0); sync(); tour(); }, wait * 1000); setTimeout(() => cover.remove(), 2600); });

/* ---- the slow tour: scene by scene, then down to the wishes; any touch stops it, it goes on after 10 quiet seconds ---- */
function tour() { if (still) return; const SPEED = 62, IDLE = 10000, EV = ['touchstart', 'touchmove', 'wheel', 'mousedown', 'keydown']; let raf = 0, timer = 0;
  const top = e => e.getBoundingClientRect().top + scrollY, rest0 = () => { cancelAnimationFrame(raf); raf = 0; clearTimeout(timer); if (touring && moving) halt(); touring = false; }, touched = () => { rest0(); timer = setTimeout(resume, IDLE); }, end = () => { rest0(); EV.forEach(e => removeEventListener(e, touched)); };
  const drift = () => { touring = true; let pos = scrollY, last = 0; const step = t => { pos += last ? Math.min(t - last, 50) * SPEED / 1000 : 0; last = t; const goal = top($('wishes')); if (pos >= goal) { scrollTo(0, goal); end(); return; } scrollTo(0, pos); raf = requestAnimationFrame(step); }; raf = requestAnimationFrame(step); };
  const next = () => { const h = stageEl.clientHeight, i = Math.round(scrollY / h); if (st && st.at !== cur) { timer = setTimeout(next, 300); return; } touring = true; if (i < LAST) glide((i + 1) * h, 1000, true, () => { touring = false; if (i + 1 < LAST) timer = setTimeout(next, STAY[i + 1] * 1000); else timer = setTimeout(drift, 4200); }); else drift(); };
  const resume = () => { const a = document.activeElement; if (a && /^(INPUT|TEXTAREA)$/.test(a.tagName)) { timer = setTimeout(resume, IDLE); return; } if (scrollY > top($('wishes')) - 10) { end(); return; } next(); };
  EV.forEach(e => addEventListener(e, touched, { passive: true })); timer = setTimeout(next, STAY[0] * 1000); }

/* ---- things on the page appear as they are reached ---- */
const rv = all('.rv'); if (!('IntersectionObserver' in window)) rv.forEach(e => e.classList.add('in')); else { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }); rv.forEach(e => io.observe(e)); }

/* ---- countdown ---- */
const T = Date.parse(MUHURTHAM), two = n => String(Math.floor(n)).padStart(2, '0');
const tick = () => { let s = Math.floor((T - Date.now()) / 1000); if (s < 0) { s = -s; $('cdT').textContent = 'Married for'; } $('d').textContent = Math.floor(s / 86400); $('h').textContent = two(s % 86400 / 3600); $('m').textContent = two(s % 3600 / 60); $('s').textContent = two(s % 60); }; tick(); setInterval(tick, 1000);

/* ---- wishes ---- */
let list = [], shown = 6, tt;
const toast = (m, err) => { const t = $('toast'); t.textContent = m; t.className = 'show' + (err ? ' err' : ''); clearTimeout(tt); tt = setTimeout(() => { t.className = err ? 'err' : ''; }, 3800); };
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const liked = k => { try { return localStorage.getItem('liked_' + k); } catch (e) { return null; } }, call = (path, opt) => fetch(WISHES + path, opt).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
function card(w) { const c = el('article', 'wish'), foot = el('div', 'f'), b = el('button', 'like' + (liked(w.key) ? ' on' : '')), n = el('span', '', w.likes || ''); b.type = 'button'; b.setAttribute('aria-label', 'Like the wish from ' + w.name);
  b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5C5 15.5 3 12 3 8.7 3 6 5 4 7.5 4 9.5 4 11.2 5.2 12 7 12.8 5.2 14.5 4 16.5 4 19 4 21 6 21 8.7 21 12 19 15.5 12 20.5Z"/></svg>'; b.append(n);
  b.addEventListener('click', () => { if (b.classList.contains('on')) return; b.classList.add('on'); n.textContent = ++w.likes; call('/' + encodeURIComponent(w.key) + '/likes.json', { method: 'PUT', body: '{".sv":{"increment":1}}' }).then(() => { try { localStorage.setItem('liked_' + w.key, '1'); } catch (e) { } }).catch(() => { b.classList.remove('on'); n.textContent = --w.likes || ''; toast('Could not save your like. Please try again.', true); }); });
  foot.append(el('span', '', w.time), b); c.append(el('p', 'm', w.msg), el('p', 'w', w.name), foot); return c; }
function draw() { const g = $('wgrid'); g.textContent = ''; list.slice(0, shown).forEach(w => g.append(card(w))); if (!list.length) g.append(el('p', 'none', 'Be the first to send us your blessings.')); $('wCount').textContent = list.length ? (list.length >= 200 ? '200+' : list.length) + (list.length === 1 ? ' blessing' : ' blessings') + ' received' : ''; $('wMore').hidden = list.length <= shown; }
call('.json?orderBy=%22$key%22&limitToLast=200').then(o => { list = Object.keys(o || {}).sort().reverse().map(k => { const v = o[k] || {}; return { key: k, name: String(v.name || ''), msg: String(v.msg || ''), time: String(v.time || ''), likes: +v.likes || 0 }; }); draw(); }).catch(() => $('wgrid').replaceChildren(el('p', 'none', 'Wishes could not be loaded. Please refresh the page.')));
$('wMore').addEventListener('click', () => { shown += 6; draw(); });
$('wForm').addEventListener('submit', ev => { ev.preventDefault(); const name = $('wName').value.trim(), msg = $('wMsg').value.trim(), btn = $('wSend'); if (!name || !msg) { toast('Please add your name and a wish.', true); $(name ? 'wMsg' : 'wName').focus(); return; }
  btn.disabled = true; btn.textContent = 'Sending…'; const w = { name, msg, time: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }), ts: Date.now() };
  call('.json', { method: 'POST', body: JSON.stringify(w) }).then(r => { list.unshift({ key: r.name, name, msg, time: w.time, likes: 0 }); draw(); $('wMsg').value = ''; toast('Thank you! Your wish has been sent.'); }).catch(() => toast('Could not send. Please tap Send wish again.', true)).then(() => { btn.disabled = false; btn.textContent = 'Send wish'; }); });
