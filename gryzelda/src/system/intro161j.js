// @ts-nocheck
/* v1.6.1k: scenka otwierająca — sen na polanie.
   Nowa gra: zbliżenie śpiącej Gryzeldy w łóżku (pixel-art), rozmycie i falowanie, polana (strefa 109):
   bez broni, krowa do pogłaskania, Filip biegnie za piłką, która wpada do okienka SUPPORT (400 lat czekania),
   przychodzi Konsultant Pierwszej Linii, broń startowa klasy leży w trawie.
   Po jego pokonaniu: rozmycie, budząca się Gryzelda w łóżku, rozmycie i wioska. */
import { api } from "../runtime/api.js";

const SEN = 109;
const T = () => api.T || 16;
const Y = (t) => api.Y(t);
const nb = (t) =>
  String(t || "")
    .replace(/(^|[\s(„])([aiouwzAIOUWZ]) /g, "$1$2\u00A0")
    .replace(/(^|[\s(„])([aiouwzAIOUWZ]) /g, "$1$2\u00A0");
const startWeapon = (e) => (api.et[e.look && e.look.cls] || api.et.war).start;
const inDream = (e) => !!e && e.zone === SEN;
/* v1.6.1n: teksty FABULARNE snu idą na osobny pasek narracji u góry ekranu (własna kolejka, krótkie czasy).
   Rozmowy z Filipem/krową i akcje gracza idą do zwykłego okienka komunikatów i NATYCHMIAST zastępują poprzednią chmurkę. */
function say(e, t, hold) {
  const s = e.sen || (e.sen = { step: 0, q: [] });
  (s.nq || (s.nq = [])).push({ t: nb(t), hold: hold || 0 });
}
function talk(e, t) {
  (e.msg = nb(t)), (e.msgT = 3.3), (e.msgDur = 3.3);
}
function tickStory(e, n) {
  const s = e.sen;
  s.nq || (s.nq = []);
  if (s.narrT > 0) s.narrT -= n;
  if (!(s.narrT > 0) && s.nq.length) {
    const m = s.nq.shift();
    s.narr = m.t;
    s.narrT = m.hold || Math.max(2.6, 1.6 + m.t.length * 0.03);
  }
  if (!(s.narrT > 0)) s.narr = "";
}
function narrSync(e) {
  if (typeof document === "undefined" || !document.body) return;
  const s = e && e.zone === SEN && e.sen,
    txt = s && s.narr ? s.narr : "";
  let el = document.getElementById("sen-narr");
  if (!txt) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = document.createElement("div");
    el.id = "sen-narr";
    el.style.cssText =
      "position:fixed;z-index:60;pointer-events:none;box-sizing:border-box;background:rgba(22,14,34,0.88);border:2px solid #8a6ab8;box-shadow:0 0 0 2px #1b1424, inset 0 0 0 1px #d8b45a, 0 3px 0 #1b1424;color:#f4ead8;font-family:'VT323',monospace;font-weight:600;text-shadow:2px 2px 0 #000;text-align:center;letter-spacing:0.01em;";
    document.body.appendChild(el);
  }
  if (el.textContent !== txt) el.textContent = txt;
  /* v1.6.1n: duża czcionka; w pionie pasek na pełną szerokość pod HUD-em u góry, zwykły komunikat ląduje pod paskiem */
  const port = window.innerHeight >= window.innerWidth;
  const css = port
    ? "left:8px;right:8px;top:calc(env(safe-area-inset-top, 0px) + 118px);transform:none;width:auto;max-width:none;padding:9px 12px;font-size:26px;line-height:1.3;"
    : "left:50%;right:auto;top:calc(env(safe-area-inset-top, 0px) + 104px);transform:translateX(-50%);width:auto;max-width:min(860px,62vw);padding:8px 18px;font-size:25px;line-height:1.3;";
  if (el.dataset.lay !== css) ((el.dataset.lay = css), (el.style.cssText = el.style.cssText.split("left:")[0] + css));
  api.senNarrBottom = port ? el.getBoundingClientRect().bottom : 0;
}
/* ---------- ekran snu: zbliżenie śpiącej Gryzeldy, rozmycie, falowanie ---------- */
const fx = (api.senFx = { busy: !1, mode: "", el: null, raf: 0 });
const FXOK = () => typeof document !== "undefined" && !!document.body && typeof document.body.appendChild === "function" && typeof requestAnimationFrame === "function";
const R = (g, c, x, y, w, h) => ((g.fillStyle = c), g.fillRect(x, y, w, h));
/* fryzury: 0 Kok, 1 Kucyki, 2 Krótkie, 3 Irokez, 4 Warkocz, 5 Bob, 6 Loki, 7 Długie */
function hairStyle(g, st, hair, cx, br, skin) {
  const dk = shade(hair, -0.28),
    lt = shade(hair, 0.25);
  if (st === 0) {
    /* kok na czubku głowy */
    R(g, dk, cx - 6, 3 + br, 12, 9);
    R(g, hair, cx - 5, 4 + br, 10, 7);
    R(g, lt, cx - 3, 5 + br, 3, 2);
  } else if (st === 1) {
    /* dwa kucyki po bokach poduszki, z gumkami */
    R(g, dk, cx - 22, 20 + br, 8, 18);
    R(g, hair, cx - 21, 21 + br, 6, 16);
    R(g, dk, cx + 14, 20 + br, 8, 18);
    R(g, hair, cx + 15, 21 + br, 6, 16);
    R(g, "#c0392b", cx - 21, 20 + br, 6, 2);
    R(g, "#c0392b", cx + 15, 20 + br, 6, 2);
    R(g, hair, cx - 14, 18 + br, 4, 4);
    R(g, hair, cx + 10, 18 + br, 4, 4);
  } else if (st === 2) {
    /* krótkie: mniejsza masa włosów, widać poduszkę po bokach */
    /* v1.6.1n: krótkie jak na miniaturce — czapka włosów przy głowie, bez włosów rozlanych na poduszkę */
    R(g, "#f4f0e6", cx - 16, 12 + br, 4, 16);
    R(g, "#f4f0e6", cx + 12, 12 + br, 4, 16);
    R(g, hair, cx - 11, 17 + br, 3, 6);
    R(g, hair, cx + 8, 17 + br, 3, 6);
  } else if (st === 3) {
    /* irokez jak na miniaturce w kreatorze: wygolone boki (skóra), wąski grzebień na czubku, zero włosów na boki poduszki.
       v1.6.1n: ścieramy bazowe włosy wokół głowy i na czole, twarz zostaje bez zmian */
    R(g, "#f4f0e6", cx - 16, 11 + br, 32, 1);
    R(g, "#f4f0e6", cx - 16, 12 + br, 8, 16);
    R(g, "#f4f0e6", cx + 8, 12 + br, 8, 16);
    R(g, "#cfc8b4", cx - 16, 27 + br, 8, 1);
    R(g, "#cfc8b4", cx + 8, 27 + br, 8, 1);
    /* wygolone boki i czoło: skóra zamiast włosów */
    R(g, skin, cx - 8, 12 + br, 16, 2);
    R(g, skin, cx - 8, 14 + br, 6, 4);
    R(g, skin, cx + 2, 14 + br, 6, 4);
    R(g, skin, cx - 8, 18 + br, 4, 3);
    R(g, skin, cx + 5, 18 + br, 3, 3);
    R(g, skin, cx - 9, 20 + br, 2, 8);
    R(g, skin, cx + 7, 20 + br, 2, 8);
    /* lekki cień wygolonych boków */
    R(g, shade(skin, -0.1), cx - 8, 14 + br, 2, 4);
    R(g, shade(skin, -0.1), cx + 6, 14 + br, 2, 4);
    /* uszy */
    R(g, skin, cx - 10, 21 + br, 1, 5);
    R(g, shade(skin, -0.15), cx - 10, 22 + br, 1, 3);
    R(g, skin, cx + 9, 21 + br, 1, 5);
    R(g, shade(skin, -0.15), cx + 9, 22 + br, 1, 3);
    /* wąski grzebień irokeza na czubku, schodzi na czoło */
    R(g, dk, cx - 3, 5 + br, 6, 14);
    R(g, hair, cx - 2, 4 + br, 4, 15);
    R(g, lt, cx - 1, 5 + br, 1, 9);
  } else if (st === 4) {
    /* warkocz w dół po prawej stronie, na kołdrze */
    for (let i = 0; i < 5; i++) {
      R(g, dk, cx + 12, 24 + br + i * 4, 6, 5);
      R(g, hair, cx + 13 + (i % 2), 25 + br + i * 4, 4, 3);
    }
    R(g, "#c0392b", cx + 13, 44 + br, 4, 2);
  } else if (st === 5) {
    /* bob: równe pasma do brody po obu stronach */
    R(g, dk, cx - 14, 14 + br, 6, 19);
    R(g, hair, cx - 13, 14 + br, 5, 18);
    R(g, dk, cx + 8, 14 + br, 6, 19);
    R(g, hair, cx + 8, 14 + br, 5, 18);
    R(g, hair, cx - 12, 31 + br, 5, 2);
    R(g, hair, cx + 8, 31 + br, 5, 2);
  } else if (st === 6) {
    /* loki: kępki dookoła głowy */
    for (const [dx, dy] of [[-16, 14], [-17, 21], [-15, 28], [12, 14], [13, 21], [11, 28], [-10, 9], [-3, 7], [5, 9], [-6, 11], [2, 11]]) {
      R(g, dk, cx + dx - 1, dy + br - 1, 6, 6);
      R(g, hair, cx + dx, dy + br, 4, 4);
      R(g, lt, cx + dx + 1, dy + br, 1, 1);
    }
  } else if (st === 7) {
    /* długie: włosy spływają po poduszce aż na kołdrę */
    R(g, dk, cx - 17, 16 + br, 6, 28);
    R(g, hair, cx - 16, 16 + br, 5, 27);
    R(g, dk, cx + 11, 16 + br, 6, 28);
    R(g, hair, cx + 11, 16 + br, 5, 27);
    R(g, lt, cx - 15, 20 + br, 1, 16);
    R(g, hair, cx - 14, 42 + br, 4, 3);
    R(g, hair, cx + 11, 42 + br, 4, 3);
  }
}
function shade(hex, k) {
  const n = parseInt(String(hex).slice(1), 16);
  let r = (n >> 16) & 255, gg = (n >> 8) & 255, b = n & 255;
  const f = (v) => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)));
  return "rgb(" + f(r) + "," + f(gg) + "," + f(b) + ")";
}
function drawBed(g, look, t, eyes, zzz) {
  const hair = api.Of[look.hairColor] || "#d9572b",
    skin = api.Ts[look.skin] || "#f1c7a0",
    quilt = api.If[look.outfitColor] || "#2a9d8f",
    br = eyes === 0 ? Math.round(Math.sin(t * 1.6) * 0.5) : 0,
    cx = 64;
  /* v1.6.1k (poprawka): łóżko od góry/od przodu — zagłówek u góry, twarz na wprost, ciało wzdłuż łóżka pod kołdrą */
  R(g, "#1d1630", 0, 0, 128, 96);
  for (let x = 0; x < 128; x += 16) R(g, "#241b3a", x, 0, 8, 82);
  R(g, "#3a2a22", 0, 82, 128, 14);
  for (let y = 86; y < 96; y += 5) R(g, "#2e2019", 0, y, 128, 1);
  /* okno z księżycem */
  R(g, "#8a6a3a", 94, 4, 28, 34);
  R(g, "#16224f", 96, 6, 24, 30);
  for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) if (x * x + y * y <= 18) R(g, "#f0ead0", 108 + x, 17 + y, 1, 1);
  for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) if (x * x + y * y <= 14) R(g, "#16224f", 110 + x, 16 + y, 1, 1);
  for (const [x, y] of [[99, 9], [117, 10], [100, 31], [115, 28]]) R(g, Math.floor(t * 2 + x) % 3 ? "#ffffff" : "#6a76b0", x, y, 1, 1);
  R(g, "#8a6a3a", 107, 6, 2, 30);
  R(g, "#8a6a3a", 96, 20, 24, 2);
  /* szafka ze świeczką po lewej */
  R(g, "#4a2f18", 8, 30, 20, 22);
  R(g, "#6b4423", 9, 31, 18, 20);
  R(g, "#8a5a2b", 9, 40, 18, 1);
  R(g, "#c9a227", 17, 44, 2, 1);
  R(g, "#f4f0e6", 16, 20, 4, 10);
  R(g, Math.floor(t * 6) % 2 ? "#ffd84a" : "#ffb02a", 17, 16, 2, 4);
  R(g, "rgba(255,200,80,0.12)", 10, 12, 16, 16);
  /* rama łóżka */
  R(g, "#4a2f18", 38, 4, 52, 82);
  R(g, "#6b4423", 40, 6, 48, 78);
  R(g, "#8a5a2b", 40, 6, 48, 2);
  R(g, "#6b4423", 35, 8, 4, 10);
  R(g, "#6b4423", 89, 8, 4, 10);
  /* materac i poduszka */
  R(g, "#e8e4d0", 41, 14, 46, 68);
  R(g, "#f4f0e6", 44, 13 + br, 40, 16);
  R(g, "#cfc8b4", 44, 27 + br, 40, 2);
  /* włosy rozrzucone na poduszce */
  R(g, hair, cx - 12, 12 + br, 24, 16);
  R(g, hair, cx - 15, 18 + br, 4, 10);
  R(g, hair, cx + 11, 18 + br, 4, 10);
  /* głowa na wprost, bez szyi widocznej z boku */
  R(g, skin, cx - 8, 16 + br, 16, 15);
  R(g, skin, cx - 9, 20 + br, 18, 7);
  R(g, skin, cx - 6, 30 + br, 12, 2);
  /* grzywka i włosy przy skroniach */
  R(g, hair, cx - 8, 14 + br, 16, 4);
  R(g, hair, cx - 8, 18 + br, 4, 3);
  R(g, hair, cx + 5, 18 + br, 3, 3);
  R(g, hair, cx - 2, 18 + br, 3, 2);
  R(g, hair, cx - 9, 20 + br, 2, 8);
  R(g, hair, cx + 7, 20 + br, 2, 8);
  const ey = 23 + br;
  if (eyes === 0) {
    R(g, "#3a2430", cx - 6, ey + 1, 4, 1);
    R(g, "#3a2430", cx + 2, ey + 1, 4, 1);
    R(g, "#3a2430", cx - 6, ey, 1, 1);
    R(g, "#3a2430", cx + 5, ey, 1, 1);
  } else if (eyes === 1) {
    R(g, "#ffffff", cx - 6, ey, 4, 2);
    R(g, "#3a2430", cx - 5, ey, 2, 2);
    R(g, "#ffffff", cx + 2, ey, 4, 2);
    R(g, "#3a2430", cx + 3, ey, 2, 2);
  } else {
    R(g, "#ffffff", cx - 6, ey - 1, 4, 4);
    R(g, "#3a2430", cx - 5, ey, 2, 3);
    R(g, "#ffffff", cx + 2, ey - 1, 4, 4);
    R(g, "#3a2430", cx + 3, ey, 2, 3);
    R(g, "#3a2430", cx - 6, ey - 2, 4, 1);
    R(g, "#3a2430", cx + 2, ey - 2, 4, 1);
  }
  R(g, "rgba(255,120,140,0.5)", cx - 7, 27 + br, 3, 1);
  R(g, "rgba(255,120,140,0.5)", cx + 4, 27 + br, 3, 1);
  R(g, eyes === 2 ? "#a8584a" : "#b8685a", cx - (eyes === 2 ? 2 : 1), 28 + br, eyes === 2 ? 4 : 3, eyes === 2 ? 2 : 1);
  /* szyja w osi głowy i ramiona pod kołdrą */
  R(g, skin, cx - 3, 31 + br, 6, 3);
  /* kołdra od piersi w dół */
  const qy = 35 + br;
  R(g, quilt, 41, qy + 2, 46, 80 - qy);
  R(g, quilt, 43, qy, 42, 3);
  R(g, "rgba(255,255,255,0.3)", 41, qy + 2, 46, 1);
  for (let y = qy + 6; y < 80; y += 8) R(g, "rgba(0,0,0,0.14)", 41, y, 46, 1);
  for (let x = 45; x < 86; x += 10) R(g, "rgba(0,0,0,0.12)", x, qy + 3, 1, 77 - qy);
  /* v1.6.1n: dłonie leżą na samej górnej krawędzi kołdry (zawinięciu), jakby ją trzymały */
  for (const hx of [cx - 8, cx + 2]) {
    R(g, shade(skin, -0.25), hx - 1, qy - 2, 7, 5);
    R(g, skin, hx, qy - 2, 5, 4);
    R(g, shade(skin, -0.18), hx + 1, qy, 1, 2);
    R(g, shade(skin, -0.18), hx + 3, qy, 1, 2);
  }
  /* nogi łóżka u dołu */
  R(g, "#4a2f18", 36, 84, 6, 6);
  R(g, "#4a2f18", 86, 84, 6, 6);
  /* v1.6.1k: fryzura z kreatora (look.hair) widoczna na poduszce */
  hairStyle(g, look.hair | 0, hair, cx, br, skin);
  /* Zzz nad głową, w prawo w górę */
  if (zzz)
    for (let i = 0; i < 3; i++) {
      const k = (t * 0.5 + i * 0.33) % 1;
      g.globalAlpha = Math.sin(k * Math.PI);
      g.fillStyle = "#e8e4ff";
      g.font = Math.round((6 + i * 3) * 1.3) + "px 'VT323', monospace";
      g.fillText("Z", cx + 12 + i * 6 + k * 3, 16 - i * 5 - k * 6);
      g.globalAlpha = 1;
    }
}
function fxLoop() {
  const f = fx;
  if (!f.busy || !f.el) return;
  const t = (performance.now() - f.t0) / 1000;
  let op = 1, amp = 0, blur = 0, eyes = 0, zzz = !0, done = !1;
  if (f.mode === "in") {
    const HOLD = 5.8, TR = 1.8;
    if (t >= HOLD) {
      const k = Math.min(1, (t - HOLD) / TR);
      amp = k * 6;
      blur = k * 10;
      op = 1 - k * k;
      done = k >= 1;
    }
  } else {
    /* koniec snu: rozmycie z polany do łóżka, oczy się otwierają, rozmycie do wioski */
    const A = 1.6, OPEN = 3.0, MID = 4.3, B = 4.9, TR = 1.6;
    if (t < A) {
      const k = t / A;
      op = k;
      amp = (1 - k) * 6;
      blur = (1 - k) * 10;
    }
    eyes = t < OPEN ? 0 : t < OPEN + 0.15 ? 1 : t < OPEN + 0.3 ? 0 : t < OPEN + 0.5 ? 1 : 2;
    zzz = t < OPEN;
    if (t >= MID && !f.mid) {
      f.mid = !0;
      f.cb && f.cb(f.e);
    }
    if (t >= B) {
      const k = Math.min(1, (t - B) / TR);
      amp = k * 6;
      blur = k * 10;
      op = 1 - k * k;
      done = k >= 1;
    }
  }
  const g = f.src.getContext("2d");
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.textBaseline = "alphabetic";
  drawBed(g, f.look, t, eyes, zzz);
  const d = f.cv.getContext("2d");
  d.clearRect(0, 0, 128, 96);
  for (let y = 0; y < 96; y++) {
    const dx = Math.round(Math.sin(y * 0.33 + t * 7) * amp);
    d.drawImage(f.src, 0, y, 128, 1, dx, y, 128, 1);
  }
  f.cv.style.filter = blur > 0.2 ? "blur(" + blur.toFixed(1) + "px)" : "none";
  f.el.style.opacity = String(Math.max(0, Math.min(1, op)));
  if (done) return fxEnd();
  f.raf = requestAnimationFrame(fxLoop);
}
function fxEnd() {
  const f = fx;
  f.raf && typeof cancelAnimationFrame === "function" && cancelAnimationFrame(f.raf);
  f.el && f.el.parentNode && f.el.parentNode.removeChild(f.el);
  f.el = null;
  f.busy = !1;
  typeof window.removeEventListener === "function" && window.removeEventListener("resize", fxSize);
}
function fxSize() {
  const f = fx;
  if (!f.cv) return;
  const dpr = window.devicePixelRatio || 1,
    sc = Math.max(1, Math.floor(Math.min((window.innerWidth * dpr) / 128, (window.innerHeight * dpr) / 96))) / dpr;
  f.cv.style.width = 128 * sc + "px";
  f.cv.style.height = 96 * sc + "px";
}
fx.start = function start(mode, e, cb) {
  if (!FXOK() || !e) return !1;
  fxEnd();
  const el = document.createElement("div");
  el.style.cssText = "position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:99999;background:#1d1630;display:flex;align-items:center;justify-content:center;overflow:hidden;touch-action:none;opacity:1;box-shadow:inset 0 0 140px 50px rgba(0,0,0,0.7)";
  const cv = document.createElement("canvas");
  cv.width = 128;
  cv.height = 96;
  cv.style.cssText = "image-rendering:pixelated;image-rendering:crisp-edges;display:block";
  const src = document.createElement("canvas");
  src.width = 128;
  src.height = 96;
  el.appendChild(cv);
  document.body.appendChild(el);
  Object.assign(fx, { busy: !0, mode, el, cv, src, look: e.look, e, cb, mid: !1, t0: performance.now(), skip: !1, skipAt: 5.8 });
  el.addEventListener("pointerdown", () => {
    const t = (performance.now() - fx.t0) / 1000;
    if (fx.mode === "in" && t > 1.5 && t < 5.8) ((fx.skip = !0), (fx.skipAt = t), (fx.t0 -= (5.8 - t) * 1000));
  });
  window.addEventListener("resize", fxSize);
  fxSize();
  fxLoop();
  return !0;
};
fx.cancel = fxEnd;

/* ---------- mapa snu ---------- */
const BX = 17; /* kafelek budki SUPPORT */
function buildDream() {
  if (api.qe[SEN]) return;
  const w = 22,
    h = 15,
    z = api.be(SEN, "Sen: Polana", w, h, ".", "forest");
  for (let x = 0; x < w; x++) z.t[0][x] = z.t[h - 1][x] = "t";
  for (let y = 0; y < h; y++) z.t[y][0] = z.t[y][w - 1] = "t";
  for (const [x, y] of [[3, 2], [4, 2], [3, 12], [18, 12], [10, 1], [11, 13]]) z.t[y][x] = "t";
  /* budka SUPPORT: pod spodem zwykła trawa; kolizja jak budynek (niezniszczalna) w api.sp poniżej */
  z.outdoor = 1;
  z.npcs.push({ id: "krowa_sen", tx: 6, ty: 5 });
  z.items.push({ kind: "senbron", tx: 15, ty: 10, id: "senbron" });
  api.qe[SEN] = z;
  api.Zn.krowa_sen = "Krowa";
  api.Zn.filip_sen = "Filip";
  while (api.Fk.length <= SEN) api.Fk.push(1);
  while (api.Df.length <= SEN) api.Df.push(1);
  api.jn[""] = { name: "Bez broni", desc: "Gołe ręce. We śnie to za mało.", aff: "", cd: 0.5 };
}

/* ---------- start i pobudka ---------- */
function enterDream(e) {
  e.f.senStart = !0;
  e.f.senDone = !1;
  e.weapons = [];
  e.weapon = "";
  e.sen = { step: 0, q: [], ball: null, filip: null };
  filipSync(e);
  api.Ks(e, SEN, Y(4), Y(9));
  e.hp = api.Ze(e);
  e.mp = api.ut(e);
  e.msgT = 0;
  e.msg = "";
  fx.start("in", e);
  hudSync(e);
}
function wake(e, died) {
  const w = startWeapon(e);
  e.f.senDone = !0;
  e.weapons = [w];
  e.weapon = w;
  e.lvl = 1;
  e.xp = 0;
  e.pts = 0;
  e.coins = 0;
  e.kills = 0;
  for (const k in e.f) k.indexOf("bk:") === 0 && delete e.f[k];
  e.sen = null;
  narrSync(e);
  filipSync(e);
  e.dead = !1;
  api.Ks(e, 0, Y(api.Qn.x), Y(api.Qn.y));
  e.enemies = e.enemies || [];
  e.hp = api.Ze(e);
  e.mp = api.ut(e);
  e.msgT = 0;
  e.dirty = !0;
  api.ne(
    e,
    nb(
      (died ? "Support uśpił cię na dobre… i budzisz się. " : "Budzisz się. ") +
        "Wioska Cierpliwość. " +
        (e.f.sygnet
          ? "Sygnet Jednego Ciosu jest na palcu: każde trafienie kończy mobka. Zdejmiesz go w menu, przy broniach. Potem Bogdan."
          : "Support nie odpisał. Porozmawiaj z mistrzem Bogdanem."),
    ),
    6,
  );
}
function finish(e, died) {
  const s = e.sen;
  s.step = 5;
  if (died) {
    e.dead = !1;
    e.hp = api.Ze(e);
    e.inv = 5;
  }
  if (!fx.start("out", e, (x) => wake(x, died))) wake(e, died);
}
api.senWake = wake;

let loading = !1;
const prevNp = api.Np;
api.Np = function Np(e) {
  buildDream();
  const p = prevNp(e);
  if (p && api.qe[SEN] && !p.f.senDone && !loading) enterDream(p);
  return p;
};
/* zapis z wnętrza snu: kod zawsze poprawny (broń startowa, wioska) – po wczytaniu gracz budzi się w wiosce */
const prevLp = api.Lp;
api.Lp = function Lp(e) {
  if (e && e.zone === SEN) {
    const w = startWeapon(e),
      px = Y(api.Qn.x),
      py = Y(api.Qn.y),
      c = { ...e, weapons: [w], weapon: w, zone: 0, px, py, cp: { zone: 0, x: px, y: py }, f: { ...e.f, senStart: !0, senDone: !1 } };
    return prevLp.call(this, c);
  }
  return prevLp.apply(this, arguments);
};
/* zapis zrobiony we śnie: po wczytaniu gra rusza normalnie w wiosce, z bronią startową */
const prevAk = api.Ak;
api.Ak = function Ak(e) {
  buildDream();
  loading = !0;
  let p;
  try {
    p = prevAk(e);
  } finally {
    loading = !1;
  }
  fx.cancel();
  if (p && p.f && p.f.senStart && !p.f.senDone) wake(p, !1);
  if (p) {
    placeVillageCow(p);
    hudSync(p);
    if (!p.weapons || !p.weapons.length) {
      p.weapons = [startWeapon(p)];
      p.weapon = p.weapons[0];
    }
  }
  return p;
};
/* krowa ze snu stoi potem w Wiosce Cierpliwość (po pobudce) */
const COW_V = [10, 12];
function placeVillageCow(e) {
  const z = api.qe[0];
  if (!z || !e || !e.f || !e.f.senDone) return;
  if (!z.npcs.some((n) => n.id === "krowa_sen")) z.npcs.push({ id: "krowa_sen", tx: COW_V[0], ty: COW_V[1] });
}
const prevKs = api.Ks;
api.Ks = function Ks(e, t, n, i) {
  const r = prevKs.apply(this, arguments);
  if (e && t === 0) placeVillageCow(e);
  if (e && t === SEN && e.sen == null) e.sen = { step: e.f.senDone ? 9 : 0, q: [], ball: null, filip: null };
  return r;
};

/* ---------- przebieg snu ---------- */
const PATH = (k) => ({ x: Y(2) - 8 + (Y(BX + 1) - (Y(2) - 8)) * k, y: Y(11) + (62 - Y(11)) * k });
/* 4 potworki z okienka SUPPORT, jeden po drugim; żaden nie trafia do bestiariusza ani nie daje trwałych nagród (wake zeruje) */
const WAVES = [
  { name: "Czas Oczekiwania", kind: "slime", hp: 4, intro: "Z okienka wypełza Czas Oczekiwania. Jest bardzo cierpliwy. Ty nie musisz być.", out: "Czas Oczekiwania skrócony. O jakieś 400 lat." },
  { name: "Konsultant I Linii", kind: "slime", hp: 6, intro: "Konsultant I Linii: „Proszę czekać na linii”. Nie czekaj, bij!", out: "„Przełączam do drugiej linii…” Niestety, nikogo tam nie ma." },
  { name: "Automatyczna Odpowiedź", kind: "spam", hp: 8, intro: "Automatyczna Odpowiedź: „Twoje zgłoszenie jest dla nas ważne”. Zaczyna strzelać biletami.", out: "Automatyczna Odpowiedź zamilkła. Pierwszy raz w historii." },
  { name: "Kierownik Kolejki", kind: "charger", hp: 11, intro: "Kierownik Kolejki: „Proszę wziąć numerek”. Numerek zabolał już na wstępie.", out: "Kierownik Kolejki: „Twoja sprawa została zamknięta”. Sen się kończy." },
];
function spawnWave(e) {
  const s = e.sen,
    w = WAVES[s.wave || 0],
    m = api.Pi(e, w.kind, Y(BX + 1), Y(6));
  m.hp = m.maxHp = w.hp;
  m.sup = w.name;
  m.supI = s.wave || 0;
  e.enemies.push(m);
  s.step = 3;
  say(e, w.intro);
  api.G(e, "block");
}
/* Filip: prawdziwy NPC (strefa.npcs + e.np) – rysowany w tej samej kolejce Y co Gryzelda i krowa */
const FS = { run: !1, face: 1, wait: 0 };
function filipSync(e) {
  const z = api.qe[SEN],
    f = e.sen && e.sen.filip;
  if (!z) return;
  const has = z.npcs.some((n) => n.id === "filip_sen");
  if (!f) {
    if (has) z.npcs = z.npcs.filter((n) => n.id !== "filip_sen");
    e.np && delete e.np.filip_sen;
    return;
  }
  if (!has) z.npcs.push({ id: "filip_sen", tx: 0, ty: 0 });
  e.np || (e.np = {});
  e.np.filip_sen = { x: f.x, y: f.y };
  FS.run = f.run;
  FS.face = f.face;
  FS.wait = f.wait;
}
function ballStart(e) {
  const s = e.sen;
  if (!s || s.step >= 1) return;
  s.step = 1;
  s.ball = { k: 0, vis: !0 };
  s.filip = { x: -12, y: PATH(0).y, run: !0, face: 1, wait: 0, vis: !0 };
  say(e, "Zza drzew wytacza się piłka, a za nią biegnie mały Filip.");
}
function tickDream(e, t, n) {
  if (e.dead) return finish(e, !0);
  const s = e.sen || (e.sen = { step: 0, q: [], ball: null, filip: null });
  s.q || (s.q = []);
  tickStory(e, n);
  if (!s.intro) {
    s.intro = !0;
    say(e, "Śnisz. Słoneczna polana i krowa, która patrzy na ciebie jak na numer w kolejce.");
    e.weapons.length || say(e, "Nie masz broni. Coś błyszczy w trawie po prawej.");
  }
  if (s.step === 0 && !s.petted && e.px > Y(10)) s.petted = !0;
  if (s.step === 0 && s.petted && (s.petWait = (s.petWait || 0) + n) >= 1.0) ballStart(e);
  if (s.step === 1 && s.ball) {
    s.ball.k = Math.min(1, s.ball.k + n / 4.2);
    const f = s.filip,
      b = PATH(s.ball.k),
      fk = Math.min(0.8, Math.max(0, s.ball.k - 0.1)),
      fp = PATH(fk);
    /* Filip biegnie tuż za piłką, wbiega płynnie od lewej krawędzi */
    {
      const tx = fp.x - 16,
        ty = fp.y,
        dx = tx - f.x,
        dy = ty - f.y,
        d = Math.hypot(dx, dy),
        sp = 150 * n;
      if (d > sp) ((f.x += (dx / d) * sp), (f.y += (dy / d) * sp));
      else ((f.x = tx), (f.y = ty));
      f.run = d > 1.5;
    }
    f.face = b.x > f.x ? 1 : -1;
    f.wait += n;
    if (s.ball.k >= 1) {
      s.ball = null;
      s.step = 2;
      f.run = !1;
      f.face = 1;
      f.wait = 0;
      s.wait = 0;
      say(e, "Filip: „Moja piłka! Była tu przed chwilą… Gdzie ona się podziała?”", 2.2);
      say(e, "Okienko: „Zgłoszenie przyjęte. Szacowany czas oczekiwania: 400 lat”.", 2.2);
      api.G(e, "block");
    }
  }
  if (s.filip && s.step >= 2) s.filip.wait += n;
  filipSync(e);
  if (s.step === 2 && (s.wait = (s.wait || 0) + n) >= ((s.wave || 0) === 0 ? 1.9 : 1.3)) spawnWave(e);
  if (s.step === 3 && !e.enemies.some((m) => m.sup && m.alive && !m.dead)) {
    say(e, WAVES[s.wave || 0].out, (s.wave || 0) >= WAVES.length - 1 ? 2.2 : 1.8);
    s.wait = 0;
    s.wave = (s.wave || 0) + 1;
    s.step = s.wave >= WAVES.length ? 4 : 2;
  }
  if (s.step === 4 && (s.wait = (s.wait || 0) + n) >= 2.4) finish(e, !1);
  narrSync(e);
}
const prevYh = api.yh;
api.yh = function yh(e, t, n) {
  hudSync(e);
  if (fx.busy && inDream(e)) return; /* ekran snu: gra stoi, dopóki trwa przejście */
  if (fx.busy && !inDream(e) && e && e.f && e.f.senDone && fx.mode === "out") return; /* wioska pod zanikającym ekranem */
  if (inDream(e) && t) {
    const s = e.sen || (e.sen = { step: 0, q: [] });
    /* przycisk Atak jest zawsze na ekranie; bez broni Gryzelda macha pustą ręką */
    if (t.atk && !e.weapons.length) {
      t.atk = !1;
      t.atkHeld = !1;
      if ((s.punchT || 0) <= e.time) {
        s.punchT = e.time + 0.5;
        api.G(e, "swap");
        api.se(e, e.px + (e.fx || 0) * 10, e.py + (e.fy || 0) * 10, "#ffffff", 5, 30, 0.3);
        api.Ne(e, e.px, e.py - 16, "puf!", "#ffffff");
        if (!e.weapons.length) talk(e, "Gołe ręce? Najpierw znajdź broń. Błyszczy w trawie.");
      }
    }
    if (t.swap) t.swap = !1;
    /* krowę głaszczemy przed symulacją, żeby gra nie próbowała z nią „rozmawiać” */
    if (t.talk && e.near && e.near.kind === "npc" && e.near.id === "krowa_sen") {
      t.talk = !1;
      api.G(e, "chime");
      api.se(e, e.px, e.py, "#ffb0d0", 10, 36, 0.6);
      talk(e, s.step >= 1 || s.petted ? "Krowa przeżuwa dalej. Widziała już gorsze zgłoszenia." : "Głaszczesz krowę. Muuu. Krowa mruga, jakby wiedziała, co zaraz będzie.");
      s.petted = !0;
    }
  }
  if (inDream(e) && t && t.talk && e.near && e.near.kind === "npc" && e.near.id === "filip_sen") {
    t.talk = !1;
    const s = e.sen;
    api.G(e, "chime");
    talk(e, s && s.step >= 2 ? "Filip: „Tata mówił, żeby nie szukać piłki w okienku. Ale ona tam wpadła!”" : "Filip: „Nie mam czasu, gonię piłkę!”");
  }
  if (e && e.zone === 0 && t && t.talk && e.near && e.near.kind === "npc" && e.near.id === "krowa_sen") {
    t.talk = !1;
    api.G(e, "chime");
    api.se(e, e.px, e.py, "#ffb0d0", 10, 36, 0.6);
    api.ne(e, nb("Głaszczesz krowę. Muuu… Dziwnie na ciebie patrzy. Jakby cię skądś znała."), 5.5);
  }
  prevYh(e, t, n);
  hudSync(e);
  if (!inDream(e)) return;
  tickDream(e, t || {}, n || 0);
};
/* podniesienie broni startowej */
const prevPick = api.pickExtra;
api.pickExtra = function pickExtra(e, l) {
  if (l && l.kind === "senbron") {
    const w = startWeapon(e);
    e.weapons.indexOf(w) < 0 && e.weapons.push(w);
    e.weapon = w;
    e.dirty = !0;
    api.G(e, "item");
    const s = e.sen;
    if (s && s.nq) s.nq = s.nq.filter((m) => !/Nie masz broni/.test(m.t));
    if (s && /Nie masz broni/.test(s.narr || "")) ((s.narr = ""), (s.narrT = 0));
    return talk(e, "Bierzesz: " + api.jn[w].name + ". We śnie wszystko jest na swoim miejscu… prawie.");
  }
  return prevPick && prevPick(e, l);
};
/* etykiety akcji przy krowie (wcześniej „Mów: undefined”) */
const prevVerb = api.nearVerb;
api.nearVerb = (n) => (n && n.id === "filip_sen" ? "Zagadaj" : n && n.id === "krowa_sen" ? "Głaszcz" : prevVerb ? prevVerb(n) : "");
const prevLabel = api.nearLabel;
api.nearLabel = (n) => (n && n.id === "filip_sen" ? "Pogadaj z Filipem" : n && n.id === "krowa_sen" ? "Pogłaszcz krowę" : prevLabel ? prevLabel(n) : "");

/* ---------- kolizje: budka jak budynek, Filip i krowa jak NPC ---------- */
const prevSp = api.sp;
api.sp = function sp(e, x, y, r) {
  if (prevSp(e, x, y, r)) return !0;
  if (!e) return !1;
  const rr = (r || 5) + 6;
  if (e.zone === SEN) {
    const x0 = BX * T() - 2, x1 = (BX + 3) * T() + 2, y0 = T() - 4, y1 = 5 * T() + 4;
    if (x + (r || 5) > x0 && x - (r || 5) < x1 && y + (r || 5) > y0 && y - (r || 5) < y1) return !0;
    const f = e.sen && e.sen.filip;
    if (f && Math.abs(f.x - x) < rr - 1 && Math.abs(f.y - y) < rr - 1) return !0;
    if (Math.abs(Y(6) - x) < rr + 3 && Math.abs(Y(5) - 4 - y) < rr) return !0;
  } else if (e.zone === 0 && e.f && e.f.senDone) {
    if (Math.abs(Y(COW_V[0]) - x) < rr + 3 && Math.abs(Y(COW_V[1]) - 4 - y) < rr) return !0;
  }
  return !1;
};

/* Esc / P też nie otwierają menu we śnie (ekran.js pyta o to przed pauzą) */
api.senLock = (e) => !!e && e.zone === SEN;
/* ---------- HUD: w śnie bez Menu, Zapisków i strzałki zadań ---------- */
function hudSync(e) {
  if (typeof document === "undefined" || !document.body || !document.head) return;
  if (!document.getElementById("sen-hud-style")) {
    const st = document.createElement("style");
    st.id = "sen-hud-style";
    st.textContent = 'body.sen-dream [aria-label="Zapiski"],body.sen-dream [aria-label^="Menu"],body.sen-dream [aria-label^="Strzałka"],body.sen-dream [aria-label^="Eliksir"],body.sen-dream [aria-label="Otwórz Zapiski"],body.sen-dream [aria-label="Zwiń cel"]{display:none!important}';
    document.head.appendChild(st);
  }
  const on = !!e && e.zone === SEN;
  if (!on && document.getElementById("sen-narr")) (document.getElementById("sen-narr").remove(), (api.senNarrBottom = 0));
  if (document.body.classList.contains("sen-dream") !== on) document.body.classList.toggle("sen-dream", on);
}

/* ---------- rysowanie ---------- */
const o = (c, col, x, y, w, h) => api.o(c, col, Math.round(x), Math.round(y), w, h);
const prevSi = api.Si;
api.Si = function Si(c, t, n, i, a) {
  if (t === "senbron") {
    const e = api._lastE,
      w = e ? startWeapon(e) : "miecz",
      b = Math.round(Math.sin((a || 0) * 3));
    i += b;
    Math.floor((a || 0) * 4) % 2 && (o(c, "#fff6b0", n + 5, i - 9, 1, 3), o(c, "#fff6b0", n + 4, i - 8, 3, 1), o(c, "#fff6b0", n - 7, i + 2, 1, 1));
    if (w === "luk") return (o(c, "#6b4423", n - 1, i - 7, 2, 14), o(c, "#e8dcc0", n + 2, i - 6, 1, 12), o(c, "#8b5a2b", n - 3, i - 6, 2, 2), o(c, "#8b5a2b", n - 3, i + 4, 2, 2));
    if (w === "iskry") return (o(c, "#6b4423", n - 1, i - 5, 2, 12), o(c, "#c49bff", n - 3, i - 9, 6, 5), o(c, "#ffffff", n - 1, i - 8, 2, 2));
    return (o(c, "#c9ced8", n - 1, i - 8, 2, 11), o(c, "#ffffff", n - 1, i - 8, 1, 9), o(c, "#c9a227", n - 4, i + 3, 8, 2), o(c, "#6b4423", n - 1, i + 5, 2, 3));
  }
  return prevSi(c, t, n, i, a);
};
const prevJp = api.Jp;
api.Jp = function Jp(e, t) {
  if (t === "") return;
  return prevJp.apply(this, arguments);
};
const prevXp = api.Xp;
api.Xp = function Xp(id, t) {
  if (id === "krowa_sen")
    return api.Ue("krowa_sen" + t, 28, 24, (c) => {
      const b = t ? 1 : 0;
      o(c, "rgba(0,0,0,0.25)", 3, 21, 22, 2);
      o(c, "#3a2a22", 5, 15, 2, 7);
      o(c, "#3a2a22", 9, 15, 2, 7);
      o(c, "#3a2a22", 16, 15, 2, 7);
      o(c, "#3a2a22", 20, 15, 2, 7);
      o(c, "#f4f0e6", 3, 7 + b, 20, 10);
      o(c, "#2a2220", 6, 8 + b, 5, 4);
      o(c, "#2a2220", 14, 11 + b, 5, 4);
      o(c, "#f4f0e6", 20, 4 + b, 7, 7);
      o(c, "#e8a0a8", 22, 8 + b, 5, 3);
      o(c, "#2a2220", 22, 6 + b, 1, 1);
      o(c, "#d8c890", 19, 2 + b, 2, 3);
      o(c, "#d8c890", 25, 2 + b, 2, 3);
      o(c, "#3a2a22", 1, 8 + b, 2, 6);
    });
  if (id === "filip_sen") {
    const ph = Math.floor(performance.now() / (FS.run ? 90 : 500)) % 2,
      q = FS.wait > 0.2 && !FS.run ? 1 : 0;
    return api.Ue("filip_sen" + ph + FS.run + FS.face + q, 22, 30, (c) => drawFilip(c, { x: 11, y: 27, run: FS.run, face: FS.face, wait: FS.wait }, ph, q));
  }
  return prevXp(id, t);
};
function drawFilip(c, f, st, q) {
  const x = Math.round(f.x),
    y = Math.round(f.y),
    sw = f.run ? (st ? 1 : -1) : 0;
  o(c, "rgba(0,0,0,0.28)", x - 5, y - 1, 10, 3);
  o(c, "#2a3a5a", x - 3, y - 6 - (st && f.run ? 1 : 0), 3, 6);
  o(c, "#2a3a5a", x + 1, y - 6 - (!st && f.run ? 1 : 0), 3, 6);
  o(c, "#3a2a22", x - 3, y - 1, 3, 1);
  o(c, "#3a2a22", x + 1, y - 1, 3, 1);
  o(c, "#1b1424", x - 5, y - 13, 10, 8);
  o(c, "#3a8ad8", x - 4, y - 12, 8, 7);
  o(c, "#5fa8f0", x - 3, y - 11, 2, 2);
  o(c, "#f2d16b", x - 4, y - 9, 8, 1);
  o(c, "#f1c7a0", x - 6, y - 11 + sw, 2, 5);
  o(c, "#f1c7a0", x + 4, y - 11 - sw, 2, 5);
  o(c, "#f1c7a0", x - 3, y - 18, 6, 6);
  o(c, "#f2d16b", x - 3, y - 14, 6, 1);
  o(c, "#d8452a", x - 4, y - 20, 8, 3);
  o(c, "#d8452a", f.face > 0 ? x + 2 : x - 6, y - 18, 4, 1);
  o(c, "#1b1424", x + (f.face > 0 ? 0 : -2), y - 16, 1, 1);
  o(c, "#1b1424", x + (f.face > 0 ? 2 : 0), y - 16, 1, 1);
  if (q && st) {
    /* v1.6.1n: „?” z pikseli (bez fontu) — mieści się w sprite'cie, nie jest ucinane na telefonie */
    const qx = x + 4,
      qy = y - 24;
    for (const [dx, dy, w, h] of [[1, 0, 3, 1], [0, 1, 1, 1], [4, 1, 1, 1], [3, 2, 1, 1], [2, 3, 1, 1], [2, 5, 1, 1]]) {
      o(c, "#1b1424", qx + dx - 1, qy + dy - 1, w + 2, h + 2);
    }
    for (const [dx, dy, w, h] of [[1, 0, 3, 1], [0, 1, 1, 1], [4, 1, 1, 1], [3, 2, 1, 1], [2, 3, 1, 1], [2, 5, 1, 1]]) {
      o(c, "#ffd84a", qx + dx, qy + dy, w, h);
    }
  }
}
/* ozdoby polany: kwiatki, grzybki, pieniek, płotek, motylki i świetliki (tylko rysunek, bez kolizji) */
function drawDecor(c, time) {
  const flowers = [[3, 8, "#ff7eb6"], [8, 3, "#ffd84a"], [12, 12, "#c9a0ff"], [5, 11, "#ffffff"], [14, 3, "#ff7eb6"], [9, 8, "#ffd84a"], [17, 9, "#ffffff"], [2, 5, "#c9a0ff"], [13, 8, "#ff9a3c"], [7, 12, "#ff7eb6"], [19, 7, "#ffd84a"], [4, 6, "#ffffff"]];
  for (const [tx, ty, col] of flowers) {
    const x = tx * 16 + 8, y = ty * 16 + 9;
    o(c, "#2f7d32", x, y + 1, 1, 3);
    o(c, col, x - 1, y - 1, 3, 1);
    o(c, col, x, y - 2, 1, 3);
    o(c, "#fff6b0", x, y - 1, 1, 1);
  }
  /* kępka grzybków */
  for (const [dx, dy, s] of [[0, 0, 1], [6, 3, 0], [-5, 4, 0]]) {
    const x = 12 * 16 + 4 + dx, y = 4 * 16 + 8 + dy;
    o(c, "#f0ead0", x, y, 2, 3 + s);
    o(c, "#c0392b", x - 2, y - 2 - s, 6, 3);
    o(c, "#ffffff", x, y - 2 - s, 1, 1);
  }
  /* pieniek */
  {
    const x = 3 * 16 + 2, y = 10 * 16 + 4;
    o(c, "rgba(0,0,0,0.25)", x - 1, y + 9, 12, 3);
    o(c, "#6b4423", x, y + 2, 10, 8);
    o(c, "#a0703a", x, y, 10, 4);
    o(c, "#c89050", x + 2, y + 1, 6, 2);
    o(c, "#6b4423", x + 4, y + 1, 2, 2);
  }
  /* płotek przy dolnej krawędzi, po lewej */
  for (let i = 0; i < 4; i++) {
    const x = (5 + i) * 16 + 6;
    o(c, "#8a6a3a", x, 12 * 16 + 6, 2, 9);
  }
  o(c, "#a0804a", 5 * 16 + 4, 12 * 16 + 8, 4 * 16, 2);
  o(c, "#a0804a", 5 * 16 + 4, 12 * 16 + 12, 4 * 16, 2);
  /* motylki */
  for (let i = 0; i < 3; i++) {
    const bx = 40 + i * 90 + Math.sin(time * 0.7 + i * 2) * 26,
      by = 70 + i * 45 + Math.cos(time * 1.1 + i) * 14,
      flap = Math.sin(time * 14 + i) > 0 ? 3 : 1,
      col = ["#ff9ad0", "#ffe066", "#9ad0ff"][i];
    o(c, col, bx - flap, by - 1, flap, 3);
    o(c, col, bx + 1, by - 1, flap, 3);
    o(c, "#2a2438", bx, by - 1, 1, 3);
  }
  /* świetliki */
  for (let i = 0; i < 7; i++) {
    const gx = 20 + ((i * 47) % 310) + Math.sin(time * 0.9 + i) * 8,
      gy = 40 + ((i * 31) % 170) + Math.cos(time * 1.3 + i * 2) * 6;
    if (Math.sin(time * 2 + i * 1.7) > -0.2) o(c, "rgba(255,246,160,0.9)", gx, gy, 1, 1);
  }
}
function drawBooth(c, time) {
  const x = BX * T();
  c.save();
  c.translate(0, 16);
  o(c, "rgba(0,0,0,0.3)", x + 1, 62, 50, 4);
  o(c, "#1b1424", x - 1, 28, 50, 36);
  o(c, "#8a6a3a", x, 29, 48, 34);
  for (let i = 0; i < 4; i++) o(c, "#6b4a2a", x, 36 + i * 7, 48, 1);
  /* markiza w pasy */
  o(c, "#1b1424", x - 4, 22, 56, 11);
  for (let i = 0; i < 9; i++) o(c, i % 2 ? "#f2f2e8" : "#c0392b", x - 3 + i * 6, 23, 6, 8);
  for (let i = 0; i < 9; i++) o(c, i % 2 ? "#d8d8cc" : "#9a2a20", x - 3 + i * 6, 31, 6, 1);
  /* szyld SUPPORT: wyraźnie nad markizą, na dwóch słupkach */
  o(c, "#4a2f18", x + 6, 12, 3, 12);
  o(c, "#4a2f18", x + 39, 12, 3, 12);
  o(c, "#1b1424", x - 1, -2, 50, 16);
  o(c, "#2a2438", x, -1, 48, 14);
  o(c, "#ffd84a", x + 1, 0, 46, 1);
  o(c, "#ffd84a", x + 1, 11, 46, 1);
  c.save();
  c.font = "12px 'VT323', monospace";
  c.textAlign = "center";
  c.textBaseline = "middle";
  /* tablica: od y=-2 (wys. 16), środek y=6; litery wyśrodkowane w pionie i poziomie */
  c.fillStyle = "#1b1424";
  c.fillText("SUPPORT", x + 25, 7);
  c.fillStyle = "#ffe14a";
  c.fillText("SUPPORT", x + 24, 6);
  c.textBaseline = "alphabetic";
  c.restore();
  /* okienko */
  o(c, "#1b1424", x + 9, 38, 30, 17);
  o(c, "#0c0a14", x + 10, 39, 28, 15);
  o(c, "rgba(255,216,74,0.18)", x + 11, 40, 26, 6);
  o(c, "#d8c890", x + 7, 54, 34, 3);
  o(c, "#a89860", x + 7, 57, 34, 1);
  o(c, "#ffd84a", x + 22, 51, 4, 3);
  o(c, "#c0392b", x + 40, 32, 6, 4);
  o(c, "#1b1424", x + 41, 33, 4, 2);
  if (Math.floor(time * 2) % 2) o(c, "#ff5050", x + 42, 33, 2, 1);
  c.restore();
}
const prevZd = api.zoneDraw;
api.zoneDraw = function zoneDraw(c, t, a, r) {
  prevZd && prevZd(c, t, a, r);
  if (!a || a.id !== SEN) return;
  drawDecor(c, r);
  drawBooth(c, r);
  const s = t.sen;
  if (s && s.ball) {
    const k = s.ball.k,
      b = PATH(k),
      hop = Math.abs(Math.sin(k * Math.PI * 9)) * 6 * (1 - k * 0.5),
      rad = k > 0.9 ? 4 * (1 - (k - 0.9) * 8) : 4;
    o(c, "rgba(0,0,0,0.25)", b.x - 4, b.y + 4, 8, 2);
    c.fillStyle = "#f4f0e6";
    c.beginPath();
    c.arc(b.x, b.y - hop, Math.max(0.5, rad), 0, Math.PI * 2);
    c.fill();
    o(c, "#c0392b", b.x - 1, b.y - hop - 1, 3, 3);
  }
  for (const m of t.enemies || [])
    if (m.sup && m.alive) {
      const k = m.supI | 0;
      if (k === 0) {
        /* klepsydra */
        o(c, "#1b1424", m.x - 4, m.y - 14, 8, 1);
        o(c, "#1b1424", m.x - 4, m.y - 8, 8, 1);
        o(c, "#ffd84a", m.x - 3, m.y - 13, 6, 2);
        o(c, "#ffd84a", m.x - 1, m.y - 11, 2, 2);
        o(c, "#ffd84a", m.x - 3, m.y - 9, 6, 1);
      } else if (k === 1) {
        /* słuchawki i krawat */
        o(c, "#1b1424", m.x - 6, m.y - 10, 12, 2);
        o(c, "#3a3a48", m.x - 6, m.y - 8, 2, 5);
        o(c, "#c0392b", m.x - 1, m.y + 1, 3, 5);
        o(c, "#1b1424", m.x - 6, m.y - 3, 4, 2);
      } else if (k === 3) {
        /* numerek i krawat */
        o(c, "#1b1424", m.x - 5, m.y - 15, 10, 7);
        o(c, "#f4f0e6", m.x - 4, m.y - 14, 8, 5);
        c.save();
        c.font = "8px 'VT323', monospace";
        c.textAlign = "center";
        c.fillStyle = "#c0392b";
        c.fillText("1", m.x, m.y - 9);
        c.restore();
      }
      c.save();
      c.font = "8px 'VT323', monospace";
      c.textAlign = "center";
      c.fillStyle = "#1b1424";
      c.fillText(m.sup, m.x + 1, m.y - (k === 3 ? 21 : 18));
      c.fillStyle = "#ffd84a";
      c.fillText(m.sup, m.x, m.y - (k === 3 ? 22 : 19));
      c.restore();
    }
};
