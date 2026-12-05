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
  a.cwOut = out;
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
    /* v1.5.6e: bez ciągłego syczenia w tle (brzmiało jak radio, zanim gracz je miał) */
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
  if (t.indexOf("estep:") === 0) {
    /* v1.5.6d: cichy, stłumiony krok chodzącego potwora (szum przez dolnoprzepustowy, 40–70 ms) */
    let [, gs, m] = t.split(":"),
      g = Math.max(0, Math.min(1, parseFloat(gs) || 0));
    if (g <= 0) return;
    let f = m === "heavy" ? 160 : m === "light" ? 520 : 260,
      len = m === "heavy" ? 0.07 : m === "light" ? 0.035 : 0.05;
    hiss(a, now, 0.3 * g, len, f * (0.9 + Math.random() * 0.2));
    return;
  }
  if (t.indexOf("radio:") === 0) return radioLevel(a, Math.max(0, Math.min(1, parseFloat(t.slice(6)) || 0)));
  if (t === "static" || t.indexOf("static:") === 0) {
    /* v1.5.6b: szum radia był ~25 dB cichszy od innych efektów (gain 0,06 na szumie po filtrze pasmowym) i ginął,
       zwłaszcza w głośniku telefonu. Teraz: głośność 0,55–1,7 zależna od bliskości potwora, dłuższy szum + trzaski. */
    let k = t === "static" ? 0.6 : Math.max(0, Math.min(1, parseFloat(t.slice(7)) || 0)),
      g = (0.55 + 1.15 * k) * api.RADIO_STATIC,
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

/* v1.5.6d: radio jak w Silent Hill. Wcześniej co 0,16–1,1 s leciał osobny „puff” szumu z szybkim wygaszaniem,
   co przy zbliżaniu się potwora brzmiało jak rytmiczne „ha-ha-ha” (śmiech), a muzyka szła obok bez ściszenia.
   Teraz: jeden ciągły szum (pętla 2 s, filtr górno- i pasmowoprzepustowy jak głośniczek radia), głośność płynnie
   z bliskości potwora, na to nieregularne trzaski i krótkie „zrywy” sygnału; muzyka miasteczka ścisza się, gdy radio szumi. */
function radioNoise(a) {
  if (a._rnz) return a._rnz;
  let sr = a.ctx.sampleRate,
    b = a.ctx.createBuffer(1, Math.floor(sr * 2), sr),
    d = b.getChannelData(0),
    last = 0;
  /* lekko „brązowiony” biały szum: mniej syczenia, więcej trzeszczenia */
  for (let i = 0; i < d.length; i++) ((last = last * 0.35 + (Math.random() * 2 - 1) * 0.65), (d[i] = last));
  return (a._rnz = b);
}
function radioChain(a) {
  if (a._radio) return a._radio;
  let x = a.ctx,
    src = x.createBufferSource(),
    hp = x.createBiquadFilter(),
    bp = x.createBiquadFilter(),
    g = x.createGain();
  src.buffer = radioNoise(a);
  src.loop = !0;
  hp.type = "highpass";
  hp.frequency.value = 450;
  bp.type = "bandpass";
  bp.frequency.value = 2300;
  bp.Q.value = 0.55;
  g.gain.value = 0;
  src.connect(hp);
  hp.connect(bp);
  bp.connect(g);
  g.connect(a.master);
  src.start();
  return (a._radio = { src, bp, g, k: 0 });
}
function radioLevel(a, k) {
  let r = radioChain(a),
    now = a.ctx.currentTime;
  r.k = k;
  r.at = now;
  /* v1.6.1c: szum co najmniej 40% ciszej niż w 1.5.6e (RADIO_STATIC = 0,6) */
  r.g.gain.setTargetAtTime(k > 0 ? api.radioStaticGain(k) : 0, now, 0.12);
  /* delikatne pływanie strojenia (powolne, bez rytmu) */
  r.bp.frequency.setTargetAtTime(1900 + Math.random() * 900, now, 0.6);
  /* muzyka ścisza się pod szum (do ~30% przy samym potworze) i wraca, gdy cisza */
  a.cwOut && a.cwOut.gain.setTargetAtTime(0.9 * (1 - 0.4 * k), now, 0.25);
  if (k <= 0) return;
  /* trzaski: nieregularne, gęstsze, im bliżej */
  let n = Math.random() < 0.35 + 0.6 * k ? 1 + Math.floor(Math.random() * (1 + 3 * k)) : 0;
  for (let q = 0; q < n; q++) hiss(a, now + Math.random() * 0.1, (0.15 + Math.random() * 0.2) * (0.6 + k) * api.RADIO_STATIC, 0.008 + Math.random() * 0.014, 2500 + Math.random() * 2500);
  /* czasem krótki zryw sygnału (głośniejszy, niższy) */
  Math.random() < 0.05 + 0.12 * k && hiss(a, now + Math.random() * 0.1, (0.18 + 0.25 * k) * api.RADIO_STATIC, 0.09 + Math.random() * 0.1, 1100 + Math.random() * 600);
}
api.RADIO_STATIC = 0.6;
api.radioStaticGain = (k) => (k > 0 ? (0.08 + 0.32 * k) * api.RADIO_STATIC : 0);
api.cwRadioLevel = radioLevel;
/* strażnik: gdy gra przestaje podawać poziom (pauza, menu, karta w tle), szum gaśnie sam po 0,4 s */
api.cwRadioWatch = function (a) {
  let r = a && a._radio;
  r && r.k > 0 && a.ctx && a.ctx.currentTime - (r.at || 0) > 0.4 && radioLevel(a, 0);
};
