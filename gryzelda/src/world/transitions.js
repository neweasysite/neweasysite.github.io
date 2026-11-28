// @ts-nocheck
/* v1.5.4: spójność przejść między planszami.
   1) wyjście przy danej części krawędzi = wejście przy tej samej części krawędzi nowej planszy (ułamek długości krawędzi),
   2) schody prowadzą na schody, drzwi na drzwi, a szerokość wyjścia (1 kafel) = szerokość wejścia,
   3) drogi, które kończyły się w niczym przy krawędzi, prowadzą do nowych miejsc (strefy 72–76).
   Sprawdza narzedzia/auditL.mjs (pozycje), auditW.mjs (szerokość, środek, drogi). */
import { api } from "../runtime/api.js";

const WALL = "#t";
const rect = (z, x0, y0, x1, y1, c) => {
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (z.t[y] && z.t[y][x] !== void 0) z.t[y][x] = c;
};
const set = (z, x, y, c) => {
  if (z.t[y] && z.t[y][x] !== void 0) z.t[y][x] = c;
};
const edgeOf = (Z, e) =>
  e.x0 <= 0 && e.x1 <= 0 ? "W" : e.x1 >= Z.w - 1 && e.x0 >= Z.w - 1 ? "E" : e.y0 <= 0 && e.y1 <= 0 ? "N" : e.y1 >= Z.h - 1 && e.y0 >= Z.h - 1 ? "S" : "in";
const XY = (Z, k, a, d) => (k === "N" ? [a, d] : k === "S" ? [a, Z.h - 1 - d] : k === "W" ? [d, a] : [Z.w - 1 - d, a]);
const get = (Z, k, a, d) => {
  let [x, y] = XY(Z, k, a, d);
  return Z.t[y] && Z.t[y][x];
};
const put = (Z, k, a, d, c) => {
  let [x, y] = XY(Z, k, a, d);
  Z.t[y] && Z.t[y][x] !== void 0 && (Z.t[y][x] = c);
};
const alongRange = (k, e) => (k === "N" || k === "S" ? [e.x0, e.x1] : [e.y0, e.y1]);
const setRect = (Z, k, e, n0, w) => {
  if (k === "N" || k === "S") ((e.x0 = n0), (e.x1 = n0 + w - 1), (e.y0 = e.y1 = k === "N" ? 0 : Z.h - 1));
  else ((e.y0 = n0), (e.y1 = n0 + w - 1), (e.x0 = e.x1 = k === "W" ? 0 : Z.w - 1));
};
const gapDepth = (Z, k, nb) => {
  let D = 0;
  while (D < 4 && WALL.includes(get(Z, k, nb, D))) D++;
  return Math.max(1, D);
};

/* Przesuwa wyjście krawędziowe wzdłuż krawędzi: zamyka stary wyłom, otwiera nowy, w plenerze dokłada drogę. */
function moveEdgeExit(zid, to, n0) {
  let Z = api.qe[zid],
    e = Z.exits.find((x) => x.to === to && edgeOf(Z, x) !== "in");
  if (!e) return;
  let k = edgeOf(Z, e),
    [o0, o1] = alongRange(k, e),
    w = o1 - o0 + 1,
    nb = o0 - 1 >= 0 ? o0 - 1 : o1 + 1,
    D = gapDepth(Z, k, nb),
    gap = [],
    wall = [];
  for (let d = 0; d < D; d++) (gap.push(get(Z, k, o0, d)), wall.push(get(Z, k, nb, d)));
  for (let a = o0; a <= o1; a++) for (let d = 0; d < D; d++) put(Z, k, a, d, wall[d]);
  for (let a = n0; a < n0 + w; a++) for (let d = 0; d < D; d++) put(Z, k, a, d, gap[d]);
  let road = gap.includes(":");
  for (let a = n0; a < n0 + w; a++)
    for (let d = D; d <= D + 1; d++) {
      let c = get(Z, k, a, d);
      if (c === "#" || c === "t" || c === "b" || c === "r" || c === ",") put(Z, k, a, d, road ? ":" : ".");
      else if (road && c === ".") put(Z, k, a, d, ":");
    }
  if (road) {
    let lo = Math.min(o0, n0),
      hi = Math.max(o1, n0 + w - 1);
    for (let a = lo; a <= hi; a++)
      for (let d = D; d <= D + 1; d++) {
        let c = get(Z, k, a, d);
        ".,btr".includes(c) && put(Z, k, a, d, ":");
      }
  }
  setRect(Z, k, e, n0, w);
}

/* Zwęża wyjście krawędziowe do jednego kafla (drzwi), reszta wyłomu wraca do muru. */
function narrowExit(zid, to) {
  let Z = api.qe[zid],
    e = Z.exits.find((x) => x.to === to && edgeOf(Z, x) !== "in");
  if (!e) return;
  let k = edgeOf(Z, e),
    [o0, o1] = alongRange(k, e);
  if (o1 === o0) return;
  let keep = o0 + Math.floor((o1 - o0) / 2),
    nb = o0 - 1 >= 0 ? o0 - 1 : o1 + 1,
    D = gapDepth(Z, k, nb);
  for (let a = o0; a <= o1; a++) if (a !== keep) for (let d = 0; d < D; d++) put(Z, k, a, d, get(Z, k, nb, d));
  setRect(Z, k, e, keep, 1);
}

const classOf = (Z, e) => {
  let s = "";
  for (let y = e.y0; y <= e.y1; y++) for (let x = e.x0; x <= e.x1; x++) s += Z.t[y][x];
  return /[UY]/.test(s) ? "schody" : /[d_]/.test(s) ? "drzwi" : /V/.test(s) ? "portal" : "krawedz";
};
const dist = (e, x, y) => Math.max(0, e.x0 - x, x - e.x1) + Math.max(0, e.y0 - y, y - e.y1);
const partner = (A, e) => {
  let B = api.qe[e.to],
    rets = B ? B.exits.filter((r) => r.to === A.id) : [];
  return rets.length ? rets.reduce((a, b) => (dist(b, e.tx, e.ty) < dist(a, e.tx, e.ty) ? b : a)) : null;
};

/* Wszystkie wyjścia, których szerokość się nie zgadza z wejściem powrotnym: szerszy staje się jednym kaflem (drzwi). */
function unifyWidths() {
  for (let A of api.qe) {
    if (!A) continue;
    for (let e of A.exits) {
      let B = api.qe[e.to],
        r = partner(A, e);
      if (!r) continue;
      let wa = Math.max(e.x1 - e.x0, e.y1 - e.y0) + 1,
        wb = Math.max(r.x1 - r.x0, r.y1 - r.y0) + 1;
      if (wa === wb) continue;
      if (wa > wb && edgeOf(A, e) !== "in") narrowExit(A.id, B.id);
      else if (wb > wa && edgeOf(B, r) !== "in") narrowExit(B.id, A.id);
    }
  }
}

/* Schody ↔ schody, drzwi ↔ drzwi po obu stronach przejścia. */
function unifyMarkers() {
  for (let pass = 0; pass < 3; pass++)
    for (let A of api.qe) {
      if (!A) continue;
      for (let e of A.exits) {
        let B = api.qe[e.to],
          r = partner(A, e);
        if (!r) continue;
        let ca = classOf(A, e),
          cb = classOf(B, r);
        if (ca === cb || ca === "portal" || cb === "portal") continue;
        let c = ca === "schody" ? "U" : ca === "drzwi" && cb === "krawedz" ? "_" : null;
        c && rect(B, r.x0, r.y0, r.x1, r.y1, c);
      }
    }
}

/* ---------- nowe miejsca na końcach dróg (strefy 72–76) ---------- */

const hash = (e, t, n = 0) => {
  let i = (e * 374761393 + t * 668265263 + n * 1442695041) | 0;
  return ((i = Math.imul(i ^ (i >>> 13), 1274126177)), ((i ^ (i >>> 16)) >>> 0) / 4294967296);
};
function outdoor(id, name, w, h, theme) {
  let z = api.be(id, name, w, h, "t", theme);
  rect(z, 1, 1, w - 2, h - 2, ".");
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      let r = hash(x, y, id);
      r < 0.035 ? set(z, x, y, "t") : r < 0.09 ? set(z, x, y, ",") : r < 0.105 ? set(z, x, y, "b") : r < 0.115 && set(z, x, y, "r");
    }
  return z;
}
/* wianuszek krzaków wokół skrzyni: trzeba go przeciąć */
function bushRing(z, cx, cy) {
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy) set(z, cx + dx, cy + dy, "b");
  set(z, cx, cy, ".");
}
function clear(z, x0, y0, x1, y1) {
  rect(z, x0, y0, x1, y1, ".");
}

const NPCS = {
  eugeniusz: {
    name: "Kierowca Eugeniusz",
    look: { body: "#2f6f8f", head: "#e8b890", hair: "#4a3a2a", style: 0, extra: "clock", legs: "#23334a" },
    speed: 1,
    line: "Linia zero. Odjazd: kiedyś.",
    lines: [
      "Kierowca Eugeniusz. Linia zero, trasa: stąd donikąd i z powrotem. Odjazd o 7:15. Którego dnia, to tajemnica przewoźnika.",
      "Rozkład wisi na słupku. Ktoś go przykleił do góry nogami w 1998 i od tamtej pory autobus przyjeżdża do góry nogami. Jeszcze nikt tego nie sprawdził.",
      "Autobus miał być jeszcze w tym tygodniu. Nie napisałem którym. Zawsze zostawiam sobie furtkę.",
      "Za wiatą, w krzakach, ktoś zostawił kufer. Mówią, że bagaż zgubiony. Ja uważam, że porzucony z premedytacją.",
    ],
  },
  danuta: {
    name: "Pani Danuta",
    look: { body: "#9a4a7a", head: "#f1c7a0", hair: "#c8c8d0", style: 1, extra: "folder", legs: "#3a2a3a" },
    speed: 1,
    line: "Zgubione, nieodebrane, nieważne.",
    lines: [
      "Pani Danuta, Polana Zgubionych Rzeczy. Co tu leży, to ktoś zgubił. A kto zgubił, ten zwykle nie wraca. Mam sto czterdzieści siedem rękawiczek i ani jednej pary.",
      "Można tu zgłosić zgubę. Wystarczy złożyć wniosek w trzech egzemplarzach, najlepiej zgubiony poprzedniego dnia.",
      "Dwie osoby zgubiły tu kiedyś siebie. Jedna się znalazła, a druga złożyła reklamację. Dział Reklamacji ją odrzucił, ale też zniknął.",
      "W krzakach pod drzewem leży skrzynia. Jest czyjaś, ale nikt się nie zgłosił, więc jest niczyja, czyli twoja. Tak działa prawo zguby.",
    ],
  },
  dobromir: {
    name: "Skupowy Dobromir",
    look: { body: "#6a6a3a", head: "#e8c8a8", hair: "#8a8a8a", style: 0, extra: "beard", legs: "#3a3a22" },
    speed: 1,
    line: "Skupuję wszystko. Płacę niczym.",
    lines: [
      "Dobromir. Skup makulatury, złomu i wniosków, które zostały odrzucone. Płacę po kilogramie, bo grosz za gram to już nie te czasy.",
      "Przynosili mi tu całe stosy zgłoszeń w sprawie stosów zgłoszeń. Z samego papieru zbudowałem ławkę. Nikt na niej nie siada, bo się boi, że zostanie rozpatrzony.",
      "Skrzynia za składem to nie moja. Ale też nie niczyja. W sumie niczyja jest moja, więc weź sobie, ja i tak nie umiem jej zważyć.",
    ],
  },
  latarnik: {
    name: "Latarnik Lech",
    look: { body: "#3a5a8a", head: "#e8b890", hair: "#d0d0d0", style: 2, extra: "beard", legs: "#23334a" },
    speed: 1,
    line: "Światło jest. Statki nie.",
    lines: [
      "Latarnik Lech. Świecę ostrzegawczo przed zgłoszeniami, których termin już minął. Statek to by się tu przydał, ale zgłoszenie utknęło.",
      "Latarnia ma 147 stopni i ani jednej kondygnacji. Na szczycie jest tylko żarówka i kartka „wymienić do końca kwartału”. Który to kwartał, nie napisali.",
      "Za stawem leży skrzynia z poprzedniej zmiany. Ostatni latarnik zostawił ją tu na wypadek, gdyby światło zgasło. Zgasło w 2003, ale nikt nie zauważył.",
    ],
  },
  irena: {
    name: "Ogrodniczka Irena",
    look: { body: "#4a8a4a", head: "#f1c7a0", hair: "#7a5a3a", style: 1, extra: "straw", legs: "#3a4a2a" },
    speed: 1,
    line: "Plewię. Nie tylko chwasty.",
    lines: [
      "Ogrodniczka Irena. Hoduję tu wszystko, co przetrwało sezon bez zgłoszeń. Na przykład pietruszkę. I cierpliwość.",
      "Sekretny Ogród to był mój pomysł. Miał być sekretny, ale ktoś postawił tabliczkę. Zgadnij kto. Pani Zgubiona go znalazła.",
      "Skrzynia w zaroślach to moja. Siedzą w niej nasiona, ale wyrósł ktoś, kto zostawił tam kilka groszy. Bierz, grosze nie kiełkują.",
    ],
  },
};
function registerNpc(id) {
  let d = NPCS[id];
  api.bp[id] = d.lines.slice();
  api.Zn[id] = d.name;
  api.Is[id] = d.look;
  api.ep && (api.ep[id] = d.speed);
  api.NPC_LINE && (api.NPC_LINE[id] = d.line);
}
const CHESTS = {
  przystanek: { c: 70, msg: "Kufer pod wiatą. W środku zapomniana paczka i bilet miesięczny na linię, która nie kursuje." },
  zguby: { c: 60, pts: 1, msg: "Skrzynia Zguby. W środku para rękawiczek (obie lewe) i sporo groszy po kimś, kto się nie zgłosił." },
  makulatura: { c: 80, msg: "Skrzynia za składem. Pod stosem odrzuconych wniosków leży worek groszy. Zważony. Dobromir nie chciał." },
  latarnia: { c: 100, pts: 1, msg: "Skrzynia latarnika. Latarka bez baterii, zapas groszy i kartka: „w razie potrzeby świecić”." },
  altana: { c: 90, pts: 1, msg: "Skrzynia w zaroślach. Nasiona pietruszki, sekator i pęk groszy, które Irena nazywa „ziemskimi plonami”." },
};

function build72() {
  let z = outdoor(72, "Przystanek Donikąd", 24, 16, "grass");
  rect(z, 18, 0, 19, 8, ":");
  rect(z, 8, 8, 19, 9, ":");
  clear(z, 2, 3, 9, 8);
  rect(z, 3, 4, 8, 6, "B");
  clear(z, 20, 11, 22, 14);
  bushRing(z, 21, 13);
  clear(z, 8, 10, 11, 12);
  z.npcs = [{ id: "eugeniusz", tx: 9, ty: 11 }];
  z.chests = [{ id: "przystanek", tx: 21, ty: 13 }];
  z.spawns = [["slime", 14, 12], ["slime", 5, 11]];
  z.exits = [{ x0: 18, y0: 0, x1: 19, y1: 0, to: 0, tx: 37, ty: 29 }];
  return z;
}
function build73() {
  let z = outdoor(73, "Polana Zgubionych Rzeczy", 22, 16, "grass");
  rect(z, 15, 0, 16, 9, ":");
  rect(z, 6, 9, 16, 10, ":");
  clear(z, 5, 11, 11, 13);
  clear(z, 2, 2, 5, 5);
  bushRing(z, 3, 3);
  z.npcs = [{ id: "danuta", tx: 8, ty: 12 }];
  z.chests = [{ id: "zguby", tx: 3, ty: 3 }];
  z.spawns = [["slime", 13, 12], ["rat", 18, 6]];
  z.exits = [{ x0: 15, y0: 0, x1: 16, y1: 0, to: 1, tx: 46, ty: 29 }];
  return z;
}
function build74() {
  let z = outdoor(74, "Skup Makulatury", 22, 14, "grass");
  rect(z, 17, 0, 18, 6, ":");
  rect(z, 9, 6, 18, 9, ":");
  clear(z, 2, 1, 9, 5);
  rect(z, 3, 2, 8, 4, "B");
  clear(z, 2, 9, 6, 12);
  bushRing(z, 4, 11);
  clear(z, 9, 10, 18, 12);
  z.npcs = [{ id: "dobromir", tx: 12, ty: 7 }];
  z.chests = [{ id: "makulatura", tx: 4, ty: 11 }];
  z.spawns = [["rat", 15, 11], ["slime", 11, 11]];
  z.exits = [{ x0: 17, y0: 0, x1: 18, y1: 0, to: 38, tx: 33, ty: 26 }];
  return z;
}
function build75() {
  let z = outdoor(75, "Latarnia Opóźnień", 22, 14, "swamp");
  rect(z, 0, 6, 12, 7, ":");
  clear(z, 12, 2, 18, 5);
  rect(z, 14, 2, 16, 4, "M");
  rect(z, 12, 9, 19, 12, "w");
  clear(z, 2, 9, 5, 12);
  bushRing(z, 3, 11);
  z.npcs = [{ id: "latarnik", tx: 12, ty: 5 }];
  z.chests = [{ id: "latarnia", tx: 3, ty: 11 }];
  z.spawns = [["slime", 8, 4], ["bat", 9, 10]];
  z.exits = [{ x0: 0, y0: 6, x1: 0, y1: 7, to: 60, tx: 29, ty: 9 }];
  return z;
}
function build76() {
  let z = outdoor(76, "Altana Ogrodniczki", 22, 14, "garden");
  clear(z, 5, 3, 16, 10);
  rect(z, 6, 4, 15, 5, ":");
  rect(z, 6, 8, 15, 9, ":");
  rect(z, 6, 4, 7, 9, ":");
  rect(z, 14, 4, 15, 9, ":");
  rect(z, 10, 10, 11, 13, ":");
  clear(z, 17, 1, 20, 5);
  bushRing(z, 19, 3);
  z.npcs = [{ id: "irena", tx: 9, ty: 6 }];
  z.chests = [{ id: "altana", tx: 19, ty: 3 }];
  z.spawns = [["slime", 14, 12]];
  z.exits = [{ x0: 10, y0: 13, x1: 11, y1: 13, to: 3, tx: 24, ty: 3 }];
  return z;
}

/* wydłużenie drogi do krawędzi i otwarcie przejścia na starej planszy */
function openRoadEnd(zid, newId, k, a0, roadFrom) {
  let Z = api.qe[zid],
    w = 2,
    D = 1;
  // wyłom w murze (1–2 kafle głębokości) + droga od końca starej drogi do wyłomu
  for (let a = a0; a < a0 + w; a++) {
    let d = 0;
    while (d < 4 && WALL.includes(get(Z, k, a, d))) (put(Z, k, a, d, ":"), d++);
    D = Math.max(D, d);
  }
  for (let a = a0; a < a0 + w; a++) {
    for (let d = D; d <= 18 && get(Z, k, a, d) !== ":" && get(Z, k, a, d) !== void 0; d++) {
      let c = get(Z, k, a, d);
      if (c === "w") break;
      put(Z, k, a, d, ":");
    }
  }
  let e = { x0: 0, y0: 0, x1: 0, y1: 0, to: newId, tx: 0, ty: 0 };
  setRect(Z, k, e, a0, w);
  Z.exits.push(e);
  return e;
}

api.fixTransitions = function fixTransitions() {
  if (api.qe[72]) return;
  // A: wyrównanie pozycji (ułamek krawędzi po obu stronach)
  [
    [9, 0, 18], [38, 1, 14], [12, 11, 27], [14, 13, 17], [24, 15, 23],
    [27, 26, 14], [26, 28, 14], [27, 29, 13], [68, 71, 14],
  ].forEach(([z, to, n0]) => moveEdgeExit(z, to, n0));
  unifyWidths();
  unifyMarkers();
  // D: droga do drzwi Pastwiska (Waga Siana)
  let p = api.qe[43];
  p && (set(p, 24, 22, ":"), set(p, 25, 22, ":"));
  // C: nowe miejsca na końcach dróg
  openRoadEnd(0, 72, "S", 37, 3);
  openRoadEnd(1, 73, "S", 46, 3);
  openRoadEnd(38, 74, "S", 33, 4);
  openRoadEnd(60, 75, "E", 9, 3);
  openRoadEnd(3, 76, "N", 24, 5);
  const builders = { 72: build72, 73: build73, 74: build74, 75: build75, 76: build76 };
  for (let id in builders) api.qe[id] = builders[id]();
  for (let id in CHESTS) {
    let c = CHESTS[id];
    api.specialChests[id] = {
      c: c.c,
      pts: c.pts,
      open(e) {
        ((e.coins += c.c), c.pts && (e.pts += c.pts), (e.dirty = !0));
        api.ne(e, c.msg + " +" + c.c + " groszy" + (c.pts ? ", +" + c.pts + " punkt rozwoju." : "."), 4);
        api.G(e, "item");
      },
    };
  }
  Object.assign(api.enterHints, {
    72: "Przystanek Donikąd. Wiata, słupek z rozkładem i kierowca, który czeka. Od zawsze.",
    73: "Polana Zgubionych Rzeczy. Wszędzie leżą rękawiczki. Wszystkie lewe.",
    74: "Skup Makulatury. Pachnie papierem, który kiedyś był nadzieją.",
    75: "Latarnia Opóźnień. Świeci ostrzegawczo, choć nikt nie zna przed czym.",
    76: "Altana Ogrodniczki. Cicho, zielono, podejrzanie spokojnie.",
  });
};

/* NPC-e i tabele stref wchodzą po initData (api.bp, api.Is, api.Df, api.Fk powstają dopiero tam). */
const prevExtend = api.extendNpcs;
api.extendNpcs = function extendNpcs() {
  prevExtend && prevExtend();
  if (api.bp.eugeniusz) return;
  ["eugeniusz", "danuta", "dobromir", "latarnik", "irena"].forEach(registerNpc);
  [[72, 2, 1.1], [73, 3, 1.2], [74, 4, 1.3], [75, 12, 3], [76, 2, 1.1]].forEach(([id, df, fk]) => ((api.Df[id] = df), (api.Fk[id] = fk)));
};
