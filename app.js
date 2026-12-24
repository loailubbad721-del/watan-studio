'use strict';
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => s.replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

/* ---------- المشهد الأول: التمرير يحرّك الرسم ---------- */
const stage = $('#stage'), view = $('.view'), cv = $('#scene'), cx = cv.getContext('2d', { alpha: false }), says = $$('.say'), bar = $('#bar');
/* موضع التمرير مقابل زمن المشهد */
const S = TIME.S, w4 = TIME.W[4], KEYS = [[.05, S[3] - .05], [.22, S[4] - .25], [.36, w4[3] + .35], [.44, w4[5] - .16], [.58, w4[5] + .55], [.64, w4[6] - .06], [.82, w4[6] + 1.1], [.88, w4[12] - .1], [.95, w4[12] + .4]], STEPS = [0, .05, .25, .45, .65];
let vw = 0, vh = 0, dpr = 1, near = true;
function size() { dpr = Math.min(2, devicePixelRatio || 1); vw = view.clientWidth; vh = view.clientHeight; cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr); }
const lin = (keys, p) => { if (p <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (p < keys[i][0]) { const [a, v] = keys[i - 1], [b, u] = keys[i]; return v + (u - v) * (p - a) / (b - a); } return keys.at(-1)[1]; };
function place() { /* الرسم الأصلي 1080 عرضًا، والجزء المهم من y=250 إلى 1130 */ if (vw >= 900) { const s = Math.min(vh * .82 / 880, vw * .5 / 1080); return [s, vw * .27 - 540 * s, vh * .53 - 690 * s]; } const top = vh * .37, s = Math.min(vw / 930, (vh - top - 16) / 880); return [s, vw / 2 - 540 * s, top + (vh - top) / 2 - 690 * s]; }
let last = -1, shown = 0;
function tick(now) {
  if (near) { const r = stage.getBoundingClientRect(), p = clamp(-r.top / (r.height - vh)); let t = lin(KEYS, p); if (p < .05) t = calm ? S[2] + .5 : S[2] + (now / 1000 / 1.5 % 1) * (S[3] - S[2] - .1) * .98; const live = p < .05 || Math.abs(p - last) > .00005;
    if (live) { const [s, x, y] = place(); cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = 1; cx.setTransform(s * dpr, 0, 0, s * dpr, x * dpr, y * dpr); drawHome(cx, t, TIME); last = p; }
    const k = STEPS.findLastIndex(q => p >= q); if (k !== shown) { says[shown].classList.remove('on'); says[k].classList.add('on'); shown = k; } const lit = p >= .05; if (lit !== view.classList.contains('light')) { view.classList.toggle('light', lit); paintBar(); } }
  requestAnimationFrame(tick);
}
new IntersectionObserver(e => { near = e[0].isIntersecting; last = -1; }, { rootMargin: '60px' }).observe(stage);

/* لون الشريط العلوي يتبع ما تحته */
const tones = $$('main > section').map(el => [el, () => el === stage ? view.classList.contains('light') : !el.classList.contains('ink')]);
const paintBar = () => { const cur = tones.find(([el]) => { const r = el.getBoundingClientRect(); return r.top <= 44 && r.bottom > 44; }); if (cur) bar.classList.toggle('on-light', cur[1]()); bar.classList.toggle('away', scrollY > innerHeight * .5); };
addEventListener('scroll', paintBar, { passive: true }); addEventListener('resize', () => { size(); last = -1; paintBar(); rakwa(); });

/* ---------- نموذج ركوة ---------- */
const rk = $('#rakwa');
function rakwa() { const c = rk.getContext('2d'), w = rk.clientWidth, h = rk.clientHeight, d = Math.min(2, devicePixelRatio || 1); rk.width = w * d; rk.height = h * d; const row = w >= 700, s = row ? Math.min(w / 2900, h / 900) : Math.min(w / 1420, h / 1660); const at4 = row ? [2520, 1800, 1060, 330].map(x => [x * w / (2900 * s), h / 2 / s]) : [[1040, 420], [380, 420], [1010, 1220], [380, 1220]]; const ox = row ? 0 : (w - 1420 * s) / 2, oy = row ? 0 : (h - 1660 * s) / 2; c.setTransform(s * d, 0, 0, s * d, ox * d, oy * d); at4.forEach(([x, y], i) => at(c, x, y, row ? .92 : .84, 0, () => { thing(c, i + 1, D, WH, 0); nameCircle(c, 0, 0, 128, D, WH); })); }

/* ---------- شوف موقعك باسمك ---------- */
const ART = { cup: 'M27 32H73L67 88H33ZM22 32V20H78V32M40 52H60', cake: 'M14 86V56H86V86ZM14 56Q50 30 86 56M50 40V24M14 70H86', bean: 'M24 74Q10 44 40 24T80 30Q92 58 62 78T24 74ZM30 70Q50 56 50 46T76 30', dress: 'M38 12L43 30L33 46L20 88H80L67 46L57 30L62 12M38 12Q50 28 62 12M34 46H66', coat: 'M36 14L14 30L20 60L30 56V88H70V56L80 60L86 30L64 14Q50 26 36 14ZM50 24V88', bag: 'M24 36H76L82 88H18ZM36 46V32Q36 14 50 14Q64 14 64 32V46', plate: 'M50 20A30 30 0 1 0 50.1 20M50 34A16 16 0 1 0 50.1 34M8 16V38Q8 46 13 46V86M18 16V38M13 16V34M92 16Q80 30 84 50H92V86', grill: 'M10 40H90M24 30L30 50M44 30L50 50M64 30L70 50M20 62Q50 84 80 62M36 76L28 92M64 76L72 92', sweet: 'M18 60L50 22L82 60V82H18ZM18 60H82M36 71H64', oil: 'M34 44H66Q74 44 74 54V88H26V54Q26 44 34 44ZM42 44V28H58V44M38 18H62M38 62H62', rose: 'M50 14Q72 20 66 40T50 54T34 40T50 14ZM50 54V90M50 74Q34 74 30 60M50 80Q66 80 70 66', musk: 'M50 12Q74 42 74 62A24 24 0 0 1 26 62Q26 42 50 12ZM42 66Q46 76 56 74', house: 'M16 88V46L50 16L84 46V88ZM42 88V62H58V88', villa: 'M8 88V52H46V88M46 88V30H92V88M58 44H70M58 60H80M20 66H34M4 88H96', tower: 'M28 88V14H72V88M40 28H46M56 28H62M40 44H46M56 44H62M40 60H46M56 60H62M44 88V74H56V88M18 88H82', head: 'M18 62V52Q18 18 50 18Q82 18 82 52V62M14 60H28V86H14ZM72 60H86V86H72Z', watch: 'M32 32H68V68H32ZM38 32L42 12H58L62 32M38 68L42 88H58L62 68M50 42V52H58', plug: 'M36 12V32M64 12V32M26 32H74V52Q74 70 50 70Q26 70 26 52ZM50 70V92' };
const TYPES = {
  cafe: ['مقهى', 'cup', 'قهوتك جاهزة قبل ما توصل', 'اطلب من الطريق، واستلم من الشباك.', 'اطلب الآن', 'القائمة', [['cup', 'قهوة عربية'], ['bean', 'لاتيه بالهيل'], ['cake', 'كيكة التمر']]],
  wear: ['ملابس', 'dress', 'قطع تختارها مرة وتلبسها سنين', 'كل قطعة بألوانها ومقاساتها، من أول نظرة.', 'تسوّق الآن', 'وصل حديثًا', [['coat', 'معطف طويل'], ['dress', 'فستان كتان'], ['bag', 'حقيبة يد']]],
  food: ['مطعم', 'plate', 'سفرة تجمع الكل', 'احجز طاولتك أو اطلبها للبيت.', 'احجز طاولة', 'أطباقنا', [['grill', 'مشاوي مشكلة'], ['plate', 'فتة بالصنوبر'], ['sweet', 'كنافة ساخنة']]],
  scent: ['عطور', 'oil', 'رائحة تبقى بعدك', 'احكيلنا شو بتحب، ونقترح عليك.', 'اختر عطرك', 'الأكثر طلبًا', [['oil', 'عود وعنبر'], ['rose', 'ورد الصباح'], ['musk', 'مسك أبيض']]],
  land: ['عقارات', 'house', 'بيتك القادم أقرب مما تظن', 'صور ومساحات وموقع كل عقار، بوضوح.', 'احجز زيارة', 'عقارات متاحة', [['tower', 'شقة بإطلالة'], ['villa', 'فيلا عائلية'], ['house', 'بيت بحديقة']]],
  tech: ['إلكترونيات', 'head', 'قارن، واختر، ويوصلك', 'المواصفات جنب بعض، بلا حيرة.', 'تصفّح الأجهزة', 'وصل حديثًا', [['head', 'سماعة لاسلكية'], ['watch', 'ساعة ذكية'], ['plug', 'شاحن سريع']]],
};
const LOOKS = { ink: ['فحمي', '#F0F0EE', '#1E1E20', '#B8BABD', '"Reem Kufi"'], sand: ['رملي', '#F6EEE2', '#4A3123', '#DDB98A', '"Aref Ruqaa"'], olive: ['زيتي', '#EFF1E6', '#2F3B22', '#B9C48E', '"Reem Kufi"'], wine: ['عنابي', '#F9ECEC', '#4C1226', '#E3A6B0', '"Aref Ruqaa"'] };
const pick = { type: 'cafe', look: 'ink' }, scr = $('#scr'), nameI = $('#pname'), svg = k => `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${ART[k]}"/></svg>`;
function chip(box, data, key) { $(box).innerHTML = Object.entries(data).map(([k, v]) => `<button type="button" data-k="${k}" aria-pressed="${pick[key] === k}">${key === 'look' ? `<i style="background:linear-gradient(90deg,${v[2]} 50%,${v[3]} 50%)"></i>` : ''}${v[0]}</button>`).join(''); $(box).onclick = e => { const b = e.target.closest('button'); if (!b) return; pick[key] = b.dataset.k; [...$(box).children].forEach(x => x.setAttribute('aria-pressed', x === b)); b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); if (LOOKS[pick.look][4].includes('Ruqaa')) ruqaa(); paint(key === 'type'); }; }
let fontIn = false; const ruqaa = () => { if (fontIn) return; fontIn = true; const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Aref+Ruqaa:wght@700&display=swap'; document.head.append(l); };
const shopName = () => nameI.value.trim() || 'اسم مشروعك';
function paint(swap) { const [, art, h, p, btn, list, items] = TYPES[pick.type], [, sb, si, sa, sf] = LOOKS[pick.look], n = esc(shopName()); for (const [k, v] of [['--sb', sb], ['--si', si], ['--sa', sa], ['--sf', sf + ',"IBM Plex Sans Arabic",sans-serif']]) scr.style.setProperty(k, v);
  scr.innerHTML = `<div class="${swap ? 'swap' : ''}"><div class="top"><b class="nm">${n}</b><span><i></i><i></i></span></div><div class="hero">${svg(art)}<h4>${h}</h4><p>${p}</p><button type="button" data-ok="وصلنا طلبك">${btn}</button></div><h5>${list}</h5><div class="items">${items.map(([k, t]) => `<div class="it"><div>${svg(k)}</div><span>${t}<small>السعر هنا</small></span><button type="button" data-ok="أضفنا: ${t}" aria-label="أضف ${t}">+</button></div>`).join('')}</div><div class="foot"><b class="nm">${n}</b>مفتوح كل يوم، والموقع مفتوح دائمًا.</div></div><div class="ok" role="status"></div>`; if (swap) scr.scrollTop = 0; }
let okT; scr.addEventListener('click', e => { const b = e.target.closest('[data-ok]'); if (!b) return; const o = scr.querySelector('.ok'); o.textContent = b.dataset.ok; o.classList.add('on'); clearTimeout(okT); okT = setTimeout(() => o.classList.remove('on'), 1700); });
nameI.addEventListener('input', () => scr.querySelectorAll('.nm').forEach(e => e.textContent = shopName()));
const DM = $('#dm').href, tell = async text => { try { await navigator.clipboard.writeText(text); return true; } catch { return false; } };
$('#maker').addEventListener('submit', async e => { e.preventDefault(); const text = `ابدأ\nمشروعي: ${nameI.value.trim() || '(لسه بدون اسم)'}\nنوعه: ${TYPES[pick.type][0]}\nالشكل اللي عجبني: ${LOOKS[pick.look][0]}`, box = $('#sent'), win = open(DM, '_blank'); if (win) win.opener = null; const ok = await tell(text); box.hidden = false; box.textContent = ''; box.append(ok ? 'نسخنا رسالتك. الصقها في محادثتنا على إنستغرام: ' : 'ابعت لنا هذه الرسالة على إنستغرام: '); if (!ok) { const q = document.createElement('strong'); q.textContent = text.replace(/\n/g, '، '); box.append(q, ' '); } const a = document.createElement('a'); a.href = DM; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'افتح المحادثة'; box.append(a); });
chip('#types', TYPES, 'type'); chip('#looks', LOOKS, 'look'); paint();

/* ---------- لمسات ---------- */
const roll = $('.roll'); if (roll) { const fit = () => { const i = roll.firstElementChild; if (i.clientHeight) i.style.setProperty('--roll', -(i.clientHeight - roll.clientHeight) + 'px'); }; roll.firstElementChild.addEventListener('load', fit); addEventListener('resize', fit); fit(); }
if (!calm) { const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('draw'); seen.unobserve(e.target); } }), { threshold: .3 }); seen.observe($('#do')); }
size(); paintBar(); document.fonts.ready.then(() => { last = -1; rakwa(); }); Promise.all(['600 40px "Reem Kufi"', '700 40px "IBM Plex Sans Arabic"'].map(f => document.fonts.load(f, 'ركوة05…'))).then(() => { last = -1; rakwa(); }).catch(() => 0); requestAnimationFrame(tick);
}
