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
  /* v1.5.6b: ślady donikąd rysują się na żywo: niewidzialny ktoś idzie po ścieżce, stopa lewa/prawa na zmianę
     (przesunięte w bok, palcami w stronę marszu), starsze ślady powoli bledną, a gdy ślad dochodzi „donikąd”,
     po chwili wszystko zaczyna się od nowa */
  let P = PRINTS[a.id];
  if (!P) return;
  let [[x0, y0], [x1, y1]] = P,
    len = Math.hypot(x1 - x0, y1 - y0) * T,
    ux = ((x1 - x0) * T) / (len || 1),
    uy = ((y1 - y0) * T) / (len || 1),
    STEP = 8,
    DT = 0.55,
    LIFE = 4.2,
    n = Math.max(1, Math.floor(len / STEP)),
    cyc = n * DT + LIFE + 1.2,
    t = ((r % cyc) + cyc) % cyc,
    vert = Math.abs(uy) > Math.abs(ux);
  for (let k = 0; k <= n; k++) {
    let age = t - k * DT;
    if (age < 0 || age > LIFE) continue;
    let al = 0.8 * (1 - age / LIFE) * (age < 0.12 ? age / 0.12 : 1),
      side = k % 2 ? 1 : -1,
      cx = x0 * T + 8 + ux * k * STEP - uy * side * 2.5,
      cy = y0 * T + 8 + uy * k * STEP + ux * side * 2.5,
      col = "rgba(30,22,20," + al.toFixed(3) + ")",
      X = Math.round(cx),
      Y = Math.round(cy);
    /* stopa: pięta 2×2, wąskie śródstopie, szersza przednia część 3×2 i palce — palce w stronę marszu,
       szersza strona na zewnątrz (lewa i prawa stopa są lustrzane) */
    if (vert) {
      let d = uy > 0 ? 1 : -1,
        sx = side * (uy > 0 ? -1 : 1) > 0 ? 0 : -1;
      o(c, col, X - 1, Y - 3 * d - (d < 0 ? 1 : 0), 2, 2);
      o(c, col, X + (sx ? -1 : 0), Y - d, 1, 1);
      o(c, col, X - 1 + sx, Y + (d > 0 ? 0 : -1), 3, 2);
      o(c, col, X - 1 + sx, Y + (d > 0 ? 2 : -2), 3, 1);
    } else {
      let d = ux > 0 ? 1 : -1,
        sy = side * (ux > 0 ? 1 : -1) > 0 ? 0 : -1;
      o(c, col, X - 3 * d - (d < 0 ? 1 : 0), Y - 1, 2, 2);
      o(c, col, X - d, Y + (sy ? -1 : 0), 1, 1);
      o(c, col, X + (d > 0 ? 0 : -1), Y - 1 + sy, 2, 3);
      o(c, col, X + (d > 0 ? 2 : -2), Y - 1 + sy, 1, 3);
    }
  }
}
function otherworld(c, t, a, r) {
  let x0 = Math.max(0, Math.floor((t.camX - 200) / T)),
    x1 = Math.min(a.w - 1, Math.ceil((t.camX + 200) / T)),
    y0 = Math.max(0, Math.floor((t.camY - 120) / T)),
    y1 = Math.min(a.h - 1, Math.ceil((t.camY + 120) / T));
  /* rdzawa krata na ziemi, jak podłoga z siatki */
  /* v1.5.6b: kolor kraty ustawiany przy każdym kafelku. Wcześniej fillStyle ustawiano raz przed pętlą, a plamy krwi/rdzy
     (o()) go nadpisywały — kolor kraty zależał więc od tego, od którego kafelka zaczyna się okno kamery (a ta przesuwa się,
     gdy gracz się obraca), i deseń „pojawiał się i znikał”. Teraz wygląd kafelka zależy tylko od jego położenia. */
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    let ch = api.Pe(t, a.id, x, y);
    if (ch !== "." && ch !== ":" && ch !== ",") continue;
    c.fillStyle = "rgba(20,6,4,0.16)";
    for (let k = 0; k < T; k += 4) (c.fillRect(x * T + k, y * T, 1, T), c.fillRect(x * T, y * T + k, T, 1));
    let q = h3(x, y, 61);
    if (q < 0.05) (o(c, "rgba(90,8,6,0.55)", x * T + 3, y * T + 5, 9, 5), o(c, "rgba(90,8,6,0.45)", x * T + 6, y * T + 3, 4, 9), o(c, "rgba(60,4,4,0.6)", x * T + 12, y * T + 11, 2, 2));
    else if (q < 0.08) o(c, "rgba(110,46,20,0.45)", x * T + 2, y * T + 2, 12, 12);
  }
}
/* budka: migająca świetlówka (zapalona światłem pada na brudne szyby) i dzwonienie zsynchronizowane z dźwiękiem:
   „DRRR” nad budką, fale po bokach i podskakująca słuchawka są widoczne dokładnie wtedy, gdy gra dzwonek */
function boothOverlay(c, t, p, x, y) {
  let tm = t.time || 0,
    ring = api.phoneRinging && api.phoneRinging(t),
    seed = h3(p.x, p.y, 77),
    fl = Math.sin(tm * 37 + seed * 9) + Math.sin(tm * 11.3 + seed * 3) + Math.sin(tm * 2.1 + seed),
    on = ring || fl > -0.9,
    bx = x + 1;
  if (on) {
    o(c, "#d8dcc0", bx + 2, y - 19, 10, 2);
    o(c, "rgba(200,210,170,0.16)", bx + 1, y - 16, 12, 20);
    o(c, "rgba(220,224,190,0.10)", bx - 3, y - 18, 20, 30);
    o(c, "#7ab070", bx + 3, y - 12, 4, 1);
  }
  if (!ring) return;
  let j = Math.floor(tm * 24) % 2;
  /* słuchawka podskakuje na widełkach */
  o(c, on ? "#4a5650" : "#303834", bx + 7, y - 12, 2, 5);
  o(c, "#1b1424", bx + 7, y - 13 - j, 2, 5);
  /* fale dźwięku po obu stronach dachu */
  let k = Math.floor(api.phoneRingPhase(t) * 8) % 3;
  for (let i = 0; i <= k; i++) {
    let dx = 3 + i * 3;
    (o(c, "#e8e0a0", x - dx + 1, y - 17 - i, 1, 3 + i * 2), o(c, "#e8e0a0", x + 15 + dx, y - 17 - i, 1, 3 + i * 2));
  }
  api.signBoard && api.signBoard(c, x + 8, y - 34, ["DRRR"], "#1b1424", "6px 'VT323', monospace", "#e8e0a0", 2);
}
api.boothOverlay = boothOverlay;
const prevZD = api.zoneDraw;
api.zoneDraw = function zoneDraw(c, t, a, r) {
  prevZD && prevZD(c, t, a, r);
  if (!a.town) return;
  if (t.other) otherworld(c, t, a, r);
  a.outdoor && prints(c, a, r);
  for (let p of a.props || []) {
    let x = p.x * T,
      y = p.y * T;
    if (p.k === "phone") boothOverlay(c, t, p, x, y);
    let k = api.carKey ? api.carKey(p) : "";
    if (t.carAlarm && t.carAlarm[k] > t.time && Math.floor(r * 6) % 2 && api.carLamps) {
      /* alarm: migają dokładnie dwa przednie reflektory auta (pozycja liczona z ustawienia auta) */
      for (let L of api.carLamps(p)) (o(c, "rgba(255,190,60,0.35)", L.x - 1, L.y - 1, L.w + 2, L.h + 2), o(c, "#ffc040", L.x, L.y, L.w, L.h));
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
    c.drawImage(api.Yp("filip_t", s.ffx, s.ffy || 0, s.fm ? frame : 0), Math.round(s.fx - 11), Math.round(s.fy - 24));
    c.restore();
  }
  if (s.ka > 0) {
    c.save();
    c.globalAlpha = s.ka;
    c.drawImage(api.Yp("kamil", s.kfx == null ? 1 : s.kfx, s.kfy || 0, s.km ? frame : 0), Math.round(s.kx - 11), Math.round(s.ky - 24));
    c.restore();
  }
}
/* v1.5.6d: latarnie uliczne świecą nad mgłą: miękka poświata wokół klosza i plama światła na ziemi, lekkie migotanie.
   W Innym Świecie światło jest czerwonawe i mruga mocniej. */
function lampGlow(c, t, a, r) {
  let G = c.createRadialGradient ? 1 : 0;
  for (let p of (a.props || []).concat(a.lamps || [])) {
    if (p.k !== "lamp") continue;
    let bx = p.x * T + 17,
      by = p.y * T - 28,
      fl = t.other ? (Math.sin(r * 23 + p.x) > 0.6 ? 0.35 : 1) : 0.92 + 0.08 * Math.sin(r * 7 + p.x * 3),
      col = t.other ? "255,90,60" : "255,236,170";
    c.save();
    if (G) {
      let g = c.createRadialGradient(bx, by, 1, bx, by, 30);
      g.addColorStop(0, "rgba(" + col + "," + (0.85 * fl).toFixed(3) + ")");
      g.addColorStop(1, "rgba(" + col + ",0)");
      c.fillStyle = g;
      c.fillRect(bx - 30, by - 30, 60, 60);
      let gy = p.y * T + 14,
        g2 = c.createRadialGradient(bx, gy, 2, bx, gy, 34);
      g2.addColorStop(0, "rgba(" + col + "," + (0.45 * fl).toFixed(3) + ")");
      g2.addColorStop(1, "rgba(" + col + ",0)");
      c.fillStyle = g2;
      c.beginPath();
      c.ellipse(bx, gy, 34, 16, 0, 0, Math.PI * 2);
      c.fill();
      /* snop od klosza w dół */
      c.globalAlpha = 0.2 * fl;
      c.fillStyle = "rgb(" + col + ")";
      c.beginPath();
      c.moveTo(bx - 3, by + 2);
      c.lineTo(bx + 3, by + 2);
      c.lineTo(bx + 22, gy);
      c.lineTo(bx - 22, gy);
      c.closePath();
      c.fill();
    }
    c.globalAlpha = fl;
    o(c, t.other ? "#ff8060" : "#fffbe0", bx - 3, by - 1, 6, 2);
    c.restore();
  }
}
api.lampGlow = lampGlow;
api.fogHoles = function fogHoles(t, a) {
  let h = [];
  for (let p of (a.props || []).concat(a.lamps || [])) p.k === "lamp" && h.push([p.x * T + 14, p.y * T - 6, 58, 0.9]);
  let s = t.cs;
  if (s) {
    s.fa > 0.02 && h.push([s.fx, s.fy - 10, 64, 0.95 * s.fa]);
    s.ka > 0.02 && h.push([s.kx, s.ky - 10, 54, 0.9 * s.ka]);
  }
  return h;
};
/* rozproszona mgła nad scenką: Filip znika w niej, a nie po prostu blednie */
const prevZO = api.zoneOver;
api.zoneOver = function zoneOver(c, t, a, r) {
  prevZO && prevZO(c, t, a, r);
  ((a.town && a.outdoor) || a.lamps) && lampGlow(c, t, a, r);
  if (t.cs && (t.cs.def ? t.cs.mist : t.cs.b >= 2)) {
    c.fillStyle = "rgba(200,204,210,0.22)";
    for (let k = 0; k < 4; k++) (c.beginPath(), c.ellipse(t.cs.fx + 10 + k * 14, t.cs.fy - 8 + Math.sin(r + k) * 4, 26, 14, 0, 0, Math.PI * 2), c.fill());
  }
};

/* ekran: pasy kinowe w scence, wskaźnik radia */
api.screenOver = function screenOver(c, t, a, r) {
  let W = api.oe,
    H = api.de;
  if (t.cs) {
    let k = Math.min(1, t.cs.t / 0.6, Math.max(0, ((t.cs.total || api.CS_TOTAL || 15.6) - t.cs.t) / 0.6));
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
    /* v1.5.6b: przy bliskim potworze ekran „śnieży” na brzegach jak radio (wizualny znak szumu, także przy wyciszonym telefonie) */
    if (on && k > 0.25) {
      let n = Math.round((k - 0.25) * 160);
      for (let q = 0; q < n; q++) {
        let side = q % 4,
          px = side < 2 ? Math.random() * W : side === 2 ? Math.random() * 18 : W - Math.random() * 18,
          py = side === 0 ? Math.random() * 14 : side === 1 ? H - Math.random() * 14 : Math.random() * H;
        o(c, "rgba(230,230,230," + (0.25 + 0.4 * k).toFixed(2) + ")", Math.floor(px), Math.floor(py), 1, 1);
      }
    }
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
  if (t === "rura")
    return (
      o(c, "#1b1424", n - 7, i - 3 + b, 14, 8),
      o(c, "#6a6a62", n - 6, i - 1 + b, 10, 2),
      o(c, "#9a9a92", n - 6, i - 2 + b, 10, 1),
      o(c, "#8a4a2a", n + 3, i - 2 + b, 3, 5),
      o(c, "#5a4a3a", n + 4, i + 2 + b, 2, 2)
    );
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
  /* v1.5.6f: na pionowym ekranie HUD zajmuje górny pas — podpowiedź schodzi tuż pod niego */
  let y0 = api.oe < 240 ? (api.zp || 34) + 2 : 3;
  (c.save(), (c.font = "9px 'VT323', monospace"), (c.textAlign = "center"), (c.fillStyle = "rgba(0,0,0,0.6)"), c.fillRect(api.oe / 2 - 74, y0, 148, 11));
  ((c.fillStyle = "rgba(230,230,230,0.85)"), c.fillText("Dalej: atak / spacja · Pomiń: unik", api.oe / 2, y0 + 8), c.restore());
};

/* v1.5.6b: wycięte ikony przedmiotów. Większość ikon (klucz, kawa, notatki, przedmioty zadań…) rysowała najpierw
   pełny ciemny prostokąt (#1b1424) jako „obrys”, a na nim przedmiot — w grze wyglądało to jak czarne tło.
   api.SiCut rysuje ikonę na osobnym płótnie i usuwa ciemne piksele tła połączone z zewnętrzem ikony,
   zostawiając tylko 1-pikselowy obrys dookoła kształtu (ciemne detale w środku przedmiotu zostają). */
const CUT = 48,
  cutCache = new Map();
let cutCv = null,
  cutCtx = null;
function cutOut(d) {
  let N = CUT,
    isInk = (i) => d[i * 4 + 3] > 0 && d[i * 4] < 60 && d[i * 4 + 1] < 50 && d[i * 4 + 2] < 70 && Math.abs(d[i * 4] - 27) < 30,
    isCol = (i) => d[i * 4 + 3] > 0 && !isInk(i),
    out = new Uint8Array(N * N),
    st = [];
  for (let k = 0; k < N; k++) for (let i of [k, (N - 1) * N + k, k * N, k * N + N - 1]) out[i] || ((out[i] = 1), st.push(i));
  while (st.length) {
    let i = st.pop(),
      x = i % N,
      y = (i / N) | 0;
    for (let [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      let X = x + dx,
        Y = y + dy;
      if (X < 0 || Y < 0 || X >= N || Y >= N) continue;
      let j = Y * N + X;
      if (out[j] || isCol(j)) continue;
      ((out[j] = 1), st.push(j));
    }
  }
  let removed = 0;
  for (let i = 0; i < N * N; i++) {
    if (!out[i] || !isInk(i)) continue;
    let x = i % N,
      y = (i / N) | 0,
      edge = !1;
    for (let dy = -1; dy <= 1 && !edge; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        let X = x + dx,
          Y = y + dy;
        if (X >= 0 && Y >= 0 && X < N && Y < N && isCol(Y * N + X)) {
          edge = !0;
          break;
        }
      }
    edge || ((d[i * 4 + 3] = 0), removed++);
  }
  return removed;
}
api.iconCutOut = cutOut;
api.SiCut = function SiCut(c, t, n, i, a) {
  if (!cutCv) {
    cutCv = document.createElement("canvas");
    cutCv.width = cutCv.height = CUT;
    cutCtx = cutCv.getContext("2d");
  }
  let g = cutCtx;
  (g.setTransform(1, 0, 0, 1, 0, 0), (g.globalAlpha = 1), g.clearRect(0, 0, CUT, CUT));
  api.Si(g, t, CUT / 2, CUT / 2, a);
  let im = g.getImageData(0, 0, CUT, CUT),
    d = im.data,
    h = 2166136261,
    u = new Uint32Array(d.buffer, d.byteOffset, d.length >> 2);
  for (let k = 0; k < u.length; k++) u[k] && (h = Math.imul(h ^ u[k] ^ k, 16777619));
  let key = t + "|" + (h >>> 0),
    cv = cutCache.get(key);
  if (!cv) {
    cutOut(d);
    cv = document.createElement("canvas");
    cv.width = cv.height = CUT;
    cv.getContext("2d").putImageData(im, 0, 0);
    cutCache.size > 400 && cutCache.clear();
    cutCache.set(key, cv);
  }
  c.drawImage(cv, Math.round(n) - CUT / 2, Math.round(i) - CUT / 2);
};
