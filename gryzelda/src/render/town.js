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
    let tw = Math.min(w - 4, b.sign.length * 4 + 6);
    o(c, "#1b1424", cx - (tw >> 1) - 1, dy - 12, tw + 2, 9);
    o(c, rustify(s.sign, e), cx - (tw >> 1), dy - 11, tw, 7);
    c.font = "6px monospace";
    c.textAlign = "center";
    c.textBaseline = "top";
    c.fillStyle = "#1b1424";
    c.fillText(b.sign, cx, dy - 11);
    c.textAlign = "left";
    c.textBaseline = "alphabetic";
  }
  if (b.style === "szpital") (o(c, "#f0f0f0", cx - 4, y - 8, 8, 8), o(c, "#c02a2a", cx - 1, y - 7, 2, 6), o(c, "#c02a2a", cx - 3, y - 5, 6, 2));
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
/* v1.5.6: auta w czterech ustawieniach (bokiem w prawo/lewo, przodem, tyłem) + przechylone wraki.
   Stan rozbicia z zapisu: e.f["car:z:x:y"] (1 = wgniecione, 2 = rozbite i ograbione). */
api.carKey = (p) => "car:" + p.z + ":" + p.x + ":" + p.y;
api.carHits = (e, p) => (e && e.f && p ? e.f[api.carKey(p)] || 0 : 0);
function glass(c, x, y, w, h, hits) {
  o(c, "#2a3038", x, y, w, h);
  if (hits >= 2) {
    o(c, "#14161a", x, y, w, h);
    o(c, "#c8d8e0", x, y + h - 1, w, 1);
    o(c, "#a8c0cc", x + 1, y, 1, 2);
    w > 4 && o(c, "#a8c0cc", x + w - 2, y + 1, 1, 2);
  } else if (hits === 1) (o(c, "#8aa0aa", x + 1, y + 1, 1, 1), o(c, "#8aa0aa", x + 2, y + 2, 1, 1), o(c, "#8aa0aa", x + 3, y + 1, 1, 1));
  else o(c, "#4a5866", x + 1, y + 1, 2, 1);
}
function carSide(c, col, hits, kind, rust) {
  /* bokiem, przód w prawo; płótno 34×22, auto od x=1, dach od y=4 */
  let dk = api.ot(col, -0.3),
    lt = api.ot(col, 0.15);
  o(c, "rgba(0,0,0,0.3)", 2, 18, 31, 4);
  o(c, "#1b1424", 5, 15, 7, 6);
  o(c, "#1b1424", 23, 15, 7, 6);
  o(c, "#5a5a60", 7, 17, 3, 2);
  o(c, "#5a5a60", 25, 17, 3, 2);
  if (kind === "ambulance") {
    o(c, dk, 1, 3, 32, 15);
    o(c, col, 2, 3, 30, 13);
    o(c, "#c02a2a", 2, 10, 30, 2);
    o(c, "#c02a2a", 9, 5, 2, 5);
    o(c, "#c02a2a", 7, 6, 6, 2);
    glass(c, 25, 4, 6, 5, hits);
    o(c, "#e8e0a0", 31, 12, 2, 2);
    o(c, "#d82a2a", 14, 1, 4, 2);
  } else {
    o(c, dk, 1, 9, 32, 9);
    o(c, col, 2, 9, 30, 7);
    o(c, lt, 8, 3, 17, 7);
    o(c, api.ot(col, 0.3), 8, 3, 17, 1);
    glass(c, 10, 4, 6, 5, hits);
    glass(c, 17, 4, 6, 5, hits);
    o(c, dk, 16, 10, 1, 6);
    o(c, "#e8e0a0", 31, 11, 2, 2);
    o(c, "#8a2a2a", 1, 11, 1, 2);
    if (kind === "police") (o(c, "#2a3a6a", 2, 13, 30, 2), o(c, "#2a5ad8", 13, 1, 4, 2), o(c, "#d82a2a", 17, 1, 4, 2));
  }
  if (rust) (o(c, "rgba(90,40,20,0.6)", 6, 11, 7, 3), o(c, "rgba(90,40,20,0.5)", 22, 13, 5, 2));
  if (hits >= 1) (o(c, dk, 26, 9, 5, 3), o(c, "#1b1424", 27, 10, 3, 1));
  if (hits >= 2) {
    o(c, api.ot(col, -0.45), 3, 12, 9, 3);
    o(c, "#1b1424", 30, 11, 3, 2);
    o(c, "#1b1424", 12, 15, 5, 1);
    o(c, "#c8d8e0", 13, 19, 1, 1);
    o(c, "#c8d8e0", 18, 20, 1, 1);
    o(c, "#a8c0cc", 21, 19, 1, 1);
  }
}
function carTop(c, col, hits, kind, rust) {
  /* przodem do dołu ekranu; płótno 18×36 (auto 16×32 od y=2) */
  let dk = api.ot(col, -0.3);
  o(c, "rgba(0,0,0,0.3)", 2, 4, 15, 32);
  o(c, "#1b1424", 0, 7, 2, 6);
  o(c, "#1b1424", 15, 7, 2, 6);
  o(c, "#1b1424", 0, 24, 2, 6);
  o(c, "#1b1424", 15, 24, 2, 6);
  o(c, dk, 1, 2, 15, 32);
  o(c, col, 2, 3, 13, 30);
  o(c, api.ot(col, 0.2), 3, 11, 11, 10);
  glass(c, 3, 21, 11, 5, hits);
  glass(c, 3, 8, 11, 3, hits);
  o(c, "#e8e0a0", 3, 31, 3, 2);
  o(c, "#e8e0a0", 11, 31, 3, 2);
  o(c, "#8a2a2a", 3, 3, 3, 1);
  o(c, "#8a2a2a", 11, 3, 3, 1);
  if (kind === "police") (o(c, "#2a5ad8", 4, 15, 4, 2), o(c, "#d82a2a", 9, 15, 4, 2));
  if (kind === "ambulance") (o(c, "#c02a2a", 7, 12, 3, 8), o(c, "#c02a2a", 5, 15, 7, 2));
  if (rust) o(c, "rgba(90,40,20,0.6)", 4, 4, 6, 4);
  if (hits >= 1) (o(c, dk, 10, 28, 4, 3), o(c, "#1b1424", 11, 29, 2, 1));
  if (hits >= 2) (o(c, "#1b1424", 2, 31, 5, 2), o(c, api.ot(col, -0.45), 3, 13, 4, 6), o(c, "#c8d8e0", 1, 27, 1, 1), o(c, "#a8c0cc", 16, 18, 1, 1));
}
function carSprite(p, e) {
  let hits = Math.min(2, api.carHits(e, p)),
    other = e && e.other ? 1 : 0,
    col = rustify(p.k === "police" ? "#e8e8ec" : p.k === "ambulance" ? "#d8d8d0" : p.col || "#6a6a6a", e),
    d = p.dir || (p.vert ? "u" : "r"),
    vert = d === "u" || d === "d",
    key = "car_" + p.k + col + d + hits + other + (p.wreck ? "w" : "");
  if (vert) {
    let base = api.Ue(key + "_b", 18, 36, (c) => carTop(c, col, hits, p.k, p.wreck));
    if (d === "d") return base;
    return api.Ue(key, 18, 36, (c) => {
      c.save();
      c.translate(0, 36);
      c.scale(1, -1);
      c.drawImage(base, 0, 0);
      c.restore();
      /* tył auta: czerwone światła na dole, cień pod spodem */
      o(c, "#c02a2a", 3, 31, 3, 2);
      o(c, "#c02a2a", 11, 31, 3, 2);
      o(c, "rgba(0,0,0,0.3)", 2, 34, 14, 2);
    });
  }
  let base = api.Ue(key + "_b", 34, 22, (c) => carSide(c, col, hits, p.k, p.wreck));
  if (d === "r") return base;
  return api.Ue(key, 34, 22, (c) => {
    c.save();
    c.translate(34, 0);
    c.scale(-1, 1);
    c.drawImage(base, 0, 0);
    c.restore();
  });
}
function car(c, p, e) {
  let x = p.x * T,
    y = p.y * T,
    cv = carSprite(p, e),
    d = p.dir || (p.vert ? "u" : "r"),
    vert = d === "u" || d === "d";
  if (vert) return c.drawImage(cv, x - 1, y - 4);
  if (!p.tilt) return c.drawImage(cv, x - 1, y - 6);
  /* przechylony wrak: kolumny po 2 px przesunięte schodkowo (wygląda jak auto wjechane krzywo) */
  for (let sx = 0; sx < 34; sx += 2) {
    let dy = Math.round(((sx - 17) * p.tilt) / 8);
    c.drawImage(cv, sx, 0, 2, 22, x - 1 + sx, y - 6 + dy, 2, 22);
  }
}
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
    case "pylon":
      o(c, "#5a5a60", x + 7, y - 6, 2, 22);
      o(c, "#1b1424", x, y - 22, 16, 16);
      o(c, "#d8c040", x + 1, y - 21, 14, 14);
      c.font = "5px monospace";
      c.fillStyle = "#1b1424";
      c.fillText("NIE", x + 3, y - 15);
      c.fillText("MA", x + 4, y - 9);
      return;
    case "welcome":
      o(c, "#5a4a3a", x + 4, y + 2, 2, 12);
      o(c, "#5a4a3a", x + 42, y + 2, 2, 12);
      o(c, "#1b1424", x, y - 10, 48, 13);
      o(c, rustify("#3a6a4a", e), x + 1, y - 9, 46, 11);
      c.font = "5px monospace";
      c.fillStyle = "#e8e8d8";
      c.fillText("WITAMY W", x + 13, y - 4);
      c.fillText("CICHYCH WZGÓRZACH", x + 2, y + 1);
      return;
    case "barrier":
      for (let k = 0; k < 4; k++) o(c, k % 2 ? "#e8e8e0" : "#c02a2a", x + k * 4, y + 4, 4, 4);
      o(c, "#3a3a40", x + 1, y + 8, 2, 7);
      o(c, "#3a3a40", x + 13, y + 8, 2, 7);
      return;
    case "phone":
      o(c, "#1b1424", x + 2, y - 14, 12, 28);
      o(c, rustify("#c8b040", e), x + 3, y - 13, 10, 26);
      o(c, "#2a3038", x + 5, y - 9, 6, 10);
      return;
    case "bench":
      o(c, "#5a3a20", x + 1, y + 4, 30, 3);
      o(c, "#7a5230", x + 1, y + 1, 30, 3);
      o(c, "#3a3a40", x + 3, y + 7, 2, 6);
      o(c, "#3a3a40", x + 27, y + 7, 2, 6);
      return;
    case "lamp":
      o(c, "#3a3a40", x + 7, y - 18, 2, 32);
      o(c, "#3a3a40", x + 7, y - 18, 7, 2);
      o(c, "#e8e0a0", x + 12, y - 16, 3, 2);
      o(c, "rgba(0,0,0,0.25)", x + 4, y + 12, 8, 3);
      return;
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
      o(c, "#1b1424", x + 2, y - 6, 12, 8);
      o(c, rustify("#3a5a8a", e), x + 3, y - 5, 10, 6);
      c.font = "4px monospace";
      c.fillStyle = "#e8e8e0";
      c.fillText("GODA", x + 3, y - 1);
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

/* ---------- wrappery rysowania warstwy ---------- */
function wrapLayer() {
  if (api.jh.townWrapped) return;
  const baseJh = api.jh;
  api.jh = function jh(e, t) {
    let n = baseJh(e, t);
    if (!t.town) return n;
    let propAt = new Set();
    for (let p of t.props || []) for (let yy = p.y; yy < p.y + p.h; yy++) for (let xx = p.x; xx < p.x + p.w; xx++) propAt.add(xx + "," + yy);
    n = n.filter((q) => !(q.kind.indexOf("furn:B") === 0 && propAt.has(q.tx + "," + q.ty)));
    for (let q of n) if (q.kind === "h") { let b = t.bld[q.tx + "," + q.ty]; b && ((q.y = q.ty * T - 22), (q.h = b.h * T + 30), (q.x = q.tx * T - 6), (q.w = b.w * T + (b.style === "stacja" ? 76 : 12)), (q.base = (q.ty + b.h - 1) * T + 10)); }
    for (let p of t.props || [])
      n.push({ x: p.x * T - 4, y: p.y * T - 26, w: p.w * T + 8, h: p.h * T + 30, base: (p.y + p.h - 1) * T + 12, kind: "lm", tx: p.x, ty: p.y, lm: { townProp: p } });
    return n;
  };
  api.jh.townWrapped = !0;
  const baseSh = api.Sh;
  api.Sh = function Sh(c, lm) {
    if (lm && lm.townProp) return drawProp(c, lm.townProp, api._lastE);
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
    c.font = "5px monospace";
    c.fillStyle = "#1b1424";
    c.fillText("LINIA 0", x + 6, y + 15);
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
      y = a.light.y * T + 4,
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
