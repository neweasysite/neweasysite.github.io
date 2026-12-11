// @ts-nocheck
/* v1.5.5: rysunek Cichych Wzgórz i nowych miejsc w tym samym pikselowym stylu co reszta gry
   (kafel 16 px, prostokąty api.o, kontur api.Ue). Mgła: nakładka światła z dziurą wokół gracza. */
import { api } from "../runtime/api.js";

const o = (c, col, x, y, w, h) => api.o(c, col, x, y, w, h);
const T = 16;
api._lastE = null;

/* ---------- palety (używane przez kafelki, gdy strefa ma pole pal) ---------- */
export const PALS = {
  fog: { g0: "#7d8086", g1: "#72757b", g2: "#8b8e93", g3: "#64676d", d0: "#46484e", d1: "#53565c", d2: "#3c3e44", can: ["#3a3d40", "#4a4d50", "#5a5d5f", "#6a6c6e"], trunk: "#3a3028" },
  rust: { g0: "#5a3a30", g1: "#4e3028", g2: "#6a4436", g3: "#3e241e", d0: "#2e1a16", d1: "#3a221c", d2: "#24120e", can: ["#2a1410", "#3a1c16", "#4a241c", "#5a2e22"], trunk: "#2a1a12" },
  hosp: { g0: "#a6aaa4", g1: "#989c96", g2: "#bfc3bb", g3: "#7c807a", d0: "#a6aaa4", d1: "#989c96", d2: "#bfc3bb", can: ["#3a3d40", "#4a4d50", "#5a5d5f", "#6a6c6e"], trunk: "#3a3028" },
  school: { g0: "#8e8676", g1: "#827a6a", g2: "#a29a88", g3: "#6e6658", d0: "#8e8676", d1: "#827a6a", d2: "#a29a88", can: ["#3a3d40", "#4a4d50", "#5a5d5f", "#6a6c6e"], trunk: "#3a3028" },
};
function addPals() {
  api.Ws && !api.Ws.fog && Object.assign(api.Ws, PALS);
}

/* ---------- mgła ---------- */
api.fogTint = function fogTint(t, a) {
  if (a.pal === "rust" || t.other) return "rgba(28,6,4,0.84)";
  if (t.f && t.f.mglaDone) return a.outdoor ? "rgba(170,174,180,0.55)" : "rgba(40,40,48,0.5)";
  return a.outdoor ? "rgba(178,182,188,0.8)" : "rgba(30,30,38,0.62)";
};
api.fogRadius = function fogRadius(t, a) {
  return t.f && t.f.mglaDone ? 120 : a.outdoor ? 92 : 96;
};

/* ---------- budynki ---------- */
const STY = {
  stacja: { wall: "#c8c0a8", trim: "#a33b2b", roof: "#5a5a60", sign: "#d8c040" },
  sklep: { wall: "#b8a888", trim: "#3a6a8a", roof: "#4a4a50", sign: "#e8e0c8" },
  apteka: { wall: "#c8ccc4", trim: "#3a8a4a", roof: "#4a5048", sign: "#e8f0e8" },
  policja: { wall: "#8a8e9a", trim: "#2a3a6a", roof: "#3a3e4a", sign: "#d8dce8" },
  dom: { wall: "#b89a78", trim: "#6a4428", roof: "#6a3a2a", sign: "#e8d8b0" },
  szkola: { wall: "#a8786a", trim: "#e8e0c8", roof: "#4a3a36", sign: "#e8e0c8" },
  szpital: { wall: "#d0d0c8", trim: "#8a2a2a", roof: "#6a6a6e", sign: "#f0f0e8" },
  /* v1.6.1: Aleja Petentów i Zaułek Archiwalny */
  biuro: { wall: "#9a968a", trim: "#4a4a52", roof: "#46464c", sign: "#e0dcc8" },
  pralnia: { wall: "#a8b0b4", trim: "#3a6a8a", roof: "#4a4e52", sign: "#e8f0f0" },
  kosciol: { wall: "#8a8478", trim: "#5a4a3a", roof: "#3a3a40", sign: "#e8e0c8" },
};
function rustify(col, e) {
  return e && e.other ? api.ot(col, -0.45) : col;
}
function drawBuilding(c, e, z, tx, ty, b) {
  let s = STY[b.style] || STY.dom,
    x = tx * T,
    y = ty * T,
    w = b.w * T,
    h = b.h * T,
    wall = rustify(s.wall, e),
    roof = rustify(s.roof, e);
  // dach płaski z attyką
  o(c, api.ot(roof, -0.3), x - 3, y - 10, w + 6, 14);
  o(c, roof, x - 2, y - 10, w + 4, 11);
  o(c, api.ot(roof, 0.2), x - 2, y - 10, w + 4, 2);
  if (b.style === "szpital" || b.style === "szkola") o(c, "#5a5a60", x + w - 20, y - 18, 10, 9);
  // ściana
  o(c, wall, x, y, w, h + 2);
  o(c, api.ot(wall, -0.2), x, y + h - 2, w, 4);
  o(c, rustify(s.trim, e), x, y, w, 3);
  // zacieki rdzy
  for (let k = 0; k < b.w; k++) api.me(tx + k, ty, 41) < 0.4 && o(c, "rgba(110,50,30,0.35)", x + k * T + 5, y + 3, 2, 6 + Math.floor(api.me(tx + k, ty, 42) * 12));
  // okna (część zabita deskami)
  let cx = x + (w >> 1);
  for (let row = 0; row < b.h - 1; row++)
    for (let k = 0; k < b.w; k++) {
      let wx = x + k * T + 4,
        wy = y + 6 + row * T;
      if (Math.abs(wx + 4 - cx) < 12 && row === b.h - 2) continue;
      o(c, "#2a2a30", wx, wy, 9, 8);
      o(c, api.me(tx + k, ty + row, 43) < 0.3 ? "#6a6a50" : "#1a1c22", wx + 1, wy + 1, 7, 6);
      api.me(tx + k, ty + row, 44) < 0.35 && (o(c, "#7a5a38", wx - 1, wy + 2, 11, 2), o(c, "#5a3e22", wx - 1, wy + 5, 11, 2));
    }
  // drzwi na środku dolnego rzędu (kafel 'd')
  let dy = y + h - T;
  o(c, "#1b1424", cx - 7, dy - 2, 14, 18);
  o(c, b.style === "szpital" ? "#6a7a8a" : "#4a3020", cx - 6, dy - 1, 12, 17);
  b.style === "szpital" || b.style === "sklep" || b.style === "apteka"
    ? (o(c, "#8a9aa8", cx - 5, dy, 4, 12), o(c, "#8a9aa8", cx + 1, dy, 4, 12))
    : o(c, "#c9a227", cx + 3, dy + 8, 2, 2);
  if (b.lock && !api.lockOk(e, b.lock)) (o(c, "#1b1424", cx - 3, dy + 5, 6, 6), o(c, "#c0a040", cx - 2, dy + 6, 4, 4), o(c, "#1b1424", cx - 1, dy + 7, 2, 2));
  // szyld nad drzwiami
  if (b.sign) {
    /* szyld: szerokość z długości napisu; gdy szyld nie mieści się na ścianie, mniejsza czcionka */
    signBoard(c, cx, dy - 12, [b.sign], rustify(s.sign, e), "6px 'VT323', monospace", "#1b1424");
  }
  if (b.style === "szpital") (o(c, "#f0f0f0", cx - 4, y - 8, 8, 8), o(c, "#c02a2a", cx - 1, y - 7, 2, 6), o(c, "#c02a2a", cx - 3, y - 5, 6, 2));
  if (b.style === "kosciol") {
    /* wieża z dzwonnicą nad środkiem, krzyż, ostrołukowe okna */
    let tw = 22, tx0 = cx - (tw >> 1), top = y - 52;
    o(c, api.ot(wall, -0.25), tx0 - 1, top, tw + 2, 44), o(c, wall, tx0, top + 1, tw, 42);
    o(c, roof, tx0 - 3, top - 4, tw + 6, 6), o(c, api.ot(roof, -0.3), tx0 + 4, top - 14, tw - 8, 11);
    o(c, rustify("#6a6a70", e), cx - 1, top - 24, 2, 11), o(c, rustify("#6a6a70", e), cx - 4, top - 20, 8, 2);
    o(c, "#14121a", cx - 5, top + 6, 10, 12), o(c, rustify("#5a4a30", e), cx - 3, top + 10, 6, 6), o(c, "#14121a", cx - 4, top + 5, 8, 1);
    for (let k of [-1, 1]) (o(c, "#1a1c24", cx + k * 30 - 3, y + 4, 6, 14), o(c, rustify("#4a5a6a", e), cx + k * 30 - 2, y + 5, 4, 12), o(c, rustify("#8a3a3a", e), cx + k * 30 - 2, y + 5, 4, 3));
  }
  if (b.style === "stacja") (o(c, "#a33b2b", x + w, y + 4, 4 * T, 4), o(c, "#e8e0c8", x + w, y + 8, 4 * T, 2), o(c, "#6a6a70", x + w + 4 * T - 4, y + 4, 3, 3 * T));
}
function deadTree(c, z, tx, ty, e) {
  let x = tx * T,
    y = ty * T,
    r = api.me(tx, ty, 9),
    tr = rustify("#3a3430", e),
    w = Math.round((r - 0.5) * 4);
  o(c, "rgba(0,0,0,0.25)", x + 2, y + 12, 12, 3);
  o(c, tr, x + 7 + w, y - 14, 3, 28);
  o(c, tr, x + 3 + w, y - 10, 5, 2);
  o(c, tr, x + 2 + w, y - 14, 2, 5);
  o(c, tr, x + 10 + w, y - 6, 4, 2);
  o(c, tr, x + 13 + w, y - 11, 2, 6);
  o(c, tr, x + 6 + w, y - 18, 2, 5);
  o(c, api.ot(tr, 0.25), x + 7 + w, y - 14, 1, 26);
}

/* ---------- rekwizyty (auta, dystrybutory, latarnie) ---------- */
/* v1.5.6b: auta tylko z góry (pionowo i poziomo – poziome to ten sam rysunek obrócony o 90°), bez przechylonych wraków.
   Pochyłe szyby: przednia szyba to trapez szerszy przy dachu, tylna węższa; maska i bagażnik zwężają się do zderzaków.
   Stan rozbicia z zapisu: e.f["car:z:x:y"] (1 = wgniecione, 2 = rozbite i ograbione). */
api.carKey = (p) => "car:" + p.z + ":" + p.x + ":" + p.y;
api.carHits = (e, p) => (e && e.f && p ? e.f[api.carKey(p)] || 0 : 0);
/* szyba jako trapez: rzędy od y0, szerokość od wA do wB (wyśrodkowana w aucie o środku cx) */
function glassTrap(c, cx, y0, rows, wA, wB, hits) {
  for (let k = 0; k < rows; k++) {
    let w = Math.round(wA + ((wB - wA) * k) / Math.max(1, rows - 1)),
      x = cx - (w >> 1);
    o(c, hits >= 2 ? "#14161a" : "#2a3038", x, y0 + k, w, 1);
    if (!hits && k === 1) o(c, "#5a6a78", x + 1, y0 + k, 2, 1);
  }
  if (hits === 1) (o(c, "#8aa0aa", cx - 2, y0 + 1, 1, 1), o(c, "#8aa0aa", cx - 1, y0 + 2, 1, 1), o(c, "#8aa0aa", cx + 1, y0 + 1, 1, 1));
  if (hits >= 2) (o(c, "#c8d8e0", cx - 3, y0 + rows - 1, 1, 1), o(c, "#a8c0cc", cx + 2, y0, 1, 1), o(c, "#a8c0cc", cx, y0 + 1, 1, 1));
}
function carTop(c, col, hits, kind, rust) {
  /* przodem do dołu ekranu; płótno 18×36, auto 16×32 od (1,2), środek x = 9 */
  let dk = api.ot(col, -0.32),
    lt = api.ot(col, 0.18),
    hl = api.ot(col, 0.32),
    van = kind === "ambulance";
  o(c, "rgba(0,0,0,0.3)", 2, 5, 15, 31);
  /* koła wystające spod nadwozia */
  for (let [x, y] of [[0, 7], [15, 7], [0, 25], [15, 25]]) (o(c, "#1b1424", x, y, 2, 5), o(c, "#3a3a40", x + (x ? 0 : 1), y + 1, 1, 3));
  /* nadwozie z zaokrąglonymi rogami: zwęża się przy zderzakach */
  o(c, dk, 2, 2, 13, 32);
  o(c, dk, 1, 4, 15, 28);
  o(c, col, 3, 3, 11, 30);
  o(c, col, 2, 5, 13, 26);
  if (van) {
    /* karetka: krótka maska z przodu, długa skrzynia z tyłu */
    o(c, lt, 3, 4, 11, 19);
    o(c, hl, 3, 4, 11, 1);
    glassTrap(c, 9, 24, 3, 11, 9, hits);
    o(c, dk, 3, 27, 11, 1);
    o(c, "#c02a2a", 8, 8, 2, 10);
    o(c, "#c02a2a", 5, 12, 8, 2);
    o(c, "#c02a2a", 2, 20, 13, 1);
    o(c, "#2a5ad8", 4, 22, 3, 1);
    o(c, "#d82a2a", 10, 22, 3, 1);
  } else {
    /* maska (dół), szyba przednia, dach, szyba tylna, bagażnik (góra) */
    o(c, api.ot(col, 0.06), 4, 27, 9, 5);
    o(c, dk, 8, 27, 1, 5);
    glassTrap(c, 9, 21, 5, 9, 13, hits);
    o(c, lt, 3, 13, 11, 8);
    o(c, hl, 4, 13, 9, 1);
    o(c, dk, 2, 13, 1, 8);
    o(c, dk, 14, 13, 1, 8);
    glassTrap(c, 9, 9, 4, 10, 12, hits);
    o(c, api.ot(col, -0.08), 4, 4, 9, 4);
    /* lusterka przy przedniej szybie */
    o(c, dk, 0, 21, 2, 2);
    o(c, dk, 15, 21, 2, 2);
    if (kind === "police") (o(c, "#1b1424", 4, 16, 9, 3), o(c, "#2a5ad8", 4, 16, 4, 2), o(c, "#d82a2a", 9, 16, 4, 2), o(c, "#2a3a6a", 2, 24, 1, 6), o(c, "#2a3a6a", 14, 24, 1, 6));
  }
  /* światła: przód żółte (dół), tył czerwone (góra) */
  o(c, "#e8e0a0", 3, 32, 3, 1);
  o(c, "#e8e0a0", 11, 32, 3, 1);
  o(c, "#8a2a2a", 3, 3, 3, 1);
  o(c, "#8a2a2a", 11, 3, 3, 1);
  if (rust) (o(c, "rgba(90,40,20,0.6)", 4, 5, 5, 3), o(c, "rgba(90,40,20,0.5)", 10, 29, 3, 2));
  if (hits >= 1) (o(c, dk, 10, 28, 3, 3), o(c, "#1b1424", 11, 29, 1, 1));
  if (hits >= 2) (o(c, "#1b1424", 2, 31, 5, 2), o(c, api.ot(col, -0.45), 3, 14, 4, 5), o(c, "#c8d8e0", 1, 27, 1, 1), o(c, "#a8c0cc", 16, 18, 1, 1), o(c, "#1b1424", 11, 32, 3, 1));
}
function carSprite(p, e) {
  let hits = Math.min(2, api.carHits(e, p)),
    other = e && e.other ? 1 : 0,
    col = rustify(p.k === "police" ? "#e8e8ec" : p.k === "ambulance" ? "#d8d8d0" : p.col || "#6a6a6a", e),
    d = p.dir || (p.h > p.w ? "u" : "r"),
    key = "car6b_" + p.k + col + hits + other + (p.wreck ? "w" : ""),
    base = api.Ue(key + "_d", 18, 36, (c) => carTop(c, col, hits, p.k, p.wreck));
  if (d === "d") return base;
  /* ten sam rysunek z góry, obrócony (bez podwójnego konturu: rysujemy od nowa w obróconym układzie) */
  return api.Ue(key + "_" + d, d === "u" ? 18 : 36, d === "u" ? 36 : 18, (c) => {
    c.save();
    if (d === "u") (c.translate(18, 36), c.rotate(Math.PI));
    else if (d === "r") (c.translate(0, 18), c.rotate(-Math.PI / 2));
    else (c.translate(36, 0), c.rotate(Math.PI / 2));
    carTop(c, col, hits, p.k, p.wreck);
    c.restore();
  });
}
function car(c, p, e) {
  let x = p.x * T,
    y = p.y * T,
    cv = carSprite(p, e),
    d = p.dir || (p.h > p.w ? "u" : "r");
  if (d === "u" || d === "d") return c.drawImage(cv, x - 2, y - 3);
  return c.drawImage(cv, x - 3, y - 2);
}
/* światła auta w pikselach świata (te same lampy, co na rysunku, dla każdego ustawienia):
   przednie reflektory w rysunku z góry leżą w (3,32) i (11,32), 3×1 px; tylne w (3,3) i (11,3) */
function lampRect(p, lx, ly, w, h) {
  let x = p.x * T,
    y = p.y * T,
    d = p.dir || (p.h > p.w ? "u" : "r");
  if (d === "d") return { x: x - 1 + lx, y: y - 2 + ly, w, h };
  if (d === "u") return { x: x - 1 + 18 - lx - w, y: y - 2 + 36 - ly - h, w, h };
  if (d === "r") return { x: x - 2 + ly, y: y - 1 + 18 - lx - w, w: h, h: w };
  return { x: x - 2 + 36 - ly - h, y: y - 1 + lx, w: h, h: w };
}
api.carLamps = (p, rear) => (rear ? [lampRect(p, 3, 3, 3, 1), lampRect(p, 11, 3, 3, 1)] : [lampRect(p, 3, 32, 3, 1), lampRect(p, 11, 32, 3, 1)]);
/* tablica z napisem: szerokość liczona z długości tekstu, więc napis nigdy nie wychodzi poza tablicę */
/* v1.5.6b: pikselowa czcionka 3×5 do tablic i szyldów (czytelna po powiększeniu, bez rozmytego antyaliasingu).
   Polskie znaki: litera bazowa + kreska/kropka nad (wiersz −1) albo ogonek pod (wiersz 5). */
const PX = {
  A: ".#.|#.#|###|#.#|#.#", B: "##.|#.#|##.|#.#|##.", C: ".##|#..|#..|#..|.##", D: "##.|#.#|#.#|#.#|##.", E: "###|#..|##.|#..|###",
  F: "###|#..|##.|#..|#..", G: ".##|#..|#.#|#.#|.##", H: "#.#|#.#|###|#.#|#.#", I: "###|.#.|.#.|.#.|###", J: "..#|..#|..#|#.#|.#.",
  K: "#.#|#.#|##.|#.#|#.#", L: "#..|#..|#..|#..|###", M: "#...#|##.##|#.#.#|#...#|#...#", N: "#..#|##.#|#.##|#..#|#..#",
  O: ".#.|#.#|#.#|#.#|.#.", P: "##.|#.#|##.|#..|#..", Q: ".#.|#.#|#.#|##.|.##", R: "##.|#.#|##.|#.#|#.#", S: ".##|#..|.#.|..#|##.",
  T: "###|.#.|.#.|.#.|.#.", U: "#.#|#.#|#.#|#.#|###", V: "#.#|#.#|#.#|#.#|.#.", W: "#...#|#...#|#.#.#|##.##|#...#", X: "#.#|#.#|.#.|#.#|#.#",
  Y: "#.#|#.#|.#.|.#.|.#.", Z: "###|..#|.#.|#..|###",
  0: "###|#.#|#.#|#.#|###", 1: ".#.|##.|.#.|.#.|###", 2: "##.|..#|.#.|#..|###", 3: "##.|..#|.#.|..#|##.", 4: "#.#|#.#|###|..#|..#",
  5: "###|#..|##.|..#|##.", 6: ".##|#..|###|#.#|###", 7: "###|..#|.#.|.#.|.#.", 8: "###|#.#|###|#.#|###", 9: "###|#.#|###|..#|##.",
  " ": "..|..|..|..|..", ",": ".|.|.|#|#", ".": ".|.|.|.|#", "-": "...|...|###|...|...", ":": ".|#|.|#|.", "!": "#|#|#|.|#", "?": "##.|..#|.#.|...|.#."
};
const PXD = { Ó: ["O", "acute"], Ś: ["S", "acute"], Ć: ["C", "acute"], Ń: ["N", "acute"], Ź: ["Z", "acute"], Ż: ["Z", "dot"], Ł: ["L", "bar"], Ą: ["A", "ogon"], Ę: ["E", "ogon"] };
function pixGlyph(ch) {
  ch = ch.toUpperCase();
  let d = PXD[ch], g = PX[d ? d[0] : ch];
  return g ? { rows: g.split("|"), mark: d && d[1] } : null;
}
api.pixW = (s) => {
  let w = 0;
  for (let ch of String(s)) { let g = pixGlyph(ch); if (!g) return -1; w += g.rows[0].length + 1; }
  return Math.max(0, w - 1);
};
/* rysuje napis od lewego górnego rogu (x, y); zwraca szerokość w pikselach */
function pixText(c, s, x, y, col) {
  let cx = x;
  for (let ch of String(s)) {
    let g = pixGlyph(ch), gw = g.rows[0].length;
    g.rows.forEach((r, j) => { for (let i = 0; i < gw; i++) r[i] === "#" && o(c, col, cx + i, y + j, 1, 1); });
    if (g.mark === "acute") o(c, col, cx + gw - 2, y - 1, 1, 1);
    else if (g.mark === "dot") o(c, col, cx + (gw >> 1), y - 1, 1, 1);
    else if (g.mark === "bar") (o(c, col, cx + 1, y + 2, 1, 1), o(c, col, cx + 2, y + 1, 1, 1));
    else if (g.mark === "ogon") o(c, col, cx + gw - 1, y + 5, 1, 1);
    cx += gw + 1;
  }
  let w = Math.max(0, cx - x - 1);
  api.onPixText && api.onPixText(c, s, x, y, w);
  return w;
}
api.pixText = pixText;
function signBoard(c, cx, top, lines, col, font, ink, pad = 3, forceFont = false) {
  /* tablica dopasowana do napisu: szerokość = najdłuższy wiersz + margines, więc napis nigdy nie wystaje.
     Domyślnie pikselowa czcionka 3×5 (ostra); gdy jakiegoś znaku w niej brak, zwykła czcionka. */
  /* v1.6.1p: tablice też w VT323 (jedna czcionka w całej grze) */
  let pix = false,
    lh = pix ? 7 : parseInt(font, 10) + 1;
  if (!pix) c.font = font;
  let tw = Math.ceil(Math.max(...lines.map((l) => (pix ? api.pixW(l) : c.measureText(l).width)))) + pad * 2,
    th = lines.length * lh + (pix ? 2 : 3),
    x = Math.round(cx - tw / 2);
  o(c, "#1b1424", x - 1, top - 1, tw + 2, th + 2);
  o(c, col, x, top, tw, th);
  o(c, api.ot(col, 0.18), x, top, tw, 1);
  if (pix) lines.forEach((l, i) => pixText(c, l, x + Math.floor((tw - api.pixW(l)) / 2), top + 2 + lh * i, ink));
  else {
    c.fillStyle = ink;
    c.textAlign = "center";
    lines.forEach((l, i) => c.fillText(l, Math.round(cx), top + 1 + lh * (i + 1) - 1));
    c.textAlign = "left";
  }
  return { x, w: tw, h: th };
}
api.signBoard = signBoard;
function drawProp(c, p, e) {
  let x = p.x * T,
    y = p.y * T;
  switch (p.k) {
    case "car":
      return car(c, p, e);
    case "police":
    case "ambulance":
      return car(c, p, e);
    case "pump":
      o(c, "rgba(0,0,0,0.3)", x + 3, y + 12, 10, 3);
      o(c, "#a33b2b", x + 4, y - 6, 8, 18);
      o(c, "#e8e0c8", x + 5, y - 4, 6, 4);
      o(c, "#1b1424", x + 6, y - 3, 4, 2);
      o(c, "#2a2a30", x + 12, y, 2, 8);
      return;
    case "pylon": {
      /* tablica cen na stacji: zamiast cen „BRAK” (paliwa nie ma od 1987) */
      o(c, "#5a5a60", x + 7, y - 6, 2, 22);
      let b = signBoard(c, x + 8, y - 26, ["PALIWO", "BRAK"], rustify("#d8c040", e), "6px 'VT323', monospace", "#1b1424");
      o(c, "#a33b2b", b.x, y - 26, b.w, 2);
      return;
    }
    case "welcome": {
      /* v1.5.6d: napis w pierwotnym rozmiarze (zwykła czcionka 5 px, jak przed v1.5.6b), tablica dopasowana do napisu z marginesem,
         dwie nogi od spodu tablicy do ziemi (z cieniem), cała tablica mieści się w duszku (nic nie jest obcinane) */
      let top = y - 14,
        b = signBoard(c, x + 24, top, ["WITAMY W", "CICHYCH WZGÓRZACH"], rustify("#3a6a4a", e), "6px 'VT323', monospace", "#e8e8d8", 4, true),
        foot = y + 14,
        l1 = b.x + 4,
        l2 = b.x + b.w - 6;
      o(c, "rgba(0,0,0,0.28)", l1 - 2, foot - 1, 6, 2);
      o(c, "rgba(0,0,0,0.28)", l2 - 2, foot - 1, 6, 2);
      o(c, "#1b1424", l1 - 1, top + b.h + 1, 4, foot - top - b.h - 1);
      o(c, "#1b1424", l2 - 1, top + b.h + 1, 4, foot - top - b.h - 1);
      o(c, "#6a5a48", l1, top + b.h + 1, 2, foot - top - b.h - 2);
      o(c, "#6a5a48", l2, top + b.h + 1, 2, foot - top - b.h - 2);
      return;
    }
    case "barrier":
      for (let k = 0; k < 4; k++) o(c, k % 2 ? "#e8e8e0" : "#c02a2a", x + k * 4, y + 4, 4, 4);
      o(c, "#3a3a40", x + 1, y + 8, 2, 7);
      o(c, "#3a3a40", x + 13, y + 8, 2, 7);
      return;
    case "phone": {
      /* v1.5.6b: stara, zardzewiała budka telefoniczna (statyczna część w warstwie planszy):
         rdza na ramie, brudne szyby ze smugami i pęknięciem, zgaszona świetlówka pod dachem, aparat na żetony.
         Miganie świetlówki i dzwonienie (słuchawka, fale, DRRR) rysuje co klatkę api.boothOverlay (render/silent.js). */
      let fr = rustify("#4a5a58", e),
        frD = api.ot(fr, -0.35),
        rust = rustify("#7a4a2a", e),
        bx = x + 1;
      o(c, "rgba(0,0,0,0.32)", x + 1, y + 12, 15, 4);
      o(c, "#1b1424", bx - 1, y - 22, 16, 36);
      o(c, frD, bx, y - 21, 14, 35);
      o(c, "#1b1424", bx - 2, y - 24, 18, 4);
      o(c, fr, bx - 1, y - 23, 16, 2);
      o(c, rust, bx + 9, y - 23, 4, 1);
      o(c, "#3a3c38", bx + 2, y - 19, 10, 2);
      o(c, "#303834", bx + 1, y - 16, 12, 26);
      o(c, frD, bx + 6, y - 16, 2, 26);
      o(c, frD, bx + 1, y - 4, 12, 1);
      o(c, "rgba(90,80,60,0.55)", bx + 1, y + 4, 12, 6);
      o(c, "rgba(110,100,80,0.4)", bx + 2, y - 15, 1, 9);
      o(c, "rgba(110,100,80,0.35)", bx + 10, y - 13, 1, 7);
      o(c, "#8a948c", bx + 9, y - 10, 1, 1);
      o(c, "#8a948c", bx + 10, y - 9, 1, 1);
      o(c, "#8a948c", bx + 11, y - 9, 1, 2);
      o(c, "#8a948c", bx + 10, y - 7, 1, 1);
      o(c, "#1b1424", bx + 2, y - 13, 6, 9);
      o(c, "#4a4e54", bx + 3, y - 12, 4, 7);
      o(c, "#2a3a2a", bx + 3, y - 12, 4, 1);
      o(c, "#1b1424", bx + 7, y - 12, 2, 5);
      o(c, "#1b1424", bx + 6, y - 7, 1, 4);
      o(c, rust, bx, y - 2, 1, 5);
      o(c, rust, bx + 13, y - 14, 1, 4);
      o(c, frD, bx, y + 10, 14, 3);
      o(c, rust, bx + 2, y + 11, 5, 2);
      o(c, "#8a8a80", bx + 11, y + 1, 1, 3);
      return;
    }
    case "bench":
      o(c, "#5a3a20", x + 1, y + 4, 30, 3);
      o(c, "#7a5230", x + 1, y + 1, 30, 3);
      o(c, "#3a3a40", x + 3, y + 7, 2, 6);
      o(c, "#3a3a40", x + 27, y + 7, 2, 6);
      return;
    case "lamp": {
      /* v1.5.6d: latarnia uliczna z lat 80.: wyższy słup z cokołem, wygięte ramię, klosz z żarówką.
         Poświata i plama światła na ziemi rysuje co klatkę api.zoneOver (nad mgłą), więc latarnia jest widoczna z daleka. */
      let ink = "#1b1424", pole = rustify("#4a4e56", e), hi = "#6a707a";
      o(c, "rgba(0,0,0,0.3)", x + 2, y + 12, 12, 3);
      o(c, ink, x + 4, y + 9, 8, 6);
      o(c, pole, x + 5, y + 10, 6, 4);
      o(c, ink, x + 6, y - 30, 4, 40);
      o(c, pole, x + 7, y - 30, 2, 40);
      o(c, hi, x + 7, y - 30, 1, 40);
      o(c, ink, x + 6, y - 34, 12, 4);
      o(c, pole, x + 7, y - 33, 10, 2);
      o(c, ink, x + 13, y - 31, 8, 4);
      o(c, "#2a2a30", x + 14, y - 31, 6, 2);
      o(c, e && e.other ? "#c05040" : "#fff4c0", x + 14, y - 29, 6, 2);
      return;
    }
    case "swings":
      o(c, "#5a5a60", x + 2, y - 12, 2, 26);
      o(c, "#5a5a60", x + 28, y - 12, 2, 26);
      o(c, "#5a5a60", x + 2, y - 12, 28, 2);
      o(c, "#3a3a40", x + 10, y - 10, 1, 14);
      o(c, "#3a3a40", x + 20, y - 10, 1, 16);
      o(c, "#7a5230", x + 8, y + 4, 6, 2);
      o(c, "#7a5230", x + 18, y + 6, 6, 2);
      return;
    case "mailbox":
      o(c, "#3a3a40", x + 7, y, 2, 14);
      /* v1.6.1e: tabliczka „GODA” tylko przy Domu Godów (p.sign); skrzynka przy Biurze Podawczym bez nazwiska */
      p.sign && signBoard(c, x + 8, y - 7, [p.sign], rustify("#3a5a8a", e), "5px 'VT323', monospace", "#e8e8e0", 2);
      return;
  }
}

/* ---------- urwisko w mgłę (krawędź miasta) i czerwony notes zapisu ---------- */
function chasm(c, z, tx, ty, e) {
  let x = tx * T,
    y = ty * T,
    inX = tx === 0 ? 1 : tx === z.w - 1 ? -1 : 0,
    inY = ty === 0 ? 1 : ty === z.h - 1 ? -1 : 0,
    deep = e && e.other ? "#120604" : "#0c0d10";
  o(c, deep, x, y, T, T);
  for (let k = 0; k < 4; k++) o(c, e && e.other ? "rgba(90,20,10,0.35)" : "rgba(150,154,160,0.22)", x + ((k * 5 + tx * 3) % 14), y + ((k * 7 + ty * 5) % 12), 2, 4);
  /* poszarpana krawędź od strony ulicy */
  let lip = e && e.other ? "#3a2a24" : "#5a5650";
  for (let k = 0; k < 16; k += 2) {
    let d = 1 + Math.floor(api.me(tx * 16 + k, ty, 51) * 4);
    if (inY > 0) o(c, lip, x + k, y + T - d, 2, d);
    if (inY < 0) o(c, lip, x + k, y, 2, d);
    if (inX > 0) o(c, lip, x + T - d, y + k, d, 2);
    if (inX < 0) o(c, lip, x, y + k, d, 2);
  }
}
function notebook(c, x, y, u, e) {
  o(c, "#1b1424", x + 3, y + 3, 10, 13);
  o(c, "#4a3424", x + 4, y + 4, 8, 11);
  o(c, "#6a4a30", x + 4, y + 4, 8, 2);
  o(c, "#1b1424", x + 1, y - 5, 14, 10);
  o(c, e && e.other ? "#7a1010" : "#b0201a", x + 2, y - 4, 12, 8);
  o(c, "#e8e0d0", x + 8, y - 4, 5, 8);
  o(c, "#8a8478", x + 9, y - 2, 3, 1);
  o(c, "#8a8478", x + 9, y, 3, 1);
  let a = 0.4 + Math.sin(u * 2.5) * 0.25;
  o(c, "rgba(255,80,60," + a.toFixed(2) + ")", x + 2, y - 4, 1, 8);
}

/* ---------- v1.5.6f: latarnia morska (landmark 3×3 kafle, wieża w biało-czerwone pasy, galeria, laterna, kopuła) ---------- */
function lighthouse(c, lm, e) {
  let x0 = lm.tx * T,
    y0 = lm.ty * T,
    cx = x0 + 24,
    foot = y0 + 46,
    top = y0 - 10,
    on = e && e.f && e.f.latarniaOn,
    ink = "#1b1424";
  /* cień i kamienny cokół */
  o(c, "rgba(0,0,0,0.3)", x0 + 2, foot - 2, 44, 6);
  o(c, ink, x0 + 7, foot - 9, 34, 10);
  o(c, "#6a6a70", x0 + 8, foot - 8, 32, 8);
  o(c, "#8a8a90", x0 + 8, foot - 8, 32, 2);
  /* wieża zwężająca się ku górze, pasy co 8 px */
  for (let y = top + 8; y < foot - 8; y++) {
    let k = (y - top) / (foot - top),
      hw = Math.round(7 + k * 6);
    o(c, ink, cx - hw - 1, y, hw * 2 + 2, 1);
    o(c, Math.floor((y - top) / 8) % 2 ? "#c03a2a" : "#ece6da", cx - hw, y, hw * 2, 1);
    o(c, "rgba(0,0,0,0.18)", cx + hw - 3, y, 3, 1);
  }
  /* drzwi i okienko */
  o(c, ink, cx - 3, foot - 17, 6, 9);
  o(c, "#4a2e18", cx - 2, foot - 16, 4, 8);
  o(c, ink, cx - 2, top + 22, 4, 5);
  o(c, on ? "#ffe9a0" : "#3a4a5a", cx - 1, top + 23, 2, 3);
  /* galeria z barierką */
  o(c, ink, cx - 11, top + 6, 22, 3);
  o(c, "#3a3a40", cx - 10, top + 6, 20, 2);
  for (let i = -10; i <= 9; i += 3) o(c, "#3a3a40", cx + i, top + 2, 1, 4);
  o(c, "#3a3a40", cx - 10, top + 2, 20, 1);
  /* laterna (szklana) */
  o(c, ink, cx - 6, top - 7, 12, 10);
  o(c, on ? "#fff4b0" : "#8aa0b0", cx - 5, top - 6, 10, 8);
  o(c, on ? "#ffd84a" : "#5a6a78", cx - 2, top - 5, 4, 6);
  o(c, ink, cx - 1, top - 6, 1, 8);
  /* kopuła i iglica */
  o(c, ink, cx - 7, top - 11, 14, 4);
  o(c, "#a33b2b", cx - 6, top - 10, 12, 3);
  o(c, ink, cx - 4, top - 13, 8, 2);
  o(c, "#a33b2b", cx - 3, top - 13, 6, 1);
  o(c, ink, cx, top - 18, 1, 5);
}

/* ---------- wrappery rysowania warstwy ---------- */
function wrapLayer() {
  if (api.jh.townWrapped) return;
  const baseJh = api.jh;
  api.jh = function jh(e, t) {
    api._lastE = e;
    let n = baseJh(e, t);
    if (!t.town) return n;
    let propAt = new Set();
    for (let p of t.props || []) for (let yy = p.y; yy < p.y + p.h; yy++) for (let xx = p.x; xx < p.x + p.w; xx++) propAt.add(xx + "," + yy);
    n = n.filter((q) => !(q.kind.indexOf("furn:B") === 0 && propAt.has(q.tx + "," + q.ty)));
    for (let q of n) if (q.kind === "h") { let b = t.bld[q.tx + "," + q.ty]; b && ((q.y = q.ty * T - 22), (q.h = b.h * T + 30), (q.x = q.tx * T - 6), (q.w = b.w * T + (b.style === "stacja" ? 76 : 12)), (q.base = (q.ty + b.h - 1) * T + 10)); }
    for (let p of t.props || [])
      /* v1.5.6d: duszek rekwizytu z dużym zapasem (±40 px w bok, 48 px w górę), żeby szerokie tablice, nogi i latarnie nie były obcinane przez ramkę */
      n.push({ x: p.x * T - 40, y: p.y * T - 48, w: p.w * T + 80, h: p.h * T + 56, base: (p.y + p.h - 1) * T + 12, kind: "lm", tx: p.x, ty: p.y, lm: { townProp: p } });
    return n;
  };
  api.jh.townWrapped = !0;
  const baseSh = api.Sh;
  api.Sh = function Sh(c, lm) {
    if (lm && lm.townProp) return drawProp(c, lm.townProp, api._lastE);
    if (lm && lm.kind === "lighthouse") return lighthouse(c, lm, api._lastE);
    return baseSh(c, lm);
  };
  const baseGh = api.gh;
  api.gh = function gh(c, e, z, x, y) {
    api._lastE = e;
    if (z.town) {
      let u = api.Pe(e, z.id, x, y);
      if (u === "h") {
        let b = z.bld[x + "," + y];
        if (b) return drawBuilding(c, e, z, x, y, b);
      }
      if (u === "t") return z.outdoor && (x === 0 || y === 0 || x === z.w - 1 || y === z.h - 1) ? chasm(c, z, x, y, e) : deadTree(c, z, x, y, e);
      if (u === "Q") return;
    }
    return baseGh(c, e, z, x, y);
  };
  /* kapliczki w mieście to czerwone notesy na pulpicie (zapis gry jak w SH1) */
  const baseCh = api.Ch;
  api.Ch = function Ch(cx, e, z, i, a, r, s, u, f) {
    baseCh(cx, e, z, i, a, r, s, u, f);
    if (!z.town) return;
    for (let yy = a; yy <= s; yy++)
      for (let xx = i; xx <= r; xx++) if (api.Pe(e, z.id, xx, yy) === "H") notebook(cx, xx * T, yy * T, u, e);
  };
  /* pod autem (kafel Q) rysuj to, co leżało tam przed postawieniem auta: asfalt, chodnik, trawę */
  const baseI2 = api.i2;
  api.i2 = function i2(cx, e, z, x, y, r) {
    if (z.town && z.outdoor) {
      let ch = r != null ? r : api.Pe(e, z.id, x, y);
      if (ch === "Q" && z.under) ch = z.under[x + "," + y] || ".";
      if (shGround(cx, e, z, x, y, ch)) return;
    }
    if (r == null && z.town && z.under) {
      let u = z.under[x + "," + y];
      if (u && api.Pe(e, z.id, x, y) === "Q") return baseI2(cx, e, z, x, y, u);
    }
    return baseI2(cx, e, z, x, y, r);
  };
  const basePh = api.Ph;
  api.Ph = function Ph(e, t) {
    api._lastE = e;
    addPals();
    return basePh(e, t);
  };
}

/* ---------- v1.6.1: ziemia ulic SH (zamiast gryzeldowej trawy i bruku) ----------
   ':' asfalt: spękany, łaty, studzienki, krawężnik przy chodniku; '.' przy drodze i budynkach: chodnik z płyt;
   '.' dalej: zeschły trawnik z błotem i żwirem (bez zieleni); ',' śmieci i suche chwasty.
   W Innym Świecie: zardzewiała krata nad czernią (asfalt) i blacha z nitami (reszta). */
function shGround(c, e, z, tx, ty, ch) {
  if (!":.,tdhH".includes(ch)) return !1;
  let x = tx * T, y = ty * T, other = !!(e && e.other) || z.pal === "rust", h = (k) => api.me(tx, ty, k),
    nbr = (dx, dy) => { let q = api.Pe(e, z.id, tx + dx, ty + dy); return q === "Q" && z.under ? z.under[tx + dx + "," + (ty + dy)] || "." : q; };
  if (ch === ":") {
    if (other) {
      o(c, "#0e0806", x, y, T, T);
      for (let i = 0; i < T; i += 4) (o(c, "#4a2a20", x + i, y, 2, T), o(c, "#4a2a20", x, y + i, T, 2));
      o(c, "#6a3a28", x, y, T, 1);
      h(3) < 0.25 && o(c, "rgba(110,12,8,0.7)", x + 3 + Math.floor(h(4) * 8), y + 5, 4, 3);
      return !0;
    }
    o(c, "#45474b", x, y, T, T);
    for (let i = 0; i < 9; i++) o(c, i % 3 ? "#3c3e42" : "#55575b", x + Math.floor(h(i + 50) * 15), y + Math.floor(h(i + 60) * 15), 1, 1);
    h(70) < 0.18 && o(c, "#3a3c40", x + 2, y + 3, 9, 7);
    if (h(71) < 0.3) { let px = x + Math.floor(h(72) * 10), py = y + Math.floor(h(73) * 10); o(c, "#2a2c30", px, py, 5, 1), o(c, "#2a2c30", px + 4, py + 1, 1, 3), o(c, "#2a2c30", px + 4, py + 3, 4, 1); }
    h(74) < 0.025 && (o(c, "#2a2a2e", x + 3, y + 3, 10, 10), o(c, "#5a5c60", x + 4, y + 4, 8, 8), o(c, "#3a3c40", x + 5, y + 7, 6, 1), o(c, "#3a3c40", x + 5, y + 9, 6, 1));
    h(75) < 0.05 && o(c, "rgba(20,20,30,0.45)", x + 5, y + 6, 6, 4);
    for (let [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
      let q = nbr(dx, dy);
      if (q === ":" || q == null) continue;
      dy < 0 && o(c, "#8a8a86", x, y, T, 2), dy > 0 && o(c, "#8a8a86", x, y + 14, T, 2), dx < 0 && o(c, "#8a8a86", x, y, 2, T), dx > 0 && o(c, "#8a8a86", x + 14, y, 2, T);
    }
    return !0;
  }
  let side = 0;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { let q = nbr(dx, dy); (q === ":" || q === "h" || q === "d") && (side = 1); }
  if (ch === "h" || ch === "d" || ch === "H") side = 1;
  if (other) {
    o(c, side ? "#3a2420" : "#2a1814", x, y, T, T);
    o(c, "#1a0e0a", x, y + 15, T, 1), o(c, "#1a0e0a", x + 15, y, 1, T), o(c, "#5a3426", x, y, T, 1);
    for (let k of [[2, 2], [13, 2], [2, 13], [13, 13]]) o(c, "#6a3e2c", x + k[0], y + k[1], 1, 1);
    h(81) < 0.3 && o(c, "rgba(110,12,8,0.6)", x + Math.floor(h(82) * 11), y + Math.floor(h(83) * 11), 3, 2);
  } else if (side) {
    o(c, "#7e7e7a", x, y, T, T);
    o(c, "#64645f", x, y, T, 1), o(c, "#64645f", x, y, 1, T), o(c, "#64645f", x, y + 8, T, 1), o(c, "#8e8e8a", x + 1, y + 1, 6, 1);
    h(84) < 0.3 && o(c, "#5a5a56", x + 3 + Math.floor(h(85) * 9), y + 9, 4, 1);
    h(86) < 0.12 && o(c, "#5e5a4a", x + 9, y + 2, 2, 5);
  } else {
    o(c, "#5c5850", x, y, T, T);
    for (let i = 0; i < 10; i++) o(c, i % 2 ? "#6a6656" : "#4c4840", x + Math.floor(h(i + 10) * 15), y + Math.floor(h(i + 30) * 15), 1, i % 4 ? 1 : 2);
    h(87) < 0.2 && o(c, "#46423a", x + 2, y + 6, 8, 4);
    h(88) < 0.15 && o(c, "#7a7466", x + Math.floor(h(89) * 12), y + Math.floor(h(90) * 12), 2, 1);
  }
  if (ch === ",") {
    let r = h(91);
    if (r < 0.35) (o(c, "#d8d4c4", x + 4, y + 7, 6, 4), o(c, "#9a968a", x + 5, y + 8, 4, 1), o(c, "#9a968a", x + 5, y + 10, 3, 1));
    else if (r < 0.6) (o(c, "#8a2a24", x + 6, y + 8, 4, 2), o(c, "#c8c8c8", x + 6, y + 8, 1, 2));
    else (o(c, other ? "#3a1a12" : "#6a5e40", x + 5, y + 5, 1, 7), o(c, other ? "#3a1a12" : "#7a6e4a", x + 7, y + 4, 1, 8), o(c, other ? "#3a1a12" : "#5a5038", x + 9, y + 6, 1, 6));
  }
  return !0;
}

/* ---------- potwory z mgły (te same zachowania, własny wygląd) ---------- */
function skin(name, R, O) {
  let other = /_r$/.test(name),
    k = name.replace(/_r$/, ""),
    sh = (c) => (other ? api.ot(c, -0.35) : c),
    red = other ? "#d8402a" : "#a8b0b8";
  switch (k) {
    case "mglak":
      return api.Ue(name + R, 16, 22, (i) => {
        let b = R ? 1 : 0;
        o(i, sh("#8a8a90"), 4, 6 + b, 8, 12);
        o(i, sh("#a0a0a6"), 5, 1 + b, 6, 6);
        o(i, sh("#6a6a70"), 2, 8 + b, 3, 8);
        o(i, sh("#6a6a70"), 11, 9 - b, 3, 8);
        o(i, sh("#5a5a60"), 5, 18, 2, 4 - b);
        o(i, sh("#5a5a60"), 9, 18, 2, 3 + b);
        o(i, "#1b1424", 6, 3 + b, 4, 2);
        o(i, red, 6, 3 + b, 1, 1);
        o(i, red, 9, 3 + b, 1, 1);
        o(i, "rgba(220,224,230,0.6)", 1, 12 + b, 3, 1);
        o(i, "rgba(220,224,230,0.6)", 12, 5, 3, 1);
      });
    case "szarpak":
      return api.Ue(name + R, 22, 12, (i) => {
        o(i, sh("#7a7a80"), 8, 3, 6, 6);
        o(i, sh("#9a9aa0"), 13, 4, 6, 2);
        o(i, red, 10, 5, 1, 1);
        R
          ? (o(i, sh("#5a5a62"), 0, 1, 8, 3), o(i, sh("#5a5a62"), 14, 0, 7, 3))
          : (o(i, sh("#5a5a62"), 0, 6, 8, 3), o(i, sh("#5a5a62"), 14, 7, 7, 3));
        o(i, sh("#4a4a52"), 9, 9, 2, 3);
      });
    case "kundel":
      return api.Ue(name + R, 18, 12, (i) => {
        let b = R ? 1 : 0;
        o(i, sh("#6a6460"), 3, 4, 11, 5);
        o(i, sh("#7a7470"), 12, 2, 5, 5);
        o(i, other ? "#8a2a1a" : "#8a5a50", 5, 5, 6, 2);
        o(i, "#1b1424", 16, 5, 2, 1);
        o(i, red, 14, 3, 1, 1);
        o(i, sh("#5a5450"), 4, 9, 2, 3 - b);
        o(i, sh("#5a5450"), 11, 9, 2, 2 + b);
        o(i, sh("#5a5450"), 0, 3 + b, 3, 2);
      });
    case "rejestr":
      return api.Ue(name + R + O, 16, 22, (i) => {
        let b = R ? 1 : 0;
        o(i, sh("#c8c8c0"), 4, 7, 8, 11);
        o(i, sh("#d8d0c0"), 5, 1, 6, 6);
        o(i, sh("#b0a898"), 5, 1, 6, 2);
        o(i, other ? "#5a1a1a" : "#8a8478", 6, 4, 4, 2);
        o(i, sh("#8a6a3a"), 11, 9, 4, 6);
        o(i, "#e8e8e0", 12, 10, 2, 4);
        o(i, sh("#9a9a92"), 5, 18, 2, 4 - b);
        o(i, sh("#9a9a92"), 9, 18, 2, 3 + b);
        O && (o(i, "#d8402a", 3, 0, 1, 2), o(i, "#d8402a", 12, 0, 1, 2));
      });
    case "ordynator":
      return api.Ue(name + R, 30, 36, (i) => {
        let b = R ? 1 : 0;
        o(i, sh("#d8d8d0"), 8, 10 + b, 14, 20);
        o(i, sh("#b8b8b0"), 8, 26 + b, 14, 4);
        o(i, sh("#c8b8a8"), 10, 1 + b, 10, 9);
        o(i, "#1b1424", 11, 4 + b, 8, 3);
        o(i, other ? "#ff4020" : "#a8b8c8", 12, 5 + b, 2, 1);
        o(i, other ? "#ff4020" : "#a8b8c8", 16, 5 + b, 2, 1);
        o(i, sh("#8a8a90"), 13, 12 + b, 4, 3);
        o(i, sh("#b8b8b0"), 3, 12 + b, 5, 12);
        o(i, sh("#b8b8b0"), 22, 12 - b, 5, 12);
        o(i, "#9a9aa2", 26, 20 - b, 2, 8);
        o(i, "rgba(140,40,30,0.7)", 12, 18 + b, 5, 6);
        o(i, sh("#6a6a70"), 10, 30, 3, 6 - b);
        o(i, sh("#6a6a70"), 17, 30, 3, 5 + b);
      });
  }
  return null;
}
function wrapEnemies() {
  const baseBh = api.bh;
  api.bh = function bh(e, t, n = 0) {
    return skin(e, t, n) || baseBh(e, t, n);
  };
}
api.enemyLook = function enemyLook(t, a, z) {
  let s = a && a.skins && a.skins[z.kind];
  return s ? s + (t.other ? "_r" : "") : null;
};

/* ---------- słupek przystanku i ikony ---------- */
function wrapNpcAndIcons() {
  const baseXp = api.Xp;
  api.Xp = function Xp(e, t) {
    if (typeof e === "string" && e.indexOf("slupek_") === 0)
      return api.Ue("slupek", 20, 28, (n) => {
        o(n, "rgba(0,0,0,0.28)", 6, 26, 8, 3);
        o(n, "#6a6a70", 9, 8, 2, 19);
        o(n, "#e8c020", 4, 0, 12, 10);
        o(n, "#2a7a3a", 5, 1, 10, 8);
        o(n, "#e8c020", 8, 2, 4, 6);
        o(n, "#2a7a3a", 9, 4, 2, 2);
        o(n, "#e8e8e0", 6, 12, 8, 7);
        o(n, "#6a6a70", 7, 14, 6, 1);
        o(n, "#6a6a70", 7, 16, 5, 1);
      });
    return baseXp(e, t);
  };
  const baseSi = api.Si;
  api.Si = function Si(c, t, n, i, a) {
    let b = Math.round(Math.sin((a || 0) * 3));
    switch (t) {
      case "notka":
        return (o(c, "#1b1424", n - 5, i - 6 + b, 10, 11), o(c, "#e8e4d0", n - 4, i - 5 + b, 8, 9), o(c, "#7a7468", n - 3, i - 3 + b, 6, 1), o(c, "#7a7468", n - 3, i - 1 + b, 5, 1), o(c, "#7a7468", n - 3, i + 1 + b, 6, 1));
      case "makul":
        return (o(c, "#1b1424", n - 5, i - 4 + b, 10, 9), o(c, "#d8d0b8", n - 4, i - 3 + b, 8, 7), o(c, "#b8b098", n - 2, i - 1 + b, 5, 2), o(c, "#c02a2a", n - 4, i - 3 + b, 3, 2));
      case "qi:bilet":
        return (o(c, "#1b1424", n - 6, i - 4, 12, 8), o(c, "#e8c020", n - 5, i - 3, 10, 6), o(c, "#2a7a3a", n - 3, i - 2, 2, 4), o(c, "#7a5a20", n + 1, i - 1, 3, 1));
      case "qi:okulary":
        return (o(c, "#1b1424", n - 6, i - 3, 12, 6), o(c, "#a8d8f0", n - 5, i - 2, 4, 4), o(c, "#a8d8f0", n + 1, i - 2, 4, 4), o(c, "#3a3a40", n - 1, i - 1, 2, 1));
      case "qi:parasol":
        return (o(c, "#1b1424", n - 6, i - 6, 12, 6), o(c, "#c84a8a", n - 5, i - 5, 10, 4), o(c, "#ffffff", n - 3, i - 4, 1, 1), o(c, "#ffffff", n + 2, i - 4, 1, 1), o(c, "#3a3a40", n, i - 1, 1, 7));
      case "qi:czapka":
        return (o(c, "#1b1424", n - 6, i - 4, 12, 8), o(c, "#4a6a2a", n - 5, i - 3, 10, 5), o(c, "#3a5220", n - 6, i + 1, 12, 2), o(c, "#e8e0c8", n + 2, i - 6, 1, 4));
      case "qi:klucz2":
        return (o(c, "#1b1424", n - 6, i - 3, 12, 6), o(c, "#c9a227", n - 5, i - 2, 4, 4), o(c, "#c9a227", n - 1, i - 1, 6, 2), o(c, "#c9a227", n + 3, i + 1, 1, 2), o(c, "#8a5a50", n - 6, i + 1, 3, 3));
      case "qi:karta":
        return (o(c, "#1b1424", n - 6, i - 4, 12, 8), o(c, "#e8e8f0", n - 5, i - 3, 10, 6), o(c, "#2a5ad8", n - 5, i - 3, 10, 2), o(c, "#c02a2a", n + 2, i, 2, 2));
      case "qi:wynik":
        return (o(c, "#1b1424", n - 6, i - 5, 12, 10), o(c, "#e8e0c8", n - 5, i - 4, 10, 8), o(c, "#c8c0a0", n - 5, i - 4, 10, 3), o(c, "#c02a2a", n - 1, i - 2, 2, 2));
    }
    return baseSi(c, t, n, i, a);
  };
}

/* ---------- warstwa nad/pod postaciami: autobus, grządka, snop latarni, mgła ---------- */
api.zoneDraw = function zoneDraw(c, t, a, r) {
  /* v1.5.6f: latarnie poza miasteczkiem (np. przy przejściu z Latarni do Cichych Wzgórz) */
  if (a.lamps) for (let p of a.lamps) drawProp(c, p, t);
  if (a.id === 72 && t.f["sqd:bilet"] && api.busHere && api.busHere(t)) {
    let x = 14 * T,
      y = 8 * T + 2;
    o(c, "rgba(0,0,0,0.3)", x, y + 22, 66, 4);
    o(c, "#1b1424", x - 1, y - 1, 66, 24);
    o(c, "#d8b830", x, y, 64, 22);
    o(c, "#a88a20", x, y + 16, 64, 6);
    for (let k = 0; k < 6; k++) o(c, "#2a3a4a", x + 4 + k * 10, y + 3, 8, 7);
    o(c, "#2a7a3a", x + 50, y + 12, 12, 3);
    o(c, "#1b1424", x + 8, y + 20, 8, 5);
    o(c, "#1b1424", x + 46, y + 20, 8, 5);
    /* v1.6.1p: VT323 zamiast bitmapy 3×5 */
    (c.save(), (c.font = "8px 'VT323', monospace"), (c.textAlign = "left"), (c.textBaseline = "top"), (c.fillStyle = "#1b1424"), c.fillText("LINIA 0", x + 5, y + 8), c.restore());
  }
  if (a.plot) {
    let x = a.plot.x * T,
      y = a.plot.y * T,
      s = api.plantState && api.plantState(t);
    o(c, "#4a2e18", x, y + 4, 16, 10);
    o(c, "#5a3a20", x + 1, y + 5, 14, 8);
    if (s) {
      let hgt = 2 + Math.round(s.k * 9),
        col = s.p === "ziele" ? "#5cc25a" : "#c8a040";
      o(c, "#2e6b34", x + 7, y + 8 - hgt, 2, hgt);
      s.k > 0.3 && o(c, col, x + 4, y + 8 - hgt, 3, 2);
      s.k > 0.6 && o(c, col, x + 9, y + 6 - hgt, 3, 2);
      s.left <= 0 && Math.floor(r * 3) % 2 && o(c, "#ffffff", x + 8, y - 6 - hgt + 8, 1, 1);
    }
  }
  if (a.light && t.f.latarniaOn) {
    let x = a.light.x * T + 8,
      y = a.light.y * T + 4 + (a.light.oy || 0),
      ang = r * 0.6;
    c.save();
    c.globalAlpha = 0.18;
    c.fillStyle = "#fff4b0";
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + Math.cos(ang - 0.18) * 200, y + Math.sin(ang - 0.18) * 200);
    c.lineTo(x + Math.cos(ang + 0.18) * 200, y + Math.sin(ang + 0.18) * 200);
    c.closePath();
    c.fill();
    c.restore();
  }
};
api.zoneOver = function zoneOver(c, t, a, r) {
  if (!a.fog || !a.outdoor) return;
  c.fillStyle = t.other ? "rgba(60,10,6,0.18)" : "rgba(200,204,210,0.16)";
  let W = a.w * T,
    H = a.h * T;
  for (let k = 0; k < 9; k++) {
    let x = ((k * 173 + r * (6 + (k % 3) * 3)) % (W + 240)) - 120,
      y = api.me(k, 7, a.id) * H;
    c.beginPath();
    c.ellipse(x, y, 70, 22, 0, 0, Math.PI * 2);
    c.fill();
  }
};

wrapLayer();
wrapEnemies();
wrapNpcAndIcons();
api.townDrawProp = (c, p, e) => drawProp(c, p, e);
