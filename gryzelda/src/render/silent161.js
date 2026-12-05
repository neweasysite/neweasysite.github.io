// @ts-nocheck
/* v1.6.1: rysunek nowości: klawiatura bramy Zaułka, tablica ogłoszeń parafialnych, Proboszcz Petentów
   (przód w api.bh, bok i tył w api.DIR_SPEC, te same kolory), rekwizyty ulic SH (kontener, kartony z aktami,
   hydrant, wyrzucona szafa na akta) i siatka bramy Zaułka na Alei Petentów. */
import { api } from "../runtime/api.js";

const o = (c, col, x, y, w, h) => api.o(c, col, x, y, w, h);
const T = 16;
const sh = (other) => (col) => (other ? api.ot(col, -0.42) : col);

/* ---------- obiekty do rozmowy ---------- */
const prevXp = api.Xp;
api.Xp = function Xp(e, t) {
  if (e === "bramka_103")
    return api.Ue("o161_bramka" + t, 20, 28, (n) => {
      (o(n, "rgba(0,0,0,0.28)", 4, 25, 12, 3), o(n, "#3a3a3e", 9, 12, 2, 14));
      (o(n, "#1b1424", 4, 2, 12, 12), o(n, "#5a5e62", 5, 3, 10, 10), o(n, "#2a2e32", 6, 4, 8, 3));
      for (let k = 0; k < 3; k++) o(n, "#e8e4d0", 7 + k * 2, 5, 1, 1);
      for (let k = 0; k < 6; k++) o(n, "#8a8e92", 6 + (k % 3) * 3, 8 + Math.floor(k / 3) * 2, 2, 1);
      o(n, t ? "#c02a2a" : "#6a1a14", 13, 12, 1, 1);
    });
  if (e === "ogloszenia_106")
    return api.Ue("o161_ogl" + t, 20, 28, (n) => {
      (o(n, "rgba(0,0,0,0.28)", 2, 25, 16, 3), o(n, "#3a2a1c", 4, 16, 2, 10), o(n, "#3a2a1c", 14, 16, 2, 10));
      (o(n, "#2a1e14", 1, 2, 18, 15), o(n, "#9a7a50", 2, 3, 16, 13));
      (o(n, "#e8e4d0", 3, 4, 6, 7), o(n, "#d8d0b0", 10, 5, 6, 5), o(n, "#e8e4d0", 9, 11, 7, 4));
      (o(n, "#7a7468", 4, 6, 4, 1), o(n, "#7a7468", 4, 8, 3, 1), o(n, "#7a7468", 11, 7, 4, 1), o(n, "#c02a2a", 5 + (t ? 1 : 0), 4, 1, 1), o(n, "#c02a2a", 12, 5, 1, 1));
    });
  return prevXp(e, t);
};

/* ---------- Proboszcz Petentów: sutanna, stuła z numerkami, pieczątka-kropidło, twarz zasłonięta okienkiem ---------- */
function prbFront(i, R, other) {
  let s = sh(other), b = R ? 1 : 0;
  (o(i, s("#141216"), 9, 31, 4, 5 - b), o(i, s("#141216"), 17, 31, 4, 4 + b));
  (o(i, s("#222026"), 7, 12 + b, 16, 21), o(i, s("#2e2a32"), 8, 13 + b, 14, 19), o(i, s("#1a181c"), 14, 13 + b, 2, 19));
  (o(i, s("#8a2a6a"), 10, 13 + b, 3, 16), o(i, s("#8a2a6a"), 17, 13 + b, 3, 16));
  for (let k = 0; k < 3; k++) (o(i, "#e8e4d0", 10, 17 + k * 4 + b, 3, 2), o(i, "#e8e4d0", 17, 17 + k * 4 + b, 3, 2));
  (o(i, s("#e8e4d8"), 13, 12 + b, 4, 2));
  (o(i, s("#c8b8a0"), 10, 2 + b, 10, 10), o(i, s("#222026"), 9, 1 + b, 12, 3));
  (o(i, s("#3a3a40"), 10, 5 + b, 10, 5), o(i, s("#a8b0b4"), 11, 6 + b, 8, 3), o(i, "#1b1424", 14, 6 + b, 1, 3));
  (o(i, other ? "#ff4020" : "#e8e0a0", 12, 7 + b, 1, 1), o(i, other ? "#ff4020" : "#e8e0a0", 17, 7 + b, 1, 1));
  (o(i, s("#2e2a32"), 3, 14 - b, 5, 11), o(i, s("#c8b8a0"), 3, 24 - b, 4, 2), o(i, s("#6a6a70"), 4, 26 - b, 2, 4), o(i, s("#8a2a24"), 2, 30 - b, 6, 3));
  (o(i, s("#2e2a32"), 22, 14 + b, 5, 11), o(i, s("#c8b8a0"), 23, 24 + b, 4, 2), o(i, s("#b89a4a"), 24, 18 + b, 1, 7));
}
const prevBh = api.bh;
api.bh = function bh(e, t, n = 0) {
  if (e === "proboszcz" || e === "proboszcz_r") return api.Ue(e + "161" + (t ? 1 : 0), 30, 36, (i) => prbFront(i, t, e === "proboszcz_r"));
  return prevBh(e, t, n);
};
const PRB = {
  w: 30, h: 36,
  side(i, t, c) {
    let b = t;
    t ? o(i, c.sh("#141216"), 13, 31, 4, 5) : (o(i, c.sh("#141216"), 10, 31, 3, 5), o(i, c.sh("#141216"), 17, 31, 3, 5));
    (o(i, c.sh("#222026"), 9, 12 + b, 13, 21), o(i, c.sh("#2e2a32"), 10, 13 + b, 11, 19), o(i, c.sh("#8a2a6a"), 18, 13 + b, 3, 16), o(i, "#e8e4d0", 18, 18 + b, 3, 2));
    (o(i, c.sh("#c8b8a0"), 11, 2 + b, 9, 10), o(i, c.sh("#222026"), 10, 1 + b, 10, 3), o(i, c.sh("#3a3a40"), 16, 5 + b, 5, 5), o(i, c.sh("#a8b0b4"), 17, 6 + b, 3, 3));
    o(i, c.other ? "#ff4020" : "#e8e0a0", 18, 7 + b, 1, 1);
    (o(i, c.sh("#2e2a32"), 15, 14 + b, 4, 9), o(i, c.sh("#c8b8a0"), 18, 22 + b, 3, 2), o(i, c.sh("#6a6a70"), 21, 22 + b, 5, 2), o(i, c.sh("#8a2a24"), 25, 20 + b, 3, 6));
  },
  back(i, t, c) {
    let b = t;
    (o(i, c.sh("#141216"), 9, 31, 4, 5 - b), o(i, c.sh("#141216"), 17, 31, 4, 4 + b));
    (o(i, c.sh("#222026"), 7, 12 + b, 16, 21), o(i, c.sh("#2e2a32"), 8, 13 + b, 14, 19), o(i, c.sh("#8a2a6a"), 13, 12 + b, 4, 6));
    (o(i, c.sh("#222026"), 10, 1 + b, 10, 11), o(i, c.sh("#2e2a32"), 11, 2 + b, 8, 9));
    (o(i, c.sh("#2e2a32"), 3, 14 - b, 5, 11), o(i, c.sh("#2e2a32"), 22, 14 + b, 5, 11), o(i, c.sh("#8a2a24"), 2, 26 - b, 6, 3));
  },
};
if (api.DIR_SPEC) ((api.DIR_SPEC.proboszcz = PRB), (api.DIR_SPEC.proboszcz_r = PRB));
if (api.DIRECTIONAL) (api.DIRECTIONAL.add("proboszcz"), api.DIRECTIONAL.add("proboszcz_r"));

/* ---------- rekwizyty ulic SH ---------- */
const rust = (col, e) => (e && e.other ? api.ot(col, -0.45) : col);
const NEWPROPS = {
  dumpster(c, p, e) {
    let x = p.x * T, y = p.y * T;
    o(c, "rgba(0,0,0,0.32)", x + 1, y + 12, 30, 4);
    o(c, "#1b1a1c", x + 1, y - 6, 30, 19), o(c, rust("#3e5a46", e), x + 2, y - 5, 28, 17), o(c, rust("#4e6a56", e), x + 2, y - 5, 28, 2);
    o(c, rust("#2a3a2e", e), x + 1, y - 9, 30, 4), o(c, rust("#5a4a3a", e), x + 4, y - 11, 6, 3);
    for (let k = 6; k < 28; k += 6) o(c, rust("#344c3c", e), x + k, y - 3, 1, 13);
    o(c, rust("#7a4a2a", e), x + 3, y + 3, 5, 3), o(c, rust("#7a4a2a", e), x + 22, y - 2, 4, 6), o(c, "#e8e4d0", x + 12, y - 10, 5, 2);
    o(c, "#2a2a2e", x + 4, y + 12, 3, 3), o(c, "#2a2a2e", x + 25, y + 12, 3, 3);
  },
  boxes(c, p, e) {
    let x = p.x * T, y = p.y * T;
    o(c, "rgba(0,0,0,0.3)", x + 1, y + 12, 15, 4);
    o(c, "#1b1424", x + 1, y + 1, 14, 13), o(c, rust("#9a7a4a", e), x + 2, y + 2, 12, 11), o(c, rust("#7a5e36", e), x + 2, y + 7, 12, 1);
    o(c, "#1b1424", x + 3, y - 8, 11, 10), o(c, rust("#a8885a", e), x + 4, y - 7, 9, 8), o(c, rust("#e8e4d0", e), x + 6, y - 5, 5, 3), o(c, "#3a3a40", x + 7, y - 4, 3, 1);
    o(c, rust("#e8e4d0", e), x + 4, y + 4, 4, 3), o(c, "#3a3a40", x + 5, y + 5, 2, 1), o(c, "rgba(40,40,50,0.35)", x + 2, y + 9, 12, 4);
  },
  hydrant(c, p, e) {
    let x = p.x * T, y = p.y * T;
    o(c, "rgba(0,0,0,0.3)", x + 3, y + 12, 10, 3);
    o(c, "#1b1424", x + 4, y - 1, 8, 14), o(c, rust("#a83a2a", e), x + 5, y, 6, 12), o(c, rust("#c84a3a", e), x + 5, y, 2, 12);
    o(c, rust("#a83a2a", e), x + 3, y + 4, 10, 3), o(c, rust("#8a8e90", e), x + 6, y - 3, 4, 3), o(c, rust("#6a3a2a", e), x + 5, y + 10, 6, 2);
  },
  cabinet(c, p, e) {
    let x = p.x * T, y = p.y * T;
    o(c, "rgba(0,0,0,0.3)", x + 1, y + 12, 15, 4);
    o(c, "#1b1424", x + 2, y - 10, 12, 24), o(c, rust("#6a6e72", e), x + 3, y - 9, 10, 22);
    for (let k = 0; k < 3; k++) (o(c, rust("#4a4e52", e), x + 3, y - 3 + k * 7, 10, 1), o(c, rust("#b8bcc0", e), x + 7, y - 7 + k * 7, 2, 1));
    o(c, rust("#e8e4d0", e), x + 10, y - 5, 5, 3), o(c, rust("#7a4a2a", e), x + 3, y + 8, 4, 4);
  },
};
api.shProps161 = Object.keys(NEWPROPS);
const prevSh = api.Sh;
api.Sh = function Sh(c, lm) {
  let p = lm && lm.townProp;
  if (p && NEWPROPS[p.k]) return NEWPROPS[p.k](c, p, api._lastE);
  return prevSh(c, lm);
};

/* ---------- siatka bramy Zaułka (Aleja Petentów, wschodni koniec) ---------- */
const prevZd = api.zoneDraw;
api.zoneDraw = function zoneDraw(c, t, a, r) {
  prevZd && prevZd(c, t, a, r);
  if (a.id !== 103) return;
  let x = 39 * T, y0 = 12 * T, open = t.f && t.f.zaulekOtwarty;
  o(c, "#2a2a2e", x - 1, y0 - 20, 3, 4 * T + 20), o(c, "#2a2a2e", x + 13, y0 - 20, 3, 4 * T + 20);
  if (open) {
    for (let j = 0; j < 4 * T; j += 3) o(c, "#8a8e94", x - 6, y0 + j, 5, 1);
    return;
  }
  o(c, "rgba(10,10,14,0.25)", x, y0 - 14, 14, 4 * T + 14);
  for (let j = -14; j < 4 * T; j += 4) for (let i = 0; i < 14; i += 4) (o(c, "#8a8e94", x + i, y0 + j, 1, 1), o(c, "#8a8e94", x + i + 1, y0 + j + 1, 1, 1), o(c, "#8a8e94", x + i + 2, y0 + j + 2, 1, 1));
  for (let i = 0; i < 14; i += 2) o(c, "#6a6e74", x + i, y0 - 18 + (i % 4), 1, 2);
  o(c, "#2a2a2e", x + 4, y0 + 2 * T - 4, 6, 6), o(c, "#c9a227", x + 5, y0 + 2 * T - 3, 4, 4);
};

/* ---------- łup w mieście: aluminiowe grosze z PRL zamiast złotych monet, napój zdrowia zamiast serduszka ---------- */
const prevSi = api.Si;
api.Si = function Si(c, t, n, i, a) {
  let e = api._lastE;
  if (e && api.isTownZone && api.isTownZone(e.zone)) {
    if (t === "coin") {
      let r = Math.abs(Math.cos((a || 0) * 5 + n)) * 3 + 1;
      return (o(c, "#1b1424", n - r - 1, i - 5, r * 2 + 2, 10), o(c, "#8a8e92", n - r, i - 4, r * 2, 8), o(c, "#c8ccd0", n - r + 1, i - 4, Math.max(1, r * 2 - 2), 7), r > 2.5 && o(c, "#6a6e72", n - 1, i - 2, 1, 4));
    }
    if (t === "heart")
      return (o(c, "#1b1424", n - 4, i - 6, 8, 12), o(c, "#d8dce0", n - 3, i - 5, 6, 10), o(c, "#c02a2a", n - 3, i - 2, 6, 3), o(c, "#e8e4d8", n - 1, i - 2, 2, 3), o(c, "#8a8e92", n - 2, i - 6, 4, 1));
  }
  return prevSi(c, t, n, i, a);
};
