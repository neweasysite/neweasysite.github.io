// @ts-nocheck
/* v1.6.0: rysunek nowości szkoły i szpitala: obiekty zagadek (klasówka, cymbałki, kartoteka dyżurki,
   szuflady kostnicy, zamek szyfrowy piwnicy, zegary sal i dziedzińca) oraz Dyrektorka Dziennika
   (przód w api.bh, bok i tył ręcznie w api.DIR_SPEC, te same kolory co przód). */
import { api } from "../runtime/api.js";

const o = (c, col, x, y, w, h) => api.o(c, col, x, y, w, h);

/* ---------- obiekty do rozmowy ---------- */
const prevXp = api.Xp;
api.Xp = function Xp(e, t) {
  if (typeof e !== "string") return prevXp(e, t);
  if (e === "klasowka_90")
    return api.Ue("o160_klas" + t, 20, 28, (n) => {
      (o(n, "rgba(0,0,0,0.28)", 2, 25, 16, 3), o(n, "#2a1e14", 1, 10, 18, 8), o(n, "#c8a870", 2, 11, 16, 5), o(n, "#3a6a4a", 2, 16, 16, 2));
      (o(n, "#4a4e52", 3, 18, 2, 8), o(n, "#4a4e52", 15, 18, 2, 8));
      (o(n, "#1b1424", 5, 7, 10, 7), o(n, "#f0ece0", 6, 8, 8, 5), o(n, "#7a7468", 7, 9, 5, 1), o(n, "#7a7468", 7, 11, 4, 1));
      o(n, "#c02a2a", 12, 9 + (t ? 1 : 0), 2, 3);
    });
  if (e === "cymbalki_91")
    return api.Ue("o160_cym" + t, 20, 28, (n) => {
      const BAR = ["#d83a30", "#e8842a", "#e8c830", "#5aa84a", "#3a7ac8", "#7a4ab0", "#c84a9a", "#e8e4d8"];
      (o(n, "rgba(0,0,0,0.28)", 2, 25, 16, 3), o(n, "#5a3a1e", 4, 16, 2, 10), o(n, "#5a3a1e", 14, 16, 2, 10), o(n, "#2a1e14", 1, 9, 18, 8));
      for (let k = 0; k < 8; k++) o(n, BAR[k], 2 + k * 2, 10 + (k >> 1) * 0, 2, 6 - (k >> 2));
      (o(n, "#e8e4d8", 15, 3 + (t ? 1 : 0), 1, 7), o(n, "#c02a2a", 14, 2 + (t ? 1 : 0), 3, 2));
    });
  if (e === "karty_100")
    return api.Ue("o160_karty" + t, 20, 28, (n) => {
      (o(n, "rgba(0,0,0,0.28)", 2, 25, 16, 3), o(n, "#5a5e62", 2, 12, 16, 14), o(n, "#7a7e82", 3, 13, 14, 2), o(n, "#c9a227", 9, 18, 2, 1));
      (o(n, "#1b1424", 1, 2, 18, 11), o(n, "#c8b890", 2, 3, 16, 9));
      for (let k = 0; k < 4; k++) (o(n, "#f0ece0", 3 + k * 4, 4 + (k === (t ? 1 : 2) ? 1 : 0), 3, 7), o(n, "#3a70b0", 3 + k * 4, 4 + (k === (t ? 1 : 2) ? 1 : 0), 3, 1));
    });
  if (e.indexOf("szuflada_") === 0) {
    let k = +e.slice(9) || 1;
    return api.Ue("o160_szuf" + k, 20, 28, (n) => {
      (o(n, "#1b1424", 1, 4, 18, 16), o(n, "#8a8e92", 2, 5, 16, 14), o(n, "#a8acb0", 2, 5, 16, 2), o(n, "#6a6e72", 2, 17, 16, 2));
      (o(n, "#e8e4d0", 4, 8, 7, 4), o(n, "#1b1424", 5, 9, 1 + (k % 3), 1), o(n, "#1b1424", 7, 10, 3, 1));
      (o(n, "#5a5e62", 13, 9, 4, 3), o(n, "#c8ccd0", 14, 10, 2, 1));
      for (let j = 0; j < k; j++) o(n, "#3a3a40", 4 + j * 2, 14, 1, 2);
    });
  }
  if (e === "zamek_99")
    return api.Ue("o160_zamek" + t, 20, 28, (n) => {
      (o(n, "#1b1424", 3, 4, 14, 18), o(n, "#5a5e62", 4, 5, 12, 16), o(n, "#3a3e42", 5, 6, 10, 5));
      for (let k = 0; k < 3; k++) (o(n, "#e8e4d0", 6 + k * 3, 7, 2, 3), o(n, "#1b1424", 6 + k * 3, 8, 2, 1));
      for (let k = 0; k < 9; k++) o(n, "#8a8e92", 6 + (k % 3) * 3, 12 + Math.floor(k / 3) * 3, 2, 2);
      o(n, t ? "#c02a2a" : "#7a1a14", 14, 19, 1, 1);
    });
  if (e === "zegar_96")
    return api.Ue("o160_zegdz" + t, 20, 28, (n) => {
      (o(n, "rgba(0,0,0,0.28)", 6, 25, 8, 3), o(n, "#3a3a40", 9, 12, 2, 15), o(n, "#2a2a30", 6, 24, 8, 2));
      (o(n, "#1b1424", 2, 0, 16, 14), o(n, "#c8c4b0", 3, 1, 14, 12), o(n, "#8a6a3a", 3, 1, 14, 1));
      (o(n, "#1b1424", 9, 3, 2, 5), o(n, "#1b1424", 9, 6, 5, 2), o(n, "#9a3a2a", 11, 9, 1, 1));
      t && o(n, "rgba(255,255,255,0.15)", 4, 2, 4, 3);
    });
  if (/^zegar_20[1-4]$/.test(e)) {
    let k = +e.slice(-1);
    return api.Ue("o160_zeg2" + k, 20, 28, (n) => {
      (o(n, "#1b1424", 4, 2, 12, 12), o(n, "#e8e4d0", 5, 3, 10, 10));
      let h = [[9, 4, 2, 5], [9, 7, 5, 2], [9, 7, 2, 5], [5, 7, 5, 2]][k - 1];
      (o(n, "#1b1424", h[0], h[1], h[2], h[3]), o(n, "#c02a2a", 9, 7, 2, 2));
      (o(n, "#1b1424", 5, 16, 10, 7), o(n, "#3a70b0", 6, 17, 8, 5), o(n, "#e8e4d0", 7, 18, 6, 3), o(n, "#1b1424", 8, 19, 4, 1));
    });
  }
  return prevXp(e, t);
};

/* ---------- Dyrektorka Dziennika (fantom w skórze; przód) ---------- */
const sh = (other) => (c) => (other ? api.ot(c, -0.35) : c);
function dyrFront(i, R, other) {
  let s = sh(other), b = R ? 1 : 0;
  (o(i, s("#4a4a50"), 9, 30, 4, 6 - b), o(i, s("#4a4a50"), 17, 30, 4, 5 + b), o(i, "#1b1424", 9, 35 - b, 4, 1), o(i, "#1b1424", 17, 35, 4, 1));
  (o(i, s("#6a6a72"), 8, 12 + b, 14, 19), o(i, s("#5a5a62"), 8, 24 + b, 14, 7), o(i, s("#e8e4d8"), 13, 12 + b, 4, 5), o(i, s("#8a2a3a"), 14, 13 + b, 2, 4));
  (o(i, s("#d8c8b0"), 10, 3 + b, 10, 9), o(i, s("#8a8a90"), 10, 2 + b, 10, 3), o(i, s("#8a8a90"), 12, 0 + b, 6, 3));
  (o(i, "#1b1424", 11, 6 + b, 3, 2), o(i, "#1b1424", 16, 6 + b, 3, 2), o(i, "#1b1424", 14, 6 + b, 2, 1));
  (o(i, other ? "#ff4020" : "#a8c8d8", 12, 6 + b, 1, 1), o(i, other ? "#ff4020" : "#a8c8d8", 17, 6 + b, 1, 1), o(i, s("#8a4a4a"), 13, 10 + b, 4, 1));
  (o(i, s("#6a6a72"), 3, 13 + b, 5, 11), o(i, s("#2a5a3a"), 1, 18 + b, 8, 10), o(i, s("#3a7a4a"), 2, 19 + b, 6, 8), o(i, "#e8e4d8", 2, 21 + b, 6, 1));
  (o(i, s("#6a6a72"), 22, 13 - b, 5, 10), o(i, s("#d8c8b0"), 23, 22 - b, 3, 2), o(i, s("#8a6a3a"), 25, 6 - b, 1, 17), o(i, "#c02a2a", 25, 5 - b, 1, 2));
}
const prevBh = api.bh;
api.bh = function bh(e, t, n = 0) {
  if (e === "dyrektorka" || e === "dyrektorka_r") return api.Ue(e + "160" + (t ? 1 : 0), 30, 36, (i) => dyrFront(i, t, e === "dyrektorka_r"));
  return prevBh(e, t, n);
};
/* bok (profil w prawo) i tył; lewo = lustro boku (api.dirSprite) */
const DYR = {
  w: 30, h: 36,
  side(i, t, c) {
    let b = t;
    t ? o(i, c.sh("#4a4a50"), 13, 30, 4, 6) : (o(i, c.sh("#4a4a50"), 10, 30, 3, 6), o(i, c.sh("#4a4a50"), 17, 30, 3, 6));
    (o(i, c.sh("#6a6a72"), 10, 12 + b, 11, 19), o(i, c.sh("#5a5a62"), 10, 24 + b, 11, 7), o(i, c.sh("#e8e4d8"), 18, 12 + b, 2, 4));
    (o(i, c.sh("#d8c8b0"), 11, 3 + b, 9, 9), o(i, c.sh("#8a8a90"), 10, 2 + b, 8, 4), o(i, c.sh("#8a8a90"), 8, 3 + b, 4, 4));
    (o(i, "#1b1424", 16, 6 + b, 4, 2), o(i, c.other ? "#ff4020" : "#a8c8d8", 18, 6 + b, 1, 1), o(i, c.sh("#8a4a4a"), 18, 10 + b, 2, 1));
    (o(i, c.sh("#2a5a3a"), 7, 17 + b, 5, 10), o(i, c.sh("#3a7a4a"), 8, 18 + b, 3, 8));
    (o(i, c.sh("#6a6a72"), 15, 13 + b, 4, 9), o(i, c.sh("#d8c8b0"), 18, 21 + b, 3, 2), o(i, c.sh("#8a6a3a"), 20, 19 + b, 8, 1), o(i, "#c02a2a", 27, 19 + b, 2, 1));
  },
  back(i, t, c) {
    let b = t;
    (o(i, c.sh("#4a4a50"), 9, 30, 4, 6 - b), o(i, c.sh("#4a4a50"), 17, 30, 4, 5 + b));
    (o(i, c.sh("#6a6a72"), 8, 12 + b, 14, 19), o(i, c.sh("#5a5a62"), 8, 24 + b, 14, 7));
    (o(i, c.sh("#8a8a90"), 10, 2 + b, 10, 10), o(i, c.sh("#6a6a72"), 12, 0 + b, 6, 1), o(i, c.sh("#8a8a90"), 12, 1 + b, 6, 3), o(i, c.sh("#d8c8b0"), 10, 10 + b, 10, 2));
    (o(i, c.sh("#6a6a72"), 22, 13 + b, 5, 11), o(i, c.sh("#2a5a3a"), 22, 18 + b, 6, 9), o(i, c.sh("#6a6a72"), 3, 13 - b, 5, 10), o(i, c.sh("#8a6a3a"), 4, 6 - b, 1, 17));
  },
};
if (api.DIR_SPEC) ((api.DIR_SPEC.dyrektorka = DYR), (api.DIR_SPEC.dyrektorka_r = DYR));
if (api.DIRECTIONAL) (api.DIRECTIONAL.add("dyrektorka"), api.DIRECTIONAL.add("dyrektorka_r"));
