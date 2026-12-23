/* Sound desk. Everything is original and rendered for this site: iron hits, UI clicks and a 132 bpm loop.
   Nothing plays until the visitor asks for it. */
window.Sound = (() => {
  const B = document.currentScript.src.replace(/js\/[^/]*$/, '');
  const FILES = ['beat', 'tune', 'slam', 'slam2', 'plate', 'plate-off', 'lock', 'tick', 'lights', 'shutter', 'bell', 'water', 'heart'];
  let ctx, out, music, fx, low, beatG, tuneG, buf = {}, on = false, ready = null, src = [], under = false, lifting = false, strain = null, pulse = 0, lastTick = 0, vol = { music: .85, fx: .95 };
  try { vol = { ...vol, ...JSON.parse(localStorage.getItem('ep2-vol') || '{}') }; } catch {}
  const ramp = (p, v, t = .15) => { const n = ctx.currentTime; p.cancelScheduledValues(n); p.setValueAtTime(p.value, n); p.linearRampToValueAtTime(v, n + t); };
  function boot() {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return false; ctx = new C();
    const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -7; lim.ratio.value = 9; lim.attack.value = .002; lim.release.value = .18;
    out = ctx.createGain(); out.gain.value = 0; out.connect(lim).connect(ctx.destination);
    low = ctx.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = 19000; low.Q.value = .6;
    music = ctx.createGain(); fx = ctx.createGain(); beatG = ctx.createGain(); tuneG = ctx.createGain(); beatG.gain.value = 0; tuneG.gain.value = 0; levels();
    beatG.connect(low); tuneG.connect(low); low.connect(music).connect(out); fx.connect(out); return true;
  }
  const levels = () => { if (!ctx) return; music.gain.value = vol.music * vol.music * .62; fx.gain.value = vol.fx * vol.fx * 1.2; };
  const load = () => ready ||= Promise.all(FILES.map(async f => { const r = await fetch(`${B}audio/${f}.mp3`); buf[f] = await ctx.decodeAudioData(await r.arrayBuffer()); }));
  function loop() { // both stems share one clock, so muting one never loses the beat
    if (src.length) return; const at = ctx.currentTime + .03;
    for (const [n, g] of [['beat', beatG], ['tune', tuneG]]) { const s = ctx.createBufferSource(); s.buffer = buf[n]; s.loop = true; s.loopStart = .15; s.loopEnd = .15 + 29.0909070; s.connect(g); s.start(at, .15); src.push(s); }
  }
  function play(n, { gain = 1, rate = 1, pan = 0, delay = 0 } = {}) {
    if (!on || !buf[n]) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf[n]; s.playbackRate.value = rate; g.gain.value = gain; s.connect(g);
    if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p).connect(fx); } else g.connect(fx); s.start(ctx.currentTime + delay);
  }
  const mood = () => { if (!ctx || !src.length) return; ramp(beatG.gain, lifting ? 0 : 1, lifting ? .12 : .02); ramp(tuneG.gain, lifting ? .55 : .9, .15); ramp(low.frequency, under ? 420 : lifting ? 900 : 19000, under ? .8 : lifting ? .5 : .05); };
  const api = {
    get on() { return on; }, vol,
    async enable() { if (!ctx && !boot()) return false; await ctx.resume(); on = true; ramp(out.gain, 1, .1); await load(); document.dispatchEvent(new CustomEvent('sound', { detail: true })); return true; },
    disable() { on = false; if (ctx) ramp(out.gain, 0, .2); document.dispatchEvent(new CustomEvent('sound', { detail: false })); },
    startMusic() { if (!on) return; loop(); mood(); },
    play,
    tick() { const n = performance.now(); if (n - lastTick > 55) { lastTick = n; play('tick', { gain: .5, rate: .92 + Math.random() * .16 }); } },
    slam(p) { play(p > .45 ? 'slam' : 'slam2', { gain: .35 + p * .75, rate: .97 + Math.random() * .06 }); if (ctx && on && src.length) { music.gain.cancelScheduledValues(ctx.currentTime); const m = vol.music * vol.music * .62; music.gain.setValueAtTime(m * .3, ctx.currentTime); music.gain.linearRampToValueAtTime(m, ctx.currentTime + .55); } },
    lift() { if (!on || lifting) return; lifting = true; mood(); const a = ctx.createOscillator(), b = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(), n = ctx.currentTime; a.type = b.type = 'sawtooth'; a.frequency.setValueAtTime(46, n); b.frequency.setValueAtTime(46.6, n); a.frequency.linearRampToValueAtTime(92, n + 3); b.frequency.linearRampToValueAtTime(93.4, n + 3); f.type = 'lowpass'; f.Q.value = 5; f.frequency.setValueAtTime(120, n); f.frequency.linearRampToValueAtTime(760, n + 3); g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(.2, n + .7); a.connect(f); b.connect(f); f.connect(g).connect(fx); a.start(); b.start(); strain = { a, b, g }; const beat = () => { if (!lifting) return; play('heart', { gain: .9 }); pulse = setTimeout(beat, 620); }; beat(); },
    release() { if (!lifting) return; lifting = false; clearTimeout(pulse); if (strain) { const { a, b, g } = strain; ramp(g.gain, 0, .05); a.stop(ctx.currentTime + .1); b.stop(ctx.currentTime + .1); strain = null; } },
    drop() { mood(); },
    water(v) { if (under === v) return; under = v; if (on) { mood(); if (v) play('water', { gain: .55 }); } },
    set(k, v) { vol[k] = v; levels(); try { localStorage.setItem('ep2-vol', JSON.stringify(vol)); } catch {} }
  };
  document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : on && ctx.resume(); });
  return api;
})();
