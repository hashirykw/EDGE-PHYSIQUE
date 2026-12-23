{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = { get(k, s = localStorage) { try { return s.getItem(k); } catch { return null; } }, set(k, v, s) { try { (s || localStorage).setItem(k, v); } catch {} } };
const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(pointer:coarse)').matches;
const ADMISSIONS = '923331155535', wa = t => `https://wa.me/${ADMISSIONS}?text=${encodeURIComponent(t)}`, rs = n => 'Rs ' + n.toLocaleString('en-US');
const buzz = p => { try { navigator.vibrate?.(p); } catch {} };
const shake = p => { if (calm) return; const m = $('#main'); m.style.setProperty('--p', p.toFixed(2)); m.classList.remove('shake'); void m.offsetWidth; m.classList.add('shake'); };

const ROOMS = { strength: ['#f0281e', '#ffffff', 25], pool: ['#2e80ff', '#ffffff', 20], cardio: ['#ffe11a', '#111111', 15], crossfit: ['#1fcb5a', '#ffffff', 10], recovery: ['#f3f3ef', '#111111', 5] };
const meta = $('meta[name=theme-color]'); let room = 'strength', iron = null;
const spec = r => ({ color: ROOMS[r][0], mark: ROOMS[r][1], kg: ROOMS[r][2] });
function setRoom(r, loud = true) {
  if (r === room) return; room = r; root.style.setProperty('--c', ROOMS[r][0]); meta.content = ROOMS[r][0]; $('#r-' + r).checked = true;
  if (loud) Sound.play('plate', { rate: 1.5 - ROOMS[r][2] / 38, gain: .85 });
  if (iron) iron.setRoom(spec(r), true); else $('#barP img').src = `/v2/assets/img/bar-${r}.webp`;
}
$$('#rooms input').forEach(i => i.addEventListener('change', () => { setRoom(i.value); iron?.kick(.35); }));

/* headline: the bar pushes it up, so the letters go flat and wide, then spring back when it drops */
const h1 = $('#h1'); let lines = [], table = [], shown = -1;
const LO = 72, HI = 150;
function setH1() {
  const words = innerWidth < 760 ? ['Nobody', 'lifts it', 'for you'] : ['Nobody lifts', 'it for you']; h1.innerHTML = words.map(w => `<span aria-hidden="true">${w}</span>`).join(''); lines = [...h1.children];
  const W = h1.clientWidth, room4 = innerHeight * (innerWidth < 760 ? .46 : .56);
  table = [LO, 90, 110, 130, HI].map(w => lines.map(l => { l.style.fontStretch = w + '%'; l.style.fontSize = '100px'; return 100 * W / l.offsetWidth; }));
  const tall = table[0].reduce((a, b) => a + b, 0) * .79; h1.dataset.lo = tall > room4 ? Math.min(1, (tall - room4) / (tall - table[4].reduce((a, b) => a + b, 0) * .79)) : 0; shown = -1; squash(0);
}
function squash(q) { // q 0 at rest, 1 fully pressed
  const lo = +h1.dataset.lo || 0, k = Math.max(0, Math.min(1, lo + (1 - lo) * q)); if (Math.abs(k - shown) < .003) return; shown = k;
  const p = k * 4, i = Math.min(3, Math.floor(p)), f = p - i, w = [LO, 90, 110, 130, HI];
  lines.forEach((l, n) => { l.style.fontStretch = w[i] + (w[i + 1] - w[i]) * f + '%'; l.style.fontSize = table[i][n] + (table[i + 1][n] - table[i][n]) * f + 'px'; });
}
document.fonts.load('900 100px Anybody').then(() => { setH1(); let w = innerWidth; addEventListener('resize', () => { if (innerWidth !== w || !touch) { w = innerWidth; setH1(); } }); });

/* hold to lift */
const hold = $('#hold'), holdT = $('#holdT'), holdF = $('#holdF'); let peak = 0, reps = 0, first = true, held = 0;
function hit(p) {
  Sound.slam(p); Sound.drop(); shake(p); buzz(p > .5 ? [40, 30, 60] : 18);
  if (first) { first = false; Sound.startMusic(); }
  if (held && peak > .72 && p > .3) { reps++; $('#reps').textContent = reps; $('#repsU').textContent = reps === 1 ? 'rep.' : 'reps.'; $('#repsT').textContent = reps < 5 ? ['', 'Four more.', 'Three more.', 'Two more.', 'Last one.'][reps] : reps === 5 ? 'That is a set. Now come and do it here.' : 'Save some for the gym.'; if (reps === 5) Sound.play('bell', { gain: .75, delay: .35 }); }
  peak = 0;
}
const grab = e => { if (e.button) return; held = performance.now(); e.preventDefault?.(); Sound.lift(); iron ? iron.lift() : 0; hold.classList.add('is'); holdT.textContent = 'Let go to drop'; buzz(12); };
const letGo = () => { if (!hold.classList.contains('is')) return; hold.classList.remove('is'); holdT.textContent = 'Hold to lift'; Sound.release(); if (iron) iron.drop(); else { const long = performance.now() - held > 600; peak = long ? 1 : 0; hit(long ? .85 : .35); } };
hold.addEventListener('pointerdown', e => { grab(e); try { hold.setPointerCapture(e.pointerId); } catch {} }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => hold.addEventListener(t, letGo));
hold.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) grab(e); else if (e.key === ' ') e.preventDefault(); }); hold.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') letGo(); }); hold.addEventListener('blur', letGo); hold.addEventListener('contextmenu', e => e.preventDefault());
if (!touch) { $('#iron').addEventListener('pointerdown', grab); addEventListener('pointerup', letGo); }

/* 3D: only with a real graphics card */
const gpu = () => { try { const g = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true }); if (!g) return false; g.getExtension('WEBGL_lose_context')?.loseContext(); return true; } catch { return false; } };
const ready3d = gpu() ? Promise.all([import('./iron.js'), document.fonts.load('900 100px Anybody')]).then(([m]) => { iron = m.startIron($('#iron'), { room: spec(room), start: 6, calm, onHit: hit, onFrame: (y, st) => { peak = Math.max(peak, y); squash(Math.min(1, y * 1.05) + st.bend * -.5); holdF.style.transform = `scaleX(${Math.max(0, Math.min(1, y))})`; } }); iron.lift(); return true; }).catch(e => { console.info('3D skipped:', e.message); return false; }) : Promise.resolve(false);

/* the gate: sound needs a tap, so the tap starts the show */
const gate = $('#gate'); $('#main').inert = true; $('#nav').inert = true;
async function enter(loud) {
  store.set('ep2-sound', loud ? '1' : '0'); const s = loud ? Sound.enable() : null; if (loud) $('#gOn').lastChild.textContent = 'Loading the bar'; await Promise.race([Promise.all([s, ready3d]), new Promise(r => setTimeout(r, 4500))]);
  gate.classList.add('gone'); document.body.classList.remove('gated'); $('#main').inert = false; $('#nav').inert = false; Sound.play('lock', { gain: .8 });
  if (iron) { $('#top').classList.add('gl'); setTimeout(() => { iron.drop(); iron.fall(5.5); }, 380); } else setTimeout(() => hit(.9), 420);
  hold.focus({ preventScroll: true }); new IntersectionObserver((e, o) => { if (store.get('ep2-consent')) return o.disconnect(); showCk(!e[0].isIntersecting); }).observe(hold);
}
$('#gOn').addEventListener('click', () => enter(true)); $('#gOff').addEventListener('click', () => enter(false)); $('#gOn').focus({ preventScroll: true });

/* sound desk */
const sndB = $('#sndB'), paint = () => { const o = Sound.on; sndB.classList.toggle('on', o); sndB.classList.toggle('playing', o); $('#sndT').textContent = o ? 'Sound on' : 'Sound off'; $('#sndX').textContent = o ? 'Turn sound off' : 'Turn sound on'; }; document.addEventListener('sound', paint);
$('#sndX').addEventListener('click', async () => { if (Sound.on) return Sound.disable(); await Sound.enable(); first = false; Sound.startMusic(); Sound.play('lock'); });
for (const [id, k] of [['#vM', 'music'], ['#vF', 'fx']]) { const r = $(id); r.value = Sound.vol[k]; r.addEventListener('input', () => { Sound.set(k, +r.value); }); r.addEventListener('change', () => k === 'fx' && Sound.play('plate', { gain: .7 })); }

/* small iron on every control */
const HOT = '.btn,.nl,.pick5 label,.can,.tog label,.seg label,.dd-b,.dd-l li,.snd,.theme,summary,.menu a,.sheet a,.ft a';
if (!touch) document.addEventListener('pointerover', e => { const t = e.target.closest?.(HOT); if (t && !t.contains(e.relatedTarget)) Sound.tick(); });
document.addEventListener('click', e => { if (e.target.closest?.('.btn,.nl,.snd,summary,.menu a,.sheet a,.burger') && !e.target.closest('#gate,#lightB,#snap,[data-load],#sndX,#send')) Sound.play('lock', { gain: .6 }); });

/* theme */
$$('[data-theme-b]').forEach(b => b.addEventListener('click', () => { const n = root.dataset.theme === 'light' ? 'dark' : 'light'; root.dataset.theme = n; store.set('ep2-theme', n); Sound.play('lights', { gain: .7, rate: n === 'light' ? 1.08 : .86 }); }));

/* nav */
const nav = $('#nav'), sheet = $('#sheet'), burger = $('#burger'); let ly = scrollY;
addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - ly) > 6 && !sheet.classList.contains('open')) { nav.classList.toggle('up', y > ly && y > 400 && !$('.menu.open')); ly = y; } }, { passive: true });
const setSheet = o => { sheet.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); document.body.style.overflow = o ? 'hidden' : ''; }; burger.addEventListener('click', () => setSheet(!sheet.classList.contains('open'))); $$('a', sheet).forEach(a => a.addEventListener('click', () => setSheet(false)));
const pop = (b, p) => { const set = o => { p.classList.toggle('open', o); b.setAttribute('aria-expanded', o); }; b.addEventListener('click', () => set(!p.classList.contains('open'))); document.addEventListener('click', e => { if (!p.contains(e.target) && !b.contains(e.target)) set(false); }); addEventListener('keydown', e => { if (e.key === 'Escape' && p.classList.contains('open')) { set(false); b.focus(); } }); $$('a', p).forEach(a => a.addEventListener('click', () => set(false))); }; pop($('#visitB'), $('#visitM')); pop(sndB, $('#sndM'));
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a || a.classList.contains('skip')) return; const t = a.hash === '#top' ? root : $(a.hash); if (!t) return; e.preventDefault(); t.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); });

/* opening hours, Karachi time */
const karachi = () => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Karachi', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map(q => [q.type, q.value])); return { day: p.weekday, h: +p.hour + p.minute / 60 }; };
function tickTime() { const { day: d, h } = karachi(), open = d !== 'Sun' && h >= 7; $$('[data-live]').forEach(e => { e.textContent = open ? 'Open until midnight' : d === 'Sun' ? 'Opens Monday, 7 AM' : 'Opens 7 AM'; e.parentNode.classList.toggle('on', open); }); $$('#hrs [data-d]').forEach(r => r.classList.toggle('td', (r.dataset.d === '0') === (d === 'Sun'))); } tickTime(); setInterval(tickTime, 30000);

/* lineup */
$$('.can').forEach(c => c.addEventListener('mouseenter', () => Sound.play('plate', { rate: 1.9 - ROOMS[c.dataset.room][2] / 40, gain: .22 })));
$$('[data-load]').forEach(b => b.addEventListener('click', () => { const r = b.dataset.load; if (r === room) Sound.play('plate', { rate: 1.5 - ROOMS[r][2] / 38, gain: .85 }); setRoom(r); const k = { strength: 'S', cardio: 'C', pool: 'P', crossfit: 'X' }[r]; if (k) { if (!box[k].checked) { box[k].checked = true; price(k); } $('#rates').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); } else $('#recovery').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); }));
if (touch) { const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('seen', e.isIntersecting)), { threshold: .85 }); $$('.can').forEach(c => io.observe(c)); }

/* load the bar: every total is on the gym's own list */
const LIST = { S: 5000, C: 5000, P: 6000, SC: 8500, SP: 10000, CP: 10000, SCP: 13500 }, NAME = { S: 'Strength', C: 'Cardio', P: 'Pool', X: 'CrossFit', L: 'Daily class for ladies' }, PL = { S: ['strength', 100, 30], P: ['pool', 100, 26], C: ['cardio', 100, 22], X: ['crossfit', 100, 17], L: ['recovery', 52, 13] };
const box = Object.fromEntries('SCPXL'.split('').map(k => [k, $('#p' + k)])); let shownTot = 0, tw = 0;
function price(k) {
  const L = box.L, okL = box.S.checked && !box.P.checked; if (!okL) L.checked = false; L.disabled = !okL; L.closest('label').classList.toggle('off', !okL);
  const core = 'SCP'.split('').filter(q => box[q].checked), sum = core.reduce((a, q) => a + LIST[q], 0), b = core.length ? LIST[core.join('')] : 0, total = b + (box.X.checked ? 3000 : 0);
  $$('.side').forEach(s => { const want = 'SPCXL'.split('').filter(q => box[q].checked); [...s.children].forEach(d => want.includes(d.dataset.k) || d.remove()); want.forEach((q, i) => { let d = $(`[data-k=${q}]`, s); if (!d) { d = document.createElement('div'); d.className = 'disk'; d.dataset.k = q; const [r, h, w] = PL[q]; d.style.cssText = `--k:var(--${r});height:${h * .94}%;width:clamp(${w * .62}px,${w / 13}vw,${w * 1.5}px)`; } if (s.children[i] !== d) s.insertBefore(d, s.children[i] || null); }); });
  if (k) { const on = box[k].checked, kg = ROOMS[PL[k][0]][2]; if (on) { Sound.play('plate', { rate: 1.5 - kg / 38, gain: .9, delay: calm ? 0 : .24, pan: .35 }); Sound.play('plate', { rate: 1.44 - kg / 38, gain: .7, delay: calm ? 0 : .27, pan: -.35 }); setTimeout(() => { shake(.32); buzz(20); }, calm ? 0 : 250); } else Sound.play('plate-off', { gain: .7 }); }
  const T = $('#tot'), from = shownTot, t0 = performance.now(); shownTot = total; clearInterval(tw); const put = n => { T.textContent = rs(n); }; if (!k || calm) put(total); else tw = setInterval(() => { const q = Math.min(1, (performance.now() - t0) / 420); put(Math.round((from + (total - from) * (1 - (1 - q) ** 3)) / 100) * 100); if (q === 1) { put(total); clearInterval(tw); } }, 30);
  $('#save').textContent = !total ? 'Empty bar. Add a plate.' : sum > b ? `You save ${rs(sum - b)} as a bundle` : 'a month';
  const rows = core.map(q => [NAME[q], rs(LIST[q])]); if (sum > b) rows.push(['Bundle', '−' + rs(sum - b)]); if (box.X.checked) rows.push([NAME.X, rs(3000)]); if (L.checked) rows.push([NAME.L, 'Included']); rows.push(['Admission, normally Rs 7,000', 'Rs 0']); $('#lines').innerHTML = rows.map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('');
  const names = [...core, ...(box.X.checked ? ['X'] : []), ...(L.checked ? ['L'] : [])].map(q => NAME[q]); $('#billB').href = wa(total ? `Hi Edge Physique, I would like to join. My plan: ${names.join(', ')} (${rs(total)} a month). Is the zero admission offer still on?` : 'Hi Edge Physique, I would like to join.');
}
Object.entries(box).forEach(([k, b]) => b.addEventListener('change', () => price(k))); price();

/* segmented controls, recovery prices, underwater */
$$('.seg').forEach(s => { const i = $$('input', s), f = () => s.style.setProperty('--i', i.findIndex(x => x.checked)); i.forEach(x => x.addEventListener('change', () => { f(); s.id === 'recSeg' ? Sound.play('water', { gain: .7, rate: 1 + .12 * i.indexOf(x) }) : Sound.play('lock', { gain: .5 }); })); s._sync = f; f(); });
$$('#recSeg input').forEach(i => i.addEventListener('change', () => $$('#recL b').forEach(b => { b.textContent = 'Rs ' + b.dataset.p.split('|')[+i.value]; })));
new IntersectionObserver(e => Sound.water(e[0].isIntersecting), { rootMargin: '-48% 0px -48% 0px' }).observe($('#recovery'));

/* lights */
const lights = $('#lights'), lightB = $('#lightB'); lightB.addEventListener('click', () => { const off = lights.classList.contains('off'); lights.classList.toggle('off', !off); lights.classList.toggle('flick', off); lightB.textContent = off ? 'Turn them off' : 'Turn them on'; lightB.setAttribute('aria-pressed', off); Sound.play('lights', { gain: 1, rate: off ? 1 : .8 }); if (off) { Sound.play('lights', { gain: .8, delay: .16, rate: 1.06, pan: 0 }); Sound.play('lights', { gain: .8, delay: .3, rate: .95, pan: .4 }); } });

$('.trip', lights).addEventListener('click', () => lights.classList.contains('off') && lightB.click());

/* press wall flashes */
const fl = $$('#flash i'); let fi = 0; const flash = (d = 0) => setTimeout(() => { const i = fl[fi++ % 3]; i.style.left = 8 + Math.random() * 84 + '%'; i.style.top = 5 + Math.random() * 60 + '%'; i.classList.remove('go'); void i.offsetWidth; i.classList.add('go'); Sound.play('shutter', { gain: .8, rate: .9 + Math.random() * .25, pan: Math.random() * 1.4 - .7 }); }, d);
$('#snap').addEventListener('click', () => { buzz(15); [0, 130, 210, 380].forEach(flash); }); $('#flash').addEventListener('click', () => flash());
if (!calm) new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); [100, 420, 560, 980].forEach(flash); } }, { threshold: .4 }).observe($('#flash'));

/* themed dropdowns */
const OPT = { plan: [['Strength', 'Rs 5,000 a month'], ['Strength and cardio', 'Rs 8,500 a month'], ['CrossFit', 'Rs 3,000 a month'], ['Swimming pool', 'Rs 6,000 a month'], ['Everything: strength, cardio, pool', 'Rs 13,500 a month'], ['Ladies-only session', 'Rs 5,000 a month'], ['Sauna, jacuzzi or ice bath', 'From Rs 1,000 a visit'], ['Not sure yet', 'We will help you pick']], branch: [['Saima Paari Mall', 'Block H, North Nazimabad'], ['Liaquatabad', 'Block 4, near the furniture market']] };
const val = { plan: '', branch: 'Saima Paari Mall' }, setDD = {};
$$('.dd').forEach(dd => {
  const k = dd.dataset.dd, b = $('.dd-b', dd), l = $('.dd-l', dd); let act = 0;
  l.innerHTML = OPT[k].map(([t, s], i) => `<li role="option" id="${k}-${i}" aria-selected="false"><span>${t}<small>${s}</small></span><svg class="ic" aria-hidden="true"><use href="#i-check"/></svg></li>`).join('');
  const li = [...l.children], mark = i => { act = (i + li.length) % li.length; li.forEach((x, j) => x.classList.toggle('act', j === act)); l.setAttribute('aria-activedescendant', li[act].id); const x = li[act]; if (x.offsetTop < l.scrollTop) l.scrollTop = x.offsetTop - 7; else if (x.offsetTop + x.offsetHeight > l.scrollTop + l.clientHeight) l.scrollTop = x.offsetTop + x.offsetHeight - l.clientHeight + 7; };
  const open = o => { l.classList.toggle('open', o); b.setAttribute('aria-expanded', o); if (o) { mark(Math.max(0, OPT[k].findIndex(x => x[0] === val[k]))); l.focus({ preventScroll: true }); } };
  const pick = i => { if (l.classList.contains('open')) Sound.play('lock', { gain: .6 }); val[k] = OPT[k][i][0]; $('span', b).textContent = val[k]; b.classList.remove('ph'); li.forEach((x, j) => x.setAttribute('aria-selected', j === i)); dd.closest('.f').classList.remove('bad'); draft(); };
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
function draft() { if (!form) return; store.set('ep2-draft', JSON.stringify({ n: F.name.value, p: F.phone.value, g: F.goal.value, w: when(), ...val }), sessionStorage); link(); }
function link() { send.href = wa(['Hi Edge Physique, I would like to join.', '', `Name: ${F.name.value.trim()}`, `Phone: ${F.phone.value.trim()}`, `Joining for: ${val.plan}`, `Branch: ${val.branch}`, `I train: ${when()}`, F.goal.value.trim() && `Note: ${F.goal.value.trim()}`].filter(x => x !== '' || true).filter(Boolean).join('\n')); }
try { const d = JSON.parse(sessionStorage.getItem('ep2-draft') || 'null'); if (d) { F.name.value = d.n || ''; F.phone.value = d.p || ''; F.goal.value = d.g || ''; const w = $$('input[name=when]').find(i => i.value === d.w); if (w) { w.checked = true; w.closest('.seg')._sync(); } if (d.plan) setDD.plan(d.plan); setDD.branch(d.branch); } else setDD.branch('Saima Paari Mall'); } catch { setDD.branch('Saima Paari Mall'); }
const ok = { name: () => F.name.value.trim().length > 1, phone: () => /^(\+?92|0)?3\d{9}$/.test(F.phone.value.replace(/[\s()-]/g, '')) || F.phone.value.replace(/\D/g, '').length >= 10, plan: () => !!val.plan };
form.addEventListener('input', e => { const f = e.target.closest('[data-f]'); if (f && f.classList.contains('bad') && ok[f.dataset.f]()) f.classList.remove('bad'); draft(); });
form.addEventListener('submit', e => { e.preventDefault(); send.click(); });
send.addEventListener('click', e => { const bad = Object.keys(ok).filter(k => { const b = !ok[k](); $(`[data-f=${k}]`).classList.toggle('bad', b); return b; }); if (bad.length) { e.preventDefault(); const t = $(`[data-f=${bad[0]}] input, [data-f=${bad[0]}] .dd-b`); t.focus(); return; } link(); $('#sent').classList.add('on'); Sound.play('bell', { gain: .8 }); try { sessionStorage.removeItem('ep2-draft'); } catch {} });


/* cookies: nothing is counted until someone says yes */
const ck = $('#ck'), showCk = o => ck.classList.toggle('on', o), choose = v => { store.set('ep2-consent', v); showCk(false); if (v === 'all') count(); }; function count() { /* analytics snippet goes here at launch; runs only after consent */ }
$('#ckY').addEventListener('click', () => choose('all')); $('#ckN').addEventListener('click', () => choose('essential')); $('#ckC').addEventListener('click', () => { const s = $('#ckS'); if (s.classList.contains('on')) return choose($('#ckV').checked ? 'all' : 'essential'); s.classList.add('on'); $('#ckC').textContent = 'Save'; }); $('#ckOpen').addEventListener('click', () => { $('#ckV').checked = store.get('ep2-consent') === 'all'; showCk(true); }); if (store.get('ep2-consent') === 'all') count();
}
