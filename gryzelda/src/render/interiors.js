// @ts-nocheck
/* v1.5.6b: wnętrza Cichych Wzgórz w stylu końca lat 80./90. (Silent Hill), osobny zestaw kafli i mebli miasta.
   Ten sam piksel co reszta gry (kafel 16 px, prostokąty api.o), ale: tapety w paski i kwiatki, wykładzina,
   linoleum w kratkę, glazura, lodówka, kuchenka, telewizor kineskopowy, wersalka, ławki szkolne, szafki metalowe,
   łóżka szpitalne, regały sklepowe. Kolizje bez zmian: meble stoją na tych samych znakach (K/T/C/B/j/J) co wcześniej.
   W Innym Świecie (e.other) albo w sali zabiegowej (pal "rust") wszystko rdzewieje: ciemniej, rdza, zacieki krwi. */
import { api } from "../runtime/api.js";

const T = 16;
const o = (c, col, x, y, w, h) => api.o(c, col, x, y, w, h);
const h3 = (x, y, s) => api.me(x, y, s);

/* styl strefy: podłoga, ściana, domyślne meble dla znaków */
export const STYLE = {
  81: { floor: "checker", wall: "panel", furn: { K: "counter", T: "shelf", C: "cooler" }, at: { "2,2": "register", "2,5": "rack" } },
  82: { floor: "checker", wall: "panel", furn: { K: "counter", T: "shelf", B: "drinkfridge", C: "chair" }, at: { "7,2": "register", "10,1": "debris", "11,1": "debris", "12,1": "debris" } },
  83: { floor: "tile_g", wall: "tiled", furn: { T: "medshelf", K: "counter", C: "chair" }, at: { "6,4": "register" } },
  84: { floor: "lino_b", wall: "panel", furn: { K: "bdesk", T: "file", C: "chair" }, at: {} },
  85: {
    /* v1.6.1: całe mieszkanie na wykładzinie, też kuchnia za kratą (bez osobnej podłogi w kratkę / „desek”) */
    floor: "carpet", wall: "wallpaper", furn: { K: "counter", T: "table", C: "armchair", B: "bed", j: "nightstand", J: "wardrobe" },
    at: { "9,2": "sink", "10,2": "stove", "11,2": "counter", "5,5": "sofa", "6,5": "tv" },
  },
  /* v1.6.0: szkoła (parter, I piętro, sale 1–5, dziedziniec) i szpital (3 piętra, kostnica, piwnica) */
  86: { floor: "lino_g", wall: "school", furn: { K: "locker", C: "bench", T: "tdesk" }, at: {} },
  90: { floor: "lino_g", wall: "school", furn: { K: "tdesk", C: "desk", T: "specimen" }, at: { "2,2": "skeleton" } },
  91: { floor: "lino_b", wall: "school", furn: { K: "piano", C: "chair", T: "locker" }, at: {} },
  92: { floor: "lino_b", wall: "school", furn: { T: "easel" }, at: {} },
  93: { floor: "lino_g", wall: "school", furn: { K: "locker", T: "tdesk", C: "bench" }, at: { "32,2": "file", "33,2": "file", "34,2": "file" } },
  94: { floor: "lino_g", wall: "school", furn: { K: "tdesk", C: "desk", T: "locker" }, at: {} },
  95: { floor: "lino_g", wall: "school", furn: { K: "locker", C: "desk", T: "tdesk" }, at: {} },
  96: { floor: "paving", wall: "brick", furn: { C: "bench", T: "tree" }, at: {} },
  87: { floor: "tile_w", wall: "tiled", furn: { K: "reception", C: "pchair", T: "cabinet" }, at: {} },
  88: { floor: "tile_w", wall: "tiled", furn: { C: "pchair", T: "cabinet", K: "cabinet" }, at: {} },
  97: { floor: "tile_w", wall: "tiled", furn: { K: "lightbox", T: "xray" }, at: {} },
  98: { floor: "tile_w", wall: "tiled", furn: { T: "medshelf" }, at: {} },
  99: { floor: "tile_w", wall: "tiled", furn: { T: "optable", K: "trolley" }, at: {} },
  100: { floor: "lino_b", wall: "panel", furn: { K: "bdesk", T: "file", C: "chair" }, at: {} },
  101: { floor: "tile_w", wall: "tiled", furn: { C: "hbed", T: "cabinet" }, at: {} },
  89: { floor: "tile_w", wall: "tiled", furn: { T: "optable", K: "trolley", C: "pchair" }, at: {} },
  102: { floor: "concrete", wall: "brick", furn: { K: "boiler", T: "pipes" }, at: {} },
  /* v1.6.1: cela na komisariacie i kościół (nawa, dzwonnica z zakrystią, krypta) */
  105: { floor: "concrete", wall: "cell", furn: { C: "bunk", T: "sinkc", K: "toilet" }, at: {} },
  106: { floor: "church", wall: "church", furn: { K: "altar", C: "pew", T: "statue" }, at: { "19,12": "donation" } },
  107: { floor: "planks", wall: "church", furn: { J: "vestment", T: "table", C: "chair" }, at: {} },
  108: { floor: "stone", wall: "crypt", furn: { K: "niche", T: "coffin" }, at: {} },
};
api.townInteriorStyle = (z) => (z && z.town && !z.outdoor && STYLE[z.id]) || null;

/* rdza: przyciemnienie koloru w Innym Świecie */
const rusty = (e, z) => !!((e && e.other) || (z && z.pal === "rust"));
const mk = (rust) => (col) => (rust ? api.ot(col, -0.42) : col);
function stains(c, x, y, tx, ty, s, k = 3) {
  for (let i = 0; i < k; i++) {
    let r = h3(tx * 7 + i, ty * 5 + i, s + 31);
    if (r < 0.45) continue;
    let px = x + Math.floor(h3(tx, ty, s + i * 3) * 13), py = y + Math.floor(h3(ty, tx, s + i * 5) * 13);
    o(c, r > 0.85 ? "rgba(110,12,8,0.75)" : "rgba(120,52,18,0.6)", px, py, 2 + (i % 2), 2);
    r > 0.75 && o(c, "rgba(90,10,6,0.55)", px, py + 2, 1, 3);
  }
}

/* ---------- podłogi ---------- */
function floor(c, e, z, st, tx, ty) {
  let x = tx * T, y = ty * T, rust = rusty(e, z), R = mk(rust), kind = st.floor;
  if (st.kitchen) { let [kx, ky, kw, kh] = st.kitchen; tx >= kx && tx < kx + kw && ty >= ky && ty < ky + kh && (kind = "checker"); }
  if (kind === "carpet") {
    o(c, R("#5c3a38"), x, y, T, T);
    for (let i = 0; i < 6; i++) o(c, R(h3(tx, ty, i) > 0.5 ? "#684442" : "#523230"), x + Math.floor(h3(tx, ty, i + 9) * 15), y + Math.floor(h3(ty, tx, i + 4) * 15), 1, 1);
    (tx + ty) % 4 === 0 && o(c, R("#6e4a3a"), x + 7, y + 7, 2, 2);
  } else if (kind === "checker") {
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) o(c, R((i + j + tx + ty) % 2 ? "#b8b09a" : "#7e7a70"), x + i * 8, y + j * 8, 8, 8);
    o(c, R("rgba(40,36,30,0.25)"), x, y + 15, T, 1);
  } else if (kind === "lino_b" || kind === "lino_g") {
    let base = kind === "lino_b" ? "#6a7280" : "#5e7a62", sp = kind === "lino_b" ? "#7c8492" : "#6e8a70";
    o(c, R(base), x, y, T, T);
    for (let i = 0; i < 7; i++) o(c, R(sp), x + Math.floor(h3(tx, ty, i) * 15), y + Math.floor(h3(ty, tx, i + 2) * 15), 1, 1);
    o(c, R("rgba(20,24,28,0.35)"), x, y, T, 1), o(c, R("rgba(20,24,28,0.35)"), x, y, 1, T);
  } else if (kind === "paving" || kind === "concrete") {
    /* v1.6.0: płyty chodnikowe na dziedzińcu (z trawą w szparach) i wylewka w piwnicy (pęknięcia, kałuże) */
    let pv = kind === "paving";
    o(c, R(pv ? "#7a7a74" : "#5e5c58"), x, y, T, T);
    if (pv) (o(c, R("#5a5a56"), x, y, T, 1), o(c, R("#5a5a56"), x, y, 1, T), o(c, R("#8a8a84"), x + 1, y + 1, 7, 1), h3(tx, ty, 41) > 0.6 && o(c, R("#4e6a3a"), x + 1 + Math.floor(h3(tx, ty, 42) * 12), y, 2, 1));
    else {
      for (let i = 0; i < 5; i++) o(c, R("#6a6864"), x + Math.floor(h3(tx, ty, i) * 15), y + Math.floor(h3(ty, tx, i + 3) * 15), 1, 1);
      h3(tx, ty, 43) > 0.7 && o(c, R("#46443f"), x + 2, y + 5 + Math.floor(h3(tx, ty, 44) * 6), 9, 1);
      h3(tx, ty, 45) > 0.85 && o(c, "rgba(40,50,60,0.55)", x + 3, y + 8, 8, 4);
    }
  } else if (kind === "church") {
    /* v1.6.1: lastryko w nawie, chodnik czerwony w przejściu między ławkami */
    o(c, R("#8a847a"), x, y, T, T);
    for (let i = 0; i < 8; i++) o(c, R(h3(tx, ty, i) > 0.5 ? "#9a948a" : "#6e6a62"), x + Math.floor(h3(tx, ty, i + 9) * 15), y + Math.floor(h3(ty, tx, i + 4) * 15), 1, 1);
    o(c, R("#5e5a52"), x, y, T, 1), o(c, R("#5e5a52"), x, y, 1, T);
    if (z.id === 106 && tx >= 9 && tx <= 11 && ty >= 4) {
      o(c, R("#6a2420"), x, y, T, T), o(c, R("#7e302a"), x + (tx === 9 ? 2 : 0), y, tx === 10 ? T : 14, T);
      tx === 9 && o(c, R("#b89a4a"), x + 2, y, 1, T), tx === 11 && o(c, R("#b89a4a"), x + 13, y, 1, T);
      h3(tx, ty, 61) > 0.7 && o(c, R("#4a1a16"), x + 5, y + 6, 4, 3);
    }
  } else if (kind === "planks") {
    /* deski podłogi dzwonnicy: szpary, sęki, kurz */
    o(c, R("#5a4430"), x, y, T, T);
    for (let j = 0; j < T; j += 4) (o(c, R("#3e2e20"), x, y + j, T, 1), o(c, R("#3e2e20"), x + ((tx * 5 + j * 3) % 16), y + j, 1, 4));
    h3(tx, ty, 63) > 0.75 && o(c, R("#3a2a1c"), x + 9, y + 6, 2, 2);
    o(c, R("#6a5440"), x + 2, y + 1, 5, 1);
  } else if (kind === "stone") {
    /* płyty krypty: nierówne, ciemne, wilgotne */
    o(c, R("#4a4844"), x, y, T, T);
    let sx = (ty % 2) * 8;
    o(c, R("#2e2c2a"), x, y, T, 1), o(c, R("#2e2c2a"), x + sx, y, 1, T), o(c, R("#2e2c2a"), x, y + 8, T, 1), o(c, R("#2e2c2a"), x + ((sx + 8) % 16), y + 8, 1, 8);
    for (let i = 0; i < 4; i++) o(c, R("#5a5854"), x + Math.floor(h3(tx, ty, i) * 15), y + Math.floor(h3(ty, tx, i + 3) * 15), 1, 1);
    h3(tx, ty, 65) > 0.85 && o(c, "rgba(30,40,50,0.5)", x + 3, y + 9, 8, 4);
  } else {
    /* glazura 8 px z fugą */
    let base = kind === "tile_g" ? "#a8c0b0" : "#b4b8b8", grout = kind === "tile_g" ? "#7a9282" : "#868a8c";
    o(c, R(base), x, y, T, T);
    o(c, R(grout), x, y, T, 1), o(c, R(grout), x, y + 8, T, 1), o(c, R(grout), x, y, 1, T), o(c, R(grout), x + 8, y, 1, T);
    h3(tx, ty, 77) > 0.8 && o(c, R("#9a9e9e"), x + 9, y + 9, 6, 6);
  }
  rust && stains(c, x, y, tx, ty, z.id, 4);
}

/* ---------- ściany: od strony pokoju widać tapetę/panel i listwę ---------- */
function wall(c, e, z, st, tx, ty) {
  let x = tx * T, y = ty * T, rust = rusty(e, z), R = mk(rust);
  let below = api.Pe(e, z.id, tx, ty + 1), face = ty < z.h - 1 && below !== "#" && below !== undefined;
  o(c, R("#2a2628"), x, y, T, T);
  o(c, R("#3a3436"), x, y, T, 2);
  if (!face) return void (rust && stains(c, x, y, tx, ty, z.id + 5, 2));
  let fy = y + 3, fh = 13;
  if (st.wall === "wallpaper") {
    o(c, R("#8a7a52"), x, fy, T, fh);
    for (let i = 0; i < T; i += 4) o(c, R("#7a6a46"), x + i, fy, 2, fh);
    for (let i = 1; i < T; i += 8) (o(c, R("#a04a40"), x + i + 1, fy + 3, 2, 2), o(c, R("#4e6a3a"), x + i + 1, fy + 5, 1, 2), o(c, R("#a04a40"), x + i + 4, fy + 8, 2, 2));
  } else if (st.wall === "school") {
    o(c, R("#c8c0a0"), x, fy, T, 5), o(c, R("#4a6a54"), x, fy + 5, T, fh - 5), o(c, R("#2e4636"), x, fy + 5, T, 1);
  } else if (st.wall === "tiled") {
    o(c, R("#c4c8c4"), x, fy, T, fh);
    for (let j = 0; j < fh; j += 4) o(c, R("#9a9e9c"), x, fy + j, T, 1);
    for (let i = 0; i < T; i += 4) o(c, R("#a4a8a6"), x + i + ((ty + i) % 8 ? 0 : 2), fy, 1, fh);
    o(c, R("#5e7e8a"), x, fy + 8, T, 2);
  } else if (st.wall === "brick") {
    /* v1.6.0: cegła (dziedziniec szkoły, piwnica szpitala) */
    o(c, R("#6a3a2e"), x, fy, T, fh);
    for (let j = 0; j < fh; j += 4) {
      o(c, R("#4a2a22"), x, fy + j, T, 1);
      for (let i = (j / 4) % 2 ? 0 : 4; i < T; i += 8) o(c, R("#4a2a22"), x + i, fy + j, 1, 4);
    }
    o(c, R("#7e4a3a"), x + 2, fy + 1, 4, 1);
  } else if (st.wall === "church") {
    /* v1.6.1: tynk kościoła, ciemna boazeria w dole, co kilka kafli wąskie okno z matowym szkłem */
    o(c, R("#b8b0a0"), x, fy, T, fh), o(c, R("#4a3424"), x, fy + 8, T, fh - 8), o(c, R("#5e4430"), x, fy + 8, T, 1);
    for (let i = 0; i < T; i += 4) o(c, R("#3a281c"), x + i, fy + 9, 1, fh - 9);
    tx % 4 === 2 && (o(c, R("#2a2a30"), x + 5, fy, 6, 8), o(c, R("#5a6a7a"), x + 6, fy + 1, 4, 7), o(c, R("#8a3a3a"), x + 6, fy + 1, 4, 2), o(c, R("#2a2a30"), x + 7, fy + 1, 1, 7));
    h3(tx, ty, 57) > 0.6 && o(c, R("#9a9282"), x + 2, fy + 2, 1, 5);
  } else if (st.wall === "cell") {
    /* cela: beton malowany na szarozielono do połowy, rysy i kreski odliczania */
    o(c, R("#8a8e86"), x, fy, T, 5), o(c, R("#5a6a5e"), x, fy + 5, T, fh - 5), o(c, R("#3e4a40"), x, fy + 5, T, 1);
    for (let i = 0; i < 4; i++) h3(tx, ty, 70 + i) > 0.5 && o(c, R("#2e3630"), x + 2 + i * 3, fy + 7, 1, 4);
    h3(tx, ty, 75) > 0.6 && o(c, R("#2e3630"), x + 1, fy + 9, 11, 1);
  } else if (st.wall === "crypt") {
    /* krypta: ciosany kamień, wilgoć */
    o(c, R("#5a5650"), x, fy, T, fh);
    for (let j = 0; j < fh; j += 5) {
      o(c, R("#3a3834"), x, fy + j, T, 1);
      for (let i = (j / 5) % 2 ? 0 : 6; i < T; i += 12) o(c, R("#3a3834"), x + i, fy + j, 1, 5);
    }
    o(c, "rgba(30,50,40,0.35)", x + Math.floor(h3(tx, ty, 58) * 10), fy + 6, 4, 7);
  } else {
    /* panel z płyty pilśniowej */
    o(c, R("#8a7656"), x, fy, T, fh);
    for (let i = 0; i < T; i += 5) o(c, R("#6e5c42"), x + i, fy, 1, fh);
    o(c, R("#a08c68"), x, fy, T, 1);
  }
  o(c, R("#3a2a1e"), x, y + 14, T, 2);
  rust && (stains(c, x, fy, tx, ty, z.id + 9, 3), h3(tx, ty, 55) > 0.6 && o(c, "rgba(90,12,8,0.6)", x + Math.floor(h3(tx, ty, 56) * 12), fy + 2, 1, 10));
}

/* ---------- meble (rysowane w kanwie 24×28, kafel w (4,8)) ---------- */
const F = {
  fridge(c, R, x, y) {
    o(c, R("#2a2a2c"), x + 1, y - 7, 14, 23), o(c, R("#e8e4d8"), x + 2, y - 6, 12, 21), o(c, R("#c8c4b8"), x + 2, y + 1, 12, 1);
    o(c, R("#9c988c"), x + 11, y - 4, 1, 4), o(c, R("#9c988c"), x + 11, y + 3, 1, 7);
    o(c, R("#d8b040"), x + 4, y + 4, 3, 3), o(c, R("#c03a30"), x + 7, y - 3, 2, 2), o(c, R("#f4f0e0"), x + 4, y - 4, 3, 4);
    o(c, R("#b8b4a8"), x + 2, y + 14, 12, 1);
  },
  stove(c, R, x, y) {
    o(c, R("#2a2a2c"), x + 1, y - 2, 14, 18), o(c, R("#dcd8cc"), x + 2, y - 1, 12, 16), o(c, R("#3a3a3c"), x + 2, y - 1, 12, 6);
    for (let [a, b] of [[3, 0], [9, 0], [3, 3], [9, 3]]) (o(c, R("#1a1a1c"), x + a, y + b - 1, 4, 3), o(c, R("#5a5a5c"), x + a + 1, y + b, 2, 1));
    o(c, R("#1e1e20"), x + 4, y + 7, 8, 5), o(c, R("#4a3a2a"), x + 5, y + 8, 6, 3), o(c, R("#9c988c"), x + 4, y + 6, 8, 1);
    for (let i = 0; i < 4; i++) o(c, R("#5a5a5c"), x + 3 + i * 3, y + 5, 1, 1);
  },
  sink(c, R, x, y) { F.counter(c, R, x, y); o(c, R("#9ca4a8"), x + 3, y + 1, 10, 5), o(c, R("#6a7278"), x + 4, y + 2, 8, 3), o(c, R("#b8c0c4"), x + 7, y - 2, 2, 3); },
  counter(c, R, x, y) {
    o(c, R("#2a2220"), x, y, 16, 16), o(c, R("#c8b890"), x, y, 16, 7), o(c, R("#a89870"), x, y + 6, 16, 1);
    o(c, R("#7a5a3a"), x, y + 7, 16, 8), o(c, R("#5a4028"), x + 7, y + 8, 1, 6), o(c, R("#c8a060"), x + 5, y + 10, 1, 2), o(c, R("#c8a060"), x + 9, y + 10, 1, 2);
  },
  register(c, R, x, y) { F.counter(c, R, x, y); o(c, R("#2a2a2c"), x + 3, y - 4, 10, 8), o(c, R("#4a4a4e"), x + 4, y - 3, 8, 3), o(c, R("#40c060"), x + 5, y - 2, 6, 1), o(c, R("#8a8a8e"), x + 4, y + 1, 8, 2); },
  reception(c, R, x, y) { F.counter(c, R, x, y); o(c, R("#e0dccc"), x + 2, y + 1, 5, 4), o(c, R("#1a1a1c"), x + 9, y + 1, 4, 3); },
  shelf(c, R, x, y) {
    o(c, R("#2a2a2c"), x, y - 6, 16, 22), o(c, R("#8a8e92"), x + 1, y - 5, 14, 20);
    let cols = ["#c03a30", "#e0c040", "#3a70b0", "#e8e4d8", "#5a9a4a", "#c07030"];
    for (let r = 0; r < 4; r++) {
      o(c, R("#5a5e62"), x + 1, y - 5 + r * 5 + 4, 14, 1);
      for (let i = 0; i < 4; i++) o(c, R(cols[(r * 2 + i + x) % cols.length]), x + 2 + i * 3, y - 5 + r * 5 + 1, 2, 3);
    }
  },
  rack(c, R, x, y) { F.shelf(c, R, x, y); o(c, R("#2a2a2c"), x, y + 10, 16, 6); },
  medshelf(c, R, x, y) {
    o(c, R("#2a2a2c"), x, y - 6, 16, 22), o(c, R("#e8e8e0"), x + 1, y - 5, 14, 20);
    for (let r = 0; r < 4; r++) {
      o(c, R("#a8aca8"), x + 1, y - 1 + r * 5, 14, 1);
      for (let i = 0; i < 5; i++) o(c, R(["#ffffff", "#c0d8e8", "#e8a0a0", "#e0e0a0"][(r + i) % 4]), x + 2 + i * 3 - (r % 2), y - 4 + r * 5, 2, 3);
    }
    o(c, R("#30a050"), x + 6, y - 6, 4, 1);
  },
  drinkfridge(c, R, x, y) {
    o(c, R("#2a2a2c"), x, y - 7, 16, 23), o(c, R("#c03a30"), x + 1, y - 6, 14, 3), o(c, R("#f0f0f0"), x + 4, y - 5, 8, 1);
    o(c, R("#7aa0b0"), x + 2, y - 3, 12, 17);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) o(c, R(["#e04030", "#f0c030", "#40a040"][r]), x + 3 + i * 3, y - 2 + r * 5, 2, 4);
    o(c, R("rgba(255,255,255,0.35)"), x + 3, y - 3, 1, 16);
  },
  cooler(c, R, x, y) {
    o(c, R("#2a2a2c"), x + 3, y - 6, 10, 22), o(c, R("#d8d4c8"), x + 4, y + 2, 8, 13), o(c, R("#6aa0c8"), x + 4, y - 6, 8, 8), o(c, R("#9ac8e8"), x + 5, y - 5, 2, 6);
    o(c, R("#c03a30"), x + 5, y + 4, 2, 2), o(c, R("#3a70b0"), x + 9, y + 4, 2, 2);
  },
  tv(c, R, x, y) {
    o(c, R("#2a1e14"), x + 1, y + 6, 14, 10), o(c, R("#6a4a2a"), x + 2, y + 7, 12, 8), o(c, R("#4a3220"), x + 2, y + 11, 12, 1);
    o(c, R("#1a1a1c"), x + 1, y - 5, 14, 12), o(c, R("#3a3a3e"), x + 2, y - 4, 12, 10);
    o(c, R("#5a7a8a"), x + 3, y - 3, 8, 7), o(c, R("#8ab0c0"), x + 4, y - 2, 3, 2), o(c, R("#9a9a9e"), x + 12, y - 2, 1, 1), o(c, R("#9a9a9e"), x + 12, y + 1, 1, 1);
    o(c, R("#1a1a1c"), x + 5, y - 9, 1, 4), o(c, R("#1a1a1c"), x + 10, y - 9, 1, 4), o(c, R("#1a1a1c"), x + 4, y - 10, 1, 1), o(c, R("#1a1a1c"), x + 11, y - 10, 1, 1);
  },
  sofa(c, R, x, y) {
    o(c, R("#2a1e1a"), x - 1, y - 2, 18, 17), o(c, R("#6a7a4a"), x, y - 1, 16, 7), o(c, R("#7c8c56"), x + 2, y + 5, 12, 7);
    o(c, R("#5a6a3e"), x, y + 4, 3, 10), o(c, R("#5a6a3e"), x + 13, y + 4, 3, 10), o(c, R("#5a6a3e"), x + 8, y + 5, 1, 7);
    for (let i = 0; i < 4; i++) o(c, R("#8a9a62"), x + 2 + i * 4, y + 1, 2, 1);
    o(c, R("#e8dcc0"), x + 3, y + 2, 4, 3);
  },
  armchair(c, R, x, y) {
    o(c, R("#2a1e1a"), x + 1, y - 2, 14, 17), o(c, R("#8a5a3a"), x + 2, y - 1, 12, 7), o(c, R("#9a6a44"), x + 4, y + 5, 8, 7);
    o(c, R("#7a4a2e"), x + 2, y + 4, 2, 10), o(c, R("#7a4a2e"), x + 12, y + 4, 2, 10), o(c, R("#e8dcc0"), x + 5, y, 6, 3);
  },
  table(c, R, x, y) {
    o(c, R("#2a1e14"), x, y + 1, 16, 12), o(c, R("#e8e0d0"), x + 1, y + 2, 14, 9), o(c, R("#c03a30"), x + 1, y + 2, 14, 1), o(c, R("#c03a30"), x + 1, y + 6, 14, 1);
    for (let i = 1; i < 16; i += 4) o(c, R("#c03a30"), x + i, y + 2, 1, 9);
    o(c, R("#6a4a2a"), x + 2, y + 11, 2, 5), o(c, R("#6a4a2a"), x + 12, y + 11, 2, 5), o(c, R("#f0ece0"), x + 6, y + 4, 4, 3);
  },
  chair(c, R, x, y) { o(c, R("#2a1e14"), x + 4, y + 2, 8, 13), o(c, R("#8a6a42"), x + 5, y + 3, 6, 4), o(c, R("#a07c4e"), x + 5, y + 8, 6, 3), o(c, R("#5a4028"), x + 5, y + 11, 1, 4), o(c, R("#5a4028"), x + 10, y + 11, 1, 4); },
  pchair(c, R, x, y) {
    o(c, R("#2a2a2c"), x + 1, y + 3, 14, 12), o(c, R("#c87a30"), x + 2, y + 4, 12, 4), o(c, R("#d88a3a"), x + 2, y + 9, 12, 3), o(c, R("#5a5a5c"), x + 2, y + 12, 1, 3), o(c, R("#5a5a5c"), x + 13, y + 12, 1, 3);
  },
  bed(c, R, x, y) {
    o(c, R("#2a1e14"), x, y - 3, 16, 19), o(c, R("#6a4a2a"), x + 1, y - 2, 14, 4), o(c, R("#e8e4d8"), x + 2, y + 1, 12, 4), o(c, R("#7a5a8a"), x + 1, y + 5, 14, 10);
    for (let i = 0; i < 3; i++) o(c, R("#8a6a9a"), x + 1, y + 7 + i * 3, 14, 1);
  },
  hbed(c, R, x, y) {
    o(c, R("#3a3a3e"), x, y - 3, 16, 19), o(c, R("#a8acb0"), x + 1, y - 2, 14, 2), o(c, R("#f0f0ec"), x + 2, y, 12, 4), o(c, R("#d0dce0"), x + 1, y + 4, 14, 10);
    o(c, R("#b8c4c8"), x + 1, y + 8, 14, 1), o(c, R("#8a8e92"), x, y + 14, 1, 2), o(c, R("#8a8e92"), x + 15, y + 14, 1, 2), o(c, R("#5a5e62"), x + 2, y + 15, 2, 1), o(c, R("#5a5e62"), x + 12, y + 15, 2, 1);
  },
  optable(c, R, x, y) { F.hbed(c, R, x, y); o(c, R("#e0e4e0"), x + 3, y - 7, 10, 3), o(c, R("#5a5e62"), x + 7, y - 4, 2, 2), o(c, R("#fff4c0"), x + 5, y - 6, 6, 1); },
  nightstand(c, R, x, y) { o(c, R("#2a1e14"), x + 2, y + 2, 12, 13), o(c, R("#7a5a3a"), x + 3, y + 3, 10, 11), o(c, R("#5a4028"), x + 3, y + 8, 10, 1), o(c, R("#c8a060"), x + 7, y + 5, 2, 1), o(c, R("#c8b880"), x + 5, y - 4, 6, 5), o(c, R("#5a4028"), x + 7, y + 1, 2, 2); },
  wardrobe(c, R, x, y) { o(c, R("#2a1e14"), x, y - 9, 16, 25), o(c, R("#7a5a3a"), x + 1, y - 8, 14, 23), o(c, R("#5a4028"), x + 7, y - 8, 1, 23), o(c, R("#c8a060"), x + 5, y + 1, 1, 3), o(c, R("#c8a060"), x + 9, y + 1, 1, 3), o(c, R("#8a6a46"), x + 1, y - 8, 14, 1); },
  desk(c, R, x, y) {
    o(c, R("#2a1e14"), x, y, 16, 9), o(c, R("#c8a870"), x + 1, y + 1, 14, 6), o(c, R("#3a6a4a"), x + 1, y + 7, 14, 1);
    o(c, R("#4a4e52"), x + 2, y + 8, 1, 6), o(c, R("#4a4e52"), x + 13, y + 8, 1, 6), o(c, R("#e8e4d8"), x + 4, y + 2, 5, 3), o(c, R("#3a3a6a"), x + 10, y + 3, 3, 1);
    o(c, R("#2a1e14"), x + 4, y + 11, 8, 5), o(c, R("#b08a50"), x + 5, y + 12, 6, 2);
  },
  tdesk(c, R, x, y) { o(c, R("#2a1e14"), x, y + 1, 16, 14), o(c, R("#6a4a2a"), x + 1, y + 2, 14, 6), o(c, R("#5a3e24"), x + 1, y + 8, 14, 6), o(c, R("#e8e4d8"), x + 3, y + 3, 6, 4), o(c, R("#c03a30"), x + 11, y + 3, 2, 3); },
  locker(c, R, x, y) {
    o(c, R("#2a2a2c"), x, y - 9, 16, 25), o(c, R("#5a7a8a"), x + 1, y - 8, 14, 23), o(c, R("#3a5a6a"), x + 8, y - 8, 1, 23);
    for (let s of [2, 10]) { for (let i = 0; i < 3; i++) o(c, R("#2a3a44"), x + s, y - 6 + i * 2, 4, 1); o(c, R("#c8c8c0"), x + s + 3, y + 2, 1, 2); }
  },
  bdesk(c, R, x, y) { o(c, R("#2a2220"), x, y, 16, 16), o(c, R("#6a5a4a"), x + 1, y + 1, 14, 7), o(c, R("#4a3e30"), x + 1, y + 8, 14, 7), o(c, R("#e8e4d8"), x + 2, y + 2, 5, 4), o(c, R("#2a2a2c"), x + 9, y + 2, 4, 3), o(c, R("#c03a30"), x + 10, y + 3, 2, 1); },
  file(c, R, x, y) {
    o(c, R("#2a2a2c"), x + 1, y - 7, 14, 23), o(c, R("#8a9088"), x + 2, y - 6, 12, 21);
    for (let i = 0; i < 4; i++) (o(c, R("#6a706a"), x + 2, y - 1 + i * 5, 12, 1), o(c, R("#c8c8c0"), x + 6, y - 4 + i * 5, 4, 1), o(c, R("#e8e4d8"), x + 7, y - 5 + i * 5, 2, 1));
  },
  cabinet(c, R, x, y) { o(c, R("#2a2a2c"), x + 1, y - 7, 14, 23), o(c, R("#e8e8e0"), x + 2, y - 6, 12, 21), o(c, R("#b8bcb8"), x + 8, y - 6, 1, 21), o(c, R("#c03030"), x + 4, y - 3, 2, 5), o(c, R("#c03030"), x + 3, y - 2, 4, 3), o(c, R("#8a8e8a"), x + 6, y + 4, 1, 2), o(c, R("#8a8e8a"), x + 10, y + 4, 1, 2); },
  trolley(c, R, x, y) { o(c, R("#3a3a3e"), x + 1, y + 1, 14, 14), o(c, R("#b8bcc0"), x + 2, y + 2, 12, 4), o(c, R("#b8bcc0"), x + 2, y + 9, 12, 3), o(c, R("#d0d4d8"), x + 4, y + 3, 4, 1), o(c, R("#8a2020"), x + 9, y + 3, 3, 2), o(c, R("#1a1a1c"), x + 2, y + 14, 2, 2), o(c, R("#1a1a1c"), x + 12, y + 14, 2, 2); },
  /* ---------- v1.6.0 ---------- */
  tree(c, R, x, y) {
    /* łysy klon na dziedzińcu: żeliwna kratka w płytach, pień, gałęzie bez liści, kilka zeschłych liści */
    o(c, "rgba(0,0,0,0.3)", x + 2, y + 12, 13, 4), o(c, R("#3a3a3e"), x + 1, y + 10, 14, 5), o(c, R("#55555a"), x + 2, y + 11, 12, 3);
    for (let i = 3; i < 14; i += 3) o(c, R("#2a2a2e"), x + i, y + 11, 1, 3);
    o(c, R("#3a2a1e"), x + 7, y - 2, 3, 14), o(c, R("#4a3828"), x + 7, y - 2, 1, 14);
    o(c, R("#3a2a1e"), x + 3, y - 3, 4, 1), o(c, R("#3a2a1e"), x + 5, y - 2, 2, 2), o(c, R("#3a2a1e"), x + 2, y - 7, 1, 5);
    o(c, R("#3a2a1e"), x + 10, y - 1, 4, 1), o(c, R("#3a2a1e"), x + 13, y - 6, 1, 6), o(c, R("#3a2a1e"), x + 8, y - 8, 1, 6), o(c, R("#3a2a1e"), x + 9, y - 8, 3, 1);
    o(c, R("#6a4a2a"), x + 3, y - 8, 2, 1), o(c, R("#7a5a2a"), x + 13, y - 7, 2, 1), o(c, R("#5a3a1e"), x + 11, y - 7, 1, 1), o(c, R("#7a5a2a"), x + 4, y + 9, 2, 1);
  },

  /* v1.6.1: cela i kościół */
  bunk(c, R, x, y) {
    o(c, R("#2a2a2c"), x, y + 2, 16, 12), o(c, R("#5a5e62"), x + 1, y + 3, 14, 10), o(c, R("#6e6a5a"), x + 1, y + 4, 14, 7), o(c, R("#8a8670"), x + 2, y + 4, 4, 3);
    o(c, R("#3a3a3e"), x + 1, y + 13, 2, 3), o(c, R("#3a3a3e"), x + 13, y + 13, 2, 3);
  },
  toilet(c, R, x, y) {
    o(c, R("#2a2a2c"), x + 3, y + 3, 10, 12), o(c, R("#a8acaa"), x + 4, y + 4, 8, 10), o(c, R("#6a6e70"), x + 6, y + 6, 4, 5), o(c, R("#c0c4c2"), x + 4, y + 4, 8, 1);
    o(c, "rgba(120,52,18,0.55)", x + 6, y + 10, 3, 2);
  },
  sinkc(c, R, x, y) {
    o(c, R("#2a2a2c"), x + 2, y + 2, 12, 7), o(c, R("#a8acaa"), x + 3, y + 3, 10, 5), o(c, R("#6a6e70"), x + 5, y + 4, 6, 3), o(c, R("#8a8e90"), x + 7, y - 1, 2, 3);
    o(c, R("#4a4e52"), x + 7, y + 9, 2, 6), o(c, "rgba(120,52,18,0.55)", x + 4, y + 7, 2, 4);
  },
  altar(c, R, x, y) {
    o(c, R("#2a2420"), x, y, 16, 16), o(c, R("#c8c0b0"), x + 1, y + 1, 14, 9), o(c, R("#a8a090"), x + 1, y + 10, 14, 5), o(c, R("#e8e4d8"), x, y + 1, 16, 3);
    o(c, R("#8a2a24"), x + 6, y + 4, 4, 11), o(c, R("#b89a4a"), x + 7, y + 6, 2, 1);
  },
  pew(c, R, x, y) {
    o(c, R("#1e1610"), x, y - 2, 16, 15), o(c, R("#5a3e26"), x, y - 1, 16, 4), o(c, R("#6e4e30"), x, y + 4, 16, 5), o(c, R("#4a3220"), x, y + 9, 16, 2);
    o(c, R("#3a2618"), x, y + 11, 2, 4), o(c, R("#3a2618"), x + 14, y + 11, 2, 4), o(c, R("#7a5a3a"), x, y - 1, 16, 1);
  },
  statue(c, R, x, y) {
    /* gipsowa figura świętego z obtłuczoną twarzą na cokole */
    o(c, "rgba(0,0,0,0.3)", x + 2, y + 13, 12, 3), o(c, R("#5a5650"), x + 3, y + 8, 10, 7), o(c, R("#c8c4b8"), x + 5, y - 6, 6, 14), o(c, R("#a8a498"), x + 5, y + 2, 6, 6);
    o(c, R("#d8d4c8"), x + 6, y - 8, 4, 4), o(c, R("#6a6660"), x + 7, y - 6, 2, 1), o(c, "rgba(110,12,8,0.6)", x + 7, y - 5, 1, 3), o(c, R("#8a3a3a"), x + 5, y - 2, 6, 1);
  },
  donation(c, R, x, y) {
    o(c, R("#2a2a2c"), x + 4, y + 2, 8, 13), o(c, R("#6a6e72"), x + 5, y + 3, 6, 11), o(c, R("#1b1424"), x + 6, y + 4, 4, 1), o(c, R("#c9a227"), x + 7, y + 8, 2, 2);
  },
  vestment(c, R, x, y) {
    o(c, R("#2a1e14"), x, y - 9, 16, 25), o(c, R("#5a3e26"), x + 1, y - 8, 14, 23), o(c, R("#3e2a18"), x + 7, y - 8, 1, 23);
    o(c, R("#e8e4d8"), x + 2, y - 6, 4, 12), o(c, R("#7a2a6a"), x + 9, y - 6, 4, 12), o(c, R("#b89a4a"), x + 5, y + 2, 1, 2), o(c, R("#b89a4a"), x + 9, y + 2, 1, 2);
  },
  niche(c, R, x, y) {
    /* nisza w ścianie krypty z teczkami akt zamiast trumny */
    o(c, R("#2a2826"), x, y - 6, 16, 22), o(c, R("#14120f"), x + 2, y - 4, 12, 12), o(c, R("#a89a70"), x + 3, y, 10, 4), o(c, R("#8a7a50"), x + 4, y - 3, 8, 3);
    o(c, R("#5a5650"), x + 1, y + 9, 14, 6), o(c, R("#8a2a24"), x + 5, y + 11, 6, 2);
  },
  coffin(c, R, x, y) {
    o(c, "rgba(0,0,0,0.35)", x + 1, y + 13, 14, 3), o(c, R("#1e1610"), x + 2, y - 3, 12, 18), o(c, R("#4a3220"), x + 3, y - 2, 10, 16), o(c, R("#5e4430"), x + 3, y - 2, 10, 2);
    o(c, R("#8a8a80"), x + 7, y + 1, 2, 8), o(c, R("#8a8a80"), x + 5, y + 3, 6, 2), o(c, R("#e8e4d0"), x + 4, y + 10, 8, 3), o(c, R("#c02a2a"), x + 9, y + 10, 2, 2);
  },
  bench(c, R, x, y) {
    o(c, R("#2a1e14"), x, y + 4, 16, 9), o(c, R("#8a6a42"), x + 1, y + 5, 14, 3), o(c, R("#6a4a2a"), x + 1, y + 8, 14, 1);
    o(c, R("#4a4e52"), x + 2, y + 9, 1, 6), o(c, R("#4a4e52"), x + 13, y + 9, 1, 6);
  },
  skeleton(c, R, x, y) {
    o(c, R("#3a3a3e"), x + 7, y + 13, 2, 3), o(c, R("#2a2a2c"), x + 4, y + 14, 8, 2);
    o(c, R("#e8e4d0"), x + 6, y - 9, 4, 4), o(c, R("#1b1424"), x + 6, y - 8, 1, 1), o(c, R("#1b1424"), x + 9, y - 8, 1, 1);
    o(c, R("#e8e4d0"), x + 7, y - 5, 2, 13);
    for (let i = 0; i < 4; i++) o(c, R("#d8d4c0"), x + 5, y - 4 + i * 2, 6, 1);
    o(c, R("#e8e4d0"), x + 4, y - 4, 1, 8), o(c, R("#e8e4d0"), x + 11, y - 4, 1, 8), o(c, R("#e8e4d0"), x + 6, y + 8, 1, 6), o(c, R("#e8e4d0"), x + 9, y + 8, 1, 6);
  },
  specimen(c, R, x, y) {
    o(c, R("#2a2a2c"), x + 1, y - 7, 14, 23), o(c, R("#5a4a3a"), x + 2, y + 9, 12, 6), o(c, R("#8aa8a0"), x + 2, y - 6, 12, 15);
    for (let i = 0; i < 3; i++) (o(c, R("#c8d8c0"), x + 3 + i * 4, y - 3, 3, 9), o(c, R(["#9a8a5a", "#7a6a8a", "#8a5a4a"][i]), x + 4 + i * 4, y + 1, 1, 3));
    o(c, R("rgba(255,255,255,0.3)"), x + 3, y - 5, 1, 12);
  },
  piano(c, R, x, y) {
    o(c, R("#1a1212"), x, y - 6, 16, 22), o(c, R("#3a2a22"), x + 1, y - 5, 14, 12), o(c, R("#2a1e18"), x + 1, y + 7, 14, 8);
    o(c, R("#e8e4d8"), x + 1, y + 4, 14, 3);
    for (let i = 1; i < 15; i += 2) o(c, R("#1a1212"), x + i, y + 4, 1, 2);
    o(c, R("#c8a060"), x + 6, y - 3, 4, 1);
  },
  easel(c, R, x, y) {
    o(c, R("#5a3a1e"), x + 3, y - 6, 1, 22), o(c, R("#5a3a1e"), x + 12, y - 6, 1, 22), o(c, R("#5a3a1e"), x + 7, y - 8, 2, 24);
    o(c, R("#2a1e14"), x + 2, y - 6, 12, 11), o(c, R("#f0ece0"), x + 3, y - 5, 10, 9);
    o(c, R(["#c03a30", "#3a70b0", "#e0c040"][(x + y) % 3]), x + 5, y - 3, 4, 3), o(c, R("#5a9a4a"), x + 4, y + 1, 8, 2);
    o(c, R("#8a6a42"), x + 2, y + 5, 12, 1);
  },
  lightbox(c, R, x, y) {
    o(c, R("#2a2a2c"), x, y - 6, 16, 14), o(c, R("#d8e8f0"), x + 1, y - 5, 14, 12), o(c, R("#2a3a44"), x + 2, y - 4, 5, 10), o(c, R("#2a3a44"), x + 9, y - 4, 5, 10);
    o(c, R("#c8d8e0"), x + 3, y - 3, 3, 1), o(c, R("#c8d8e0"), x + 3, y - 1, 3, 1), o(c, R("#c8d8e0"), x + 10, y - 3, 3, 1), o(c, R("#8a6a3a"), x + 11, y, 2, 3);
    F.counter(c, R, x, y + 2);
  },
  xray(c, R, x, y) {
    o(c, R("#2a2a2c"), x + 1, y - 9, 14, 25), o(c, R("#c8ccd0"), x + 2, y - 8, 12, 8), o(c, R("#8a8e92"), x + 6, y, 4, 12);
    o(c, R("#e8e4d0"), x + 3, y - 6, 10, 3), o(c, R("#e0c040"), x + 4, y - 2, 2, 1), o(c, R("#5a5e62"), x + 2, y + 12, 12, 4);
  },
  boiler(c, R, x, y) {
    o(c, R("#1a1616"), x, y - 9, 16, 25), o(c, R("#5a4a40"), x + 1, y - 8, 14, 23), o(c, R("#6a5a4e"), x + 2, y - 8, 3, 23);
    o(c, R("#2a2020"), x + 4, y + 4, 8, 6), o(c, R("#d85a20"), x + 5, y + 6, 6, 3), o(c, R("#f0a040"), x + 6, y + 7, 3, 1);
    o(c, R("#8a8a80"), x + 8, y - 6, 5, 5), o(c, R("#1b1424"), x + 10, y - 5, 1, 3);
  },
  pipes(c, R, x, y) {
    o(c, R("#1a1616"), x + 2, y - 9, 12, 25), o(c, R("#6a6a62"), x + 3, y - 8, 4, 24), o(c, R("#5a4a3a"), x + 9, y - 8, 4, 24);
    o(c, R("#8a8a80"), x + 3, y - 2, 4, 2), o(c, R("#7a6a5a"), x + 9, y + 5, 4, 2), o(c, "rgba(120,52,18,0.6)", x + 4, y + 6, 2, 5);
  },
};
api.townFurnKinds = Object.keys(F);

function furnType(z, ch, tx, ty) {
  let st = STYLE[z.id];
  return (st.at && st.at[tx + "," + ty]) || (st.furn && st.furn[ch]) || null;
}
api.townFurnType = (z, ch, tx, ty) => (api.townInteriorStyle(z) ? furnType(z, ch, tx, ty) : null);

/* skrzynki w mieście wyglądają jak to, czym są: lodówka, szafka na leki, szuflada kasy, szafa na akta */
const CHEST = { cw_lodowka: "fridge", cw_apteka: "cabinet", cw_oddzial: "cabinet", cw_policja: "file", cw_stacja: "bdesk", cw_muz: "locker", cw_naucz: "file", cw_sala5: "locker", cw_dziedz: "bdesk", cw_rtg: "cabinet", cw_magazyn: "cabinet", cw_dyzurka: "file", cw_skladzik: "cabinet", cw_zakrystia: "vestment", cw_krypta: "niche" };
api.townChestSprite = function (z, ch, opened) {
  let kind = api.townInteriorStyle(z) && CHEST[ch.id];
  if (!kind) return null;
  let rust = rusty(api._ixE, z);
  return api.Ue("tchest:" + kind + ":" + (opened ? 1 : 0) + (rust ? "r" : ""), 24, 28, (c) => {
    F[kind](c, mk(rust), 4, 8);
    if (opened) (o(c, "#0c0a0a", 6, kind === "bdesk" ? 17 : 4, 12, kind === "bdesk" ? 5 : 8), o(c, mk(rust)("#e0d8c0"), 7, kind === "bdesk" ? 18 : 6, 3, 2));
    rust && stains(c, 4, 4, ch.tx, ch.ty, 13, 3);
  });
};

/* ---------- podpięcie pod renderer ---------- */
const prevPh = api.Ph;
api.Ph = function Ph(e, t) {
  api._ixZ = t;
  api._ixE = e;
  try { return prevPh(e, t); } finally { api._ixZ = null; }
};
/* v1.5.6h: schody we wnętrzach miasta zamiast „dziury z drabinką”: biegi stopni z cieniowaniem (nosek, stopnica,
   podstopnica), boczne policzki i drewniana poręcz z tralkami. W górę: stopnie jaśnieją ku górze; w dół: ciemnieją
   i znikają w mroku klatki schodowej. Kierunek z wyjścia na tym kafelku (wyższy numer strefy = piętro wyżej). */
function stairs(c, e, z, st, tx, ty) {
  floor(c, e, z, st, tx, ty);
  let x = tx * T, y = ty * T, R = mk(rusty(e, z)),
    ex = (z.exits || []).find((q) => tx >= q.x0 && tx <= q.x1 && ty >= q.y0 && ty <= q.y1),
    up = ex && ex.dir ? ex.dir === "up" : !ex || ex.to > z.id,
    tread = up ? ["#8a867c", "#9e9a90", "#b2aea4", "#c6c2b8"] : ["#c6c2b8", "#a29e94", "#7e7a72", "#56524c"];
  o(c, R("#1e1a1a"), x + 2, y, 12, T);
  for (let i = 0; i < 4; i++) {
    let sy = y + 12 - i * 4;
    o(c, R(tread[i]), x + 3, sy, 10, 3);
    o(c, R(up ? "#e0dcd0" : i < 2 ? "#e0dcd0" : "#8a867c"), x + 3, sy, 10, 1);
    o(c, R(i === 0 ? "#3a3634" : "#5a5650"), x + 3, sy + 3, 10, 1);
  }
  up || o(c, R("#0c0a0a"), x + 3, y, 10, 2);
  /* policzki i poręcz */
  o(c, R("#4a4440"), x + 1, y, 2, T), o(c, R("#4a4440"), x + 13, y, 2, T);
  for (let k = 0; k < 4; k++) (o(c, R("#5a4028"), x + 1, y + 1 + k * 4, 1, 3), o(c, R("#5a4028"), x + 14, y + 1 + k * 4, 1, 3));
  o(c, R("#a07c4e"), x, y, 1, T), o(c, R("#a07c4e"), x + 15, y, 1, T);
  o(c, R("#c8a070"), x, y + (up ? 0 : 12), 1, 4), o(c, R("#c8a070"), x + 15, y + (up ? 0 : 12), 1, 4);
  /* v1.6.0: zamknięte schody (oceny w szkole, kod do piwnicy): krata z kłódką */
  if (ex && ex.lock && api.lockOk && !api.lockOk(e, ex.lock)) {
    o(c, "rgba(10,8,8,0.35)", x + 1, y, 14, T);
    for (let i = 2; i < 15; i += 3) o(c, R("#9a9aa8"), x + i, y, 1, T);
    o(c, R("#9a9aa8"), x + 1, y + 2, 14, 1), o(c, R("#9a9aa8"), x + 1, y + 13, 14, 1);
    o(c, R("#c9a227"), x + 6, y + 6, 4, 4), o(c, R("#1b1424"), x + 7, y + 8, 2, 1);
  }
}
/* v1.6.0: płyta zagadki w sali plastycznej = rysunek dziecka na podłodze (świeci, gdy ławka na nim stoi i zagadka rozwiązana) */
function plateTile(c, e, z, st, tx, ty) {
  floor(c, e, z, st, tx, ty);
  let x = tx * T, y = ty * T, R = mk(rusty(e, z)), lit = api.plateLit && api.plateLit(e, z, tx, ty);
  o(c, R("#1b1424"), x + 2, y + 3, 12, 10), o(c, R(lit ? "#fff4c0" : "#e8e4d0"), x + 3, y + 4, 10, 8);
  let k = (tx * 3 + ty) % 3;
  k === 0 ? (o(c, R("#c03a30"), x + 5, y + 6, 3, 3), o(c, R("#3a70b0"), x + 9, y + 7, 2, 4)) : k === 1 ? (o(c, R("#e0c040"), x + 5, y + 5, 6, 2), o(c, R("#5a9a4a"), x + 4, y + 9, 8, 2)) : (o(c, R("#3a70b0"), x + 7, y + 5, 2, 2), o(c, R("#c03a30"), x + 6, y + 7, 4, 4));
}
/* v1.6.0: kamień zagadki we wnętrzu szkoły rysuje się jako ławka szkolna (te same kolizje i pchanie) */
api.blockSprite = function blockSprite(z) {
  let st = api.townInteriorStyle(z);
  if (!st || st.wall !== "school") return null;
  return api.Ue("block_lawka", 16, 18, (c) => {
    o(c, "rgba(0,0,0,0.3)", 1, 15, 14, 3);
    o(c, "#2a1e14", 0, 2, 16, 10), o(c, "#c8a870", 1, 3, 14, 6), o(c, "#3a6a4a", 1, 9, 14, 2);
    o(c, "#4a4e52", 2, 11, 2, 6), o(c, "#4a4e52", 12, 11, 2, 6), o(c, "#e8e4d8", 4, 4, 5, 3), o(c, "#3a3a6a", 10, 4, 1, 4);
  });
};
/* v1.6.1: drzwi wnętrz miasta: stalowe, malowane, z szybką zbrojoną i klamką; w kościele dębowe z okuciem */
function shDoor(c, e, z, st, tx, ty) {
  let x = tx * T, y = ty * T, R = mk(rusty(e, z)),
    col = st.wall === "school" ? "#4e6a5a" : st.wall === "tiled" ? "#7a8a94" : st.wall === "church" || st.wall === "crypt" ? "#4a3020" : st.wall === "cell" ? "#5a6066" : "#6a5a48";
  o(c, R("#2a2628"), x, y, T, T);
  o(c, R("#3a3a3e"), x + 1, y, 14, T);
  o(c, R(col), x + 2, y + 1, 12, 15), o(c, R(api.ot(col, 0.18)), x + 2, y + 1, 12, 1), o(c, R(api.ot(col, -0.25)), x + 13, y + 1, 1, 15);
  if (st.wall === "church" || st.wall === "crypt") (o(c, R("#2e1e12"), x + 7, y + 1, 1, 15), o(c, R("#6a6a70"), x + 2, y + 4, 12, 1), o(c, R("#6a6a70"), x + 2, y + 12, 12, 1));
  else (o(c, R("#1e2228"), x + 5, y + 3, 6, 5), o(c, R("#6a7a86"), x + 6, y + 4, 4, 3), o(c, R("#9aa4ac"), x + 6, y + 4, 1, 1), o(c, R("#3a3a3e"), x + 2, y + 13, 12, 2));
  o(c, R("#b8bcc0"), x + 11, y + 9, 2, 2), o(c, R("#e0e4e8"), x + 11, y + 9, 1, 1);
  rusty(e, z) && stains(c, x, y, tx, ty, z.id + 23, 3);
}
/* krata: stalowa, nożycowa (romby), kłódka; otwarta zjeżdża na bok */
function shGrate(c, e, z, st, tx, ty) {
  floor(c, e, z, st, tx, ty);
  let x = tx * T, y = ty * T, R = mk(rusty(e, z)), open = !api.Qo(e, "E");
  if (open) {
    o(c, R("#3a3a3e"), x, y, 3, T);
    for (let j = 1; j < T; j += 3) o(c, R("#8a8e94"), x, y + j, 3, 1);
    return;
  }
  o(c, "rgba(10,8,8,0.35)", x, y, T, T);
  o(c, R("#5a5e64"), x, y, T, 2), o(c, R("#5a5e64"), x, y + 14, T, 2);
  for (let i = 0; i < T; i += 4) for (let j = 2; j < 14; j += 4) (o(c, R("#8a8e94"), x + i, y + j, 1, 1), o(c, R("#8a8e94"), x + i + 1, y + j + 1, 1, 1), o(c, R("#8a8e94"), x + i + 2, y + j + 2, 1, 1), o(c, R("#6a6e74"), x + i + 3, y + j + 1, 1, 1));
  o(c, R("#9a9ea4"), x, y, 1, T), o(c, R("#9a9ea4"), x + 15, y, 1, T);
  o(c, R("#2a2a2e"), x + 6, y + 7, 5, 5), o(c, R("#c9a227"), x + 7, y + 8, 3, 3), o(c, R("#8a8e94"), x + 7, y + 5, 3, 1), o(c, R("#8a8e94"), x + 7, y + 5, 1, 3), o(c, R("#8a8e94"), x + 9, y + 5, 1, 3);
}
/* dźwignie miasta: dzwonnica (107) = lina od dzwonu; gdzie indziej = ścienny przełącznik dzwonka szkolnego w szarej skrzynce */
function shSwitch(c, e, z, st, tx, ty) {
  floor(c, e, z, st, tx, ty);
  let x = tx * T, y = ty * T, R = mk(rusty(e, z)), on = !!(e && e.f && e.f["tog:" + z.id + ":" + tx + ":" + ty]);
  if (z.id === 107) {
    o(c, "rgba(0,0,0,0.3)", x + 4, y + 13, 8, 3);
    o(c, R("#8a7a5a"), x + 7, y - 2, 2, on ? 15 : 11), o(c, R("#6a5a3e"), x + 8, y - 2, 1, on ? 15 : 11);
    o(c, R(on ? "#c8a040" : "#7a2a24"), x + 5, y + (on ? 11 : 8), 6, 3);
    o(c, R("#b8bcc0"), x + 6, y + (on ? 14 : 11), 4, 1);
    return;
  }
  o(c, "rgba(0,0,0,0.3)", x + 3, y + 13, 10, 3);
  o(c, R("#2a2a2c"), x + 3, y + 3, 10, 11), o(c, R("#8a8e90"), x + 4, y + 4, 8, 9), o(c, R("#a8acae"), x + 4, y + 4, 8, 1);
  o(c, R("#3a3a3e"), x + 7, y + (on ? 9 : 5), 2, 4), o(c, R("#1b1424"), x + 6, y + (on ? 12 : 4), 4, 2);
  o(c, on ? "#5cf28a" : "#c0392b", x + 10, y + 5, 1, 1);
  o(c, R("#b02a24"), x + 5, y + 1, 6, 3), o(c, R("#d84a40"), x + 6, y + 1, 4, 1);
}
/* v1.6.1d: śmieci na podłodze sklepu (puszki, papier, odłamki) — bez kolizji */
function debris(c, R, x, y, tx, ty) {
  let a = h3(tx, ty, 41), b = h3(ty, tx, 17);
  o(c, R("#4a4038"), x + 2 + Math.floor(a * 6), y + 9, 5, 3);
  o(c, R("#8a8a80"), x + 3 + Math.floor(a * 6), y + 9, 3, 2);
  o(c, R("#6a3a22"), x + 8 + Math.floor(b * 4), y + 11, 3, 2);
  o(c, R("#d8d0b0"), x + 1 + Math.floor(b * 8), y + 12, 4, 1);
  a > 0.4 && o(c, R("#3a3a38"), x + 11, y + 10, 3, 3);
}
api.townFloor = (c, e, z, tx, ty) => { let st = api.townInteriorStyle(z); st && floor(c, e, z, st, tx, ty); };
const FLOORISH = new Set([".", "K", "T", "C", "B", "j", "J", "A", "F", "O"]);
const prevI2 = api.i2;
api.i2 = function i2(c, e, z, x, y, r) {
  let st = api.townInteriorStyle(z);
  if (st) {
    let ch = r != null ? r : api.Pe(e, z.id, x, y);
    if (ch === "#") return wall(c, e, z, st, x, y);
    if (ch === "U") return stairs(c, e, z, st, x, y);
    if (ch === "o") return plateTile(c, e, z, st, x, y);
    if (FLOORISH.has(ch)) {
      floor(c, e, z, st, x, y);
      if (st.at && st.at[x + "," + y] === "debris") debris(c, mk(rusty(e, z)), x * T, y * T, x, y);
      return;
    }
    /* v1.6.1: drzwi, kraty, przełączniki i podłoga pod notesem zapisu w stylu SH (zamiast gryzeldowych desek, fioletowego kryształu i drewnianej dźwigni) */
    if (ch === "_") return shDoor(c, e, z, st, x, y);
    if (ch === "E") return shGrate(c, e, z, st, x, y);
    if (ch === "N") return shSwitch(c, e, z, st, x, y);
    if (ch === "H") return floor(c, e, z, st, x, y);
  }
  return prevI2(c, e, z, x, y, r);
};
const prevXh = api.xh;
api.xh = function xh(c, t, tx, ty) {
  let z = api._ixZ, st = api.townInteriorStyle(z);
  if (st) {
    let [ch, hit] = String(t).split(":"), kind = furnType(z, ch, tx, ty);
    if (kind && F[kind]) {
      let rust = rusty(api._ixE, z);
      F[kind](c, mk(rust), 4, 8);
      rust && stains(c, 4, 4, tx, ty, z.id + 17, 3);
      Number(hit) > 0 && (o(c, "rgba(10,8,8,0.55)", 6, 10, 9, 1), o(c, "rgba(10,8,8,0.55)", 12, 11, 1, 6));
      return;
    }
  }
  return prevXh(c, t, tx, ty);
};
export const drawInteriorFurn = (c, kind, rust = 0) => F[kind] && F[kind](c, mk(rust), 4, 8);
api.drawInteriorFurn = drawInteriorFurn;
