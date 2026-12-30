/* Sons fabriques en direct (aucun fichier audio) + micro : voix et bruit entendu par les creatures. */
(function () {
'use strict';
var ctx = null, master = null, noiseBuf = null, amb = null;
var Snd = window.Snd = { vol: 0.8, ready: false };

Snd.unlock = function () {
  if (!ctx) {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = Snd.vol;
    var comp = ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    var d = noiseBuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    Snd.ready = true;
  }
  if (ctx.state !== 'running') ctx.resume();
};
Snd.setVol = function (v) { Snd.vol = v; if (master) master.gain.value = v; };

function env(g, a, peak, dur) {
  var t = ctx.currentTime;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
}
function noise(type, freq, q, peak, dur, a, sweep, pan) {
  if (!ctx || peak < 0.004) return;
  var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noiseBuf; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q;
  if (sweep) f.frequency.exponentialRampToValueAtTime(sweep, ctx.currentTime + dur);
  env(g, a || 0.005, peak, dur); s.connect(f); f.connect(g); out(g, pan);
  s.start(0, Math.random()); s.stop(ctx.currentTime + dur + 0.05);
}
function tone(type, f0, f1, peak, dur, a, pan) {
  if (!ctx || peak < 0.004) return;
  var o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = f0; o.frequency.exponentialRampToValueAtTime(f1, ctx.currentTime + dur);
  env(g, a || 0.005, peak, dur); o.connect(g); out(g, pan); o.start(); o.stop(ctx.currentTime + dur + 0.05);
}
function out(n, pan) {
  if (pan && ctx.createStereoPanner) { var p = ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); n.connect(p); p.connect(master); }
  else n.connect(master);
}
/* v = volume selon la distance, pan = gauche/droite */
Snd.play = function (k, v, pan) {
  if (!ctx) return;
  v = v === undefined ? 1 : v; pan = pan || 0;
  switch (k) {
    case 'step': noise('lowpass', 380 + Math.random() * 160, 1, 0.16 * v, 0.1, 0.004, 0, pan); break;
    case 'swing': noise('bandpass', 700, 1.5, 0.22 * v, 0.2, 0.05, 2200, pan); break;
    case 'hit': noise('lowpass', 900, 1, 0.7 * v, 0.16, 0.002, 120, pan); tone('sine', 130, 45, 0.6 * v, 0.2, 0.002, pan); break;
    case 'hurt': tone('sawtooth', 210, 90, 0.22 * v, 0.28, 0.01, pan); noise('lowpass', 700, 1, 0.5 * v, 0.2, 0.004, 0, pan); break;
    case 'glass': for (var i = 0; i < 6; i++) tone('triangle', 2200 + Math.random() * 3200, 1800, 0.12 * v, 0.12 + Math.random() * 0.3, 0.002, pan); noise('highpass', 3200, 1, 0.5 * v, 0.28, 0.002, 0, pan); break;
    case 'gun': noise('lowpass', 3500, 0.7, 1.2 * v, 0.5, 0.001, 160, pan); tone('sine', 150, 35, 0.9 * v, 0.3, 0.001, pan); break;
    case 'growl': growl(0.34 * v, 0.9, 70 + Math.random() * 30, pan); break;
    case 'scream': growl(0.6 * v, 1.2, 190, pan); noise('bandpass', 1600, 3, 0.4 * v, 1, 0.1, 700, pan); break;
    case 'bite': noise('bandpass', 1100, 2, 0.6 * v, 0.14, 0.003, 300, pan); break;
    case 'pick': tone('sine', 520, 780, 0.2 * v, 0.16); break;
    case 'click': tone('square', 900, 700, 0.05 * v, 0.05); break;
    case 'wrong': tone('square', 160, 130, 0.22 * v, 0.5); break;
    case 'open': noise('lowpass', 500, 2, 0.6 * v, 0.7, 0.05, 140, pan); tone('sawtooth', 70, 48, 0.2 * v, 0.7, 0.05, pan); break;
    case 'heal': noise('bandpass', 2400, 1, 0.2 * v, 0.5, 0.1); break;
    case 'whisper': whisper(0.26 * v); break;
    case 'sting': [55, 58.3, 82.4, 87.3].forEach(function (f) { tone('sawtooth', f * 2, f * 1.94, 0.2 * v, 2.4, 0.02); }); noise('lowpass', 500, 1, 0.6 * v, 1.2, 0.01, 60); break;
    case 'beat': tone('sine', 62, 38, 0.55 * v, 0.16, 0.01); setTimeout(function () { tone('sine', 56, 36, 0.4 * v, 0.16, 0.01); }, 190); break;
    case 'mem': [392, 466.2, 587.3].forEach(function (f, n) { setTimeout(function () { tone('sine', f, f * 0.995, 0.12 * v, 2.6, 0.3); }, n * 260); }); break;
  }
};
function growl(v, dur, f, pan) {
  if (!ctx || v < 0.004) return;
  var o = ctx.createOscillator(), l = ctx.createOscillator(), lg = ctx.createGain(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
  o.type = 'sawtooth'; o.frequency.value = f; o.frequency.linearRampToValueAtTime(f * 0.65, ctx.currentTime + dur);
  l.type = 'square'; l.frequency.value = 23 + Math.random() * 12; lg.gain.value = f * 0.35; l.connect(lg); lg.connect(o.frequency);
  bp.type = 'bandpass'; bp.frequency.value = f * 6; bp.Q.value = 1.4;
  env(g, 0.12, v, dur); o.connect(bp); bp.connect(g); out(g, pan);
  o.start(); l.start(); o.stop(ctx.currentTime + dur + 0.1); l.stop(ctx.currentTime + dur + 0.1);
}
function whisper(v) {
  for (var i = 0; i < 7; i++) (function (i) {
    setTimeout(function () { noise('bandpass', 1400 + Math.random() * 2600, 5, v, 0.16 + Math.random() * 0.14, 0.04, 900 + Math.random() * 2500, Math.random() * 1.6 - 0.8); }, i * 170);
  })(i);
}
/* Ambiance : vent + grondement, plus lourd la nuit. */
Snd.ambient = function (night, inside) {
  if (!ctx) return;
  if (!amb) {
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), o = ctx.createOscillator(), o2 = ctx.createOscillator(), og = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain();
    s.buffer = noiseBuf; s.loop = true; f.type = 'lowpass'; f.frequency.value = 300; g.gain.value = 0;
    s.connect(f); f.connect(g); g.connect(master); s.start();
    l.frequency.value = 0.09; lg.gain.value = 130; l.connect(lg); lg.connect(f.frequency); l.start();
    o.frequency.value = 43; o2.frequency.value = 45.6; og.gain.value = 0; o.connect(og); o2.connect(og); og.connect(master); o.start(); o2.start();
    amb = { g: g, og: og, f: f };
  }
  var t = ctx.currentTime;
  amb.g.gain.setTargetAtTime(inside ? 0.035 : night ? 0.09 : 0.055, t, 1.5);
  amb.og.gain.setTargetAtTime(night ? 0.16 : 0.05, t, 1.5);
};
Snd.quiet = function () { if (amb) { amb.g.gain.setTargetAtTime(0, ctx.currentTime, 0.5); amb.og.gain.setTargetAtTime(0, ctx.currentTime, 0.5); } };

/* ---------- MICRO ---------- */
var Mic = window.Mic = { on: false, level: 0, onchunk: null, relay: false };
var stream = null, src = null, proc = null, acc = [], accN = 0, hang = 0, floor = 0.006;

Mic.start = function () {
  if (Mic.on) return Promise.resolve(true);
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return Promise.reject(new Error('nomic'));
  Snd.unlock();
  return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, video: false }).then(function (st) {
    stream = st; src = ctx.createMediaStreamSource(st);
    proc = ctx.createScriptProcessor(4096, 1, 1);
    proc.onaudioprocess = capture;
    var mute = ctx.createGain(); mute.gain.value = 0;
    src.connect(proc); proc.connect(mute); mute.connect(ctx.destination);
    Mic.on = true; return true;
  });
};
Mic.stop = function () {
  if (proc) { proc.disconnect(); proc.onaudioprocess = null; proc = null; }
  if (src) { src.disconnect(); src = null; }
  if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; }
  Mic.on = false; Mic.level = 0; acc = []; accN = 0;
};

function capture(e) {
  var d = e.inputBuffer.getChannelData(0), sum = 0, i;
  for (i = 0; i < d.length; i++) sum += d[i] * d[i];
  var rms = Math.sqrt(sum / d.length);
  floor = Math.min(0.03, rms < floor ? floor * 0.9 + rms * 0.1 : floor * 1.002);
  var loud = Math.max(0, Math.min(1, (rms - floor * 1.8 - 0.006) / 0.12));
  Mic.level = Math.max(loud, Mic.level * 0.6);
  if (loud > 0.02) hang = 5; else if (hang > 0) hang--;
  if (!Mic.onchunk || !hang) { flush(); return; }
  /* reduction a 8 kHz (relais) ou 16 kHz (direct) puis codage mu-law : 1 octet par echantillon */
  var rate = Mic.relay ? 8000 : 16000, step = ctx.sampleRate / rate, n = Math.floor(d.length / step), o = new Uint8Array(n);
  for (i = 0; i < n; i++) {
    var a = Math.floor(i * step), b = Math.max(a + 1, Math.floor((i + 1) * step)), s = 0;
    for (var j = a; j < b && j < d.length; j++) s += d[j];
    o[i] = enc(s / (b - a));
  }
  acc.push(o); accN += n; Mic.rate = rate;
  if (accN >= rate / 4) flush();
}
function flush() {
  if (!accN) return;
  var u = new Uint8Array(accN), p = 0, s = '';
  acc.forEach(function (a) { u.set(a, p); p += a.length; }); acc = []; accN = 0;
  for (var i = 0; i < u.length; i++) s += String.fromCharCode(u[i]);
  if (Mic.onchunk) Mic.onchunk(Mic.rate, btoa(s));
}
function enc(x) { var s = x < 0 ? 0 : 128, m = Math.min(1, Math.abs(x)); return s | Math.round(127 * Math.log(1 + 255 * m) / Math.log(256)); }
function dec(b) { var m = (Math.pow(256, (b & 127) / 127) - 1) / 255; return b & 128 ? m : -m; }

var playAt = 0;
/* Voix du partenaire, jouee a la suite avec une petite reserve contre les coupures. */
Mic.play = function (rate, b64) {
  if (!ctx || ctx.state !== 'running') return;
  if (!(rate === 8000 || rate === 16000) || typeof b64 !== 'string' || b64.length > 60000) return;
  var s; try { s = atob(b64); } catch (e) { return; }
  if (!s.length) return;
  var buf = ctx.createBuffer(1, s.length, rate), d = buf.getChannelData(0);
  for (var i = 0; i < s.length; i++) d[i] = dec(s.charCodeAt(i));
  var n = ctx.createBufferSource(); n.buffer = buf; n.connect(master);
  var t = ctx.currentTime;
  if (playAt < t + 0.02) playAt = t + 0.18;
  if (playAt > t + 1.6) return;
  n.start(playAt); playAt += buf.duration;
  Mic.heard = Date.now();
};
})();
