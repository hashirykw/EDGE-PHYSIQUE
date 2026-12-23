/* Edge Physique v2. Scroll scenes follow the structure of Nexlyr's Verzish build; content, film, lights and sound are this gym's own. */
(() => {
  const d = document, root = d.documentElement, $ = (s, c = d) => c.querySelector(s), $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const BASE = d.currentScript.src.replace(/js\/[^/]*$/, ''), A = p => BASE + 'assets/' + p, Q = new URLSearchParams(location.search);
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches, FINE = matchMedia('(pointer: fine)').matches, TALL = matchMedia('(max-aspect-ratio: 4/5)').matches, SAVE = navigator.connection?.saveData;
  const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), S = window.Sound || { on: false, play() {}, tick() {}, water() {}, lift() {}, release() {}, drop() {}, slam() {}, startMusic() {}, enable: async () => false, disable() {} };
  const rs = n => 'Rs ' + n.toLocaleString('en-US'), WA = t => 'https://wa.me/923331155535?text=' + encodeURIComponent(t);

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; // the scenes measure themselves from the top

  /* ---------- hero film ---------- */
  const film = $('.hero__video'), V = TALL ? 'tall' : 'wide';
  const reels = [{ src: `video/hero-${V}.mp4`, lbl: 'Now: the iron' }, { src: `video/water-${V}.mp4`, lbl: 'Now: the water' }]; let ri = 0, wantPlay = !RM && !SAVE;
  film.style.opacity = 0; film.style.transition = 'opacity .35s'; film.addEventListener('playing', () => { film.style.opacity = 1; });
  const showPlay = p => { $('#playIco').setAttribute('d', p ? 'M7 5h4v14H7zM13 5h4v14h-4z' : 'M8 5v14l11-7z'); $('#playBtn').setAttribute('aria-label', p ? 'Pause film' : 'Play film'); };
  function playReel(i) { ri = i; film.src = A(reels[i].src); $('#reelLbl').textContent = reels[i].lbl; if (wantPlay) film.play().catch(() => {}); }
  if (wantPlay) playReel(0); else showPlay(false);
  film.addEventListener('ended', () => playReel((ri + 1) % reels.length));
  $('#reelBtn').addEventListener('click', () => { wantPlay = true; showPlay(true); playReel((ri + 1) % reels.length); });
  $('#playBtn').addEventListener('click', () => { if (film.paused) { wantPlay = true; film.src ? film.play().catch(() => {}) : playReel(0); showPlay(true); } else { wantPlay = false; film.pause(); showPlay(false); } });
  new IntersectionObserver(e => { if (e[0].isIntersecting) { if (wantPlay && film.src) film.play().catch(() => {}); } else film.pause(); }).observe($('.hero'));

  /* short clips: load when close, play only while on screen */
  const near = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const v = e.target; if (!v.src && !SAVE) { v.src = A(v.dataset.src.split('assets/').pop()); if (v.vis && !RM) v.play().catch(() => {}); } near.unobserve(v); } }), { rootMargin: '700px 0px' });
  const seen = new IntersectionObserver(es => es.forEach(e => { e.target.vis = e.isIntersecting; if (e.isIntersecting && !RM && e.target.src) e.target.play?.().catch(() => {}); else e.target.pause?.(); }), { threshold: .2 });
  $$('video.clip').forEach(v => { near.observe(v); seen.observe(v); });

  /* ---------- sound ---------- */
  const sb = $('#soundBtn');
  sb.addEventListener('click', async () => { if (S.on) return S.disable(); sb.setAttribute('aria-busy', 'true'); await S.enable(); sb.removeAttribute('aria-busy'); S.startMusic(); S.play('slam', { gain: .9 }); });
  d.addEventListener('sound', e => { sb.setAttribute('aria-pressed', e.detail); sb.setAttribute('aria-label', e.detail ? 'Turn the sound off' : 'Turn the sound on'); });
  if (FINE) d.addEventListener('pointerover', e => { const t = e.target.closest('a,button,summary,.tile,.card'); if (t && !t.contains(e.relatedTarget)) S.tick(); });
  d.addEventListener('click', e => { if (e.target.closest('a,button,summary') && !e.target.closest('#soundBtn,#plan,[data-theme-b],#waBtn')) S.play('lock', { gain: .55 }); });

  /* ---------- theme ---------- */
  $$('[data-theme-b]').forEach(b => b.addEventListener('click', () => {
    const n = root.dataset.theme === 'light' ? 'dark' : 'light', go = () => { root.dataset.theme = n; store.set('ep2-theme', n); }; S.play('lights', { gain: .8, rate: n === 'light' ? 1.08 : .86 });
    if (!d.startViewTransition || RM) return go(); const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.classList.add('flip'); const t = d.startViewTransition(go); t.ready.then(() => root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`] }, { duration: 750, easing: 'cubic-bezier(.65,0,.35,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {}); t.finished.finally(() => root.classList.remove('flip'));
  }));

  /* ---------- menu ---------- */
  const burger = $('.nav__burger'), setMenu = o => { root.classList.toggle('menu-open', o); burger.setAttribute('aria-expanded', o); burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu'); if (o) setBot(false); };
  burger.addEventListener('click', () => setMenu(!root.classList.contains('menu-open'))); $$('.menu a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  d.addEventListener('keydown', e => { if (e.key === 'Escape') { setMenu(false); setBot(false); } });
  d.addEventListener('pointerdown', e => { if (root.classList.contains('menu-open') && !e.target.closest('#menu,.nav__burger')) setMenu(false); });

  /* ---------- Karachi time: hours, clock, what is on now ---------- */
  function tick() {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Karachi', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date()).map(x => [x.type, x.value])), h = +p.hour % 24, sun = p.weekday === 'Sun', open = !sun && h >= 7;
    $('#clock').textContent = `${String(h).padStart(2, '0')}:${p.minute}`; const txt = open ? 'Open now, until midnight' : sun || (p.weekday === 'Sat' && h < 0) ? 'Closed today, open Monday 7 AM' : 'Opens at 7 AM';
    $$('[data-open]').forEach(e => { e.textContent = txt; }); $$('[data-open-dot]').forEach(e => e.classList.toggle('off', !open));
    hours(h, +p.minute, open);
    const g = $$('.glass'), k = !open ? 0 : h < 17 ? 0 : h < 18 ? 1 : 2; g.forEach((e, i) => { e.classList.toggle('glass--now', i === k); $('.tag', e).lastChild.textContent = open ? 'Happening now' : 'Next up'; });
  }
  function hours(h, m, open) {
    const w = $('#hrs24'); if (!w.children.length) for (let i = 0; i < 24; i++) { const b = d.createElement('i'); b.style.setProperty('--i', i); if (i > 6) b.className = 'o'; w.append(b); }
    [...w.children].forEach((b, i) => b.classList.toggle('now', open && i === h)); const left = 24 * 60 - h * 60 - m, t = `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
    $('#hrsTxt').textContent = open ? `It is ${t} in Karachi. Open for another ${left >= 60 ? Math.floor(left / 60) + ' h ' : ''}${left % 60} min.` : `It is ${t} in Karachi. Closed now. Doors open at 7 AM, Monday to Saturday.`;
  }
  tick(); setInterval(tick, 15000); $('#yr').textContent = new Date().getFullYear();

  /* ---------- the four cards ---------- */
  $$('.fx').forEach(c => c.addEventListener('pointermove', e => { const q = c.getBoundingClientRect(); c.style.setProperty('--mx', e.clientX - q.left + 'px'); c.style.setProperty('--my', e.clientY - q.top + 'px'); }));
  $$('.stars svg').forEach((s, i) => s.style.setProperty('--i', i));
  const said = ['Next level gym in North Nazimabad.', 'Well maintained gym with a proper trainer.', 'Good environment, nice gym theme, nice view from the gym.', 'Overall one of the best gyms in the locality.', 'Nice gym with great atmosphere.'], qEl = $('#quote'); let qi = 0;
  if (!RM) setInterval(() => { if (d.hidden) return; qEl.style.opacity = 0; setTimeout(() => { qEl.textContent = `\u201c${said[qi = (qi + 1) % said.length]}\u201d`; qEl.style.opacity = 1; }, 350); }, 4200);

  /* ---------- room tabs ---------- */
  const tabs = $$('.tab'), stage = $('#stage'), rod = $('.rod__l'); let stageIn = false;
  const media = p => $('.sclip', p), roll = () => $$('.stg').forEach(p => { const v = media(p); if (p.classList.contains('on') && stageIn && !SAVE) { if (!v.src) v.src = A(v.dataset.src.split('assets/').pop()); if (!RM) v.play().catch(() => {}); } else v.pause(); });
  function rodTo(i) { rod.style.setProperty('--w', (i + .5) * 20 + '%'); rod.style.setProperty('--kc', getComputedStyle(tabs[i]).getPropertyValue('--k')); }
  function pick(t, focus) {
    const i = tabs.indexOf(t), next = $('#' + t.getAttribute('aria-controls')), was = $('.stg.on'); if (focus) t.focus({ preventScroll: true }); if (next === was) return;
    tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; }); $$('.stg').forEach(p => p.classList.remove('was')); was.classList.remove('on'); was.classList.add('was'); next.classList.add('on'); setTimeout(() => was.classList.remove('was'), 950);
    rodTo(i); roll(); S.play('lights', { gain: .8, rate: .9 + i * .05 }); S.play('plate', { gain: .4, delay: .08 });
  }
  rodTo(0); new IntersectionObserver(e => { stageIn = e[0].isIntersecting; roll(); }, { rootMargin: '200px 0px' }).observe(stage);
  tabs.forEach((t, i) => { t.addEventListener('click', () => pick(t)); t.addEventListener('keydown', e => { const n = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (n) { e.preventDefault(); pick(tabs[(i + n + tabs.length) % tabs.length], true); } }); });
  $$('[data-room]').forEach(a => a.addEventListener('click', () => pick($('#tab-' + a.dataset.room))));

  /* ---------- recovery prices ---------- */
  $$('#seg button').forEach((b, i, all) => b.addEventListener('click', () => { all.forEach(x => x.setAttribute('aria-pressed', x === b)); $$('#rates b').forEach(p => { p.textContent = 'Rs ' + p.dataset.p.split('|')[i]; }); }));

  /* ---------- load the bar: price, plates and the message ---------- */
  const LIST = { S: 5000, C: 5000, P: 6000, SC: 8500, SP: 10000, CP: 10000, SCP: 13500 }, NAME = { S: 'Strength', C: 'Cardio', P: 'Pool', X: 'CrossFit', L: 'Daily class for ladies' }, PLATE = { S: ['#f0281e', 118], P: ['#3f97ff', 118], C: ['#ffe11a', 112], X: ['#25cf60', 100], L: ['#f3f3ef', 66] };
  const plan = $$('#plan .pick'), has = k => plan.find(b => b.dataset.k === k).getAttribute('aria-pressed') === 'true', nm = $('#nm'), bubble = $('#bubble'), sides = $$('#bar div');
  const chosen = id => $(`#${id} [aria-checked=true]`).textContent;
  function msg() {
    const core = [...'SCP'].filter(has), sum = core.reduce((a, q) => a + LIST[q], 0), b = core.length ? LIST[core.join('')] : 0, total = b + (has('X') ? 3000 : 0), names = [...core, ...['X', 'L'].filter(has)].map(q => NAME[q]);
    $('#tot').textContent = rs(total); $('#save').textContent = !total ? 'Empty bar. Add a plate.' : sum > b ? `a month. You save ${rs(sum - b)}.` : 'a month';
    const want = [...core, ...['X', 'L'].filter(has)].sort((a, z) => PLATE[z][1] - PLATE[a][1]); sides.forEach(s => { $$('i', s).forEach(i => { if (!want.includes(i.dataset.k)) i.remove(); }); want.forEach((k, n) => { let i = $(`i[data-k=${k}]`, s); if (!i) { i = d.createElement('i'); i.dataset.k = k; i.style.cssText = `--k:${PLATE[k][0]};height:${PLATE[k][1]}px`; s.append(i); } i.style.order = n; }); });
    const br = chosen('branch'), t = `Assalam o Alaikum${nm.value.trim() ? ', this is ' + nm.value.trim() : ''}.\n${total ? `I would like to join Edge Physique, ${br}: ${names.join(', ')} (${rs(total)} a month).` : `I would like to ask about joining Edge Physique, ${br}.`}\nI train: ${chosen('when')}.\nIs the zero admission offer still on?`;
    bubble.textContent = t; const sm = d.createElement('small'); sm.textContent = $('#clock').textContent; bubble.append(sm); $('#waBtn').href = WA(t); $('#joinNote').textContent = br === 'Liaquatabad' ? 'Prices are from the Saima Paari Mall list. Ask the desk to confirm them for Liaquatabad.' : 'Prices listed by the gym in December 2026.';
  }
  function toggle(b, on) { const was = b.getAttribute('aria-pressed') === 'true', n = on ?? !was; if (n === was) return; b.setAttribute('aria-pressed', n); if (n && b.dataset.k === 'L') plan.find(x => x.dataset.k === 'S').setAttribute('aria-pressed', 'true'); if (!n && b.dataset.k === 'S') plan.find(x => x.dataset.k === 'L').setAttribute('aria-pressed', 'false'); S.play(n ? 'plate' : 'plate-off', { gain: .9 }); msg(); }
  plan.forEach(b => b.addEventListener('click', () => toggle(b)));
  $$('[data-load]').forEach(a => a.addEventListener('click', () => plan.forEach(b => toggle(b, b.dataset.k === a.dataset.load))));
  ['branch', 'when'].forEach(id => $$(`#${id} .pick`).forEach((p, i, all) => { p.addEventListener('click', () => { all.forEach(x => { x.setAttribute('aria-checked', x === p); }); msg(); }); p.addEventListener('keydown', e => { const n = /Right|Down/.test(e.key) ? 1 : /Left|Up/.test(e.key) ? -1 : 0; if (n) { e.preventDefault(); const q = all[(i + n + all.length) % all.length]; q.focus(); q.click(); } }); }));
  nm.addEventListener('input', () => { const ok = /^[\p{L} .'-]*$/u.test(nm.value); nm.setAttribute('aria-invalid', !ok); $('#nmErr').textContent = ok ? '' : 'Use letters only, like Ayesha.'; msg(); });
  $('#waBtn').addEventListener('click', e => { if (nm.getAttribute('aria-invalid') === 'true') { e.preventDefault(); nm.focus(); } else S.play('bell', { gain: .8 }); });
  msg();

  /* ---------- helper chat: only what the gym has published ---------- */
  const MAP = 'https://www.google.com/maps/search/?api=1&query=Edge+Physique+Fitness+%26+Health+Care+Center+Saima+Pari+Mall+North+Nazimabad+Karachi', hi = t => WA('Hi Edge Physique, ' + t);
  const KB = [
    { k: /(ladies|lady|female|women|woman|girl|larki|khawateen|sister|sonia)/, a: 'The ladies-only evening session is 5 to 6 PM with Sonia Khan, doors closed. Rs 5,000 a month, limited places. Ladies\' strength membership also includes a one-hour daily class for Rs 5,000, or Rs 8,500 with cardio.', btn: ['Ask for a place', hi('I would like a place in the ladies-only evening session, 5 to 6 PM.')] },
    { k: /(time|timing|hour|open|close|kab|kitne baje|sunday|night|morning|subah|raat)/, a: 'Monday to Saturday, 7 AM to midnight. Closed on Sunday.' },
    { k: /(pool|swim|sauna|steam|jacuzzi|ice|recover|water)/, a: 'The pool is heated: Rs 1,000 a visit, Rs 3,000 for 15 visits, Rs 6,000 a month. Sauna and steam or jacuzzi: Rs 1,000, 4,000 or 6,000. Ice bath: Rs 1,500, 5,000 or 10,000.' },
    { k: /(admission|register|joining fee|offer)/, a: 'Admission is normally Rs 7,000. On the current offer it is zero, for new and returning members.', btn: ['Ask if it is still on', hi('is the zero admission offer still on?')] },
    { k: /(fee|price|cost|charge|package|member|month|kitn|paise|rupee|rs\b|crossfit|strength|cardio|bundle)/, a: 'A month: CrossFit Rs 3,000, strength Rs 5,000, cardio Rs 5,000, pool Rs 6,000. Strength and cardio together Rs 8,500. All three with the pool Rs 13,500.', btn: ['Load the bar', '#join'] },
    { k: /(where|address|location|branch|kahan|map|direction|nazimabad|liaquatabad|saima)/, a: 'Main branch: Plot 14B, first floor, Saima Paari Mall, Block H, North Nazimabad. There is also a branch in Liaquatabad, Plot 4, Block 4, near the furniture market.', btn: ['Get directions', MAP] },
    { k: /(phone|number|contact|call|whatsapp|email)/, a: 'Admissions: 0333 1155535. Support: 0370 0367556. Email: edgephysique@gmail.com.', btn: ['WhatsApp us', hi('I have a question.')] },
    { k: /(trainer|coach|personal|diet)/, a: 'Ask the front desk which trainers are free at your time.', btn: ['Ask on WhatsApp', hi('which trainers are available, and what does personal training cost?')] },
    { k: /(salam|hello|hi\b|hey|aoa)/, a: 'Wa Alaikum Assalam! Ask me about prices, hours, the pool or the ladies-only session.' }];
  const fab = $('#botFab'), log = $('#botLog'), inp = $('#botIn'); let greeted = false;
  function say(t, who = 'bot', btn) { const m = d.createElement('div'); m.className = 'msg msg--' + who; m.textContent = t; if (btn) { const a = d.createElement('a'); a.className = 'msg__btn'; a.href = btn[1]; if (btn[1][0] !== '#') { a.target = '_blank'; a.rel = 'noopener'; } else a.addEventListener('click', e => { e.preventDefault(); setBot(false); goTo(btn[1]); }); a.textContent = btn[0]; m.append(d.createElement('br'), a); } log.append(m); log.scrollTop = log.scrollHeight; }
  function ask(q) { say(q, 'me'); const h = KB.find(e => e.k.test(q.toLowerCase())), t = d.createElement('div'); t.className = 'msg msg--bot msg--typing'; t.innerHTML = '<i></i><i></i><i></i>'; log.append(t); log.scrollTop = log.scrollHeight; setTimeout(() => { t.remove(); h ? say(h.a, 'bot', h.btn) : say('I do not have that one. The front desk can answer it on WhatsApp.', 'bot', ['Ask the front desk', hi(q)]); }, RM ? 0 : 600); }
  ['Prices', 'Opening hours', 'Pool', 'Ladies only', 'Admission fee', 'Directions'].forEach(c => { const b = d.createElement('button'); b.type = 'button'; b.textContent = c; b.addEventListener('click', () => ask(c)); $('#botChips').append(b); });
  function setBot(o) { if (o) setMenu(false); root.classList.toggle('bot-open', o); fab.setAttribute('aria-expanded', o); if (o) { if (!greeted) { greeted = true; say('Assalam o Alaikum! Ask me about prices, hours, the pool or the ladies-only session.'); } setTimeout(() => inp.focus({ preventScroll: true }), 250); } }
  fab.addEventListener('click', () => setBot(!root.classList.contains('bot-open'))); $('#botClose').addEventListener('click', () => { setBot(false); fab.focus(); });
  inp.addEventListener('input', () => { $('#botErr').textContent = ''; }); $('#botForm').addEventListener('submit', e => { e.preventDefault(); const q = inp.value.trim(); if (!q) { $('#botErr').textContent = 'Type a question first, like "What time do you open?"'; return inp.focus(); } inp.value = ''; ask(q); });

  /* ---------- cookies: nothing is counted until someone says yes ---------- */
  const ck = $('#ck'), showCk = o => ck.classList.toggle('on', o), choose = v => { store.set('ep2-consent', v); showCk(false); if (v === 'all') count(); }; function count() { /* analytics snippet goes here at launch; runs only after consent */ }
  $('#ckY').addEventListener('click', () => choose('all')); $('#ckN').addEventListener('click', () => choose('essential')); $('#ckC').addEventListener('click', () => { const s = $('#ckS'); if (s.classList.contains('on')) return choose($('#ckV').checked ? 'all' : 'essential'); s.classList.add('on'); $('#ckC').textContent = 'Save'; });
  $('#ckOpen').addEventListener('click', () => { $('#ckV').checked = store.get('ep2-consent') === 'all'; showCk(true); }); if (store.get('ep2-consent') === 'all') count();
  new IntersectionObserver((e, o) => { if (store.get('ep2-consent')) return o.disconnect(); showCk(!e[0].isIntersecting); }).observe($('.hero'));

  /* ---------- gallery: fanned deck and viewer ---------- */
  const SETS = [['Training', [['x-overhead', 'Overhead press behind the rack'], ['x-cable', 'Cable work'], ['x-pushup', 'Push-ups on the lane'], ['x-side', 'Under the blue lights'], ['x-curl', 'Barbell curls'], ['x-pose', 'Between sets'], ['x-pushdown', 'Rope pushdowns']]],
    ['The floor', [['waves', 'Under the wave lights'], ['deadlift', 'The platform'], ['floor', 'Main floor'], ['dumbbells', 'The dumbbell run'], ['machines', 'Plate-loaded row'], ['tower', 'Cable tower'], ['reception', 'Front desk']]],
    ['Cardio and lane', [['cardio', 'Cardio deck'], ['turf', 'The lane'], ['bag', 'Heavy bag'], ['hexlight', 'Hexagon lights'], ['bikes', 'Spin bikes']]], ['Water', [['pool', 'Heated pool'], ['poolwall', 'Warm walls'], ['tiles', 'Blue tile']]],
    ['Details', [['plates', 'Bumper plates'], ['nopain', 'No pain, no gain'], ['desk', 'The front desk, lit'], ['tubes', 'Light tubes'], ['violet', 'Lights in violet'], ['bells', 'Dumbbells up close']]]];
  const ROT = [-6, 4, -2.5, 5, -4, 3, -5], LIFT = [14, -8, 10, -12, 6, -6, 12], fan = $('#fan'), lb = $('#lb'), touchDeck = () => matchMedia('(hover: none), (max-width: 760px)').matches; let list = [], gi = 0, last = null, cur = 0, dealt = false, fio = null;
  SETS.forEach(([n, it], i) => { const b = d.createElement('button'); b.type = 'button'; b.className = 'pick'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', !i); b.innerHTML = `${n} <span class="n">${it.length}</span>`; b.addEventListener('click', () => showSet(i)); $('#fanTabs').append(b); });
  function renderSet(i) {
    list = SETS[i][1]; const n = list.length; fan.innerHTML = ''; list.forEach(([src, cap], k) => { const c = d.createElement('button'); c.className = 'fcard'; c.type = 'button'; c.style.cssText = `--x:${n < 4 ? 26 + k * 24 : 13 + k * (74 / (n - 1))}%;--r:${ROT[k % 7]}deg;--y:${LIFT[k % 7]}px;--z:${10 + k}`; c.setAttribute('aria-label', 'Open photo: ' + cap); c.innerHTML = `<span class="fcard__in"><img src="${A('img/' + src + '-s.webp')}" alt="${cap}" width="480" height="640" loading="lazy"><span class="fcard__tag">${cap}</span></span>`; c.addEventListener('click', () => lbOpen(k, c)); fan.append(c); });
    $('#fanN').textContent = n; fio?.disconnect(); if (touchDeck()) { fio = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('is-live', e.intersectionRatio > .6)), { root: fan, threshold: [.6] }); $$('.fcard', fan).forEach(c => fio.observe(c)); fan.scrollLeft = 0; }
  }
  function deal() { const q = $$('.fcard__in', fan); if (!window.gsap || RM) return; const w = fan.clientWidth, deck = !touchDeck(); gsap.fromTo(q, { y: 180, x: (k, el) => deck ? (50 - parseFloat(el.parentNode.style.getPropertyValue('--x'))) / 100 * w : 0, rotation: k => -ROT[k % 7] * 2, opacity: 0 }, { y: 0, x: 0, rotation: 0, opacity: 1, duration: 1.15, ease: 'expo.out', stagger: .07, overwrite: true }); q.forEach((_, k) => S.play('tick', { gain: .5, delay: k * .07, rate: .9 + k * .04 })); }
  function showSet(i) { if (i === cur && dealt) return; $$('#fanTabs .pick').forEach((b, k) => { b.setAttribute('aria-selected', k === i); }); const go = () => { cur = i; renderSet(i); deal(); }, q = $$('.fcard__in', fan); dealt = true; if (window.gsap && !RM && q.length) gsap.to(q, { y: 90, opacity: 0, duration: .3, ease: 'power2.in', stagger: .025, onComplete: go }); else go(); }
  renderSet(0); fan.addEventListener('pointerover', e => { if (!touchDeck()) fan.classList.toggle('is-hovering', !!e.target.closest('.fcard')); }); fan.addEventListener('pointerleave', () => fan.classList.remove('is-hovering'));
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { if (!dealt) { dealt = true; deal(); } o.disconnect(); } }, { threshold: .25 }).observe(fan);
  function lbShow(i) { gi = (i + list.length) % list.length; const [src, cap] = list[gi]; $('#lbImg').src = A('img/' + src + '.webp'); $('#lbImg').alt = cap; $('#lbCap').textContent = cap; $('#lbNum').textContent = `${gi + 1} of ${list.length}`; }
  function lbOpen(i, from) { last = from; lb.hidden = false; root.style.overflow = 'hidden'; window.__lenis?.stop(); lbShow(i); $('.lb__close').focus(); } function lbClose() { lb.hidden = true; root.style.overflow = ''; window.__lenis?.start(); last?.focus({ preventScroll: true }); }
  $('.lb__close').addEventListener('click', lbClose); $('.lb__prev').addEventListener('click', () => lbShow(gi - 1)); $('.lb__next').addEventListener('click', () => lbShow(gi + 1)); lb.addEventListener('click', e => { if (e.target === lb) lbClose(); });
  d.addEventListener('keydown', e => { if (lb.hidden) return; if (e.key === 'Escape') lbClose(); else if (e.key === 'ArrowRight') lbShow(gi + 1); else if (e.key === 'ArrowLeft') lbShow(gi - 1); else if (e.key === 'Tab') { const f = $$('.lb__btn'), k = f.indexOf(d.activeElement); e.preventDefault(); f[(k + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); } });
  let tx = null; lb.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true }); lb.addEventListener('touchend', e => { if (tx === null) return; const x = e.changedTouches[0].clientX - tx; if (Math.abs(x) > 40) lbShow(gi + (x < 0 ? 1 : -1)); tx = null; });

  /* ---------- drawn pieces ---------- */
  // the ceiling's wave lights as line art, nearest rows amber, the rest blue
  function waves(svg) { const NS = 'http://www.w3.org/2000/svg', g = d.createElementNS(NS, 'g'), out = []; svg.append(g); for (let k = 0; k < 11; k++) { const u = k / 10, y = -92 + 168 * (1 - Math.pow(1 - u, 1.75)), a = 9 * (1 - u) + 2.2, w = 60 - 26 * u, x0 = -150 + (k % 2) * w * .5; let s = `M${x0} ${y}`; for (let x = x0; x < 150; x += w) s += `q${w / 4} ${-a * 2} ${w / 2} 0t${w / 2} 0`; for (const gl of [1, 0]) { const p = d.createElementNS(NS, 'path'); p.setAttribute('d', s); p.setAttribute('fill', 'none'); p.setAttribute('stroke', k < 3 ? '#ffb877' : '#4cc0ff'); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-width', (2.6 - 1.7 * u) * (gl ? 4.5 : 1)); if (gl) p.setAttribute('class', 'gl'); g.append(p); const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = RM ? 0 : L; out.push(p); } } return { g, all: out }; }
  const heroWaves = waves($('.waves-svg'));
  { const w = $('#footW'), K = ['#ff4a3d', '#4fa2ff', '#ffe11a', '#35dc72', '#f3f6f9']; w.innerHTML = [...w.textContent].map((c, i) => c === ' ' ? '<span>&nbsp;</span>' : `<span style="--k:${K[i % 5]}">${c}</span>`).join(''); const L = $$('span', w); w.addEventListener('pointerover', () => S.play('tick', { gain: .5 })); if (!FINE && !RM) new IntersectionObserver(e => { if (e[0].isIntersecting) L.forEach((s, i) => { setTimeout(() => s.classList.add('hit'), i * 70); setTimeout(() => s.classList.remove('hit'), i * 70 + 420); }); }, { threshold: .8 }).observe(w); }
  $$('.split').forEach(el => { const t = el.textContent; el.textContent = ''; [...t].forEach(c => { const s = d.createElement('span'); s.className = 'ch'; s.textContent = c === ' ' ? '\u00a0' : c; el.append(s); }); });
  const quote = $('.story blockquote'); quote.innerHTML = quote.textContent.trim().split(' ').map(w => `<span class="w">${w}</span>`).join(' ');

  // the logo coin: 25 rendered angles, turned by the pointer, the scroll and a slow idle
  const coinC = $('.hero__coin canvas'), cx2 = coinC.getContext('2d'), CN = 25, coin = []; let coinAt = -1; const coinSrc = i => A(`coin/${String(i).padStart(2, '0')}.webp`);
  const coinDraw = t => { let i = Math.round(clamp(t) * (CN - 1)); if (!coin[i]?.ok) i = 12; if (i === coinAt || !coin[i]?.ok) return; coinAt = i; cx2.clearRect(0, 0, 560, 560); cx2.drawImage(coin[i], 0, 0); };
  const coinLoad = i => { if (coin[i]) return; const m = new Image(); m.onload = () => { m.ok = 1; if (i === 12) coinDraw(.5); }; m.src = coinSrc(i); coin[i] = m; }; coinLoad(12);

  /* train under the waves: as many whole photos as the screen holds, lights switched on by scroll */
  const web = $('#lights'), room = $('#room'), force = Q.has('gl'), figs = $$('.rm', room); let lights = null, lp = 0, lx = 0, ly = 0, litStep = 0, names = [];
  const fitN = () => { const n = Math.min(4, Math.max(1, Math.round(innerWidth / innerHeight * 16 / 9))); return { 1: ['waves'], 2: ['waves', 'floor'], 3: ['floor', 'waves', 'cardio'], 4: ['floor', 'waves', 'cardio', 'turf'] }[n]; };
  const state = p => names.map((_, k) => { const s = .15 + k * .33 / Math.max(1, names.length - 1 || 1), e = s + .36; return { on: clamp((p - s) / (e - s)), walk: 1 - clamp((p - .14) / .70) }; });
  function hang() { names = fitN(); figs.forEach(f => { const k = names.indexOf(f.dataset.k); f.classList.toggle('show', k >= 0); f.style.order = k; if (k >= 0) $$('img', f).forEach(i => { if (!i.src) i.src = A(`room/${f.dataset.k}-m.webp`); }); }); }
  function litTo(p) { lp = p; const st = state(p); names.forEach((n, k) => { const f = figs.find(x => x.dataset.k === n); f.style.setProperty('--cap', clamp(st[k].on * 3 - 2)); if (!lights?.ok) { $('.on', f).style.setProperty('--l', st[k].on * 124 + '%'); f.style.setProperty('--walk', st[k].walk); } }); const step = Math.floor(st.reduce((a, s) => a + s.on, 0) * 4); if (step > litStep) S.play('lights', { gain: .7, rate: .84 + step % 9 * .045, pan: step % 2 ? .4 : -.4 }); litStep = step; }
  // loaded as soon as the intro is over, so they are ready long before anyone scrolls here
  async function openRooms() { if (web.dataset.ready) return; web.dataset.ready = 1; hang(); litTo(lp); if (RM) return; const want = names.join(); try { const L = window.roomLights($('canvas', room), BASE, names, force); if (L) { await L.ready; if (want === names.join()) { L.ok = 1; lights = L; room.classList.add('gl'); litTo(lp); } } } catch (x) { console.info('Still rooms used:', x.message); } }
  addEventListener('resize', () => { if (web.dataset.ready && fitN().join() !== names.join()) { room.classList.remove('gl'); if (lights) lights.ok = 0; lights = null; hang(); litTo(lp); } });
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); openRooms(); } }, { rootMargin: '2500px 0px' }).observe(web);
  // every other picture follows quietly, a few at a time, in page order
  const poster = v => { if (v.dataset.poster) { v.poster = A(v.dataset.poster.split('assets/').pop()); delete v.dataset.poster; } }, pIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { pIO.unobserve(e.target); poster(e.target); } }), { rootMargin: '1200px 0px' }); $$('video[data-poster]').forEach(v => pIO.observe(v));
  function warm() { $$('video[data-poster]').forEach(poster); if (SAVE) return; const q = [...d.images].filter(i => i.loading === 'lazy'); let k = 0; const next = () => { const i = q[k++]; if (!i) return; i.loading = 'eager'; if (i.complete) return next(); i.addEventListener('load', next, { once: true }); i.addEventListener('error', next, { once: true }); }; for (let n = 0; n < 4; n++) next(); }

  /* lights on: a real switch; with it off the pointer is a torch */
  const bento = $('#bento'), tiles = $$('.tile', bento), sw = $('#sw'), floorS = $('#floor'); let swTimers = [];
  function lightsSet(on, quiet) { swTimers.forEach(clearTimeout); swTimers = []; sw.setAttribute('aria-checked', on); floorS.classList.toggle('on', on); $('.lo', floorS).textContent = on ? 'Lights on.' : 'Lights off.'; bento.classList.toggle('torch', !on); if (!quiet) S.play('lock', { gain: .9 }); tiles.map((t, i) => [t, i]).sort((a, b) => a[0].offsetLeft + a[0].offsetTop * .6 - b[0].offsetLeft - b[0].offsetTop * .6).forEach(([t], n) => swTimers.push(setTimeout(() => { t.classList.toggle('lit', on); if (on && n % 2 === 0) S.play('lights', { gain: .5, rate: .9 + n * .04, pan: n % 4 ? .4 : -.4 }); }, RM ? 0 : on ? 160 + n * 130 : n * 30))); }
  sw.addEventListener('click', () => lightsSet(sw.getAttribute('aria-checked') !== 'true')); tiles.forEach(t => t.addEventListener('click', () => { if (sw.getAttribute('aria-checked') !== 'true') { t.classList.toggle('lit'); S.play('lights', { gain: .7 }); } }));
  bento.addEventListener('pointermove', e => { if (!bento.classList.contains('torch')) return; tiles.forEach(t => { const q = t.getBoundingClientRect(); t.style.setProperty('--tx', e.clientX - q.left + 'px'); t.style.setProperty('--ty', e.clientY - q.top + 'px'); }); });
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); lightsSet(true, true); } }, { rootMargin: '0px 0px -38% 0px' }).observe(bento);

  /* the lift: 60 real frames, pulled by scroll */
  const LN = 60, lift = $('#lift'), lc2 = $('#liftC'), lctx = lc2.getContext('2d'), LS = innerWidth > innerHeight ? 'w' : 't', lf = []; let la = -1, held = false, topped = false;
  const lDraw = p => { let i = Math.round(clamp(p) * (LN - 1)); while (i > 0 && !lf[i]?.ok) i--; const m = lf[i]; if (!m?.ok || i === la) return; la = i; if (lc2.width !== m.width) { lc2.width = m.width; lc2.height = m.height; lift.style.setProperty('--ar', m.width + '/' + m.height); } lctx.drawImage(m, 0, 0); lift.classList.add('on'); };
  new IntersectionObserver((e, o) => { if (!e[0].isIntersecting) return; o.disconnect(); if (RM || SAVE) return; for (let i = 0; i < LN; i++) { const m = new Image(); m.onload = () => { m.ok = 1; if (i === 0) lDraw(0); }; m.src = A(`lift/${LS}${String(i).padStart(2, '0')}.webp`); lf[i] = m; } }, { rootMargin: '3600px 0px' }).observe(lift);

  let lenis = null; const goTo = id => { const t = $(id); if (!t) return; lenis ? lenis.scrollTo(t, { offset: id === '#top' ? 0 : -76, duration: 1.4 }) : t.scrollIntoView(); };

  /* ---------- scrollbar: a steel bar that loads a plate for every fifth of the page ---------- */
  if (FINE && innerWidth > 900) {
    const bar = d.createElement('div'), T = 74, PAD = 8; bar.className = 'sbar'; bar.setAttribute('aria-hidden', 'true'); bar.innerHTML = '<div class="sbar__t">' + [['#ff4a3d', 21], ['#4fa2ff', 21], ['#ffe11a', 19], ['#35dc72', 16], ['#f3f6f9', 12]].map(([k, w]) => `<i style="--k:${k};--w:${w}px"></i>`).join('') + '<span class="sbar__n">Start</span></div>'; d.body.append(bar); root.classList.add('has-sbar');
    const th = $('.sbar__t', bar), pl = $$('i', bar), nm2 = $('.sbar__n', bar), stops = [['#top', 'Start'], ['.facts', 'Five rooms'], ['#rooms', 'Pick your room'], ['.mosaic', 'Every room'], ['#gallery', 'Inside the Edge'], ['#lights', 'The waves'], ['#floor', 'Lights on'], ['.tour', 'Walk the floor'], ['#water', 'Water'], ['#walls', 'Why the Edge'], ['#day', 'Your day'], ['#lift', 'The lift'], ['#join', 'Your plan'], ['#visit', 'Visit'], ['.ig', 'Instagram']].map(([s, n]) => [$(s), n]);
    const max = () => root.scrollHeight - innerHeight, run = () => innerHeight - PAD * 2 - T; let f = 0, grab = null, q = 0;
    const paint = () => { q = 0; f = clamp(scrollY / Math.max(1, max())); th.style.top = PAD + f * run() + 'px'; pl.forEach((p, i) => p.classList.toggle('l', f >= i * .2 - .001 + (i ? .02 : 0))); let n = stops[0][1]; for (const [e, t] of stops) if (e && e.getBoundingClientRect().top < innerHeight * .5) n = t; nm2.textContent = n; };
    const ask = () => { q ||= requestAnimationFrame(paint); }, to = (y, now) => lenis ? lenis.scrollTo(y, { immediate: now, duration: 1.1, force: true }) : scrollTo({ top: y, behavior: now ? 'auto' : 'smooth' });
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); setInterval(ask, 1500); paint();
    bar.addEventListener('pointerdown', e => { e.preventDefault(); bar.setPointerCapture(e.pointerId); const t = th.getBoundingClientRect(); if (e.clientY >= t.top && e.clientY <= t.bottom) { grab = e.clientY - t.top; bar.classList.add('drag'); } else to(clamp((e.clientY - PAD - T / 2) / run()) * max()); });
    bar.addEventListener('pointermove', e => { if (grab !== null) to(clamp((e.clientY - PAD - grab) / run()) * max(), true); }); const end = () => { grab = null; bar.classList.remove('drag'); }; bar.addEventListener('pointerup', end); bar.addEventListener('pointercancel', end);
  }

  /* ---------- no GSAP or reduced motion: show everything, still ---------- */
  const loader = $('.loader'), metas = $$('.ld__meta');
  if (!window.gsap || !window.ScrollTrigger || RM) { root.classList.remove('js'); loader.remove(); metas.forEach(m => m.remove()); heroWaves.all.forEach(p => { p.style.strokeDashoffset = 0; }); hang(); openRooms(); litTo(1); lightsSet(true, true); $$('.fx').forEach(x => x.classList.add('is-in')); $$('.w', quote).forEach(w => w.classList.add('on')); return; }

  gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true }); const E = 'expo.out';
  if (window.Lenis) { lenis = window.__lenis = new Lenis({ lerp: .095, smoothWheel: true, anchors: false }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); }
  gsap.ticker.lagSmoothing(400, 33);
  d.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a || a.getAttribute('href').length < 2 || e.defaultPrevented) return; e.preventDefault(); goTo(a.getAttribute('href')); history.replaceState(null, '', a.getAttribute('href')); });

  /* ---------- intro: the film plays inside the letters, then the camera dives through the D ---------- */
  const chars = $$('.hero__title .ch'), soft = ['.hero__eyebrow', '.hero__sub', '.hero__ctas', '.hero__tools'], kw = $('.knock__w'), ks = $('.knock__s'), cnt = { v: 0 }, grade = $$('.hero__shade, .hero__scan, .hero__wash, .hero__tone'), gOp = grade.map(e => +getComputedStyle(e).opacity || 1);
  kw.innerHTML = [...kw.textContent].map(c => `<span${c === 'D' ? ' class="i"' : ''}>${c}</span>`).join(''); const kL = $$('span', kw);
  gsap.set(chars, { yPercent: 115, rotate: 6 }); gsap.set(soft, { opacity: 0, y: 24 }); gsap.set('.hero__coin', { scale: .4, opacity: 0, rotateY: -180, transformPerspective: 900 }); gsap.set(kL, { yPercent: 115 }); gsap.set(ks, { opacity: 0, y: 10 }); gsap.set(['.nav', '.bot-fab'], { autoAlpha: 0 }); gsap.set(grade, { opacity: 0 }); gsap.set('.hero__media', { scale: 1.3 });
  lenis?.stop(); const seenIt = (() => { try { const s = sessionStorage.getItem('ep-in'); sessionStorage.setItem('ep-in', 1); return s; } catch { return 1; } })(), skip = seenIt || location.hash.length > 1;
  const intro = gsap.timeline({ paused: true }); window.__intro = intro;
  Promise.race([d.fonts?.load ? d.fonts.load('900 100px "Big Shoulders"') : 0, new Promise(r => setTimeout(r, 1400))]).then(() => {
    intro.to('.hero__media', { scale: 1.08, duration: 3.2, ease: 'power1.inOut' }, 0).to(cnt, { v: 100, duration: 2.5, ease: 'power1.inOut', onUpdate: () => { $('#lc').textContent = String(Math.round(cnt.v)).padStart(3, '0'); } }, 0)
      .to(kL, { yPercent: 0, duration: 1.15, ease: E, stagger: .08 }, .1).to(ks, { opacity: 1, y: 0, duration: .7, ease: E }, .6)
      .add(() => { const I = $('.i', kw).getBoundingClientRect(); gsap.set(loader, { transformOrigin: `${I.left + I.width * .17}px ${I.top + I.height * .5}px` }); }, 2.2)
      .to([ks, metas], { opacity: 0, duration: .3, ease: 'power2.in' }, 2.25).to(loader, { scale: 90, duration: 1.35, ease: 'expo.in' }, 2.25).to('.hero__media', { scale: 1, duration: 1.8, ease: E }, 3.1).set(loader, { autoAlpha: 0 }, 3.61)
      .to(grade, { opacity: i => gOp[i], duration: 1.4, ease: 'power2.out' }, 3.25).to(['.nav', '.bot-fab'], { autoAlpha: 1, duration: .8, ease: 'power2.out' }, 3.45).to(chars, { yPercent: 0, rotate: 0, duration: 1.3, ease: E, stagger: .035 }, 3.5)
      .to(heroWaves.all, { strokeDashoffset: 0, duration: 1.5, ease: 'power2.out', stagger: .035 }, 3.5).to('.hero__coin', { scale: 1, opacity: 1, rotateY: 0, duration: 1.7, ease: E }, 3.7).to(soft, { opacity: 1, y: 0, duration: 1, ease: E, stagger: .07 }, 3.85)
      .add(() => { loader.remove(); metas.forEach(m => m.remove()); lenis?.start(); for (let i = 0; i < CN; i++) coinLoad(i); setTimeout(() => { openRooms(); warm(); }, 900); }, 3.7);
    intro.play(skip ? 3.3 : 0); if (skip) { loader.style.display = 'none'; metas.forEach(m => m.remove()); }
    if (location.hash.length > 1) setTimeout(() => { ScrollTrigger.refresh(); goTo(location.hash); }, 500);
  });

  /* coin and waves drift */
  const ptr = { x: 0, y: 0 }, cs = { t: .5 }; let heroIn = true, sp = 0; const hero = $('.hero');
  if (FINE) { const mx = gsap.quickTo('.hero__mark', 'x', { duration: 1, ease: 'power3' }), my = gsap.quickTo('.hero__mark', 'y', { duration: 1, ease: 'power3' }); hero.addEventListener('pointermove', e => { ptr.x = e.clientX / innerWidth - .5; ptr.y = e.clientY / innerHeight - .5; mx(ptr.x * -40); my(ptr.y * -30); hero.style.setProperty('--mx', e.clientX + 'px'); hero.style.setProperty('--my', e.clientY + 'px'); }); }
  gsap.to(heroWaves.g, { x: 14, duration: 5, ease: 'sine.inOut', repeat: -1, yoyo: true });
  gsap.ticker.add(t => { if (!heroIn) return; const want = .5 + Math.sin(t * .75) * .22 + ptr.x * .55 + sp * .7; cs.t += (want - cs.t) * .07; coinDraw(cs.t); });
  gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true, onUpdate: s => { sp = s.progress; }, onToggle: s => { heroIn = s.isActive || s.progress === 0; } } })
    .to('.hero__media', { scale: .84, yPercent: 8, borderRadius: 20, ease: 'none' }, 0).to('.hero__inner', { yPercent: -18, opacity: .2, ease: 'none' }, 0).to('.hero__mark', { yPercent: -35, scale: 1.15, ease: 'none' }, 0);

  /* nav, progress, marquee speed */
  const spy = $$('.nav__links a').map(a => [a, $(a.getAttribute('href'))]);
  const nav = $('#nav'), speed = { v: 1 }, navTop = y => { const t = y < innerHeight * .72; nav.classList.toggle('is-solid', !t); nav.classList.toggle('dk', t); let on = null; for (const [a, s] of spy) { const b = s.getBoundingClientRect(), h = s.parentElement.classList.contains('pin-spacer') ? s.parentElement.getBoundingClientRect() : b; if (h.top < innerHeight * .45 && h.bottom > innerHeight * .3) on = a; } spy.forEach(([a]) => a.classList.toggle('on', a === on)); }; navTop(scrollY);
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: s => { const y = s.scroll(); navTop(y); nav.classList.toggle('is-hidden', s.direction === 1 && y > innerHeight * .5 && !root.classList.contains('menu-open')); const v = Math.min(Math.abs(s.getVelocity()) / 220, 7); if (1 + v > speed.v) speed.v = 1 + v; } });
  const mq = gsap.fromTo('.ribbon__row', { xPercent: 0 }, { xPercent: -50, duration: 30, ease: 'none', repeat: -1 }); gsap.ticker.add(() => { speed.v += (1 - speed.v) * .06; mq.timeScale(speed.v); });

  /* photo wall: one full-screen photo pulls back into fifteen */
  const grid = $('.mosaic__grid'), centre = $('.is-center', grid), s0 = () => Math.max(innerWidth / centre.offsetWidth, innerHeight / centre.offsetHeight) * 1.02, others = $$('figure:not(.is-center)', grid);
  gsap.timeline({ scrollTrigger: { trigger: '.mosaic__pin', start: 'top top', end: '+=170%', pin: true, scrub: 1, invalidateOnRefresh: true } }).fromTo(grid, { scaleX: s0, scaleY: s0 }, { scaleX: 1, scaleY: 1, ease: 'power1.inOut', duration: 1 }, 0).fromTo(others, { opacity: 0 }, { opacity: 1, stagger: { each: .02, from: 'center', grid: 'auto' }, duration: .5 }, .15).fromTo('.mosaic__title', { opacity: 0, scale: .9 }, { opacity: 1, scale: 1, duration: .35 }, .75);

  /* the lights scene: headline in the dark, then the pictures take the whole screen and stay */
  const lt = { p: 0 }, ptr2 = { x: 0, y: 0 }, frame = () => { if (!lights?.ok) return; lx += (ptr2.x - lx) * .06; ly += (ptr2.y - ly) * .06; const st = state(lt.p), w = st[0].walk; lights.draw(st, lx * .03 * w, ly * .02 * w); }; if (FINE) addEventListener('pointermove', e => { ptr2.x = e.clientX / innerWidth - .5; ptr2.y = e.clientY / innerHeight - .5; });
  gsap.timeline({ scrollTrigger: { trigger: '.web__pin', start: 'top top', end: '+=260%', pin: true, scrub: .6 } }).to(lt, { p: 1, duration: 1, ease: 'none', onUpdate: () => litTo(lt.p) }, 0).to('.web__copy', { opacity: 0, yPercent: -90, duration: .16, ease: 'power1.in' }, .14);
  gsap.from('.web__copy > *', { opacity: 0, y: 70, duration: 1.1, ease: E, stagger: .1, scrollTrigger: { trigger: web, start: 'top 45%' } });
  let webOn = false; ScrollTrigger.create({ trigger: web, start: 'top bottom', end: 'bottom top', onToggle: s => { webOn = s.isActive; } }); gsap.ticker.add(() => { if (webOn) frame(); });

  /* sideways tour on wide screens, native swipe on small ones */
  const mm = gsap.matchMedia(); mm.add('(min-width: 901px)', () => { const track = $('.tour__track'), dist = () => track.scrollWidth - innerWidth; gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.tour', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true } }); });

  /* big cards: pinned, and every card is held still for most of a screen before the next one lands */
  const slides = $$('.deck .slide'), IN = .55, HOLD = .85, deckT = gsap.timeline(); let at = -1, t0 = .55; const lands = [0];
  slides.forEach((s, i) => { if (!i) return; deckT.fromTo(s, { yPercent: 106 }, { yPercent: 0, duration: IN, ease: 'power2.out' }, t0).to(slides[i - 1], { scale: .93, '--dim': .72, duration: IN, ease: 'none' }, t0); lands.push(t0 + IN * .5); t0 += IN + HOLD; }); deckT.to({}, { duration: .001 }, t0);
  function show(i) { if (i === at) return; const dir = i > at; at = i; slides.forEach((s, k) => s.classList.toggle('in', k <= i)); if (i < 0 || !dir) return; const c = slides[i].dataset.c; if (c === 'show') { const fl = $('.flash', slides[i]); [0, .24, .9, 1.7].forEach(k => S.play('shutter', { delay: k, pan: k % 2 ? .5 : -.3 })); gsap.timeline().fromTo(fl, { opacity: .85 }, { opacity: 0, duration: .45 }, 0).fromTo(fl, { opacity: .8 }, { opacity: 0, duration: .45 }, .24).fromTo(fl, { opacity: .6 }, { opacity: 0, duration: .5 }, .9).fromTo(fl, { opacity: .5 }, { opacity: 0, duration: .5 }, 1.7); } else if (c === 'ladies') S.play('slam2', { gain: .7, delay: .72 }); else S.play('slam2', { gain: .5 }); }
  ScrollTrigger.create({ animation: deckT, trigger: '#deck', start: 'top top', end: () => '+=' + t0 * innerHeight, pin: true, scrub: .5, invalidateOnRefresh: true }); let seenDeck = false; const cue = () => { if (!seenDeck) return; const n = deckT.time(); let i = 0; lands.forEach((l, k) => { if (n >= l) i = k; }); show(i); }; deckT.eventCallback('onUpdate', cue); new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); seenDeck = true; cue(); } }, { rootMargin: '0px 0px -40% 0px' }).observe($('#deck'));
  gsap.from('.studio__reel', { rotate: -4, scale: .9, ease: 'none', scrollTrigger: { trigger: '.studio', start: 'top bottom', end: 'center center', scrub: true } }); ScrollTrigger.create({ trigger: '.studio', start: 'top 55%', end: 'bottom 45%', onToggle: s => S.water(s.isActive) });

  /* quote lights up word by word */
  const qw = $$('.w', quote); ScrollTrigger.create({ trigger: quote, start: 'top 78%', end: 'bottom 42%', onUpdate: s => qw.forEach((w, i) => w.classList.toggle('on', i < s.progress * qw.length + .5)) });

  /* the lift */
  gsap.timeline({ scrollTrigger: { trigger: '.lift__pin', start: 'top top', end: '+=200%', pin: true, scrub: .6, onUpdate: s => { const p = clamp((s.progress - .06) / .76); lDraw(p); if (p > .06 && p < .9 && !held && s.isActive) { held = true; S.lift(); } if ((p >= .9 || p <= .02 || !s.isActive) && held) { held = false; S.release(); S.drop(); if (p >= .9) { S.play('bell', { gain: .5 }); topped = true; } else if (p <= .02) S.slam(1); } if (topped && p <= .02) { topped = false; S.slam(1); } }, onToggle: s => { if (!s.isActive && held) { held = false; S.release(); S.drop(); } } } })
    .from('.lift .a', { xPercent: -30, opacity: 0, duration: .16 }, 0).from('.lift .b', { xPercent: -30, opacity: 0, duration: .16 }, .3).from('.lift .c', { xPercent: -30, opacity: 0, duration: .16 }, .6).to('.lift p', { opacity: 0, duration: .1 }, .5).to({}, { duration: .12 }, .88);

  if (FINE) $$('.card').forEach(el => el.addEventListener('pointerenter', () => S.play('lights', { gain: .35, rate: .95 + Math.random() * .15 })));
  const cio = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('is-live', e.isIntersecting)), { rootMargin: '0px -30% 0px -30%', threshold: .3 }); $$('.card').forEach(c => cio.observe(c));

  /* on phones the chat button steps aside for the full-screen scenes */
  const busy = new Set(); ['.hero', '.web__pin', '.lift__pin', '.mosaic__pin', '#deck', '.stage', '.foot'].forEach(q => new IntersectionObserver(e => { e[0].isIntersecting ? busy.add(q) : busy.delete(q); root.classList.toggle('fab-off', busy.size > 0); }, { rootMargin: q === '.foot' ? '0px 0px -60px 0px' : '-46% 0px -46% 0px' }).observe($(q)));

  /* reveals and counters */
  ScrollTrigger.batch('.rv', { start: 'top 90%', onEnter: b => gsap.to(b, { opacity: 1, y: 0, duration: 1.1, ease: E, stagger: .08, onComplete() { b.forEach(x => x.classList.add('is-in')); } }) });
  $$('.count').forEach(c => { const to = +c.dataset.to, dec = !!c.dataset.dec, o = { v: +(c.dataset.from || 0) }, put = () => { c.textContent = dec ? o.v.toFixed(1) : Math.round(o.v).toLocaleString('en-US'); }; put(); ScrollTrigger.create({ trigger: c, start: 'top 88%', once: true, onEnter: () => gsap.to(o, { v: to, duration: 1.9, ease: 'power3.out', onUpdate: put }) }); });

  /* pointer toys on desktop */
  if (FINE) {
    const cur = $('.cursor'), dot = $('.cursor-dot'), cx = gsap.quickTo(cur, 'x', { duration: .45, ease: 'power3' }), cy = gsap.quickTo(cur, 'y', { duration: .45, ease: 'power3' }), dx = gsap.quickTo(dot, 'x', { duration: .08 }), dy = gsap.quickTo(dot, 'y', { duration: .08 }); gsap.set([cur, dot], { x: -100, y: -100 });
    addEventListener('pointermove', e => { cx(e.clientX); cy(e.clientY); dx(e.clientX); dy(e.clientY); }); d.addEventListener('pointerover', e => { const v = e.target.closest('[data-cursor="view"]'), l = e.target.closest('a,button,input,summary'); cur.classList.toggle('is-view', !!v && !l); cur.classList.toggle('is-link', !!l); });
    $$('.mag').forEach(b => { b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * .25, y: (e.clientY - r.top - r.height / 2) * .35, duration: .4, ease: 'power3' }); }); b.addEventListener('pointerleave', () => gsap.to(b, { x: 0, y: 0, duration: .7, ease: 'elastic.out(1,.4)' })); });
    $$('.card, .tile').forEach(c => { c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); gsap.to(c, { rotateY: ((e.clientX - r.left) / r.width - .5) * 9, rotateX: -((e.clientY - r.top) / r.height - .5) * 9, transformPerspective: 900, duration: .5, ease: 'power3' }); }); c.addEventListener('pointerleave', () => gsap.to(c, { rotateY: 0, rotateX: 0, duration: .8, ease: 'power3' })); });
  }
  addEventListener('load', () => ScrollTrigger.refresh());
})();
