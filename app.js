/* Kapila v4: one travelling 3D pack, scroll story, kitchen ballet, trial box. */
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const eIO = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const eOC = t => 1 - Math.pow(1 - t, 3);
const eIC = t => t * t * t;
const eSine = t => -(Math.cos(Math.PI * t) - 1) / 2;
const eOBack = t => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
function bez(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = t => ((ax * t + bx) * t + cx) * t, sy = t => ((ay * t + by) * t + cy) * t;
  return x => {
    if (x <= 0) return 0; if (x >= 1) return 1;
    let lo = 0, hi = 1, t = x;
    for (let i = 0; i < 22; i++) { const v = sx(t); if (Math.abs(v - x) < 1e-5) break; if (v < x) lo = t; else hi = t; t = (lo + hi) / 2; }
    return sy(t);
  };
}
const GLIDE = bez(.25, .75, .2, 1), ENTER = bez(.16, 1, .3, 1);
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mixHex = (a, b, t) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], t))).join(',')})`; };

/* ================= DATA ================= */
const V = [
  { id: 'classic', name: 'Classic', col: '#CDB58C', size: '1 kg', sub: 'Polished · everyday aromatic · 1 kg', usp: 'Traditional aromatic rice for everyday cooking.', who: 'For households', proc: 'Polished', cap: ['Polished and white.', 'For everyday dal-chawal.'], bit: 'b-bowl', pc: '#E7DCC6', pi: '#1C1712', cook: 'Rinse gently. Soak 20 minutes. Use 1 cup rice to 1¾ cups water. Cover and cook on low heat for 12 to 15 minutes. Rest 5 minutes.' },
  { id: 'royal', name: 'Royal', col: '#C4A05A', size: '1 kg', sub: 'Hand-sorted whole grains · 1 kg', usp: 'Hand-sorted for whole, uniform grains.', who: 'Premium homes, restaurants', proc: 'Hand-sorted, polished', cap: ['Hand-sorted.', 'Whole, uniform grains.'], bit: 'b-scoop', pc: '#1B1A17', pi: '#C9A24E', cook: 'Rinse gently. Soak 20 minutes. Use 1 cup rice to 1¾ cups water. Cover and cook on low heat for 12 to 15 minutes. Rest 5 minutes.' },
  { id: 'brown', name: 'Brown', col: '#C1906A', size: '1 kg', sub: 'Unpolished · bran intact · 1 kg', usp: 'Unpolished, keeping its bran and fibre.', who: 'Health-conscious cooks', proc: 'Unpolished, bran on', cap: ['Unpolished.', 'Bran and fibre kept.'], bit: 'b-brownrice', pc: '#946543', pi: '#F3EBDB', cook: 'Rinse. Soak 45 minutes. Use 1 cup rice to 2¼ cups water. Cover and cook on low heat for 30 to 35 minutes. Rest 10 minutes.' },
  { id: 'organic', name: 'Organic', col: '#98B377', size: '1 kg', sub: 'Organically grown · 1 kg', usp: 'Grown without synthetic inputs.', who: 'Organic shoppers', proc: 'Organic (cert. pending)', cap: ['Organically grown.', 'Certified before launch.'], bit: 'b-sprig', pc: '#5C7A3A', pi: '#F3EBDB', cook: 'Rinse gently. Soak 20 minutes. Use 1 cup rice to 1¾ cups water. Cover and cook on low heat for 12 to 15 minutes. Rest 5 minutes.' },
  { id: 'instant', name: 'Instant', col: '#EFA463', size: '250 g', sub: 'Precooked · heat & eat · 250 g', usp: 'Precooked and packed. Heat and eat.', who: 'Students, working professionals', proc: 'Precooked', cap: ['Precooked.', 'Heat, fluff, serve.'], bit: 'b-bowl', pc: '#DA7320', pi: '#FBF2E4', cook: 'Tear at the notch and open slightly. Microwave for 90 seconds, or warm in a pan with a splash of water. Fluff and serve.' },
];
const NV = V.length;
const STEPS = [
  { head: ['Grown in', 'eleven', 'districts'], cap: ['GI-tagged since 2012.', 'Terai, eastern UP.'], src: 'Sources: <a href="https://en.wikipedia.org/wiki/Kalanamak_rice" target="_blank" rel="noopener">Wikipedia</a>, <a href="https://news.irri.org/2021/05" target="_blank" rel="noopener">IRRI</a>' },
  { head: ['Cooks long', 'and stays', 'soft'], cap: ['Grains lengthen 2.2–2.7×.', 'Amylose near 20%.'], src: 'Sources: <a href="https://www.downtoearth.org.in/coverage/kalanamak-10106" target="_blank" rel="noopener">Down To Earth</a>, <a href="https://en.wikipedia.org/wiki/Kalanamak_rice" target="_blank" rel="noopener">Wikipedia</a>' },
  { head: ['Back from', 'the edge'], cap: ['Under 0.5% of fields in 2002.', 'About 18,000 ha by 2025.'], src: 'Sources: <a href="https://siddharthnagar.nic.in/?p=29440" target="_blank" rel="noopener">Siddharthnagar district</a>, <a href="https://www.millenniumpost.in/nation/odop-puts-siddharthnagar-on-the-global-map-kalanamak-rice-cultivation-expands-to-18000-hectares-645913" target="_blank" rel="noopener">Millennium Post</a>' },
  { head: null, cap: null, src: 'The pack back shows how to cook this variant.' },
];
const STEP_RY = [0, 180, 360, 720];
const DISH = [
  { id: 'kheer', name: 'Kheer', tag: 'Festive', col: '#EBC7A8', dish: 'd-kheer.webp', tw: 't-kheer.webp', line: 'Rice slow-cooked in milk with jaggery, cardamom and saffron.',
    items: [['b-scoop', 'Kala Namak rice'], ['i-cardamom', 'Green cardamom'], ['i-saffron', 'Saffron'], ['i-nuts', 'Almonds, pistachios'], ['i-jaggery', 'Jaggery']] },
  { id: 'khichdi', name: 'Khichdi', tag: 'Comfort', col: '#E8B652', dish: 'd-khichdi.webp', tw: 't-khichdi.webp', line: 'Rice and yellow moong dal, finished with a ghee and cumin tadka.',
    items: [['b-scoop', 'Kala Namak rice'], ['i-moong', 'Yellow moong dal'], ['i-ghee', 'Ghee'], ['i-cumin', 'Cumin, bay leaf'], ['i-chilli', 'Dried red chilli']] },
  { id: 'pulao', name: 'Pulao', tag: 'Weekend', col: '#BCD1A2', dish: 'd-pulao.webp', tw: 't-rice.webp', line: 'Rice cooked with whole spices, green peas and fresh mint.',
    items: [['b-scoop', 'Kala Namak rice'], ['i-anise', 'Star anise'], ['i-cinnamon', 'Cinnamon'], ['i-cloves', 'Cloves, black cardamom'], ['i-peas', 'Green peas, mint']] },
];
const RECIPES = {
  kheer: { serves: 'Serves 4', time: '60 min', ing: ['¼ cup Kala Namak rice', '1 litre full-fat milk', '⅓ cup jaggery or sugar', '4 green cardamom pods, crushed', 'A pinch of saffron in 2 tbsp warm milk', 'Slivered almonds and pistachios'],
    steps: ['Rinse and soak the rice for 30 minutes.', 'Bring the milk to a boil, add the rice and simmer on low heat, stirring often, for 40 to 50 minutes until thick and creamy.', 'Stir in the cardamom and saffron milk.', 'Take it off the heat, cool for a few minutes, then stir in the jaggery. Top with nuts.'], tip: 'Adding jaggery off the heat helps stop the milk from splitting.' },
  khichdi: { serves: 'Serves 3', time: '35 min', ing: ['½ cup Kala Namak rice', '½ cup split yellow moong dal', '4 cups water', '½ tsp turmeric, salt to taste', '2 tbsp ghee, 1 tsp cumin, 1 bay leaf, 1 dried red chilli, a pinch of hing'],
    steps: ['Rinse the rice and dal together and soak for 15 minutes.', 'Cook with the water, turmeric and salt: 3 to 4 whistles in a pressure cooker, or 25 minutes covered in a pot.', 'Heat the ghee, add cumin, bay leaf, red chilli and hing, and let them crackle.', 'Pour the tadka over the khichdi, stir and serve hot with pickle and papad.'], tip: 'Add a splash of hot water before serving if it thickens. Khichdi should be soft and loose.' },
  pulao: { serves: 'Serves 3', time: '30 min', ing: ['1 cup Kala Namak rice', '1¾ cups water', '2 tbsp ghee', '1 bay leaf, 1 cinnamon stick, 3 cloves, 1 black cardamom, 1 star anise', '1 tsp cumin, ½ cup green peas', 'Salt, and fresh mint to finish'],
    steps: ['Rinse the rice and soak for 20 minutes. Drain.', 'Warm the ghee and fry the whole spices and cumin for 30 seconds.', 'Add the peas and rice and stir gently for a minute to coat the grains.', 'Add the water and salt, boil, then cover and cook on the lowest heat for 12 to 15 minutes. Rest 5 minutes and finish with mint.'], tip: 'Stir as little as possible once the water goes in, so the soft grains stay whole.' },
};

/* ================= METRICS ================= */
const root = document.documentElement.style;
const hero = $('#variants'), inside = $('#inside'), range = $('#range'), kitchen = $('#kitchen');
let vw = innerWidth, vh = innerHeight, heroH = hero.clientHeight, phone = vw < 820, u = 1, cx = vw / 2, cy = 0, spread = 1;
function metrics() {
  vw = document.documentElement.clientWidth; vh = innerHeight; heroH = hero.clientHeight; phone = vw < 820;
  if (phone) { u = Math.min(vw / 560, heroH / 980); cy = heroH * .40; spread = 1.02; }
  else { u = Math.min(vw / 1440, heroH / 900); cy = heroH / 2 - 78 * u; spread = 1; }
  cx = vw / 2;
  root.setProperty('--u', u + 'px');
  root.setProperty('--n', Math.min(vw / 1440, 1) + 'px');
  const k = phone ? Math.min(vw / 390, vh / 780) : Math.min(vw / 1440, vh / 900);
  $$('.frame').forEach(f => f.style.transform = `translate(-50%,-50%) scale(${k})`);
  sizeTitle();
}

/* ================= HERO DOM ================= */
const titleEl = $('#title'), subEl = $('#sub'), countEl = $('#count'), nextBtn = $('#next'), autoBtn = $('#auto'), arcEl = $('#arc'), reveal = $('#reveal');
const measure = document.createElement('canvas').getContext('2d');
function textW(s) { measure.font = '400 100px "Archivo Black", sans-serif'; return measure.measureText(s.toUpperCase()).width; }
function sizeTitle() {
  const name = V[curV].name; let fs;
  if (phone) { const base = Math.max(40, Math.min(64, vw * .125)); fs = Math.min(base, (vw - 36) * 100 / textW(name)); }
  else fs = Math.min(96 * u, 760 * u * 100 / textW(name));
  titleEl.style.fontSize = fs + 'px';
  if (!phone) subEl.style.top = `calc(50% + ${268 * u + fs * 1.04}px)`; else subEl.style.top = '';
}
function setTitle(name, dir, inst) {
  const old = $$('.ch', titleEl);
  const build = () => {
    titleEl.innerHTML = name.split(' ').map(w => `<span class="wd">${[...w].map(c => `<span class="ch">${c}</span>`).join('')}</span>`).join(' ');
    sizeTitle();
    if (inst || reduce) return;
    $$('.ch', titleEl).forEach((c, i) => c.animate([{ transform: `translateY(${110 * dir}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 620, delay: 120 + 22 * i, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }));
  };
  if (inst || reduce || !old.length) { build(); return; }
  old.forEach((c, i) => c.animate([{ transform: 'none', opacity: 1 }, { transform: `translateY(${-110 * dir}%)`, opacity: 0 }], { duration: 300, delay: 11 * i, easing: 'cubic-bezier(.45,0,.75,.3)', fill: 'forwards' }));
  setTimeout(build, 300 + 11 * old.length * .5);
}
function soft(el, html, inst) {
  if (inst || reduce) { el.innerHTML = html; return; }
  el.animate([{ translate: '0 0', opacity: 1 }, { translate: '0 -10px', opacity: 0 }], { duration: 220, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' });
  setTimeout(() => { el.innerHTML = html; el.animate([{ translate: '0 14px', opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' }); }, 280);
}

/* floating bits */
const BITS = [['b-sprig', .12, .20, 120, -18], ['i-paddy', .86, .17, 96, 22], ['b-brownrice', .07, .74, 92, 12], ['b-scoop', .66, .13, 80, -10], ['i-paddy', .205, .885, 72, 30]];
const bitsEl = $('#bits');
BITS.forEach(([src, x, y, s, r], i) => {
  const d = document.createElement('div'); d.className = 'bit';
  d.style.cssText = `left:${x * 100}%;top:${y * 100}%;width:calc(${s}*var(--u)*${phone ? 1.3 : 1});transform:translate(-50%,-50%) rotate(${r}deg)`;
  if (phone && [1, 3, 4].includes(i)) d.style.display = 'none';
  d.innerHTML = `<img src="${src}.webp" alt="">`; bitsEl.appendChild(d);
});
function startBits() {
  $$('.bit').forEach((d, i) => {
    if (reduce) { d.style.opacity = .55; return; }
    d.animate([{ opacity: 0 }, { opacity: .62 }], { duration: 900, delay: 300 + 90 * i, fill: 'forwards' });
    const sx = (i % 2 ? 1 : -1) * (12 + i % 3), sr = (i % 2 ? -1 : 1) * (10 + i % 3);
    d.animate([{ translate: '0 0', rotate: '0deg' }, { translate: `${sx}px ${-(22 + 3 * i)}px`, rotate: `${sr}deg` }, { translate: '0 0', rotate: '0deg' }], { duration: 7000 + 900 * i, iterations: Infinity, easing: 'ease-in-out', composite: 'add' });
  });
}

/* ================= STATE ================= */
let pos = 0, target = 0, curV = 0, tw = null, rv = null, entered = false, lastInteract = performance.now(), autoOn = !reduce;
const mod = (n, m) => ((n % m) + m) % m;
const SL = [[0, 0, 430, 0, 0], [300, 24, 326, 4, 16], [560, 46, 306, 8, 26], [800, 82, 290, 12, 34], [1020, 120, 274, 15, 40]];
function arcState(k, j, now) {
  const a = Math.min(4, Math.abs(k)), i = Math.floor(a), f = a - i, A = SL[i], B = SL[Math.min(4, i + 1)], L = p => A[p] + (B[p] - A[p]) * f, s = Math.sign(k);
  const b = reduce ? 0 : Math.sin(now / 4600 * Math.PI * 2 + 1.37 * j);
  const op = Math.abs(k) <= 3.0 ? 1 : clamp(1 - (Math.abs(k) - 3.0) / .6);
  return { x: cx + s * L(0) * u * spread, y: cy + L(1) * u - (b * .5 + .5) * 9 * u, h: L(2) * u, rz: s * L(3) + .4 * b, ry: -s * L(4), rx: 0, z: -Math.abs(k) * 34 * u, op, sx: 1, sy: 1, shadow: 1 };
}
function goTo(t, dur) {
  const from = pos; target = t;
  const d = Math.abs(t - from);
  tw = { from, to: t, t0: performance.now(), dur: dur || (650 + 160 * Math.max(0, d - 1)), fired: false, dir: Math.sign(t - from) || 1, ease: GLIDE };
}
function onChange(dir) {
  const nv = mod(Math.round(target), NV);
  if (nv === curV) return;
  curV = nv; const v = V[curV];
  startReveal(v.col);
  setTitle(v.name, dir);
  soft(subEl, v.sub); soft(countEl, String(curV + 1).padStart(2, '0'));
  $$('.card').forEach((c, i) => c.classList.toggle('live', i === curV));
  if (step === 3) softStepText(3);
  $('meta[name="theme-color"]').setAttribute('content', v.col);
  const vs = $('#vSel'); if (vs) vs.value = v.name;
}
function startReveal(col) {
  if (rv) finishReveal();
  if (reduce) { root.setProperty('--flav', col); return; }
  const corners = [[0, 0], [vw, 0], [0, heroH], [vw, heroH]].map(([x, y]) => Math.hypot(x - cx, y - cy));
  rv = { col, t0: performance.now(), R: 1.45 * Math.max(...corners) };
  root.setProperty('--rv', col);
}
function finishReveal() {
  if (!rv) return;
  root.setProperty('--flav', rv.col); root.setProperty('--rv', 'transparent');
  reveal.style.webkitMaskImage = reveal.style.maskImage = ''; rv = null;
}
function tickReveal(now) {
  if (!rv) return;
  const t = clamp((now - rv.t0) / 420), r = rv.R * GLIDE(t), f = Math.max(60, .35 * r);
  const m = `radial-gradient(circle at ${cx}px ${cy}px, #000 ${Math.max(0, r - f)}px, transparent ${r}px)`;
  reveal.style.webkitMaskImage = m; reveal.style.maskImage = m;
  if (t >= 1) finishReveal();
}
function tickTween(now) {
  if (!tw) return;
  const t = clamp((now - tw.t0) / tw.dur);
  pos = lerp(tw.from, tw.to, tw.ease(t));
  if (!tw.fired && t >= .12 && tw.change !== false) { tw.fired = true; onChange(tw.dir); }
  if (t >= 1) { pos = tw.to; tw = null; }
}
function interact() { lastInteract = performance.now(); }
const step1 = d => { interact(); goTo(Math.round(target) + d); };

nextBtn.addEventListener('click', () => step1(1));
autoBtn.addEventListener('click', () => { autoOn = !autoOn; autoBtn.setAttribute('aria-pressed', autoOn); interact(); });
if (!autoOn) autoBtn.setAttribute('aria-pressed', 'false');
addEventListener('keydown', e => {
  if (!entered || e.target.closest('input,textarea,select')) return;
  const r = hero.getBoundingClientRect(); if (r.bottom < vh * .5) return;
  if (e.key === 'ArrowRight') step1(1); else if (e.key === 'ArrowLeft') step1(-1);
});

/* drag + tap */
let drag = null;
function slotPx() { return 300 * u * spread; }
arcEl.addEventListener('pointerdown', e => {
  if (!entered || (e.pointerType === 'mouse' && e.button !== 0)) return;
  drag = { x0: e.clientX, y0: e.clientY, p0: pos, on: false, v: 0, lx: e.clientX, lt: performance.now(), id: e.pointerId };
});
arcEl.addEventListener('pointermove', e => {
  if (!drag) { if (fine && entered) arcEl.classList.toggle('hov', hitTest(e.clientX, e.clientY) !== null); return; }
  const dx = e.clientX - drag.x0;
  if (!drag.on) {
    if (Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(e.clientY - drag.y0)) { drag.on = true; tw = null; try { arcEl.setPointerCapture(drag.id); } catch (_) {} document.body.classList.add('dragging'); }
    else return;
  }
  const now = performance.now(), dt = Math.max(1, now - drag.lt);
  const inst = -(e.clientX - drag.lx) / slotPx() / dt; drag.v = lerp(drag.v, inst, .4); drag.lx = e.clientX; drag.lt = now;
  pos = drag.p0 - dx / slotPx(); interact();
});
function endDrag(e, cancel) {
  if (!drag) return;
  const d = drag; drag = null; document.body.classList.remove('dragging');
  if (!d.on) {
    if (!cancel) { const k = hitTest(e.clientX, e.clientY); if (k !== null && k !== 0) { interact(); goTo(Math.round(target) + k); } }
    return;
  }
  const to = Math.round(pos + clamp(d.v * 220, -2, 2));
  if (cancel && Math.abs(pos - Math.round(pos)) < .02) { pos = Math.round(pos); target = pos; return; }
  const dist = Math.abs(to - pos);
  tw = { from: pos, to, t0: performance.now(), dur: Math.max(380, 650 * Math.min(1, dist + .35)), fired: false, dir: Math.sign(to - d.p0) || 1, ease: GLIDE };
  target = to;
  const nv = mod(to, NV); if (nv !== curV) { tw.fired = true; onChange(tw.dir); }
  interact();
}
arcEl.addEventListener('pointerup', e => endDrag(e, false));
arcEl.addEventListener('pointercancel', e => endDrag(e, true));
let lastStates = [];
function hitTest(x, y) {
  let best = null, bk = 9;
  for (const s of lastStates) {
    if (s.op < .3) continue;
    const w = s.h / BH * Math.max(.3, Math.abs(Math.cos(s.ry * Math.PI / 180)));
    if (Math.abs(x - s.x) < w / 2 && Math.abs(y - s.y) < s.h / 2 && Math.abs(s.k) < bk) { bk = Math.abs(s.k); best = Math.round(s.k); }
  }
  return best;
}

/* ================= 3D ================= */
const BH = 1110 / 720;
let R3 = null; /* { render(list), resize() } */
const imgs = {};
function loadImg(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; }); }

function drawFront(img) {
  const c = document.createElement('canvas'); c.width = 720; c.height = 1110;
  c.getContext('2d').drawImage(img, 0, 0, 720, 1110); return c;
}
let MARK = null, WORD = null;
function drawBack(img, v) {
  const W = 720, H = 1110, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  x.save(); x.translate(W, 0); x.scale(-1, 1); x.drawImage(img, 0, 0, W, H); x.restore();
  x.globalCompositeOperation = 'source-atop';
  x.fillStyle = v.pc; x.globalAlpha = .96; x.fillRect(0, H * .13, W, H * .84);
  x.globalAlpha = .55; x.fillRect(0, 0, W, H * .13); x.fillRect(0, H * .97, W, H * .03); x.globalAlpha = 1;
  const g = x.createLinearGradient(0, 0, W, 0);
  [[0, 'rgba(0,0,0,.12)'], [.28, 'rgba(255,255,255,.12)'], [.5, 'rgba(255,255,255,0)'], [.8, 'rgba(0,0,0,.04)'], [1, 'rgba(0,0,0,.14)']].forEach(([o, cc]) => g.addColorStop(o, cc));
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.globalCompositeOperation = 'source-over';
  x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  // wordmark
  if (WORD) { x.save(); const s = W * .30 / 1384; x.translate(W / 2 - 1384 * s / 2 - 411 * s, H * .175 - 1257 * s - 544 * s * .55); x.scale(s, s); x.fillStyle = v.pi; x.fill(WORD); x.restore(); }
  x.fillStyle = v.pi; x.font = `400 ${W * .044}px "Archivo Black", sans-serif`;
  try { x.letterSpacing = `${W * .012}px`; } catch (_) {}
  x.fillText(v.name.toUpperCase(), W / 2, H * .25);
  try { x.letterSpacing = '0px'; } catch (_) {}
  // panel
  const px = W * .1, py = H * .285, pw = W * .8, ph = H * .33, rr = W * .03;
  x.fillStyle = v.id === 'classic' ? 'rgba(255,255,255,.7)' : 'rgba(245,238,224,.94)';
  x.beginPath(); x.roundRect ? x.roundRect(px, py, pw, ph, rr) : x.rect(px, py, pw, ph); x.fill();
  x.fillStyle = '#1C1712'; x.textAlign = 'left';
  x.font = `400 ${W * .04}px "Archivo Black", sans-serif`; x.fillText('ABOUT THIS RICE', px + W * .05, py + H * .055);
  x.font = `400 ${W * .024}px "DM Mono", monospace`; x.fillText('Kala Namak, GI-tagged since 2012', px + W * .05, py + H * .085);
  x.fillRect(px + W * .05, py + H * .1, pw - W * .1, 3);
  const rows = [['Variety', 'Kala Namak landrace'], ['Origin', 'GI districts, eastern UP'], ['Grain', 'Medium-slender, aromatic'], ['Process', v.proc], ['Net weight', v.size]];
  rows.forEach(([a, b], i) => {
    const yy = py + H * (.14 + i * .038);
    x.font = `${i < 1 ? 500 : 400} ${W * .027}px "DM Mono", monospace`;
    x.textAlign = 'left'; x.fillText(a, px + W * .05, yy); x.textAlign = 'right'; x.fillText(b, px + pw - W * .05, yy);
    x.fillStyle = 'rgba(28,23,18,.18)'; x.fillRect(px + W * .05, yy + H * .012, pw - W * .1, 1.5); x.fillStyle = '#1C1712';
  });
  // cook
  x.fillStyle = v.pi; x.textAlign = 'center';
  x.font = `500 ${W * .03}px "DM Mono", monospace`; x.fillText('HOW TO COOK', W / 2, H * .665);
  x.font = `400 ${W * .029}px "DM Mono", monospace`;
  const words = v.cook.split(' '); let line = '', yy = H * .7; const maxW = W * .74;
  for (const w of words) { const t = line ? line + ' ' + w : w; if (x.measureText(t).width > maxW) { x.fillText(line, W / 2, yy); line = w; yy += H * .033; } else line = t; }
  if (line) x.fillText(line, W / 2, yy);
  // barcode
  const bw = W * .34, bh = H * .055, bx = W / 2 - bw / 2, by = H * .835;
  x.fillStyle = '#fff'; x.beginPath(); x.roundRect ? x.roundRect(bx - W * .02, by - H * .01, bw + W * .04, bh + H * .03, 8) : x.rect(bx, by, bw, bh); x.fill();
  x.fillStyle = '#111'; let seed = 7 + v.id.length * 13, bxx = bx;
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  while (bxx < bx + bw - 3) { const ww = 1.5 + rnd() * 4.5; if (rnd() > .35) x.fillRect(bxx, by, ww, bh); bxx += ww + 1.5; }
  x.font = `400 ${W * .02}px "DM Mono", monospace`; x.fillText('8 901234 56789' + (V.indexOf(v) + 1), W / 2, by + bh + H * .015);
  x.fillStyle = v.pi; x.font = `500 ${W * .021}px "DM Mono", monospace`; x.fillText('CONCEPT PACK · STUDENT PROJECT', W / 2, H * .925);
  return c;
}

async function initGL() {
  const THREE = await import('three');
  const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');
  const canvas = $('#gl');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  if (!renderer.getContext()) throw new Error('no gl');
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
  scene.add(new THREE.AmbientLight(0xffffff, .55));
  const key = new THREE.DirectionalLight(0xffffff, 1.05); key.position.set(-.6, .9, 1.4); scene.add(key);
  const camera = new THREE.PerspectiveCamera(30, 1, 10, 10000);

  function geo(sign) {
    const g = new THREE.PlaneGeometry(1, BH, 36, 56), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const U = uv.getX(i), Vv = uv.getY(i), ex = Math.abs(2 * U - 1);
      const top = .875, bot = .035; let z;
      if (Vv > top) z = .0015 + (Vv > .955 ? .0016 * Math.abs(Math.sin(U * Math.PI * 46)) : 0);
      else if (Vv < bot) z = .0018;
      else {
        const across = Math.pow(Math.max(0, 1 - Math.pow(ex, 2.4)), .6);
        const along = Math.pow(clamp((top - Vv) / .14), .7) * Math.pow(clamp((Vv - bot) / .12), .55);
        z = .0015 + .072 * across * along + .0028 * Math.sin(19 * U + 27 * Vv) * across;
      }
      p.setZ(i, sign * z);
      if (sign < 0) uv.setX(i, 1 - U);
    }
    if (sign < 0) { const a = g.index.array; for (let k = 0; k < a.length; k += 3) { const t = a[k + 1]; a[k + 1] = a[k + 2]; a[k + 2] = t; } }
    g.computeVertexNormals(); return g;
  }
  const gF = geo(1), gB = geo(-1);
  const sc = document.createElement('canvas'); sc.width = sc.height = 128;
  const sx = sc.getContext('2d'), rg = sx.createRadialGradient(64, 64, 0, 64, 64, 64);
  rg.addColorStop(0, 'rgba(30,18,8,.55)'); rg.addColorStop(1, 'rgba(30,18,8,0)'); sx.fillStyle = rg; sx.fillRect(0, 0, 128, 128);
  const shTex = new THREE.CanvasTexture(sc);
  const shGeo = new THREE.PlaneGeometry(1, 1);
  const tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); return t; };
  const TF = [], TB = [];
  V.forEach((v, i) => { TF[i] = tex(drawFront(imgs[v.id])); TB[i] = tex(drawBack(imgs[v.id], v)); });
  const pool = [];
  for (let i = 0; i < 12; i++) {
    const mk = () => new THREE.MeshStandardMaterial({ map: TF[0], transparent: true, alphaTest: .5, roughness: .62, metalness: 0, envMapIntensity: .5 });
    const mF = mk(), mB = mk(); mB.map = TB[0];
    const grp = new THREE.Group(); grp.rotation.order = 'ZYX';
    grp.add(new THREE.Mesh(gF, mF)); grp.add(new THREE.Mesh(gB, mB));
    const shM = new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false });
    const sh = new THREE.Mesh(shGeo, shM); sh.renderOrder = -1;
    scene.add(sh); scene.add(grp);
    pool.push({ grp, mF, mB, sh, shM, v: 0 });
  }
  const D2R = Math.PI / 180;
  function resize() {
    const pr = Math.min(devicePixelRatio || 1, phone ? 1.75 : 2);
    renderer.setPixelRatio(pr); renderer.setSize(vw, vh, false);
    canvas.style.width = vw + 'px'; canvas.style.height = vh + 'px';
    const D = clamp(1500 * Math.min(vw / 1440, vh / 900), 1000, 2200);
    camera.position.set(0, 0, D); camera.fov = 2 * Math.atan((vh / 2) / D) / D2R; camera.aspect = vw / vh; camera.near = 10; camera.far = 4 * D; camera.updateProjectionMatrix();
  }
  let blank = false;
  function render(list) {
    if (!list.length) { if (!blank) { pool.forEach(o => { o.grp.visible = false; o.sh.visible = false; }); renderer.render(scene, camera); blank = true; } return; }
    blank = false;
    pool.forEach((o, i) => {
      const s = list[i];
      if (!s || s.op <= .01) { o.grp.visible = false; o.sh.visible = false; return; }
      if (o.v !== s.v) { o.v = s.v; o.mF.map = TF[s.v]; o.mB.map = TB[s.v]; o.mF.needsUpdate = o.mB.needsUpdate = true; }
      o.grp.visible = true;
      o.grp.position.set(s.x - vw / 2, vh / 2 - s.y, s.z || 0);
      const k = s.h / BH; o.grp.scale.set(k * (s.sx || 1), k * (s.sy || 1), k);
      o.grp.rotation.set((s.rx || 0) * D2R, (s.ry || 0) * D2R, -(s.rz || 0) * D2R);
      o.mF.opacity = o.mB.opacity = s.op;
      const shf = (s.shadow ?? 1) * s.op;
      o.sh.visible = shf > .01;
      o.sh.position.set(s.x - vw / 2, vh / 2 - s.y - .05 * s.h, (s.z || 0) - .32 * s.h);
      o.sh.scale.set(1.25 * k * Math.max(.3, Math.abs(Math.cos((s.ry || 0) * D2R))), 1.04 * s.h, 1);
      o.sh.rotation.set(0, 0, -(s.rz || 0) * D2R);
      o.shM.opacity = .5 * shf;
    });
    renderer.render(scene, camera);
  }
  return { render, resize };
}

function initDOM() {
  const layer = document.createElement('div');
  layer.style.cssText = 'position:fixed;inset:0;z-index:2;pointer-events:none;perspective:1400px;overflow:hidden';
  document.body.appendChild(layer);
  const backs = V.map(v => { try { return drawBack(imgs[v.id], v).toDataURL('image/webp', .9); } catch (_) { return ''; } });
  const pool = [];
  for (let i = 0; i < 12; i++) {
    const d = document.createElement('div');
    d.style.cssText = 'position:absolute;left:0;top:0;transform-style:preserve-3d;display:none';
    d.innerHTML = '<img style="position:absolute;inset:0;width:100%;height:100%;backface-visibility:hidden;-webkit-backface-visibility:hidden;filter:drop-shadow(0 20px 22px rgba(20,12,4,.3))" alt=""><img style="position:absolute;inset:0;width:100%;height:100%;transform:rotateY(180deg);backface-visibility:hidden;-webkit-backface-visibility:hidden;filter:drop-shadow(0 20px 22px rgba(20,12,4,.3))" alt="">';
    layer.appendChild(d); pool.push({ d, img: d.firstChild, back: d.lastChild, v: -1 });
  }
  function render(list) {
    pool.forEach((o, i) => {
      const s = list[i];
      if (!s || s.op <= .01) { o.d.style.display = 'none'; return; }
      if (o.v !== s.v) { o.v = s.v; o.img.src = `p-${V[s.v].id}.webp`; o.back.src = backs[s.v]; }
      const h = s.h, w = h / BH;
      o.d.style.display = 'block'; o.d.style.width = w + 'px'; o.d.style.height = h + 'px'; o.d.style.opacity = s.op;
      o.d.style.transform = `translate3d(${s.x - w / 2}px,${s.y - h / 2}px,${s.z || 0}px) rotateZ(${s.rz || 0}deg) rotateY(${s.ry || 0}deg) rotateX(${-(s.rx || 0)}deg) scale(${s.sx || 1},${s.sy || 1})`;
    });
  }
  return { render, resize() {} };
}

/* ================= INSIDE ================= */
const inHead = $('#inHead'), inCap = $('#inCap'), inSrc = $('#inSrc'), inNum = $('#inNum'), inBar = $('#inBar'), inDark = $('#inDark');
let step = -1, flip = { a: 0, from: 0, to: 0, t0: 0, dur: 0 };
function stepHTML(i) {
  const s = STEPS[i], v = V[curV];
  const lines = s.head || [v.name];
  const head = lines.map(l => (l.length > 10 ? `<span class="lg">${l}</span>` : l)).join('<br>');
  const cap = (s.cap || v.cap).join('<br>');
  return { head, cap, src: s.src };
}
function softStepText(i, inst) {
  const h = stepHTML(i);
  soft(inHead, h.head, inst); soft(inCap, h.cap, inst); soft(inSrc, h.src, inst); soft(inNum, String(i + 1).padStart(2, '0'), inst);
  $$('#inIcons button').forEach((b, k) => b.classList.toggle('on', k === i));
}
function setStep(i) {
  if (i === step) return;
  const first = step < 0; step = i;
  const to = STEP_RY[i], from = flip.a;
  const half = clamp(Math.abs(to - from) / 180, .4, 2);
  flip = { a: from, from, to, t0: performance.now(), dur: reduce || first ? 0 : 720 * half };
  if (first || reduce) softStepText(i, true);
  else setTimeout(() => softStepText(i), .38 * Math.min(flip.dur, 720));
}
function tickFlip(now) { if (!flip.dur) { flip.a = flip.to; return; } const t = clamp((now - flip.t0) / flip.dur); flip.a = lerp(flip.from, flip.to, eSine(t)); }
$$('#inIcons button').forEach((b, k) => b.addEventListener('click', () => {
  const r = inside.getBoundingClientRect(), total = inside.offsetHeight - vh;
  const p = (k * .19 + .095), y = scrollY + r.top + p * total;
  scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
}));
/* storm */
const stormEl = $('#storm'), POOL = ['b-sprig', 'i-paddy', 'b-brownrice', 'b-scoop', 'b-bowl'];
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const storm = Array.from({ length: 20 }, (_, i) => {
  const im = document.createElement('img'); im.alt = ''; stormEl.appendChild(im);
  return { im, a: rnd() * Math.PI * 2, ph: i / 20 + rnd() * .03, spin: (rnd() > .5 ? 1 : -1) * 360, sz: .7 + rnd() * .7, own: rnd() < .7, alt: POOL[Math.floor(rnd() * POOL.length)], src: '' };
});
function tickStorm(q) {
  const hide = q <= 0 || q >= 1 || reduce;
  storm.forEach(p => {
    if (hide) { if (p.vis) { p.im.style.opacity = 0; p.vis = false; } return; }
    const src = `${p.own ? V[curV].bit : p.alt}.webp`; if (p.src !== src) { p.src = src; p.im.src = src; }
    const s = clamp((q - .45 * p.ph) / .55);
    if (s <= 0 || s >= 1) { p.im.style.opacity = 0; p.vis = false; return; }
    const F = phone ? 390 : 1440, FH = phone ? 780 : 900;
    const R = .55 * Math.hypot(F, FH), base = .085 * Math.min(F, FH) * 1.4;
    const rad = (.06 + Math.pow(s, 1.5) * .95) * R;
    const x = F / 2 + Math.cos(p.a) * rad, y = FH / 2 + Math.sin(p.a) * rad * .8;
    const scl = (.2 + 1.7 * s) * p.sz;
    p.im.style.width = base + 'px';
    p.im.style.transform = `translate(${x - base / 2}px,${y - base / 2}px) rotate(${p.spin * s}deg) scale(${scl})`;
    p.im.style.opacity = Math.sin(Math.PI * s) * clamp(5 * q) * clamp(6 * (1 - q)); p.vis = true;
  });
}

/* ================= RANGE ================= */
const cardsEl = $('#cards');
const tilt = V.map(() => ({ x: 0, y: 0 }));
let poke = { i: -1, t0: 0 };
V.forEach((v, i) => {
  const c = document.createElement('article'); c.className = 'card' + (i === 0 ? ' live' : ''); c.dataset.i = i;
  c.style.setProperty('--c', v.col); c.style.setProperty('--ci', '#1C1712'); c.style.transitionDelay = (i * 80) + 'ms';
  c.innerHTML = `<h3 class="nm">${v.name}</h3><div class="pk"><img src="ps-${v.id}.webp" alt="Kapila ${v.name} Kala Namak rice pack" width="300" height="462" loading="lazy"></div>
    <p class="usp"><b>${v.who} · ${v.size}</b>${v.usp}</p>
    <button class="add" aria-label="Add a ${v.name} sample to your request"><svg viewBox="0 0 16 16"><path d="M8 2v12M2 8h12"/></svg></button>`;
  cardsEl.appendChild(c);
  if (fine) {
    c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); tilt[i].x = (e.clientX - r.left) / r.width - .5; tilt[i].y = (e.clientY - r.top) / r.height - .5; c.style.transition = 'transform .15s,box-shadow .15s'; c.style.transform = `translateY(-8px) rotateX(${-tilt[i].y * 12}deg) rotateY(${tilt[i].x * 12}deg)`; c.style.boxShadow = '0 24px 40px -18px rgba(40,30,20,.35)'; });
    c.addEventListener('pointerleave', () => { tilt[i].x = tilt[i].y = 0; c.style.transition = ''; c.style.transform = ''; c.style.boxShadow = ''; });
  }
  c.addEventListener('pointerdown', e => { if (!e.target.closest('.add')) c.classList.add('press'); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => c.addEventListener(t, () => c.classList.remove('press')));
  c.addEventListener('click', e => {
    if (e.target.closest('.add')) { addItem({ type: 'bag', v: i }, [c.querySelector('.pk img')]); return; }
    if (c.classList.contains('live') && document.documentElement.classList.contains('gl')) poke = { i, t0: performance.now() };
    else c.querySelector('.pk').animate([{ scale: '1 1' }, { scale: '1.06 .93', offset: .3 }, { scale: '.97 1.04', offset: .6 }, { scale: '1 1' }], { duration: 500 });
  });
});
function pokeScale(now, i) {
  if (poke.i !== i) return [1, 1];
  const t = (now - poke.t0) / 500; if (t >= 1) return [1, 1];
  const K = [[0, 1, 1], [.3, 1.06, .93], [.6, .97, 1.04], [1, 1, 1]];
  let k = 1; while (K[k][0] < t) k++;
  const a = (t - K[k - 1][0]) / (K[k][0] - K[k - 1][0]);
  return [lerp(K[k - 1][1], K[k][1], a), lerp(K[k - 1][2], K[k][2], a)];
}

/* ================= KITCHEN BALLET ================= */
const kstage = $('#kstage'), kname = $('#kname');
const SPOTS_D = [[470, 215, 180, 'l'], [990, 205, 170, 'r'], [1130, 500, 168, 'r'], [430, 500, 168, 'l'], [1000, 755, 158, 'r']];
const SPOTS_P = [[82, 160, 100, 'b'], [308, 150, 96, 'b'], [335, 470, 88, 'b'], [56, 470, 88, 'b'], [-999, 0, 0, 'b']];
const ROT = [-8, 10, -6, 12, -10];
const kd = DISH.map((d, di) => {
  const items = d.items.map(([src, label], k) => {
    const el = document.createElement('div'); el.className = 'kitem'; el.innerHTML = `<img src="${src}.webp" alt="" loading="lazy">`;
    const lb = document.createElement('div'); lb.className = 'klab'; lb.innerHTML = `<i></i><span>${label}</span>`;
    kstage.append(el, lb); return { el, lb };
  });
  const twEl = document.createElement('div'); twEl.className = 'ktw'; twEl.innerHTML = `<img src="${d.tw}" alt="" loading="lazy">`;
  const dEl = document.createElement('div'); dEl.className = 'kdish'; dEl.innerHTML = `<img src="${d.dish}" alt="Kala Namak ${d.name}" loading="lazy">`;
  kstage.append(twEl, dEl);
  return { items, twEl, dEl, shown: false };
});
let kCur = -1;
function hideDish(o) { o.items.forEach(({ el, lb }) => { el.style.opacity = 0; lb.style.opacity = 0; }); o.twEl.style.opacity = 0; o.dEl.style.opacity = 0; o.shown = false; }
kd.forEach(hideDish);
function kCaption(i) {
  const d = DISH[i];
  soft($('#kst'), `0${i + 1} / 03 · ${d.tag}`); soft($('#kh'), d.name); soft($('#kp'), d.line); soft(kname, d.name);
  $$('#kdots i').forEach((e, k) => e.classList.toggle('on', k === i));
  $('#kgo').dataset.r = d.id;
}
$('#kgo').addEventListener('click', () => selectRecipe($('#kgo').dataset.r || 'kheer'));
function renderDish(di, s, now, exitE) {
  const o = kd[di], F = phone ? 390 : 1440, FH = phone ? 780 : 900, C = phone ? [195, 330] : [720, 500];
  const spots = phone ? SPOTS_P : SPOTS_D, dishW = phone ? 250 : 440, twW = phone ? 150 : 270;
  o.shown = true;
  if (exitE !== undefined) {
    o.items.forEach(({ el, lb }) => { el.style.opacity = 0; lb.style.opacity = 0; }); o.twEl.style.opacity = 0;
    const e = eIC(exitE);
    o.dEl.style.width = dishW + 'px';
    o.dEl.style.transform = `translate(${C[0] - dishW / 2 - e * F * .45}px,${C[1] - dishW / 2}px) rotate(${-14 * e}deg) scale(${1 - .25 * e})`;
    o.dEl.style.opacity = 1 - e; return;
  }
  o.items.forEach(({ el, lb }, k) => {
    const sp = spots[k];
    if (sp[0] < -900) { el.style.opacity = 0; lb.style.opacity = 0; return; }
    const sI = clamp((s - .03 * k) / .2), e1 = eOC(sI);
    const dx = sp[0] - C[0], dy = sp[1] - C[1], dl = Math.hypot(dx, dy) || 1;
    let x = sp[0] + dx / dl * 700 * (1 - e1), y = sp[1] + dy / dl * 700 * (1 - e1);
    const fl = reduce ? 0 : Math.sin(now / 3200 * Math.PI * 2 + k * 1.3) * 7;
    y += fl * e1;
    const c = eIC(clamp((s - .5) / .22));
    x = lerp(x, C[0], c); y = lerp(y, C[1], c);
    const scl = (.5 + .5 * e1) * (1 - .7 * c);
    const op = Math.min(e1 * 1.6, 1) * (1 - clamp((c - .55) / .45));
    el.style.width = sp[2] + 'px';
    el.style.transform = `translate(${x - sp[2] / 2}px,${y - sp[2] / 2}px) rotate(${ROT[k] + (k % 2 ? 1 : -1) * 50 * (1 - e1) + 30 * c}deg) scale(${scl})`;
    el.style.opacity = op;
    const lop = clamp((sI - .7) / .3) * (1 - clamp((s - .46) / .06));
    lb.style.opacity = lop;
    if (lop > 0) {
      const side = sp[3];
      if (side === 'b') { lb.classList.remove('r'); lb.style.transform = `translate(calc(${sp[0]}px - 50%),${sp[1] + sp[2] * .52}px)`; lb.firstChild.style.display = 'none'; lb.style.fontSize = '10px'; }
      else if (side === 'r') { lb.classList.remove('r'); lb.style.transform = `translate(${sp[0] + sp[2] * .5 + 6}px,${sp[1] - 8}px)`; }
      else { lb.classList.add('r'); lb.style.transform = `translate(calc(${sp[0] - sp[2] * .5 - 6}px - 100%),${sp[1] - 8}px)`; }
    }
  });
  const d1 = eOC(clamp((s - .48) / .24));
  const twH = twW * 1.6;
  const top = C[1] - 650 * (1 - d1);
  const ts = 1 - .45 * clamp((s - .74) / .14);
  o.twEl.style.width = twW + 'px';
  o.twEl.style.transform = `translate(${C[0] - twW / 2}px,${top - twH / 2}px) rotate(${-14 * (1 - d1)}deg) scale(${ts})`;
  o.twEl.style.opacity = clamp(d1 * 4) * (1 - clamp((s - .78) / .1));
  const dd = clamp((s - .74) / .16);
  o.dEl.style.width = dishW + 'px';
  o.dEl.style.transform = `translate(${C[0] - dishW / 2}px,${C[1] - dishW / 2}px) rotate(${(1 - eOC(dd)) * 10}deg) scale(${.55 + .45 * eOBack(dd)})`;
  o.dEl.style.opacity = clamp(dd * 1.6);
}
function tickKitchen(now) {
  const r = kitchen.getBoundingClientRect();
  if (r.bottom < 0 || r.top > vh) return;
  const P = clamp(-r.top / (r.height - vh));
  const g = P * 3; let i = Math.min(2, Math.floor(g)), s = g - i; if (P >= 1) { i = 2; s = 1; }
  if (i !== kCur) { kCur = i; kCaption(i); }
  const used = new Set([i]);
  renderDish(i, s, now);
  if (i > 0 && s < .15) { renderDish(i - 1, 0, now, s / .15); used.add(i - 1); }
  kd.forEach((o, k) => { if (!used.has(k) && o.shown) hideDish(o); });
  const col = i > 0 ? mixHex(DISH[i - 1].col, DISH[i].col, clamp(s / .15)) : DISH[0].col;
  kitchen.style.background = col;
}

/* ================= RECIPES ================= */
const rtabs = $('#rtabs'), rpanes = $('#rpanes');
DISH.forEach((d, i) => {
  const r = RECIPES[d.id];
  const b = document.createElement('button'); b.setAttribute('role', 'tab'); b.id = 'rt-' + d.id; b.setAttribute('aria-controls', 'rp-' + d.id); b.setAttribute('aria-selected', i === 0); b.textContent = d.name;
  b.addEventListener('click', () => selectRecipe(d.id)); rtabs.appendChild(b);
  const p = document.createElement('div'); p.className = 'rpane' + (i === 0 ? ' on' : ''); p.id = 'rp-' + d.id; p.setAttribute('role', 'tabpanel'); p.setAttribute('aria-labelledby', b.id);
  p.innerHTML = `<div class="rart" style="--c:${d.col}"><img src="${d.dish}" alt="Kala Namak ${d.name}" loading="lazy"></div>
    <div><h3>${d.name}<span lang="hi">${{ kheer: 'खीर', khichdi: 'खिचड़ी', pulao: 'पुलाव' }[d.id]}</span></h3>
    <div class="rmeta"><span>${r.time}</span><span>${r.serves}</span><span>${d.tag}</span></div>
    <div class="rcols"><div><h4>You need</h4><ul>${r.ing.map(x => `<li>${x}</li>`).join('')}</ul></div><div><h4>Method</h4><ol>${r.steps.map(x => `<li>${x}</li>`).join('')}</ol></div></div>
    <p class="tip"><b>Tip.</b> ${r.tip}</p></div>`;
  rpanes.appendChild(p);
});
function selectRecipe(id) { $$('#rtabs button').forEach(b => b.setAttribute('aria-selected', b.id === 'rt-' + id)); $$('.rpane').forEach(p => p.classList.toggle('on', p.id === 'rp-' + id)); }

/* ================= REQUEST + BOX ================= */
const items = [];
const badge = $('#badge'), reqEl = $('#req'), boxchip = $('#boxchip');
function renderReq() {
  badge.textContent = items.length; badge.classList.toggle('on', items.length > 0);
  reqEl.innerHTML = items.length ? items.map((it, k) => `<div class="ri"><span>${it.type === 'box' ? 'Trial box: ' + it.vs.map(i => V[i].name).join(', ') : V[it.v].name + ' sample'}</span><button data-k="${k}" aria-label="Remove">Remove</button></div>`).join('') : '<p class="empty">Nothing added yet. Use + on a variant or build a trial box.</p>';
  $$('button', reqEl).forEach(b => b.addEventListener('click', () => { items.splice(+b.dataset.k, 1); renderReq(); }));
  $('#reqField').value = items.map(it => it.type === 'box' ? 'Box(' + it.vs.map(i => V[i].name).join('/') + ')' : V[it.v].name).join('; ');
}
function bumpBadge() { badge.classList.remove('bump'); void badge.offsetWidth; badge.classList.add('bump'); boxchip.animate([{ scale: 1 }, { scale: 1.18 }, { scale: 1 }], { duration: 320 }); }
function flyTo(srcEls, done) {
  const tr = boxchip.getBoundingClientRect(), tx = tr.left + tr.width / 2, ty = tr.top + tr.height / 2;
  if (reduce || !srcEls.length) { done(); return; }
  let left = srcEls.length;
  srcEls.forEach((s, i) => {
    const r = s.getBoundingClientRect(); if (!r.width) { if (--left === 0) done(); return; }
    const cl = document.createElement('img'); cl.src = s.currentSrc || s.src; cl.alt = '';
    cl.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;z-index:70;pointer-events:none;filter:drop-shadow(0 10px 14px rgba(0,0,0,.25))`;
    document.body.appendChild(cl);
    const dx = tx - (r.left + r.width / 2), dy = ty - (r.top + r.height / 2), k = Math.min(.2, 30 / r.height), lift = Math.min(160, .35 * Math.abs(dy) + 60);
    const a = cl.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${dx * .4}px,${dy * .4 - lift}px) scale(${.45 + k}) rotate(-10deg)`, opacity: 1, offset: .45 }, { transform: `translate(${dx}px,${dy}px) scale(${k}) rotate(-18deg)`, opacity: .15 }], { duration: 900, delay: i * 120, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' });
    a.onfinish = () => { cl.remove(); bumpBadge(); if (--left === 0) done(); };
  });
}
function addItem(it, els) { flyTo(els, () => { items.push(it); renderReq(); }); }

const slots = [null, null, null]; let boxTouched = false;
const slotEls = $$('.slot'), thumbs = $('#thumbs'), buy = $('#buy'), glow = $('#glow');
V.forEach((v, i) => {
  const b = document.createElement('button'); b.className = 'th'; b.setAttribute('aria-label', `Add ${v.name} to the trial box`);
  b.innerHTML = `<span class="sq" style="--c:${v.col}"><img src="ps-${v.id}.webp" alt="" loading="lazy"></span><span>${v.name}</span><em></em>`;
  b.addEventListener('click', () => { boxTouched = true; addSlot(i); }); thumbs.appendChild(b);
});
slotEls.forEach((s, k) => {
  s.innerHTML = `<button aria-label="Empty slot"><svg viewBox="0 0 14 14"><path d="M2 2l10 10M12 2L2 12"/></svg></button>`;
  s.querySelector('button').addEventListener('click', () => { if (slots[k] === null) return; boxTouched = true; slots[k] = null; renderSlots(); });
});
function addSlot(i) { const k = slots.indexOf(null); if (k < 0) return; slots[k] = i; renderSlots(k); glow.style.setProperty('--g', V[i].col + 'B8'); glow.classList.remove('pulse'); void glow.offsetWidth; glow.classList.add('pulse'); }
function renderSlots(newK) {
  slotEls.forEach((s, k) => {
    const v = slots[k], img = s.querySelector('img'), btn = s.querySelector('button');
    s.classList.toggle('full', v !== null);
    btn.setAttribute('aria-label', v === null ? 'Empty slot' : `Remove ${V[v].name}`);
    if (v === null) { img && img.remove(); return; }
    if (!img || img.dataset.v != v || k === newK) { img && img.remove(); const im = document.createElement('img'); im.src = `ps-${V[v].id}.webp`; im.alt = V[v].name; im.dataset.v = v; s.prepend(im); }
  });
  const n = slots.filter(x => x !== null).length;
  $$('.th em').forEach((e, i) => { const c = slots.filter(x => x === i).length; e.textContent = c > 1 ? c : '✓'; e.classList.toggle('on', c > 0); });
  if (!buy.classList.contains('done')) { buy.disabled = n < 3; buy.innerHTML = n < 3 ? `Pick ${3 - n} more` : 'Add trial box to request <small>3 samples</small>'; }
}
buy.addEventListener('click', () => {
  if (slots.includes(null)) return;
  const vs = slots.slice(), els = slotEls.map(s => s.querySelector('img')).filter(Boolean);
  flyTo(els, () => { items.push({ type: 'box', vs }); renderReq(); });
  setTimeout(() => { slots.fill(null); buy.classList.add('done'); buy.disabled = false; buy.textContent = 'Added to your request'; renderSlots();
    setTimeout(() => { buy.classList.remove('done'); renderSlots(); }, 1600); }, 60);
});
renderSlots(); renderReq();
new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); if (!boxTouched) [0, 1, 2].forEach(k => setTimeout(() => { if (!boxTouched) addSlot(mod(curV + k, NV)); }, 250 + 160 * k)); } }, { threshold: .3 }).observe($('#box'));

/* form */
const vSel = $('#vSel'); vSel.innerHTML = V.map(v => `<option>${v.name}</option>`).join('') + '<option>Not sure yet</option>';
const form = $('#form');
form.addEventListener('submit', ev => {
  ev.preventDefault();
  const req = $$('[required]', form); req.forEach(i => i.classList.remove('err'));
  const bad = req.filter(i => !i.value.trim() || (i.type === 'email' && !/^\S+@\S+\.\S+$/.test(i.value)));
  if (bad.length) { bad.forEach(i => i.classList.add('err')); bad[0].focus(); return; }
  if (window.gtag) window.gtag('event', 'generate_lead', { variant: vSel.value, items: items.length });
  const ep = form.dataset.endpoint;
  if (ep) fetch(ep, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } }).catch(() => {}).finally(() => form.classList.add('sent'));
  else form.classList.add('sent');
});

/* ================= NAV ================= */
const nav = $('#nav'), pill = $('#pill'), hl = $('#hl');
const SECS = ['variants', 'inside', 'range', 'kitchen', 'box', 'facts'];
let navAct = '';
function moveHl(a) { if (!a || getComputedStyle(a).display === 'none') return; hl.style.left = a.offsetLeft + 'px'; hl.style.width = a.offsetWidth + 'px'; }
function tickNav() {
  let act = 'variants';
  for (const id of SECS) { const el = document.getElementById(id); if (el.getBoundingClientRect().top <= vh * .35) act = id; }
  if (act === 'kitchen' && $('#recipes').getBoundingClientRect().top <= vh * .35) act = 'kitchen';
  if (act !== navAct) { navAct = act; $$('a', pill).forEach(a => a.classList.toggle('on', a.dataset.s === act)); moveHl($(`a[data-s="${act}"]`, pill)); }
  let mode = '';
  const at = y => { for (const id of ['variants', 'inside', 'range', 'kitchen', 'recipes', 'box', 'facts', 'order']) { const r = document.getElementById(id).getBoundingClientRect(); if (r.top <= y && r.bottom > y) return id; } return 'footer'; };
  const sec = at(40);
  if (sec === 'box' || sec === 'footer') mode = 'dark'; else if (['range', 'recipes', 'facts'].includes(sec)) mode = 'light';
  nav.classList.toggle('dark', mode === 'dark'); nav.classList.toggle('light', mode === 'light');
}
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const id = a.getAttribute('href').slice(1), t = document.getElementById(id); if (!t) return;
  e.preventDefault(); t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
}));

/* reveal on view */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('inview'); io.unobserve(e.target); } }), { threshold: .18 });
$$('.io').forEach(el => io.observe(el));

/* ================= MAIN LOOP ================= */
let snapped = false;
function frame(now) {
  tickTween(now); tickReveal(now); tickFlip(now);
  if (entered && autoOn && !drag && !tw && !document.hidden && now - lastInteract > 3600) {
    const r = hero.getBoundingClientRect();
    if (r.bottom > heroH * .6) { lastInteract = now; goTo(Math.round(target) + 1); }
  }
  // scroll mappings
  const ri = inside.getBoundingClientRect();
  const pIn = clamp(-ri.top / (ri.height - vh));
  if (ri.top < vh && ri.bottom > 0) setStep(Math.floor(Math.min(pIn, .759) / .19));
  else if (step < 0) setStep(0);
  const q = clamp((pIn - .76) / .24);
  const fq = 1 - clamp(4 * q);
  $('#frameF').style.opacity = fq < 1 ? Math.max(0, fq) : '';
  inNum.style.opacity = fq < 1 ? Math.max(0, fq) : '';
  inDark.style.opacity = clamp(3.5 * q) * .42;
  if (ri.top < vh && ri.bottom > 0) tickStorm(q); else tickStorm(0);
  tickKitchen(now);
  tickNav();

  // 3D states
  const p1 = clamp(1 - ri.top / vh);
  const rs = range.getBoundingClientRect();
  const shopTop = $('#cards').getBoundingClientRect().top;
  const p3 = clamp((vh - rs.top) / (.85 * vh));
  const list = [];
  const jT = Math.round(target);
  // traveller
  let A = arcState(jT - pos, jT, now); A.v = mod(jT, NV); A.k = jT - pos;
  if (!entered) A.op = 0;
  let S = A;
  if (p1 > 0) {
    const br = inBar.getBoundingClientRect();
    const bob = reduce ? 0 : Math.sin(now / 2600 * Math.PI * 2) * 6;
    const B = { x: br.left + br.width / 2, y: br.top + br.height / 2 + bob, h: br.height, rz: 14, ry: flip.a + (reduce ? 0 : 720 * q), rx: 0, z: 0, op: 1, sx: 1, sy: 1, shadow: 1 };
    if (p3 > 0) {
      const card = cardsEl.children[curV], pk = card.querySelector('.pk'), cr = pk.getBoundingClientRect();
      const turn = Math.round(B.ry / 360) * 360, t = tilt[curV];
      const C = { x: cr.left + cr.width / 2, y: cr.top + cr.height / 2, h: cr.height, rz: 0, ry: turn + t.x * 14, rx: -t.y * 14, z: 30, op: 1, sx: 1, sy: 1, shadow: .7 };
      const e = eIO(p3); S = {}; for (const k in B) S[k] = lerp(B[k], C[k], e);
      if (phone && !snapped) { snapped = true; const sl = card.offsetLeft - (cardsEl.clientWidth - card.offsetWidth) / 2; cardsEl.scrollTo({ left: sl, behavior: reduce ? 'auto' : 'smooth' }); }
    } else { const e = eIO(p1); S = {}; for (const k in B) S[k] = lerp(A[k], B[k], e); }
    S.v = A.v;
  }
  const [px, py] = pokeScale(now, curV); S.sx = (S.sx || 1) * px; S.sy = (S.sy || 1) * py;
  const travVisible = S.y + S.h > -50 && S.y - S.h < vh + 50;
  list.push(travVisible ? S : null);
  // hero pool
  const heroVis = hero.getBoundingClientRect().bottom > 0;
  const fadeOthers = 1 - clamp(1.6 * p1);
  const st = [];
  if (heroVis && fadeOthers > 0 && entered) {
    const base = Math.floor(pos);
    for (let j = base - 5; j <= base + 5; j++) {
      if (j === jT) continue;
      const s = arcState(j - pos, j, now); s.op *= fadeOthers; s.v = mod(j, NV); s.k = j - pos;
      if (s.op > .01) st.push(s);
    }
  }
  st.sort((a, b) => Math.abs(b.k) - Math.abs(a.k));
  list.push(...st.slice(-11));
  lastStates = [...st, A];
  if (R3) R3.render(list.filter(Boolean).length ? list.map(s => s || { op: 0 }) : []);
  requestAnimationFrame(frame);
}

/* ================= INTRO + START ================= */
function enter() {
  if (entered) return; entered = true;
  $('#intro').classList.add('gone'); document.body.classList.remove('locked');
  nav.classList.add('in');
  titleEl.innerHTML = ''; setTitle(V[0].name, 1); subEl.textContent = V[0].sub; countEl.textContent = '01';
  if (reduce) { ['#rings', '#next', '#count', '#auto'].forEach(s => $(s).style.opacity = 1); pos = 0; target = 0; startBits(); interact(); return; }
  $('#rings').animate([{ opacity: 0, transform: 'translate(-50%,-50%) scale(.85)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)' }], { duration: 1100, easing: 'ease-out', fill: 'forwards' });
  [['#next', 500], ['#count', 620], ['#auto', 740]].forEach(([s, d]) => $(s).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: d, fill: 'forwards' }));
  pos = -2.6; tw = { from: -2.6, to: 0, t0: performance.now(), dur: 1700, fired: true, change: false, dir: 1, ease: ENTER }; target = 0;
  startBits(); interact();
}
async function start() {
  metrics();
  setTitle(V[0].name, 1, true); subEl.textContent = V[0].sub;
  root.setProperty('--flav', V[0].col);
  try { const P = JSON.parse(document.getElementById('lpaths').textContent); MARK = new Path2D(P.mark); WORD = new Path2D(P.word); } catch (_) {}
  const fontsP = Promise.race([Promise.all(['400 40px "Archivo Black"', '400 20px "DM Mono"', '500 20px "DM Mono"', '700 20px Inter'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 2500))]);
  const imgsP = Promise.all(V.map(v => loadImg(`p-${v.id}.webp`).then(i => { imgs[v.id] = i; })));
  // intro
  const stamp = $('#stamp');
  let introDone = false;
  const go = () => { if (introDone) return; introDone = true; enter(); };
  $('#skipIntro').addEventListener('click', go);
  setTimeout(go, 9000);
  if (reduce) { $('#intro').classList.add('gone'); }
  try { await fontsP; } catch (_) {}
  try { await imgsP; } catch (_) {}
  try { R3 = await initGL(); document.documentElement.classList.add('gl'); }
  catch (err) { console.warn('WebGL unavailable, using flat packs', err); R3 = initDOM(); document.documentElement.classList.add('gl'); }
  R3.resize(); sizeTitle();
  requestAnimationFrame(frame);
  if (reduce) { go(); return; }
  stamp.classList.add('pop');
  setTimeout(go, 1300);
}
let rz;
addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { metrics(); R3 && R3.resize(); moveHl($(`a[data-s="${navAct}"]`, pill)); }, 60); });
start();
