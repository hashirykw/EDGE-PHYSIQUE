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
    const g = $$('.glass'), k = !open ? 0 : h < 17 ? 0 : h < 18 ? 1 : 2; g.forEach((e, i) => { e.classList.toggle('glass--now', i === k); $('.tag', e).lastChild.textContent = open ? 'Happening now' : 'Next up'; });
  }
  tick(); setInterval(tick, 15000); $('#yr').textContent = new Date().getFullYear();

  /* ---------- room tabs ---------- */
  const tabs = $$('.tab'), pick = (t, f) => { tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !on; }); if (f) t.focus(); t.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); S.play('plate', { gain: .5 }); window.ScrollTrigger?.refresh(); };
  tabs.forEach((t, i) => { t.addEventListener('click', () => pick(t)); t.addEventListener('keydown', e => { const n = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (n) { e.preventDefault(); pick(tabs[(i + n + tabs.length) % tabs.length], true); } }); });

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
  const words = ['No pain no gain', 'Strength', 'Heated pool', 'Cardio', 'CrossFit', 'Ice bath', 'Open till midnight', 'Sauna'], wv = '<svg viewBox="0 0 44 14" aria-hidden="true"><path d="M2 7q5-9 10 0t10 0 10 0 10 0" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>', chunk = words.map(w => `<span class="marquee__item">${w}${wv}</span>`).join(''); $$('.marquee__row').forEach(r => { r.innerHTML = `<div style="display:flex">${chunk}</div><div style="display:flex" aria-hidden="true">${chunk}</div>`.repeat(2); });
  $$('.split').forEach(el => { const t = el.textContent; el.textContent = ''; [...t].forEach(c => { const s = d.createElement('span'); s.className = 'ch'; s.textContent = c === ' ' ? '\u00a0' : c; el.append(s); }); });
  const quote = $('.story blockquote'); quote.innerHTML = quote.textContent.trim().split(' ').map(w => `<span class="w">${w}</span>`).join(' ');

  // the logo coin: 25 rendered angles, turned by the pointer, the scroll and a slow idle
  const coinC = $('.hero__coin canvas'), cx2 = coinC.getContext('2d'), CN = 25, coin = []; let coinAt = -1; const coinSrc = i => A(`coin/${String(i).padStart(2, '0')}.webp`);
  const coinDraw = t => { let i = Math.round(clamp(t) * (CN - 1)); if (!coin[i]?.ok) i = 12; if (i === coinAt || !coin[i]?.ok) return; coinAt = i; cx2.clearRect(0, 0, 560, 560); cx2.drawImage(coin[i], 0, 0); };
  const coinLoad = i => { if (coin[i]) return; const m = new Image(); m.onload = () => { m.ok = 1; if (i === 12) coinDraw(.5); }; m.src = coinSrc(i); coin[i] = m; }; coinLoad(12);

  /* the main floor: real depth, lights switched on by scroll */
  const web = $('#lights'), room = $('#room'), force = Q.has('gl'); let lights = null, lp = 0, lv = null, lx = 0, ly = 0, litStep = 0;
  function litTo(p) { lp = p; const on = clamp(p / .78), step = Math.floor(on * 9); $('#lit').textContent = Math.round(on * 100); room.style.setProperty('--dummy', 0); $('.on', room).style.setProperty('--l', on * 124 + '%'); if (step !== litStep) { if (step > litStep) S.play('lights', { gain: .75, rate: .84 + step * .045, pan: step % 2 ? .4 : -.4 }); litStep = step; } }
  new IntersectionObserver((e, o) => { if (!e[0].isIntersecting) return; o.disconnect(); if (RM) return; try { lights = window.roomLights($('canvas', room), BASE, TALL, force); } catch (x) { console.info('Still room used:', x.message); } lights?.ready.then(() => { room.classList.add('gl'); lights.ok = 1; }).catch(() => { lights = null; }); }, { rootMargin: '1200px 0px' }).observe(web);

  /* the lift: 60 real frames, pulled by scroll */
  const LN = 60, lift = $('#lift'), lc2 = $('#liftC'), lctx = lc2.getContext('2d'), LS = innerWidth > innerHeight ? 'w' : 't', lf = []; let la = -1, held = false, topped = false;
  const lDraw = p => { let i = Math.round(clamp(p) * (LN - 1)); while (i > 0 && !lf[i]?.ok) i--; const m = lf[i]; if (!m?.ok || i === la) return; la = i; if (lc2.width !== m.width) { lc2.width = m.width; lc2.height = m.height; lift.style.setProperty('--ar', m.width + '/' + m.height); } lctx.drawImage(m, 0, 0); lift.classList.add('on'); };
  new IntersectionObserver((e, o) => { if (!e[0].isIntersecting) return; o.disconnect(); if (RM || SAVE) return; for (let i = 0; i < LN; i++) { const m = new Image(); m.onload = () => { m.ok = 1; if (i === 0) lDraw(0); }; m.src = A(`lift/${LS}${String(i).padStart(2, '0')}.webp`); lf[i] = m; } }, { rootMargin: '1800px 0px' }).observe(lift);

  let lenis = null; const goTo = id => { const t = $(id); if (!t) return; lenis ? lenis.scrollTo(t, { offset: id === '#top' ? 0 : -76, duration: 1.4 }) : t.scrollIntoView(); };

  /* ---------- no GSAP or reduced motion: show everything, still ---------- */
  const loader = $('.loader'), metas = $$('.ld__meta');
  if (!window.gsap || !window.ScrollTrigger || RM) { root.classList.remove('js'); loader.remove(); metas.forEach(m => m.remove()); heroWaves.all.forEach(p => { p.style.strokeDashoffset = 0; }); litTo(.8); $$('.w', quote).forEach(w => w.classList.add('on')); return; }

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
      .add(() => { loader.remove(); metas.forEach(m => m.remove()); lenis?.start(); for (let i = 0; i < CN; i++) coinLoad(i); }, 3.7);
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
  const nav = $('#nav'), speed = { v: 1 }; ScrollTrigger.create({ start: 0, end: 'max', onUpdate: s => { nav.classList.toggle('is-hidden', s.direction === 1 && s.scroll() > 300 && !root.classList.contains('menu-open')); gsap.set('.progress', { scaleX: s.progress }); const v = Math.min(Math.abs(s.getVelocity()) / 220, 7); if (1 + v > speed.v) speed.v = 1 + v; } });
  const mq = gsap.fromTo('.marquee__row', { xPercent: 0 }, { xPercent: -25, duration: 24, ease: 'none', repeat: -1 }); gsap.ticker.add(() => { speed.v += (1 - speed.v) * .06; mq.timeScale(speed.v); });

  /* photo wall: one full-screen photo pulls back into fifteen */
  const grid = $('.mosaic__grid'), centre = $('.is-center', grid), s0 = () => Math.max(innerWidth / centre.offsetWidth, innerHeight / centre.offsetHeight) * 1.02, others = $$('figure:not(.is-center)', grid);
  gsap.timeline({ scrollTrigger: { trigger: '.mosaic__pin', start: 'top top', end: '+=170%', pin: true, scrub: 1, invalidateOnRefresh: true } }).fromTo(grid, { scaleX: s0, scaleY: s0 }, { scaleX: 1, scaleY: 1, ease: 'power1.inOut', duration: 1 }, 0).fromTo(others, { opacity: 0 }, { opacity: 1, stagger: { each: .02, from: 'center', grid: 'auto' }, duration: .5 }, .15).fromTo('.mosaic__title', { opacity: 0, scale: .9 }, { opacity: 1, scale: 1, duration: .35 }, .75);

  /* the lights scene */
  const lt = { p: 0 }, frame = () => { if (lights?.ok) { lx += (ptr2.x - lx) * .06; ly += (ptr2.y - ly) * .06; lights.draw(clamp(lt.p / .78), clamp(lt.p * 1.02), lx * .035, ly * .02); } }, ptr2 = { x: 0, y: 0 }; if (FINE) addEventListener('pointermove', e => { ptr2.x = e.clientX / innerWidth - .5; ptr2.y = e.clientY / innerHeight - .5; });
  gsap.timeline({ scrollTrigger: { trigger: '.web__pin', start: 'top top', end: '+=230%', pin: true, scrub: .8 } }).to(lt, { p: 1, duration: 1, ease: 'none', onUpdate: () => litTo(lt.p) }, 0).from('.web__copy > *', { opacity: 0, y: 50, stagger: .07, duration: .22, ease: 'power2.out' }, .26);
  let webOn = false; ScrollTrigger.create({ trigger: web, start: 'top bottom', end: 'bottom top', onToggle: s => { webOn = s.isActive; } }); gsap.ticker.add(() => { if (webOn) frame(); }); if (Q.has('gl')) window.__room = () => ({ lights, lt, frame });

  /* sideways tour on wide screens, native swipe on small ones */
  const mm = gsap.matchMedia(); mm.add('(min-width: 901px)', () => { const track = $('.tour__track'), dist = () => track.scrollWidth - innerWidth; gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.tour', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true } }); });

  /* stacked cards */
  const slides = $$('.slide'); slides.forEach((s, i) => { if (i < slides.length - 1) gsap.to(s, { scale: .9, filter: 'brightness(.35)', ease: 'none', scrollTrigger: { trigger: slides[i + 1], start: 'top bottom', end: 'top 15%', scrub: true } }); gsap.from($('h3', s), { yPercent: 40, opacity: 0, duration: 1.2, ease: E, scrollTrigger: { trigger: s, start: 'top 70%' } }); ScrollTrigger.create({ trigger: s, start: 'top 22%', onEnter: () => { if (s.id === 'proshow') { S.play('shutter'); S.play('shutter', { delay: .22, pan: .5 }); gsap.fromTo($('.flash', s), { opacity: .85 }, { opacity: 0, duration: .5, repeat: 1, repeatDelay: .02 }); } else S.play('slam2', { gain: .5 }); } }); });
  gsap.from('.studio__reel', { rotate: -4, scale: .9, ease: 'none', scrollTrigger: { trigger: '.studio', start: 'top bottom', end: 'center center', scrub: true } }); ScrollTrigger.create({ trigger: '.studio', start: 'top 55%', end: 'bottom 45%', onToggle: s => S.water(s.isActive) });

  /* quote lights up word by word */
  const qw = $$('.w', quote); ScrollTrigger.create({ trigger: quote, start: 'top 78%', end: 'bottom 42%', onUpdate: s => qw.forEach((w, i) => w.classList.toggle('on', i < s.progress * qw.length + .5)) });

  /* the lift */
  gsap.timeline({ scrollTrigger: { trigger: '.lift__pin', start: 'top top', end: '+=200%', pin: true, scrub: .6, onUpdate: s => { const p = clamp((s.progress - .06) / .76); lDraw(p); if (p > .06 && p < .9 && !held && s.isActive) { held = true; S.lift(); } if ((p >= .9 || p <= .02 || !s.isActive) && held) { held = false; S.release(); S.drop(); if (p >= .9) { S.play('bell', { gain: .5 }); topped = true; } else if (p <= .02) S.slam(1); } if (topped && p <= .02) { topped = false; S.slam(1); } }, onToggle: s => { if (!s.isActive && held) { held = false; S.release(); S.drop(); } } } })
    .from('.lift .a', { xPercent: -30, opacity: 0, duration: .16 }, 0).from('.lift .b', { xPercent: -30, opacity: 0, duration: .16 }, .3).from('.lift .c', { xPercent: -30, opacity: 0, duration: .16 }, .6).to('.lift p', { opacity: 0, duration: .1 }, .5).to({}, { duration: .12 }, .88);

  if (!FINE) { $$('.tile').forEach(el => ScrollTrigger.create({ trigger: el, start: 'top 62%', end: 'bottom 38%', toggleClass: 'is-live', onEnter: () => S.play('lights', { gain: .4 }) })); } else $$('.tile, .card').forEach(el => el.addEventListener('pointerenter', () => S.play('lights', { gain: .35, rate: .95 + Math.random() * .15 })));
  const cio = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('is-live', e.isIntersecting)), { rootMargin: '0px -30% 0px -30%', threshold: .3 }); $$('.card').forEach(c => cio.observe(c));

  /* on phones the chat button steps aside for the full-screen scenes */
  const busy = new Set(); ['.hero', '.web__pin', '.lift__pin', '.mosaic__pin'].forEach(q => new IntersectionObserver(e => { e[0].intersectionRatio > .45 ? busy.add(q) : busy.delete(q); root.classList.toggle('fab-off', busy.size > 0); }, { threshold: [0, .45, .6] }).observe($(q)));

  /* reveals and counters */
  ScrollTrigger.batch('.rv', { start: 'top 90%', onEnter: b => gsap.to(b, { opacity: 1, y: 0, duration: 1.1, ease: E, stagger: .08, onComplete() { b.forEach(x => x.classList.add('is-in')); } }) });
  $$('.count').forEach(c => { const to = +c.dataset.to, dec = !!c.dataset.dec, o = { v: +(c.dataset.from || 0) }, put = () => { c.textContent = dec ? o.v.toFixed(1) : Math.round(o.v).toLocaleString('en-US'); }; put(); ScrollTrigger.create({ trigger: c, start: 'top 88%', once: true, onEnter: () => gsap.to(o, { v: to, duration: 1.9, ease: 'power3.out', onUpdate: put }) }); });
  gsap.from('.foot__big span', { yPercent: 60, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top bottom', end: 'top 45%', scrub: true } });

  /* pointer toys on desktop */
  if (FINE) {
    const cur = $('.cursor'), dot = $('.cursor-dot'), cx = gsap.quickTo(cur, 'x', { duration: .45, ease: 'power3' }), cy = gsap.quickTo(cur, 'y', { duration: .45, ease: 'power3' }), dx = gsap.quickTo(dot, 'x', { duration: .08 }), dy = gsap.quickTo(dot, 'y', { duration: .08 }); gsap.set([cur, dot], { x: -100, y: -100 });
    addEventListener('pointermove', e => { cx(e.clientX); cy(e.clientY); dx(e.clientX); dy(e.clientY); }); d.addEventListener('pointerover', e => { const v = e.target.closest('[data-cursor="view"]'), l = e.target.closest('a,button,input,summary'); cur.classList.toggle('is-view', !!v && !l); cur.classList.toggle('is-link', !!l); });
    $$('.mag').forEach(b => { b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * .25, y: (e.clientY - r.top - r.height / 2) * .35, duration: .4, ease: 'power3' }); }); b.addEventListener('pointerleave', () => gsap.to(b, { x: 0, y: 0, duration: .7, ease: 'elastic.out(1,.4)' })); });
    $$('.card, .tile').forEach(c => { c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); gsap.to(c, { rotateY: ((e.clientX - r.left) / r.width - .5) * 9, rotateX: -((e.clientY - r.top) / r.height - .5) * 9, transformPerspective: 900, duration: .5, ease: 'power3' }); }); c.addEventListener('pointerleave', () => gsap.to(c, { rotateY: 0, rotateX: 0, duration: .8, ease: 'power3' })); });
  }
  addEventListener('load', () => ScrollTrigger.refresh());
})();
