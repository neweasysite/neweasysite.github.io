// @ts-nocheck
/* v1.6.1p: 12 nowych strojów Gryzeldy (id 7–18). Każdy ma osobny rysunek dla czterech kierunków:
   przód (dół), tył (góra), bok (lewo/prawo — lustro wg S) oraz własne reakcje na fazę kroku (v) i pozę ataku.
   Bazowy kolor stroju = wybrany kolor z palety (x), cień M, światło j; detale (złoto, stal, futro, skóra) są stałe lub
   dobierane do jasności/odcienia wybranego koloru, żeby się nie zlewały. */
import { api } from "../runtime/api.js";

const rgb = (h) => {
  const n = parseInt(String(h).slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const lum = (h) => {
  const [r, g, b] = rgb(h);
  return (0.3 * r + 0.59 * g + 0.11 * b) / 255;
};
const greenish = (h) => {
  const [r, g, b] = rgb(h);
  return g > r * 1.05 && g > b * 1.1;
};
const reddish = (h) => {
  const [r, g, b] = rgb(h);
  return r > g * 1.5 && r > b * 1.4;
};

const GOLD = "#e0b84a", GOLD_D = "#a8802a", GOLD_L = "#ffe58a";
const LEATHER = "#5a3a1e", LEATHER_D = "#3a2414", LEATHER_L = "#8a5e34";
const STEEL = "#aeb6c4", STEEL_D = "#6e7788", STEEL_L = "#e8eef8", STEEL_DD = "#3a3f4c";
const SILVER = "#d0d4e0";
const CREAM = "#efe6d0", CREAM_D = "#c8bc9c";

export const NAMES = [
  "Peleryna", // 7
  "Rycerski", // 8
  "Arcymagini", // 9
  "Łotrzyca", // 10
  "Futro Północy", // 11
  "Suknia", // 12
  "Korsarz", // 13
  "Druidka", // 14
  "Gotyk", // 15
  "Smocza Łuska", // 16
  "Wędrowniczka", // 17
  "Haori", // 18
];

const DEFS = [];

/* 7 · Peleryna: powiewająca peleryna z tyłu, spinka z przodu */
DEFS[0] = (K) => {
  const { F, H, Sd, SH, x, M, j, m, v } = K;
  const sway = v === 1 ? -1 : v === 3 ? 1 : 0;
  const tun = "#e4d8bc";
  if (m === "b") {
    F(M, -6, -4, 12, 9);
    F(x, -5, -4, 10, 9);
    F(j, -5, -4, 10, 1);
    for (const a of [-3, 0, 3]) F(M, a, -3, 1, 8);
    F(M, -6 + Math.min(0, sway), 5, 12 + Math.abs(sway), 1);
    H(M, -6 + sway, 6, 12, 1);
    F(GOLD, -1, -4, 2, 1);
  } else if (m === "s") {
    /* peleryna ciągnie się za plecami */
    const fl = v % 2 === 1 ? 1 : 0;
    Sd(M, -8 - fl, -3, 5 + fl, 9);
    Sd(x, -7 - fl, -3, 4 + fl, 8);
    Sd(M, -8 - fl, 5, 5 + fl, 1);
    Sd(x, -4, -3, 8, 7);
    Sd(j, -4, -3, 8, 1);
    Sd(tun, 3, -2, 1, 5);
    Sd(GOLD, 2, -3, 2, 2);
    Sd(GOLD_L, 3, -3, 1, 1);
    Sd(M, -4, 3, 8, 1);
  } else {
    F(M, -7, -2, 2, 8);
    F(M, 5, -2, 2, 8);
    F(x, -6, -3, 12, 6);
    F(j, -6, -3, 12, 1);
    F(tun, -2, -2, 4, 6);
    F(CREAM_D, -2, 3, 4, 1);
    F(x, -6, 3, 4, 3);
    F(x, 2, 3, 4, 3);
    F(M, -6, 5, 4, 1);
    F(M, 2, 5, 4, 1);
    F(M, -2, -2, 1, 5);
    F(M, 1, -2, 1, 5);
    F(GOLD, -3, -3, 6, 1);
    F(GOLD_L, -1, -3, 2, 2);
    F(GOLD_D, -1, -1, 2, 1);
  }
  return { leg: "#3b2a20", sleeve: x, noPack: m === "b" };
};

/* 8 · Pancerz rycerski */
DEFS[1] = (K) => {
  const { F, Sd, x, M, j, m, e, n, i, d, S } = K;
  const shoulder = () => {
    if (m === "s") {
      Sd(STEEL_L, -3, -5, 5, 1);
      Sd(STEEL, -3, -4, 5, 3);
      Sd(STEEL_D, -3, -1, 5, 1);
      Sd(x, -2, -3, 3, 1);
    } else {
      for (const sx of [-8, 4]) {
        F(STEEL_L, sx, -5, 4, 1);
        F(STEEL, sx, -4, 4, 3);
        F(STEEL_D, sx, -1, 4, 1);
        F(x, sx + 1, -3, 2, 1);
      }
    }
  };
  if (m === "f") {
    F(STEEL, -5, -3, 10, 7);
    F(STEEL_L, -5, -3, 10, 1);
    F(STEEL_L, -4, -2, 3, 2);
    F(STEEL_D, 1, -1, 3, 3);
    F(STEEL_L, -1, -2, 2, 5);
    F(STEEL_DD, -5, 2, 10, 1);
    F(GOLD, -1, 2, 2, 1);
    F(x, -2, 3, 4, 4);
    F(M, -2, 6, 4, 1);
    F(j, -2, 3, 4, 1);
  } else if (m === "b") {
    F(STEEL_D, -5, -3, 10, 7);
    F(STEEL, -4, -3, 8, 1);
    F(STEEL_L, -5, -3, 10, 1);
    F(STEEL_DD, -1, -2, 2, 5);
    F(STEEL_DD, -5, 2, 10, 1);
    F(x, -3, 3, 6, 4);
    F(M, -3, 6, 6, 1);
    F(STEEL_L, -3, 3, 1, 3);
  } else {
    Sd(STEEL, -4, -3, 8, 7);
    Sd(STEEL_L, -4, -3, 8, 1);
    Sd(STEEL_L, 1, -2, 2, 4);
    Sd(STEEL_D, -4, -1, 2, 3);
    Sd(STEEL_DD, -4, 2, 8, 1);
    Sd(GOLD, 0, 2, 2, 1);
    Sd(x, -3, 3, 6, 4);
    Sd(M, -3, 6, 6, 1);
  }
  return { leg: "#5a6070", sleeve: "#8a93a4", post: shoulder, noPack: false };
};

/* 9 · Szata arcymagini: do kostek, złote obszycia, szarfa, szeroki kołnierz */
DEFS[2] = (K) => {
  const { F, H, Sd, SH, x, M, j, m, v } = K;
  const sway = v === 1 ? -1 : v === 3 ? 1 : 0;
  const sash = lum(x) > 0.55 ? "#6a2a8a" : "#c8402a";
  if (m === "f") {
    F(x, -5, -3, 10, 7);
    H(x, -5 + sway, 4 + 0, 10, 1);
    H(M, -5 + sway, 5, 10, 1);
    H(GOLD, -5 + sway, 5, 10, 1);
    F(M, -5, 1, 10, 0);
    F(j, -1, -2, 2, 6);
    F(GOLD, -2, -2, 1, 6);
    F(GOLD, 1, -2, 1, 6);
    H(GOLD, -2, 4, 1, 2);
    H(GOLD, 1, 4, 1, 2);
    F(sash, -5, 1, 10, 2);
    F(GOLD, -5, 1, 10, 1);
    F(GOLD_L, -1, 1, 2, 2);
    F(sash, 2, 3, 2, 3);
    F(M, 2, 5, 2, 1);
    F(M, -7, -4, 3, 4);
    F(M, 4, -4, 3, 4);
    F(GOLD, -7, -4, 3, 1);
    F(GOLD, 4, -4, 3, 1);
    F(x, -6, -3, 1, 3);
    F(x, 5, -3, 1, 3);
  } else if (m === "b") {
    F(x, -5, -3, 10, 7);
    H(x, -5 + sway, 4, 10, 1);
    H(GOLD, -5 + sway, 5, 10, 1);
    H(x, -5 + sway, 5, 0, 1);
    for (const a of [-3, 0, 3]) F(M, a, -2, 1, 6);
    F(M, -7, -4, 14, 2);
    F(GOLD, -7, -4, 14, 1);
    F(M, -5, -2, 10, 1);
    F(sash, -5, 1, 10, 2);
    F(GOLD, -5, 1, 10, 1);
    F(sash, -3, 3, 2, 3);
    F(sash, 1, 3, 2, 3);
    F(GOLD, -1, 1, 2, 2);
  } else {
    Sd(x, -4, -3, 8, 7);
    SH(x, -4 + sway, 4, 8, 1);
    Sd(x, -4, 4, 8, 1);
    Sd(GOLD, -4, 5, 8, 1);
    Sd(GOLD, 3, -2, 1, 7);
    Sd(j, 2, -2, 1, 6);
    Sd(sash, -4, 1, 8, 2);
    Sd(GOLD, -4, 1, 8, 1);
    Sd(sash, -6, 2, 2, 4);
    Sd(M, -6, 5, 2, 1);
    Sd(M, -5, -4, 7, 2);
    Sd(GOLD, -5, -4, 7, 1);
    Sd(M, -2, -1, 1, 5);
  }
  return { leg: "#3b2a20", sleeve: x };
};

/* 10 · Kamizelka łotrzycy */
DEFS[3] = (K) => {
  const { F, Sd, x, M, j, m, e, n, i, d, S } = K;
  const strap = "#7a5030", pouch = "#a06a34";
  if (m === "f") {
    F(x, -5, -3, 10, 5);
    F(LEATHER_D, -5, -2, 3, 5);
    F(LEATHER_D, 2, -2, 3, 5);
    F(LEATHER, -5, -2, 1, 5);
    F(LEATHER, 4, -2, 1, 5);
    F(x, -2, -2, 4, 5);
    F(j, -1, -2, 2, 1);
    for (let k = 0; k < 8; k++) F(strap, -5 + k, -2 + Math.floor(k * 0.55), 2, 1);
    F(GOLD, -1, 0, 2, 2);
    F(LEATHER_D, -5, 3, 10, 1);
    F(pouch, 2, 3, 3, 2);
    F(LEATHER_D, 2, 3, 3, 1);
    F(x, -5, -4, 10, 2);
    F(M, -5, -3, 10, 1);
    F(x, -4, -1, 2, 4);
    F(M, -4, 2, 2, 1);
  } else if (m === "b") {
    F(LEATHER_D, -5, -3, 10, 6);
    F(LEATHER, -5, -3, 10, 1);
    F(LEATHER, -1, -2, 2, 5);
    for (let k = 0; k < 8; k++) F(strap, 4 - k, -2 + Math.floor(k * 0.55), 2, 1);
    F(LEATHER_D, -5, 3, 10, 1);
    F(x, -5, -4, 10, 2);
    F(M, -5, -3, 10, 1);
    F(x, 2, -1, 2, 5);
    F(M, 2, 3, 2, 1);
  } else {
    Sd(LEATHER_D, -4, -3, 8, 6);
    Sd(LEATHER, 3, -3, 1, 6);
    Sd(strap, -4, -2, 8, 1);
    Sd(strap, -3, -1, 6, 1);
    Sd(GOLD, 1, -1, 2, 2);
    Sd(LEATHER_D, -4, 3, 8, 1);
    Sd(pouch, 0, 3, 3, 2);
    Sd(x, -4, -4, 8, 2);
    Sd(M, -4, -3, 8, 1);
    const fl = K.v % 2 === 1 ? 1 : 0;
    Sd(x, -8 - fl, -2, 4 + fl, 2);
    Sd(M, -8 - fl, -1, 4 + fl, 1);
  }
  return { leg: "#2a2430", sleeve: x };
};

/* 11 · Futrzany płaszcz północy */
DEFS[4] = (K) => {
  const { F, H, Sd, SH, x, M, j, m, v } = K;
  const light = lum(x) > 0.7;
  const fur = light ? "#9a7a58" : "#f0eadb";
  const furD = light ? "#6e5236" : "#c8bfa8";
  const sway = v === 1 ? -1 : v === 3 ? 1 : 0;
  if (m === "f") {
    F(x, -6, -3, 12, 7);
    F(j, -6, -3, 12, 1);
    F(M, -1, -1, 2, 5);
    F("#7a5a3a", -1, 0, 2, 1);
    F("#7a5a3a", -1, 2, 2, 1);
    F("#4a3020", -6, 1, 12, 1);
    F(GOLD, -1, 1, 2, 1);
    F(fur, -7, -5, 14, 3);
    F(furD, -7, -3, 14, 1);
    for (const a of [-6, -3, 0, 3, 6]) F(furD, a, -5, 1, 1);
    H(fur, -6 + sway, 4, 12, 2);
    for (const a of [-5, -2, 1, 4]) H(furD, a + sway, 5, 1, 1);
    F(fur, -8, 0, 2, 3);
  } else if (m === "b") {
    F(x, -6, -3, 12, 7);
    F(M, 0, -2, 1, 6);
    F("#4a3020", -6, 1, 12, 1);
    F(fur, -7, -5, 14, 3);
    F(furD, -7, -3, 14, 1);
    for (const a of [-6, -2, 2, 6]) F(furD, a, -5, 1, 1);
    H(fur, -6 + sway, 4, 12, 2);
    for (const a of [-5, -1, 3]) H(furD, a + sway, 5, 1, 1);
  } else {
    Sd(x, -5, -3, 10, 7);
    Sd(j, -5, -3, 10, 1);
    Sd("#4a3020", -5, 1, 10, 1);
    Sd(fur, -6, -5, 11, 3);
    Sd(furD, -6, -3, 11, 1);
    for (const a of [-5, -2, 1]) Sd(furD, a, -5, 1, 1);
    Sd(fur, -5 + sway, 4, 10, 2);
    Sd(furD, -3 + sway, 5, 1, 1);
    Sd(furD, 1 + sway, 5, 1, 1);
    Sd(M, 3, -1, 1, 5);
  }
  return { leg: "#4a3a2e", sleeve: x };
};

/* 12 · Suknia królewska */
DEFS[5] = (K) => {
  const { F, H, Sd, SH, x, M, j, m, v } = K;
  const sway = v === 1 ? -1 : v === 3 ? 1 : 0;
  const bod = lum(x) > 0.75 ? "#d8b8c8" : CREAM;
  const skirt = (cx, hw) => {
    H(x, cx - 6, 3, 12, 1);
    H(x, cx - 7, 4, 14, 1);
    H(x, cx - 8 + sway, 5, 16, 1);
    H(M, cx - 8 + sway, 6, 16, 1);
  };
  if (m === "f") {
    F(x, -5, 1, 10, 3);
    skirt(0, 8);
    F(j, -3, 3, 6, 3);
    for (const a of [-5, -2, 2, 5]) H(M, a, 4, 1, 2);
    F(bod, -4, -3, 8, 4);
    F(CREAM_D, -4, 0, 8, 1);
    F(M, 0, -2, 1, 3);
    F(x, -3, -2, 1, 1);
    F(x, 2, -2, 1, 1);
    F(M, -1, -2, 1, 1);
    F(M, 1, -1, 1, 1);
    F(GOLD, -5, 1, 10, 1);
    F(GOLD_L, -1, 1, 2, 1);
    F(GOLD, -1, -3, 2, 1);
    F(x, -5, -3, 1, 2);
    F(x, 4, -3, 1, 2);
    H(GOLD, -8 + sway, 6, 16, 0);
  } else if (m === "b") {
    F(x, -5, 1, 10, 3);
    skirt(0, 8);
    F(M, -4, 3, 8, 1);
    for (const a of [-5, -2, 0, 3, 5]) H(M, a, 4, 1, 2);
    F(bod, -4, -3, 8, 4);
    for (let k = 0; k < 4; k++) {
      F(M, -1 + (k % 2), -3 + k, 1, 1);
    }
    F(GOLD, -5, 1, 10, 1);
    F(GOLD_L, -3, 0, 2, 2);
    F(GOLD_L, 1, 0, 2, 2);
    F(x, -2, 2, 4, 2);
    F(j, -2, 2, 4, 1);
  } else {
    Sd(x, -4, 1, 8, 3);
    SH(x, -5 + sway, 3, 11, 1);
    Sd(x, -9, 4, 16, 1);
    Sd(x, -9 + sway, 5, 16, 1);
    Sd(M, -9 + sway, 6, 16, 1);
    Sd(j, -2, 3, 3, 3);
    Sd(M, -6, 4, 1, 2);
    Sd(M, -2, 4, 1, 2);
    Sd(M, 3, 4, 1, 2);
    Sd(bod, -3, -3, 6, 4);
    Sd(CREAM_D, -3, 0, 6, 1);
    Sd(GOLD, -4, 1, 8, 1);
    Sd(x, -2, -3, 3, 1);
    Sd(M, 2, -2, 1, 2);
    Sd(GOLD_L, -6, 0, 2, 2);
  }
  return { leg: "#3b2a20", sleeve: x };
};

/* 13 · Korsarski kaftan */
DEFS[6] = (K) => {
  const { F, H, Sd, x, M, j, m } = K;
  const shirt = "#f4efe2";
  const belt = "#4a2e1a";
  if (m === "f") {
    F(x, -5, -3, 3, 7);
    F(x, 2, -3, 3, 7);
    F(shirt, -2, -3, 4, 6);
    F(CREAM_D, -2, -3, 1, 1);
    F(CREAM_D, 1, -3, 1, 1);
    F(j, -5, -3, 1, 3);
    F(j, 4, -3, 1, 3);
    F(M, -3, -1, 1, 4);
    F(M, 2, -1, 1, 4);
    F(GOLD, -4, -2, 1, 1);
    F(GOLD, 3, -2, 1, 1);
    F(GOLD, -4, 0, 1, 1);
    F(GOLD, 3, 0, 1, 1);
    F(belt, -5, 2, 10, 2);
    F(GOLD, -1, 2, 2, 2);
    F(belt, -1, 3, 2, 0);
    F(x, -6, 4, 4, 2);
    F(x, 2, 4, 4, 2);
    F(M, -6, 5, 4, 1);
    F(M, 2, 5, 4, 1);
    F(GOLD, -6, 4, 4, 0);
    F(j, -6, 4, 4, 1);
    F(j, 2, 4, 4, 1);
  } else if (m === "b") {
    F(x, -5, -3, 10, 7);
    F(M, 0, -2, 1, 6);
    F(j, -5, -3, 10, 1);
    F(belt, -5, 2, 10, 2);
    F(GOLD, -5, 2, 1, 2);
    F(GOLD, 4, 2, 1, 2);
    F(x, -6, 4, 6, 2);
    F(x, 1, 4, 5, 2);
    F(M, -6, 5, 6, 1);
    F(M, 1, 5, 5, 1);
    F(GOLD, -2, -1, 1, 1);
    F(GOLD, 1, -1, 1, 1);
    F(shirt, -3, -4, 6, 1);
  } else {
    Sd(x, -4, -3, 8, 7);
    Sd(shirt, 3, -3, 1, 5);
    Sd(j, -4, -3, 8, 1);
    Sd(belt, -4, 2, 8, 2);
    Sd(GOLD, 1, 2, 2, 2);
    Sd(GOLD, 2, -1, 1, 1);
    Sd(GOLD, 2, 0, 1, 1);
    Sd(x, -6, 4, 8, 2);
    Sd(M, -6, 5, 8, 1);
    Sd(j, -6, 4, 8, 1);
    Sd(M, -2, -2, 1, 5);
  }
  return { leg: "#2e2a35", sleeve: x };
};

/* 14 · Strój druidki / zwiadowczyni */
DEFS[7] = (K) => {
  const { F, H, Sd, SH, x, M, j, m, v } = K;
  const aut = greenish(x);
  const leaf = aut ? "#c8782a" : "#4a9a42";
  const leafD = aut ? "#8a4a1a" : "#2d6a30";
  const leafL = aut ? "#e8a040" : "#7ac85a";
  const leafSet = (px, py, big) => {
    F(leaf, px, py, big ? 3 : 2, 2);
    F(leafL, px, py, 1, 1);
    F(leafD, px + (big ? 2 : 1), py + 1, 1, 1);
  };
  if (m === "f") {
    F(x, -5, -3, 10, 7);
    F(M, -5, 3, 10, 1);
    F(j, -4, -3, 8, 1);
    F(leaf, -6, -3, 12, 2);
    F(leafD, -6, -1, 12, 1);
    for (const a of [-6, -3, 0, 3]) F(leaf, a, -1, 3, 2);
    for (const a of [-6, -3, 0, 3]) F(leafD, a + 2, 0, 1, 1);
    for (const a of [-5, -2, 1, 4]) F(leafL, a, -2, 1, 1);
    F("#8a5a2a", -5, 2, 10, 2);
    F(leafL, 1, 2, 3, 1);
    F(LEATHER_D, -1, 2, 2, 3);
    for (const a of [-5, -2, 1, 4]) H(leaf, a, 4, 2, 2);
    H(leafD, -4, 5, 1, 1);
    H(leafD, 2, 5, 1, 1);
  } else if (m === "b") {
    F(x, -5, -3, 10, 7);
    F(M, -5, 3, 10, 1);
    F(leafD, -6, -4, 12, 3);
    F(leaf, -6, -3, 12, 2);
    for (const a of [-6, -3, 0, 3]) F(leaf, a, -1, 3, 3);
    for (const a of [-5, -2, 1, 4]) F(leafD, a, 1, 1, 1);
    F(leaf, -2, 2, 4, 1);
    F(leafL, -4, -3, 1, 1);
    F(leafL, 1, -2, 1, 1);
    F("#8a5a2a", -5, 3, 10, 1);
    for (const a of [-5, -2, 1, 4]) H(leaf, a, 4, 2, 2);
  } else {
    Sd(x, -4, -3, 8, 7);
    Sd(M, -4, 3, 8, 1);
    Sd(leafD, -5, -4, 8, 5);
    Sd(leaf, -5, -3, 8, 4);
    for (const a of [-5, -3, -1, 1]) Sd(leafL, a, -3, 1, 1);
    Sd(leaf, -3, 1, 2, 2);
    Sd(leaf, 0, 1, 2, 2);
    Sd("#8a5a2a", -4, 2, 8, 2);
    Sd(leafL, 1, 2, 2, 1);
    const fl = v % 2 === 1 ? 1 : 0;
    Sd(leaf, -7 - fl, -2, 3 + fl, 3);
    Sd(leafD, -7 - fl, 0, 3 + fl, 1);
    for (const a of [-4, -1, 2]) SH(leaf, a, 4, 2, 2);
  }
  const pad = () => {
    if (m === "s") {
      Sd(LEATHER_L, -2, -5, 4, 3);
      Sd(LEATHER_D, -2, -3, 4, 1);
    } else
      for (const sx of [-8, 5]) {
        F(LEATHER_L, sx, -4, 3, 3);
        F(LEATHER_D, sx, -2, 3, 1);
        F(GOLD, sx + 1, -3, 1, 1);
      }
  };
  return { leg: "#4a3a22", sleeve: x, post: pad };
};

/* 15 · Gotycki płaszcz */
DEFS[8] = (K) => {
  const { F, H, Sd, SH, x, M, j, m, v } = K;
  const sway = v === 1 ? -1 : v === 3 ? 1 : 0;
  if (m === "f") {
    F(x, -5, -3, 10, 7);
    H(x, -5, 4, 4, 2);
    H(x, 1 + sway, 4, 4, 2);
    H(M, -1, 3, 2, 3);
    H(SILVER, -5, 6, 4, 0);
    H(SILVER, -5, 5, 4, 1);
    H(SILVER, 1 + sway, 5, 4, 1);
    F(M, -6, -6, 2, 4);
    F(M, 4, -6, 2, 4);
    F(j, -6, -6, 2, 1);
    F(j, 4, -6, 2, 1);
    F(x, -5, -6, 1, 3);
    F(x, 4, -6, 1, 3);
    for (const [a, b] of [[-2, -2], [1, -2], [-1, -1], [0, -1], [-2, 0], [1, 0], [-1, 1], [0, 1]]) F(SILVER, a, b, 1, 1);
    F(SILVER, -3, 2, 6, 1);
    F(M, -5, 3, 10, 1);
    F(SILVER, -1, 3, 2, 1);
    F(SILVER, -3, -3, 1, 1);
    F(SILVER, 2, -3, 1, 1);
  } else if (m === "b") {
    F(x, -5, -3, 10, 7);
    H(x, -5 + sway, 4, 10, 2);
    H(M, 0, 3, 1, 3);
    H(M, -1, 3, 1, 3);
    H(SILVER, -5 + sway, 5, 10, 1);
    F(M, -6, -6, 12, 3);
    F(j, -6, -6, 12, 1);
    F(M, -2, -3, 4, 1);
    F(M, 0, -2, 1, 5);
    F(SILVER, -1, 2, 2, 1);
    F(SILVER, -2, -1, 1, 1);
    F(SILVER, 1, -1, 1, 1);
  } else {
    Sd(x, -4, -3, 8, 7);
    Sd(x, -4, 4, 8, 2);
    Sd(x, -6 - (sway === 0 ? 0 : 1), 3, 3, 3);
    Sd(SILVER, -4, 5, 8, 1);
    Sd(M, -4, -6, 5, 4);
    Sd(j, -4, -6, 5, 1);
    Sd(M, -4, 3, 8, 1);
    for (const b of [-2, 0, 2]) Sd(SILVER, 3, b, 1, 1);
    Sd(M, -2, -1, 1, 4);
  }
  return { leg: "#1e1c26", sleeve: x };
};

/* 16 · Zbroja smocza / kolczuga z tabardem */
DEFS[9] = (K) => {
  const { F, H, Sd, x, M, j, m } = K;
  const tab = lum(x) > 0.7 ? "#3a2a52" : "#e6dcc4";
  const tabD = lum(x) > 0.7 ? "#241a38" : "#bfb292";
  const emb = reddish(x) ? "#2a2a38" : "#b8302a";
  const scales = (xx, yy, w, h) => {
    for (let b = 0; b < h; b++)
      for (let a = 0; a < w; a++) F((a + b) % 2 ? x : M, xx + a, yy + b, 1, 1);
    F(j, xx, yy, w, 1);
  };
  if (m === "f") {
    scales(-5, -3, 10, 6);
    F(STEEL_D, -5, 3, 10, 1);
    F(GOLD, -1, 3, 2, 1);
    F(tab, -2, -3, 4, 8);
    F(tabD, -2, -3, 1, 8);
    F(tab, -1, 5, 2, 1);
    F(tabD, -1, 5, 1, 1);
    F(emb, -1, -1, 2, 2);
    F("#ff8a5a", -1, -1, 1, 1);
    F(emb, -1, 1, 2, 1);
    F(x, -5, -4, 3, 1);
    F(x, 2, -4, 3, 1);
  } else if (m === "b") {
    scales(-5, -3, 10, 6);
    F(STEEL_D, -5, 3, 10, 1);
    F(tab, -2, -3, 4, 8);
    F(tabD, 1, -3, 1, 8);
    F(tab, -1, 5, 2, 1);
    F(emb, -2, -2, 4, 1);
    F(emb, -1, -1, 2, 1);
    F(x, -5, -4, 10, 1);
  } else {
    scales(-4, -3, 8, 6);
    Sd(STEEL_D, -4, 3, 8, 1);
    Sd(tab, 2, -3, 2, 8);
    Sd(tabD, 3, -3, 1, 8);
    Sd(tab, -4, -3, 2, 7);
    Sd(tabD, -4, -3, 1, 7);
    Sd(emb, 2, -1, 2, 2);
    Sd(x, -2, -4, 4, 1);
  }
  const pad = () => {
    if (m === "s") {
      Sd(x, -3, -4, 5, 2);
      Sd(M, -3, -2, 5, 1);
      Sd(j, -3, -4, 5, 1);
    } else
      for (const sx of [-8, 4]) {
        F(x, sx, -4, 4, 2);
        F(M, sx, -2, 4, 1);
        F(j, sx, -4, 4, 1);
      }
  };
  return { leg: "#4a4e5a", sleeve: "#8a909c", post: pad };
};

/* 17 · Peleryna podróżna z szalikiem i torbą */
DEFS[10] = (K) => {
  const { F, H, Sd, SH, x, M, j, m, v } = K;
  const scarf = reddish(x) ? "#efe5c8" : lum(x) < 0.3 ? "#e8b040" : "#c8382a";
  const scarfD = reddish(x) ? "#bfb08a" : lum(x) < 0.3 ? "#a87a20" : "#8a2018";
  const tun = "#7a5a3a";
  const strap = LEATHER_D, bag = "#a8742e";
  const fl = v % 2 === 1 ? 1 : 0;
  if (m === "f") {
    F(tun, -5, 1, 10, 3);
    F(x, -6, -3, 12, 5);
    F(j, -6, -3, 12, 1);
    for (const a of [-6, -4, -2, 0, 2, 4]) F(M, a, 2, 1, 1);
    F(LEATHER_D, -5, 3, 10, 1);
    F(GOLD, -1, 3, 2, 1);
    for (let k = 0; k < 8; k++) F(strap, -5 + k, -2 + Math.floor(k * 0.6), 1, 2);
    F(bag, 2, 3, 4, 3);
    F(LEATHER_D, 2, 3, 4, 1);
    F(GOLD, 3, 4, 1, 1);
    F(scarf, -5, -4, 10, 2);
    F(scarfD, -5, -3, 10, 1);
    F(scarf, -4, -2, 3, 6);
    F(scarfD, -2, -2, 1, 6);
    F(scarfD, -4, 4, 3, 1);
    H(scarf, -4, 6, 1, 0);
  } else if (m === "b") {
    F(tun, -5, 1, 10, 3);
    F(x, -6, -3, 12, 6);
    F(j, -6, -3, 12, 1);
    for (const a of [-6, -4, -2, 0, 2, 4]) F(M, a, 3, 1, 1);
    F(M, 0, -2, 1, 5);
    F(LEATHER_D, -5, 3, 10, 1);
    for (let k = 0; k < 8; k++) F(strap, 4 - k, -2 + Math.floor(k * 0.6), 1, 2);
    F(scarf, -5, -4, 10, 2);
    F(scarfD, -5, -3, 10, 1);
    F(scarf, 2 + (fl ? 1 : 0), -2, 3, 8);
    F(scarfD, 3 + (fl ? 1 : 0), -2, 1, 8);
    F(scarfD, 2 + (fl ? 1 : 0), 5, 3, 1);
  } else {
    Sd(tun, -4, 1, 8, 3);
    Sd(x, -5, -3, 9, 5);
    Sd(j, -5, -3, 9, 1);
    for (const a of [-5, -3, -1, 1]) Sd(M, a, 2, 1, 1);
    Sd(LEATHER_D, -4, 3, 8, 1);
    Sd(strap, -4, -2, 8, 1);
    Sd(strap, -3, -1, 5, 1);
    Sd(bag, -7, 1, 4, 4);
    Sd(LEATHER_D, -7, 1, 4, 1);
    Sd(GOLD, -5, 3, 1, 1);
    Sd(scarf, -4, -4, 8, 2);
    Sd(scarfD, -4, -3, 8, 1);
    Sd(scarf, -9 - fl, -4, 5 + fl, 2);
    Sd(scarfD, -9 - fl, -3, 5 + fl, 1);
    Sd(scarf, -10 - fl, -2, 2, 3);
  }
  return { leg: "#4a3a2c", sleeve: x };
};

/* 18 · Haori + hakama */
DEFS[11] = (K) => {
  const { F, H, Sd, SH, x, M, j, m, v } = K;
  const hak = "#2c3256", hakD = "#1c2040", hakL = "#454c7a";
  const sway = v === 1 ? -1 : v === 3 ? 1 : 0;
  const crest = lum(x) > 0.75 ? "#2c3256" : "#f4efe2";
  if (m === "f") {
    H(hak, -5, 3, 10, 1);
    H(hak, -6, 4, 12, 1);
    H(hak, -6 + sway, 5, 12, 1);
    H(hakD, -6 + sway, 6, 12, 0);
    for (const a of [-3, 0, 3]) H(hakD, a, 3, 1, 3);
    for (const a of [-5, -2, 1, 4]) H(hakL, a, 4, 1, 2);
    F(x, -5, -3, 10, 6);
    F(CREAM, -1, -3, 2, 6);
    F(CREAM_D, -1, -3, 1, 1);
    F(M, -2, -3, 1, 6);
    F(M, 1, -3, 1, 6);
    F(j, -5, -3, 3, 1);
    F(j, 2, -3, 3, 1);
    F(crest, -3, -2, 6, 1);
    F(crest, -3, -2, 1, 2);
    F(crest, 2, -2, 1, 2);
    F(M, -5, 2, 10, 1);
    F(hakL, -5, 3, 10, 1);
  } else if (m === "b") {
    H(hak, -5, 3, 10, 1);
    H(hak, -6, 4, 12, 1);
    H(hak, -6 + sway, 5, 12, 1);
    for (const a of [-3, 0, 3]) H(hakD, a, 3, 1, 3);
    F(x, -5, -3, 10, 6);
    F(j, -5, -3, 10, 1);
    F(crest, -1, -1, 2, 2);
    F(M, -2, -1, 1, 2);
    F(M, 1, -1, 1, 2);
    F(M, 0, 1, 1, 2);
    F(hakL, -5, 2, 10, 1);
    F(hakD, 0, 2, 1, 3);
    F(hak, -2, 3, 4, 1);
  } else {
    Sd(hak, -5, 3, 10, 1);
    Sd(hak, -5, 4, 11, 1);
    Sd(hak, -6 + sway, 5, 12, 1);
    Sd(hakD, -1, 3, 1, 3);
    Sd(hakD, 2, 3, 1, 3);
    Sd(hakL, -5, 2, 10, 1);
    Sd(hak, -6, 1, 2, 2);
    Sd(x, -4, -3, 8, 6);
    Sd(CREAM, 3, -3, 1, 6);
    Sd(j, -4, -3, 8, 1);
    Sd(M, -4, 2, 8, 1);
    Sd(crest, -2, -1, 2, 2);
  }
  const sleeves = () => {
    if (m === "s") {
      Sd(x, -6, -2, 4, 5);
      Sd(M, -6, 2, 4, 1);
      Sd(j, -6, -2, 4, 1);
    } else
      for (const sx of [-9, 5]) {
        F(x, sx, -2, 4, 5);
        F(M, sx, 2, 4, 1);
        F(j, sx, -2, 4, 1);
        F(CREAM_D, sx + (sx < 0 ? 0 : 3), 1, 1, 1);
      }
  };
  return { leg: hak, sleeve: x, post: sleeves };
};

const LEGC = ["#3b2a20", "#5a6070", "#3b2a20", "#2a2430", "#4a3a2e", "#3b2a20", "#2e2a35", "#4a3a22", "#1e1c26", "#4a4e5a", "#4a3a2c", "#2c3256"];
api.outfitLegColor = (id) => LEGC[id - 7] || "#3b2a20";
api.outfitNames = NAMES;
api.outfitDraw = function outfitDraw(e, id, P) {
  const def = DEFS[id - 7];
  if (!def) return { leg: "#3b2a20", sleeve: P.x };
  const { n, i, d, S, g, C } = P;
  const K = {
    ...P,
    e,
    m: g ? "b" : C ? "s" : "f",
    F: (c, a, b, w, h) => api.o(e, c, n + a, i + b + d, w, h),
    H: (c, a, b, w, h) => api.o(e, c, n + a, i + b, w, h),
    Sd: (c, fx, b, w, h) => api.o(e, c, S > 0 ? n + fx : n - fx - w, i + b + d, w, h),
    SH: (c, fx, b, w, h) => api.o(e, c, S > 0 ? n + fx : n - fx - w, i + b, w, h),
  };
  return def(K);
};
