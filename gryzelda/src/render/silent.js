// @ts-nocheck
/* v1.5.6: rysunek nowości z Cichych Wzgórz: alarm aut, dzwoniące budki, ślady małych butów do urwiska,
   krew i rdzawa krata „tamtej strony”, obiekty zagadek (kasa, wniosek, zegar, drzwi), apteczka i plan,
   minimapa zależna od planu miasta, scenka z Filipem i Kamilem, wskaźnik radia. */
import { api } from "../runtime/api.js";

const T = 16;
const o = (c, col, x, y, w, h) => api.o(c, col, x, y, w, h);
const h3 = (a, b, s) => api.me(a, b, s);

/* ślady małych butów prowadzące do urwiska (Filip szedł we mgłę) */
const PRINTS = {
  77: [[20, 16], [20, 27]],
  79: [[40, 20], [43, 20]],
  80: [[30, 15], [39, 15]],
};
function prints(c, a, r) {
  let P = PRINTS[a.id];
  if (!P) return;
  let [[x0, y0], [x1, y1]] = P,
    n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2;
  for (let k = 0; k < n; k++) {
    let x = (x0 + ((x1 - x0) * k) / n) * T + 6,
      y = (y0 + ((y1 - y0) * k) / n) * T + 6,
      s = k % 2 ? 3 : -3,
      vert = x0 === x1;
    o(c, "rgba(40,36,34,0.55)", x + (vert ? s : 0), y + (vert ? 0 : s), 2, 3);
  }
}
function otherworld(c, t, a, r) {
  let x0 = Math.max(0, Math.floor((t.camX - 200) / T)),
    x1 = Math.min(a.w - 1, Math.ceil((t.camX + 200) / T)),
    y0 = Math.max(0, Math.floor((t.camY - 120) / T)),
    y1 = Math.min(a.h - 1, Math.ceil((t.camY + 120) / T));
  /* rdzawa krata na ziemi, jak podłoga z siatki */
  c.fillStyle = "rgba(20,6,4,0.16)";
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    let ch = api.Pe(t, a.id, x, y);
    if (ch !== "." && ch !== ":" && ch !== ",") continue;
    for (let k = 0; k < T; k += 4) (c.fillRect(x * T + k, y * T, 1, T), c.fillRect(x * T, y * T + k, T, 1));
    let q = h3(x, y, 61);
    if (q < 0.05) (o(c, "rgba(90,8,6,0.55)", x * T + 3, y * T + 5, 9, 5), o(c, "rgba(90,8,6,0.45)", x * T + 6, y * T + 3, 4, 9), o(c, "rgba(60,4,4,0.6)", x * T + 12, y * T + 11, 2, 2));
    else if (q < 0.08) o(c, "rgba(110,46,20,0.45)", x * T + 2, y * T + 2, 12, 12);
  }
}
const prevZD = api.zoneDraw;
api.zoneDraw = function zoneDraw(c, t, a, r) {
  prevZD && prevZD(c, t, a, r);
  if (!a.town) return;
  if (t.other) otherworld(c, t, a, r);
  a.outdoor && prints(c, a, r);
  for (let p of a.props || []) {
    let x = p.x * T,
      y = p.y * T;
    if (p.k === "phone" && Math.floor(r * 2) % 10 < 3) {
      let j = Math.floor(r * 30) % 2;
      (o(c, "#1b1424", x + 4 + j, y - 20, 8, 3), c.font = "5px monospace", (c.fillStyle = "#e8e0a0"), c.fillText("drrr", x + 1, y - 22));
    }
    let k = api.carKey ? api.carKey(p) : "";
    if (t.carAlarm && t.carAlarm[k] > t.time && Math.floor(r * 6) % 2) {
      let w = p.w * T,
        h = p.h * T;
      (o(c, "#ffb020", x - 1, y - 4, 3, 3), o(c, "#ffb020", x + w - 2, y - 4, 3, 3), o(c, "#ffb020", x - 1, y + h - 4, 3, 3), o(c, "#ffb020", x + w - 2, y + h - 4, 3, 3));
    }
  }
  if (t.cs) scene(c, t, r);
};
function scene(c, t, r) {
  let s = t.cs,
    frame = Math.floor(s.t * 8) % 4;
  if (s.fa > 0) {
    c.save();
    c.globalAlpha = s.fa;
    c.drawImage(api.Yp("filip_t", s.ffx, 0, s.t >= 2.4 ? frame : 0), Math.round(s.fx - 11), Math.round(s.fy - 24));
    c.restore();
  }
  if (s.ka > 0) {
    c.save();
    c.globalAlpha = s.ka;
    c.drawImage(api.Yp("kamil", 1, 0, frame), Math.round(s.kx - 11), Math.round(s.ky - 24));
    c.restore();
  }
}
/* rozproszona mgła nad scenką: Filip znika w niej, a nie po prostu blednie */
const prevZO = api.zoneOver;
api.zoneOver = function zoneOver(c, t, a, r) {
  prevZO && prevZO(c, t, a, r);
  if (t.cs && t.cs.t > 2.6) {
    c.fillStyle = "rgba(200,204,210,0.22)";
    for (let k = 0; k < 4; k++) (c.beginPath(), c.ellipse(t.cs.fx + 10 + k * 14, t.cs.fy - 8 + Math.sin(r + k) * 4, 26, 14, 0, 0, Math.PI * 2), c.fill());
  }
};

/* ekran: pasy kinowe w scence, wskaźnik radia */
api.screenOver = function screenOver(c, t, a, r) {
  let W = api.oe,
    H = api.de;
  if (t.cs) {
    let k = Math.min(1, t.cs.t / 0.6, Math.max(0, (8.6 - t.cs.t) / 0.6));
    (o(c, "#000", 0, 0, W, Math.round(18 * k)), o(c, "#000", 0, H - Math.round(18 * k), W, Math.round(18 * k)));
    return;
  }
  if (a && a.town && t.f && t.f.radyjko) {
    let x = 6,
      y = H - 46,
      on = !t.f.radioOff,
      k = t.radK || 0;
    (o(c, "#1b1424", x - 1, y - 1, 22, 12), o(c, "#3a3a40", x, y, 20, 10), o(c, "#8a8478", x + 2, y + 2, 7, 6), o(c, "#5a5a60", x + 14, y - 6, 1, 6));
    for (let b = 0; b < 3; b++) o(c, on && k > b / 3 ? (k > 0.66 ? "#ff4030" : "#e8c040") : "#2a2a30", x + 11 + b * 3, y + 7 - b * 2, 2, 2 + b * 2);
    if (on && k > 0)
      for (let q = 0; q < 6; q++) Math.random() < k && o(c, "rgba(220,220,220,0.8)", x + 2 + Math.floor(Math.random() * 7), y + 2 + Math.floor(Math.random() * 6), 1, 1);
    !on && o(c, "#c02a2a", x, y + 4, 20, 1);
  }
};

/* obiekty do rozmowy */
const prevXp = api.Xp;
api.Xp = function Xp(e, t) {
  if (e === "kasa_81")
    return api.Ue("o_kasa" + t, 20, 28, (n) => {
      (o(n, "rgba(0,0,0,0.28)", 3, 25, 14, 3), o(n, "#3a3a40", 2, 14, 16, 11), o(n, "#5a5a60", 3, 15, 14, 3), o(n, "#2a2a30", 4, 8, 12, 7));
      (o(n, "#1a3a1a", 5, 9, 10, 4), o(n, t ? "#5cf28a" : "#3ac26a", 6, 10, 2, 2), o(n, "#5cf28a", 9, 10, 2, 2), o(n, "#5cf28a", 12, 10, 2, 2));
      (o(n, "#e8e0d0", 14, 4, 4, 9), o(n, "#a8a090", 15, 6, 2, 1), o(n, "#a8a090", 15, 8, 2, 1));
    });
  if (e === "form_85")
    return api.Ue("o_form" + t, 20, 28, (n) => {
      (o(n, "#5a5a60", 9, 0, 2, 6), o(n, "#1b1424", 3, 5, 14, 19), o(n, "#e8e4d0", 4, 6, 12, 17), o(n, "#c02a2a", 4, 6, 12, 2));
      for (let k = 0; k < 5; k++) o(n, "#7a7468", 5, 10 + k * 3, k % 2 ? 7 : 10, 1);
      (o(n, "#2a2a6a", 13, 19, 3, 3), o(n, "#8a8478", 15, 22 + (t ? 1 : 0), 1, 4));
    });
  if (e === "zegar_88")
    return api.Ue("o_zegar" + t, 20, 28, (n) => {
      (o(n, "#5a3a20", 9, 16, 2, 10), o(n, "rgba(0,0,0,0.28)", 5, 25, 10, 3), o(n, "#1b1424", 2, 1, 16, 16), o(n, "#e8e4d0", 3, 2, 14, 14));
      (o(n, "#1b1424", 9, 3, 2, 7), o(n, "#c02a2a", 10, 8, t ? 4 : 1, t ? 1 : 4), o(n, "#1b1424", 9, 8, 2, 2));
    });
  if (typeof e === "string" && e.indexOf("drzwi_") === 0)
    return api.Ue("o_drzwi", 20, 28, (n) => {
      (o(n, "#1b1424", 2, 0, 16, 27), o(n, "#4a3020", 3, 1, 14, 26), o(n, "#5a3a28", 4, 2, 5, 11), o(n, "#5a3a28", 11, 2, 5, 11), o(n, "#5a3a28", 4, 15, 5, 10), o(n, "#5a3a28", 11, 15, 5, 10));
      (o(n, "#c9a227", 14, 14, 2, 2), o(n, "#7a1a14", 6, 6, 6, 1), o(n, "#7a1a14", 7, 7, 1, 4));
    });
  return prevXp(e, t);
};
/* NPC-obiekty nie mają dymka „!”, ich wysokość jak tabliczki */
const prevSi = api.Si;
api.Si = function Si(c, t, n, i, a) {
  let b = Math.round(Math.sin((a || 0) * 3));
  if (t === "apteczka") return (o(c, "#1b1424", n - 6, i - 5 + b, 12, 10), o(c, "#e8e8e0", n - 5, i - 4 + b, 10, 8), o(c, "#c02a2a", n - 1, i - 3 + b, 2, 6), o(c, "#c02a2a", n - 4, i - 1 + b, 8, 2));
  if (t === "plan") return (o(c, "#1b1424", n - 7, i - 5 + b, 14, 10), o(c, "#d8d0b0", n - 6, i - 4 + b, 12, 8), o(c, "#8a8478", n - 6, i - 1 + b, 12, 1), o(c, "#8a8478", n - 1, i - 4 + b, 1, 8), o(c, "#c02a2a", n + 2, i - 3 + b, 2, 2));
  return prevSi(c, t, n, i, a);
};

/* minimapa miasta: bez planu tylko mgła; z planem ulice i czerwone krzyżyki na zamkniętych drzwiach */
const prevPh = api.Ph;
api.Ph = function Ph(e, t) {
  let r = prevPh(e, t);
  if (!t || !t.town || !t.outdoor || !r || !r.mini) return r;
  let c = api.Vn(r.mini);
  if (!e.f || !e.f.planCW) {
    ((c.fillStyle = "rgba(150,154,160,0.9)"), c.fillRect(0, 0, t.w, t.h));
    for (let k = 0; k < 12; k++) o(c, "rgba(120,124,130,0.9)", Math.floor(h3(k, 1, t.id) * t.w), Math.floor(h3(k, 2, t.id) * t.h), 5, 2);
    return r;
  }
  for (let ex of t.exits) {
    let lockedQuest = ex.lock && !api.lockOk(e, ex.lock);
    if (!lockedQuest) continue;
    let x = ex.x0,
      y = ex.y0;
    (o(c, "#ff3020", x - 1, y - 1, 1, 1), o(c, "#ff3020", x + 1, y - 1, 1, 1), o(c, "#ff3020", x, y, 1, 1), o(c, "#ff3020", x - 1, y + 1, 1, 1), o(c, "#ff3020", x + 1, y + 1, 1, 1));
  }
  return r;
};

/* podpowiedź „Pomiń” rysowana po HUD-zie, na górnym pasie kinowym, żeby nic jej nie zasłaniało */
const prevRh = api.Rh;
api.Rh = function Rh(c, t, s) {
  prevRh(c, t, s);
  if (!t || !t.cs || t.cs.t <= 0.5) return;
  (c.save(), (c.font = "7px monospace"), (c.textAlign = "center"), (c.fillStyle = "rgba(0,0,0,0.6)"), c.fillRect(api.oe / 2 - 52, 3, 104, 11));
  ((c.fillStyle = "rgba(230,230,230,0.85)"), c.fillText("Pomiń: atak / spacja", api.oe / 2, 11), c.restore());
};
