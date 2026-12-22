{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = { get(k, s = localStorage) { try { return s.getItem(k); } catch { return null; } }, set(k, v, s) { try { (s || localStorage).setItem(k, v); } catch {} } };
const ADMISSIONS = '923331155535';
const wa = t => `https://wa.me/${ADMISSIONS}?text=${encodeURIComponent(t)}`;
const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rs = n => 'Rs ' + n.toLocaleString('en-US');

/* smooth wheel scrolling on desktop only; touch and keyboard stay native */
let lenis = null;
if (!calm && window.Lenis && matchMedia('(pointer:fine)').matches) { lenis = new Lenis({ lerp: .1, prevent: n => !!(n.closest && n.closest('.dd-l,.sheet,.desk-p')) }); const f = t => { lenis.raf(t); requestAnimationFrame(f); }; requestAnimationFrame(f); }
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || a.classList.contains('skip')) return;
  const t = a.hash === '#top' ? 0 : $(a.hash); if (t === null) return; e.preventDefault();
  if (lenis) { lenis.start(); lenis.scrollTo(t, { offset: t ? -70 : 0, duration: 1.4 }); }
  else scrollTo({ top: t ? t.getBoundingClientRect().top + scrollY - 70 : 0, behavior: calm ? 'auto' : 'smooth' });
  try { history.replaceState(null, '', a.hash); } catch {}
});

/* photographs open like a shutter and drift slightly as you scroll */
if (!calm) {
  const pics = $$('.pic'), io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); e.target.animate({ clipPath: ['inset(14% 9% 14% 9%)', 'inset(0% 0% 0% 0%)'] }, { duration: 1500, easing: 'cubic-bezier(.22,.8,.24,1)' }); }), { threshold: .12 });
  pics.forEach(p => { io.observe(p); $('img', p).style.scale = 1.1; });
  const drift = () => pics.forEach(p => { const r = p.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) $('img', p).style.translate = `0 ${(((r.top + r.height / 2) / innerHeight - .5) * -7).toFixed(2)}%`; });
  addEventListener('scroll', drift, { passive: true }); drift();
}

/* theme: the new light sweeps out from the switch */
$$('[data-theme-b]').forEach(b => b.addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  const go = () => { root.dataset.theme = next; $('meta[name=theme-color]').content = next === 'light' ? '#f1ede6' : '#1a1b1d'; };
  store.set('ep-theme', next);
  if (!document.startViewTransition || calm) return go();
  const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(go).ready.then(() => root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`] }, { duration: 650, easing: 'cubic-bezier(.22,.8,.24,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
}));

/* nav */
const nav = $('#nav'), sheet = $('#sheet'), burger = $('#burger'), vB = $('#visitB'), vM = $('#visitM');
let ly = scrollY; document.body.classList.toggle('past', scrollY > innerHeight * .6);
addEventListener('scroll', () => { const y = scrollY; document.body.classList.toggle('past', y > innerHeight * .6); if (!sheet.classList.contains('open') && Math.abs(y - ly) > 6) { nav.classList.toggle('up', y > ly && y > 500 && !vM.classList.contains('open')); ly = y; } }, { passive: true });
const setSheet = o => { sheet.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); document.body.style.overflow = o ? 'hidden' : ''; if (lenis) o ? lenis.stop() : lenis.start(); };
burger.addEventListener('click', () => setSheet(!sheet.classList.contains('open')));
$$('a', sheet).forEach(a => a.addEventListener('click', () => setSheet(false)));
matchMedia('(min-width:1121px)').addEventListener('change', () => setSheet(false));
const pop = (b, p) => { const set = o => { p.classList.toggle('open', o); b.setAttribute('aria-expanded', o); }; b.addEventListener('click', e => { e.stopPropagation(); set(!p.classList.contains('open')); }); document.addEventListener('click', e => { if (!p.contains(e.target)) set(false); }); addEventListener('keydown', e => { if (e.key === 'Escape' && p.classList.contains('open')) { set(false); b.focus(); } }); return set; };
const setV = pop(vB, vM); $$('a', vM).forEach(a => a.addEventListener('click', () => setV(false)));

/* Karachi time drives the open sign and the day line */
const karachi = () => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Karachi', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map(q => [q.type, q.value])); return { day: p.weekday, h: +p.hour + p.minute / 60 }; };
const day = $('#day'), H0 = 7, H1 = 24, at = h => (h - H0) / (H1 - H0), wave = x => 78 + 30 * Math.sin(x * Math.PI * 7.2 + .6);
const seg = (a, b) => { let d = ''; for (let i = 0; i <= 80; i++) { const x = at(a) + (at(b) - at(a)) * i / 80; d += (i ? 'L' : 'M') + (x * 1000).toFixed(1) + ' ' + wave(x).toFixed(1); } return d; };
day.innerHTML = `<svg viewBox="0 0 1000 150" preserveAspectRatio="none" aria-hidden="true"><path class="base" vector-effect="non-scaling-stroke" d="${seg(7, 24)}"/><path class="hot" vector-effect="non-scaling-stroke" d="${seg(11, 12)}"/><path class="hot" vector-effect="non-scaling-stroke" d="${seg(17, 18)}"/></svg>`
  + [[7, '7 AM', 'first'], [11.5, '11 to 12'], [14.5, '2:30 PM', 'opt'], [17.5, '5 to 6'], [21, '9 PM', 'opt'], [24, 'Midnight', 'last']].map(([h, t, c = '']) => `<span class="lab ${c}" style="left:${at(h) * 100}%">${t}</span>`).join('') + '<div class="now" hidden><span></span></div>';
function tick() {
  const { day: d, h } = karachi(), open = d !== 'Sun' && h >= 7;
  const next = d === 'Sun' ? 'Opens Monday, 7 AM' : 'Opens 7 AM';
  $$('[data-live]').forEach(e => { e.textContent = open ? 'Open until midnight' : next; e.parentNode.classList.toggle('on', open); });
  const n = $('.now', day), t = $('span', n); n.hidden = !open; $('#nowT').hidden = !open;
  if (open) { n.style.left = at(h) * 100 + '%'; const H = Math.floor(h), m = Math.floor((h - H) * 60); t.textContent = `${H % 12 || 12}:${String(m).padStart(2, '0')} ${H < 12 ? 'AM' : 'PM'}`; }
  $$('#hrs [data-d]').forEach(r => r.classList.toggle('td', (r.dataset.d === '0') === (d === 'Sun')));
}
tick(); setInterval(tick, 30000);

/* rooms */
const rooms = $$('.room');
const enter = r => rooms.forEach(q => { q.classList.toggle('on', q === r); $('button', q).setAttribute('aria-expanded', q === r); });
rooms.forEach(r => { let t; const b = $('button', r); b.addEventListener('click', () => enter(r)); b.addEventListener('focus', () => b.matches(':focus-visible') && enter(r)); if (matchMedia('(hover:hover)').matches) { r.addEventListener('mouseenter', () => { t = setTimeout(() => enter(r), 130); }); r.addEventListener('mouseleave', () => clearTimeout(t)); } });

/* segmented controls */
$$('.seg').forEach(s => { const i = $$('input', s), f = () => s.style.setProperty('--i', i.findIndex(x => x.checked)); i.forEach(x => x.addEventListener('change', f)); s._sync = f; f(); });
$$('#recSeg input').forEach(i => i.addEventListener('change', () => $$('#recL b').forEach(b => { b.textContent = 'Rs ' + b.dataset.p.split('|')[+i.value]; })));

/* membership builder: every total below is on the gym's own list */
const LIST = { S: 5000, C: 5000, P: 6000, SC: 8500, SP: 10000, CP: 10000, SCP: 13500 }, NAME = { S: 'Strength machines', C: 'Cardio', P: 'Swimming pool', X: 'CrossFit', L: 'Daily class for ladies' };
const box = Object.fromEntries('SCPXL'.split('').map(k => [k, $('#p' + k)]));
let bill = '';
function price() {
  const L = box.L, okL = box.S.checked && !box.P.checked; if (!okL) L.checked = false; L.disabled = !okL; L.closest('label').classList.toggle('off', !okL);
  const core = 'SCP'.split('').filter(k => box[k].checked), sum = core.reduce((a, k) => a + LIST[k], 0), b = core.length ? LIST[core.join('')] : 0, total = b + (box.X.checked ? 3000 : 0);
  $('#tot').textContent = total ? rs(total) : 'Rs 0';
  $('#save').textContent = !total ? 'Pick at least one to see a price' : sum > b ? `You save ${rs(sum - b)} as a bundle` : 'per month';
  const rows = core.map(k => [NAME[k], rs(LIST[k])]); if (sum > b) rows.push(['Bundle price', '− ' + rs(sum - b)]); if (box.X.checked) rows.push([NAME.X, rs(3000)]); if (L.checked) rows.push([NAME.L, 'Included']); rows.push(['Admission, normally Rs 7,000', 'Rs 0']);
  $('#lines').innerHTML = rows.map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('');
  const names = [...core, ...(box.X.checked ? ['X'] : []), ...(L.checked ? ['L'] : [])].map(k => NAME[k]);
  bill = total ? `${names.join(', ')} (${rs(total)} a month)` : '';
  $('#billB').href = wa(total ? `Hi Edge Physique, I would like to join. My plan: ${bill}. Is the zero admission offer still on?` : 'Hi Edge Physique, I would like to join.');
}
Object.values(box).forEach(b => b.addEventListener('change', price)); price();

/* reviews: a native scroller with buttons and keys */
const qs = $('#qs'), mv = d => { const n = qs.children.length, i = Math.round(qs.scrollLeft / qs.clientWidth); qs.scrollTo({ left: ((i + d + n) % n) * qs.clientWidth, behavior: calm ? 'auto' : 'smooth' }); };
$('#qP').addEventListener('click', () => mv(-1)); $('#qN').addEventListener('click', () => mv(1));
qs.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); mv(e.key === 'ArrowRight' ? 1 : -1); } });

/* themed dropdowns */
const OPT = { plan: [['Strength', 'Rs 5,000 a month'], ['Strength and cardio', 'Rs 8,500 a month'], ['CrossFit', 'Rs 3,000 a month'], ['Swimming pool', 'Rs 6,000 a month'], ['Everything: strength, cardio, pool', 'Rs 13,500 a month'], ['Ladies-only session', 'Rs 5,000 a month'], ['Sauna, jacuzzi or ice bath', 'From Rs 1,000 a visit'], ['Not sure yet', 'We will help you pick']], branch: [['Saima Paari Mall', 'Block H, North Nazimabad'], ['Liaquatabad', 'Block 4, near the furniture market']] };
const val = { plan: '', branch: 'Saima Paari Mall' }, setDD = {};
$$('.dd').forEach(dd => {
  const k = dd.dataset.dd, b = $('.dd-b', dd), l = $('.dd-l', dd); let act = 0;
  l.innerHTML = OPT[k].map(([t, s], i) => `<li role="option" id="${k}-${i}" aria-selected="false"><span>${t}<small>${s}</small></span><svg class="ic" aria-hidden="true"><use href="#i-check"/></svg></li>`).join('');
  const li = [...l.children], mark = i => { act = (i + li.length) % li.length; li.forEach((x, j) => x.classList.toggle('act', j === act)); l.setAttribute('aria-activedescendant', li[act].id); const x = li[act]; if (x.offsetTop < l.scrollTop) l.scrollTop = x.offsetTop - 7; else if (x.offsetTop + x.offsetHeight > l.scrollTop + l.clientHeight) l.scrollTop = x.offsetTop + x.offsetHeight - l.clientHeight + 7; };
  const open = o => { l.classList.toggle('open', o); b.setAttribute('aria-expanded', o); if (o) { mark(Math.max(0, OPT[k].findIndex(x => x[0] === val[k]))); l.focus({ preventScroll: true }); } };
  const pick = i => { val[k] = OPT[k][i][0]; $('span', b).textContent = val[k]; b.classList.remove('ph'); li.forEach((x, j) => x.setAttribute('aria-selected', j === i)); dd.closest('.f').classList.remove('bad'); draft(); };
  setDD[k] = v => { const i = OPT[k].findIndex(x => x[0] === v); if (i > -1) pick(i); };
  b.addEventListener('click', () => open(!l.classList.contains('open')));
  b.addEventListener('keydown', e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(true); } });
  l.addEventListener('keydown', e => { const K = e.key; if (K === 'ArrowDown') mark(act + 1); else if (K === 'ArrowUp') mark(act - 1); else if (K === 'Home') mark(0); else if (K === 'End') mark(-1); else if (K === 'Enter' || K === ' ') { pick(act); open(false); b.focus(); } else if (K === 'Escape') { open(false); b.focus(); } else if (K === 'Tab') { open(false); return; } else { const i = OPT[k].findIndex(x => x[0].toLowerCase().startsWith(K.toLowerCase())); if (K.length === 1 && i > -1) mark(i); return; } e.preventDefault(); });
  li.forEach((x, i) => { x.addEventListener('mousemove', () => act !== i && mark(i)); x.addEventListener('click', () => { pick(i); open(false); b.focus(); }); });
  document.addEventListener('click', e => { if (!dd.contains(e.target)) open(false); });
});

/* join form: builds a WhatsApp message, keeps a draft for this tab */
const form = $('#form'), send = $('#send'), F = { name: $('#fName'), phone: $('#fPhone'), goal: $('#fGoal') };
const when = () => $('input[name=when]:checked').value;
function draft() { if (!form) return; store.set('ep-draft', JSON.stringify({ n: F.name.value, p: F.phone.value, g: F.goal.value, w: when(), ...val }), sessionStorage); link(); }
function link() { send.href = wa(['Hi Edge Physique, I would like to join.', '', `Name: ${F.name.value.trim()}`, `Phone: ${F.phone.value.trim()}`, `Joining for: ${val.plan}`, `Branch: ${val.branch}`, `I train: ${when()}`, F.goal.value.trim() && `Note: ${F.goal.value.trim()}`].filter(x => x !== '' || true).filter(Boolean).join('\n')); }
try { const d = JSON.parse(sessionStorage.getItem('ep-draft') || 'null'); if (d) { F.name.value = d.n || ''; F.phone.value = d.p || ''; F.goal.value = d.g || ''; const w = $$('input[name=when]').find(i => i.value === d.w); if (w) { w.checked = true; w.closest('.seg')._sync(); } if (d.plan) setDD.plan(d.plan); setDD.branch(d.branch); } else setDD.branch('Saima Paari Mall'); } catch { setDD.branch('Saima Paari Mall'); }
const ok = { name: () => F.name.value.trim().length > 1, phone: () => /^(\+?92|0)?3\d{9}$/.test(F.phone.value.replace(/[\s()-]/g, '')) || F.phone.value.replace(/\D/g, '').length >= 10, plan: () => !!val.plan };
form.addEventListener('input', e => { const f = e.target.closest('[data-f]'); if (f && f.classList.contains('bad') && ok[f.dataset.f]()) f.classList.remove('bad'); draft(); });
form.addEventListener('submit', e => { e.preventDefault(); send.click(); });
send.addEventListener('click', e => { const bad = Object.keys(ok).filter(k => { const b = !ok[k](); $(`[data-f=${k}]`).classList.toggle('bad', b); return b; }); if (bad.length) { e.preventDefault(); const t = $(`[data-f=${bad[0]}] input, [data-f=${bad[0]}] .dd-b`); t.focus(); return; } link(); $('#sent').classList.add('on'); try { sessionStorage.removeItem('ep-draft'); } catch {} });

/* front desk answers */
const FAQ = [['When are you open?', 'Monday to Saturday, 7 AM to midnight. Closed on Sunday.'], ['When is it ladies only?', '11 AM to 12 PM on the main floor, and 5 PM to 6 PM with Sonia Khan.'], ['What does it cost?', 'From Rs 3,000 a month for CrossFit and Rs 5,000 for strength or cardio. Bundles are cheaper; see Build your month.'], ['Is there an admission fee?', 'Normally Rs 7,000. The current offer makes it zero for new and returning members.'], ['Is the pool heated?', 'Yes. One visit is Rs 1,000 and a month is Rs 6,000.']];
$('#deskQ').innerHTML = FAQ.map(([q, a], i) => `<button type="button" aria-expanded="false" aria-controls="a${i}">${q}<svg class="ic" aria-hidden="true"><use href="#i-down"/></svg></button><p id="a${i}">${a}</p>`).join('');
$$('#deskQ button').forEach(b => b.addEventListener('click', () => { const o = b.getAttribute('aria-expanded') !== 'true'; $$('#deskQ button').forEach(x => { x.setAttribute('aria-expanded', x === b && o); x.nextElementSibling.classList.toggle('on', x === b && o); }); }));
pop($('#deskB'), $('#deskP'));

/* cookies: nothing is counted until someone says yes */
const ck = $('#ck'), showCk = o => { ck.classList.toggle('on', o); document.body.classList.toggle('ck-open', o); };
const choose = v => { store.set('ep-consent', v); showCk(false); if (v === 'all') count(); };
function count() { /* add the analytics snippet here at launch; it only runs after consent */ }
$('#ckY').addEventListener('click', () => choose('all')); $('#ckN').addEventListener('click', () => choose('essential'));
$('#ckC').addEventListener('click', () => { const s = $('#ckS'); if (s.classList.contains('on')) return choose($('#ckV').checked ? 'all' : 'essential'); s.classList.add('on'); $('#ckC').textContent = 'Save'; });
$('#ckOpen').addEventListener('click', () => { $('#ckV').checked = store.get('ep-consent') === 'all'; showCk(true); });
if (store.get('ep-consent') === 'all') count(); else if (!store.get('ep-consent')) { // on phones and tablets wait until the hero buttons have scrolled away
  if (innerWidth > 1120) setTimeout(() => showCk(true), 3200);
  else { const f = () => { if (scrollY > innerHeight * .8) { removeEventListener('scroll', f); showCk(true); } }; addEventListener('scroll', f, { passive: true }); }
}

/* 3D hero: after first paint, only where it helps */
const save = navigator.connection && navigator.connection.saveData;
const gpu = () => { if (location.search.includes('3d')) return true; try { const g = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true }); if (!g) return false; g.getExtension('WEBGL_lose_context')?.loseContext(); return true; } catch { return false; } }; // no graphics card: the still image stays
if (!calm && !save) addEventListener('load', () => (window.requestIdleCallback || (f => setTimeout(f, 300)))(async () => {
  if (!gpu()) return;
  try { const c = $('#scene'), { startHero } = await import('./hero.js'); startHero(c); c.classList.add('is-on'); } catch (e) { console.info('3D hero skipped:', e.message); }
}, { timeout: 1500 }));
}
