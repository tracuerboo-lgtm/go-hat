/* Nhạc nền cute tự sinh bằng WebAudio (không cần file nhạc).
   3 bản loop: 'intro' (sách → chọn bé), 'name' (đặt tên → chọn nhà), 'game' (chăm bé).
   PDMusic.play(name) chuyển bản có hòa nhạc mượt; setOn(false) tắt hẳn; duck(true) hạ nhỏ khi chơi mini game. */
(function (root) {
  'use strict';
  const mf = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const CH = { C: { b: 48, t: [60, 64, 67] }, Am: { b: 45, t: [57, 60, 64] }, F: { b: 41, t: [57, 60, 65] }, G: { b: 43, t: [59, 62, 67] }, Dm: { b: 50, t: [57, 62, 65] } };
  const N = null;
  const TRACKS = {
    intro: { bpm: 88, voice: 'box', perc: 'none',
      prog: ['C', 'Am', 'F', 'G', 'C', 'Am', 'F', 'G'],
      mel: [[76, N, 79, N, 84, N, 79, N], [81, N, 76, N, 72, N, 76, N], [77, N, 81, N, 84, N, 81, N], [79, N, 83, N, 86, N, 83, 79],
        [84, 83, 84, N, 79, N, 76, N], [81, 79, 76, N, 79, N, 72, N], [77, 81, 84, N, 81, 77, N, N], [79, N, 83, N, 79, N, 74, N]] },
    name: { bpm: 124, voice: 'pluck', perc: 'beat',
      prog: ['C', 'G', 'Am', 'F', 'C', 'G', 'Am', 'F'],
      mel: [[79, N, 84, 79, N, 76, 79, N], [83, N, 79, 83, N, 86, 83, N], [81, N, 84, 81, N, 76, 81, N], [77, 81, 84, N, 81, 77, N, N],
        [84, N, 86, 84, N, 79, 84, N], [83, 86, 83, N, 79, N, 83, N], [81, 84, 88, 84, 81, N, 76, N], [77, N, 81, 77, N, 72, N, N]] },
    game: { bpm: 100, voice: 'marimba', perc: 'shaker',
      prog: ['F', 'C', 'Dm', 'G', 'F', 'C', 'Dm', 'G'],
      mel: [[72, N, 77, N, 76, 72, N, 69], [67, N, 72, N, 76, N, 72, N], [74, N, 77, N, 81, 77, 74, N], [71, N, 74, N, 79, 74, N, N],
        [77, N, 81, N, 79, 77, N, 72], [76, N, 79, N, 84, 79, 76, N], [77, 74, 77, 81, N, 77, 74, N], [74, N, 79, N, 71, N, 67, N]] },
  };

  let ctx = null, master = null, comp = null, noiseBuf = null, on = true, cur = null, timer = null, ducked = false, wanted = null;
  try { const v = localStorage.getItem('petduo.sound'); on = v == null ? true : JSON.parse(v) !== false; } catch (e) { on = true; }

  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return !!ctx; }
    try { ctx = new (root.AudioContext || root.webkitAudioContext)(); } catch (e) { return false; }
    comp = ctx.createDynamicsCompressor(); master = ctx.createGain(); master.gain.value = on ? .55 : 0; master.connect(comp); comp.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return true;
  }
  function tone(dest, f, t, dur, type, vol, atk) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f; atk = atk || .006;
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + atk); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + .05);
  }
  function noise(dest, t, dur, vol, hp) {
    const s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter(); s.buffer = noiseBuf; f.type = 'highpass'; f.frequency.value = hp;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f); f.connect(g); g.connect(dest); s.start(t, Math.random() * .5); s.stop(t + dur + .02);
  }
  function kick(dest, t) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(48, t + .12);
    g.gain.setValueAtTime(.2, t); g.gain.exponentialRampToValueAtTime(.0001, t + .18); o.connect(g); g.connect(dest); o.start(t); o.stop(t + .2);
  }

  function step(tr, i, t, dest) {
    const bar = Math.floor(i / 8) % 8, s = i % 8, ch = CH[tr.prog[bar]], m = tr.mel[bar][s], sd = 60 / tr.bpm / 2;
    if (tr.voice === 'box') {
      if (m != null) { tone(dest, mf(m), t, 1.1, 'sine', .11); tone(dest, mf(m) * 2, t, .5, 'sine', .03); }
      if (s % 2 === 0) tone(dest, mf(ch.t[(s / 2) % 3] - 12), t, .9, 'triangle', .05);
      if (s === 0) tone(dest, mf(ch.b), t, 1.6, 'sine', .12, .03);
    } else if (tr.voice === 'pluck') {
      if (m != null) { tone(dest, mf(m), t, .28, 'triangle', .13); tone(dest, mf(m) * 2, t, .12, 'square', .018); }
      if (s % 2 === 0) tone(dest, mf(ch.b + (s === 6 ? 7 : 0)), t, .28, 'sine', .17);
      if (s % 2 === 1) ch.t.forEach(n => tone(dest, mf(n - 12), t, .1, 'triangle', .028));
      if (s === 0 || s === 4) kick(dest, t); if (s % 2 === 1) noise(dest, t, .05, .05, 7500);
    } else {
      if (m != null) { tone(dest, mf(m), t, .5, 'sine', .15); tone(dest, mf(m) * 4, t, .12, 'sine', .035); }
      if (s === 0 || s === 4) tone(dest, mf(ch.b), t, .55, 'sine', .15);
      if (s === 0) ch.t.forEach(n => tone(dest, mf(n - 12), t, sd * 7.5, 'triangle', .02, .25));
      if (s === 2 || s === 6) noise(dest, t, .07, .04, 6500);
    }
  }

  function schedule() {
    if (!cur || !ctx) return; const tr = cur.tr, sd = 60 / tr.bpm / 2;
    while (cur.next < ctx.currentTime + .4) { step(tr, cur.i, cur.next, cur.gain); cur.next += sd; cur.i = (cur.i + 1) % 64; }
  }
  function play(name) {
    wanted = name; if (!TRACKS[name]) return; if (!init()) return;
    if (cur && cur.name === name) return;
    const now = ctx.currentTime;
    if (cur) { const old = cur; old.gain.gain.cancelScheduledValues(now); old.gain.gain.setValueAtTime(old.gain.gain.value, now); old.gain.gain.linearRampToValueAtTime(0, now + .9); setTimeout(() => { try { old.gain.disconnect(); } catch (e) { /* bỏ qua */ } }, 1200); }
    const g = ctx.createGain(); g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(1, now + .9); g.connect(master);
    cur = { name, tr: TRACKS[name], gain: g, next: now + .12, i: 0 };
    if (!timer) timer = setInterval(schedule, 100); schedule();
  }
  function stop() {
    wanted = null; if (!ctx || !cur) return; const old = cur; cur = null; const now = ctx.currentTime;
    old.gain.gain.setValueAtTime(old.gain.gain.value, now); old.gain.gain.linearRampToValueAtTime(0, now + .7); setTimeout(() => { try { old.gain.disconnect(); } catch (e) { /* bỏ qua */ } }, 1000);
  }
  const level = () => (on ? (ducked ? .2 : .55) : 0);
  function setOn(v) { on = !!v; try { localStorage.setItem('petduo.sound', JSON.stringify(on)); } catch (e) { /* bỏ qua */ } if (on) { init(); if (wanted && !cur) play(wanted); } if (master) master.gain.linearRampToValueAtTime(level(), ctx.currentTime + .25); }
  function duck(v) { ducked = !!v; if (master) master.gain.linearRampToValueAtTime(level(), ctx.currentTime + .3); }
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else ctx.resume(); });

  root.PDMusic = { play, stop, setOn, duck, isOn: () => on, unlock: init, now: () => (cur ? cur.name : null), time: () => (ctx ? ctx.currentTime : 0) };
})(typeof window !== 'undefined' ? window : globalThis);
