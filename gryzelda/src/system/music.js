// @ts-nocheck
/* v1.5.6: muzyka Cichych Wzgórz. Własna, oryginalna melodia w a-moll (z podwyższonym G, jak w molu harmonicznym),
   grana „mandoliną”: każdy dźwięk to dwie struny syntezy Karplus-Strong (szarpnięta struna) z lekkim rozstrojeniem,
   szarpane tremolo dwa razy na krok sekwencera (~14 razy na sekundę). Pod spodem miękkie arpeggio basu,
   całość przez filtr i krótkie echo. „Tamta strona”: dron dwóch rozstrojonych tonów, szum i metaliczne stuknięcia.
   Działa w istniejącym systemie dźwięku (api.Nf): tick co 140 ms, ustawienia muzyki i efektów są respektowane. */
import { api } from "../runtime/api.js";

const mf = (m) => 440 * Math.pow(2, (m - 69) / 12);
/* [nuta MIDI, długość w krokach po 140 ms]; cztery frazy po 64 kroki + takt ciszy */
const MEL = [
  [76, 8], [74, 4], [72, 4], [71, 8], [69, 4], [71, 4], [72, 12], [64, 4], [69, 16],
  [77, 8], [76, 4], [74, 4], [72, 8], [74, 4], [76, 4], [74, 12], [71, 4], [68, 16],
  [69, 4], [72, 4], [76, 8], [77, 8], [76, 4], [74, 4], [76, 8], [72, 4], [69, 4], [71, 16],
  [72, 8], [71, 4], [69, 4], [68, 8], [69, 4], [71, 4], [72, 8], [71, 4], [68, 4], [69, 16],
  [0, 16],
];
const BASS = [45, 40, 41, 45, 50, 48, 43, 40, 45, 41, 45, 40, 41, 40, 45, 45, 45];
const LEN = MEL.reduce((s, n) => s + n[1], 0);
const AT = [];
{
  let p = 0;
  for (let [m, d] of MEL) {
    for (let k = 0; k < d; k++) AT.push([m, k, d]);
    p += d;
  }
}

function bus(a) {
  if (a.cwBus) return a.cwBus;
  let x = a.ctx,
    lp = x.createBiquadFilter(),
    out = x.createGain(),
    dl = x.createDelay(1),
    fb = x.createGain(),
    wet = x.createGain();
  lp.type = "lowpass";
  lp.frequency.value = 3000;
  lp.Q.value = 0.4;
  out.gain.value = 0.9;
  dl.delayTime.value = 0.33;
  fb.gain.value = 0.32;
  wet.gain.value = 0.35;
  lp.connect(out);
  lp.connect(dl);
  dl.connect(fb);
  fb.connect(dl);
  dl.connect(wet);
  wet.connect(out);
  out.connect(a.master);
  a.cwBus = lp;
  return lp;
}
function ks(a, f, decay) {
  a._ks || (a._ks = new Map());
  let key = f.toFixed(2) + ":" + decay,
    b = a._ks.get(key);
  if (b) return b;
  let sr = a.ctx.sampleRate,
    n = Math.floor(sr * 1.6),
    N = Math.max(2, Math.round(sr / f));
  b = a.ctx.createBuffer(1, n, sr);
  let d = b.getChannelData(0);
  /* kostka mandoliny: jasny, ale nie kłujący szum na start */
  let prev = 0;
  for (let i = 0; i < N; i++) ((prev = prev * 0.3 + (Math.random() * 2 - 1) * 0.7), (d[i] = prev));
  for (let i = N; i < n; i++) d[i] = decay * 0.5 * (d[i - N] + d[i - N + 1]);
  a._ks.set(key, b);
  return b;
}
function pluck(a, f, when, g, len, decay = 0.996) {
  let x = a.ctx,
    out = bus(a);
  for (let det of [1, 1.0035]) {
    let s = x.createBufferSource(),
      v = x.createGain();
    s.buffer = ks(a, f * det, decay);
    v.gain.setValueAtTime(g * 0.5, when);
    v.gain.exponentialRampToValueAtTime(0.0006, when + len);
    s.connect(v);
    v.connect(out);
    s.start(when);
    s.stop(when + len + 0.05);
  }
}
function noise(a) {
  if (a._nz) return a._nz;
  let sr = a.ctx.sampleRate,
    b = a.ctx.createBuffer(1, Math.floor(sr * 0.3), sr),
    d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return (a._nz = b);
}
function hiss(a, when, g, len, freq = 1800) {
  let x = a.ctx,
    s = x.createBufferSource(),
    bp = x.createBiquadFilter(),
    v = x.createGain();
  s.buffer = noise(a);
  bp.type = "bandpass";
  bp.frequency.value = freq;
  bp.Q.value = 0.8;
  v.gain.setValueAtTime(g, when);
  v.gain.exponentialRampToValueAtTime(0.0006, when + len);
  s.connect(bp);
  bp.connect(v);
  v.connect(a.master);
  s.start(when, Math.random() * 0.1);
  s.stop(when + len + 0.02);
}

api.cwTick = function cwTick(a) {
  if (!a || !a.ctx) return;
  let now = a.ctx.currentTime + 0.02,
    i = a.cwStep++ || 0;
  if (a.cwMode === "other") {
    /* tamta strona: dron, szum i coś metalowego w oddali */
    i % 24 === 0 && (a.tone(55, 3.6, "sawtooth", 0.028), a.tone(58.3, 3.6, "sawtooth", 0.022), a.tone(110.5, 3.4, "triangle", 0.018));
    hiss(a, now, 0.012 + Math.random() * 0.01, 0.13, 900 + Math.random() * 1400);
    Math.random() < 0.025 && a.tone(170 + Math.random() * 60, 0.5, "square", 0.025, 0, -110);
    i % 48 === 36 && pluck(a, mf(56), now, 0.12, 2.2, 0.993);
    return;
  }
  let loud = a.cwMode === "filip" ? 1.25 : 1,
    p = i % LEN,
    [m, k, d] = AT[p],
    bar = Math.floor(p / 16),
    inBar = p % 16;
  /* bas: pryma, kwinta, oktawa, cicho */
  let root = BASS[bar % BASS.length];
  inBar === 0 && pluck(a, mf(root), now, 0.2 * loud, 2.2, 0.995);
  inBar === 6 && pluck(a, mf(root + 7), now, 0.1 * loud, 1.4, 0.995);
  inBar === 10 && pluck(a, mf(root + 12), now, 0.08 * loud, 1.2, 0.995);
  if (!m) return;
  /* tremolo: dwa szarpnięcia na krok, akcent na początku nuty, lekkie wybrzmienie pod koniec */
  let f = mf(m),
    fade = 1 - (k / d) * 0.35,
    g = (k === 0 ? 0.2 : 0.11) * fade * loud;
  pluck(a, f, now, g * (0.9 + Math.random() * 0.2), k === d - 1 ? 0.6 : 0.24);
  pluck(a, f, now + 0.07, g * 0.8 * (0.9 + Math.random() * 0.2), 0.22);
};
api.cwSfx = function cwSfx(a, t) {
  if (!a || !a.ctx || !a.sfx) return;
  let now = a.ctx.currentTime;
  if (t === "static" || t.indexOf("static:") === 0) {
    /* v1.5.6b: szum radia był ~25 dB cichszy od innych efektów (gain 0,06 na szumie po filtrze pasmowym) i ginął,
       zwłaszcza w głośniku telefonu. Teraz: głośność 0,55–1,7 zależna od bliskości potwora, dłuższy szum + trzaski. */
    let k = t === "static" ? 0.6 : Math.max(0, Math.min(1, parseFloat(t.slice(7)) || 0)),
      g = 0.55 + 1.15 * k,
      len = 0.2 + 0.18 * k;
    hiss(a, now, g, len, 1500);
    hiss(a, now + 0.05, g * 0.7, len * 0.8, 3000);
    for (let q = 0; q < 2 + Math.round(k * 4); q++) hiss(a, now + Math.random() * len, g * 0.9, 0.025, 4200);
    return;
  }
  if (t === "alarm") return [0, 0.22, 0.44].forEach((d, k) => a.tone(k % 2 ? 660 : 880, 0.18, "square", 0.06, d));
  if (t === "ring" || t.indexOf("ring:") === 0) {
    /* stary dzwonek telefonu: dwa szybkie uderzenia młoteczka o dwa dzwonki (1250 i 1580 Hz), głośność z odległości */
    let g = t === "ring" ? 1 : Math.max(0, Math.min(1, parseFloat(t.slice(5)) || 0));
    if (g <= 0) return;
    /* 0,4 s dzwonienia = tyle, ile widać „DRRR” */
    for (let k = 0; k < 9; k++) a.tone(k % 2 ? 1580 : 1250, 0.05, "square", 0.05 * g, k * 0.044);
    return;
  }
};
