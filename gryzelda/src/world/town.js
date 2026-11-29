// @ts-nocheck
/* v1.5.5: Ciche Wzgórza (strefy 77–89) i przebudowa nowych miejsc 72–76.
   Miasto we mgle: cztery ulice połączone skrzyżowaniami, budynki z drzwiami na środku,
   klucze (postęp zadania „Zgłoszenie z Mgły”) otwierają kolejne drzwi.
   Rysunek: render/town.js. Rozmowy, zadania, syrena: system/locations.js. */
import { api } from "../runtime/api.js";

const rect = (z, x0, y0, x1, y1, c) => {
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (z.t[y] && z.t[y][x] !== void 0) z.t[y][x] = c;
};
const set = (z, x, y, c) => z.t[y] && z.t[y][x] !== void 0 && (z.t[y][x] = c);
const hash = (e, t, n = 0) => {
  let i = (e * 374761393 + t * 668265263 + n * 1442695041) | 0;
  return ((i = Math.imul(i ^ (i >>> 13), 1274126177)), ((i ^ (i >>> 16)) >>> 0) / 4294967296);
};

/* ---------- zamki na drzwiach i przejściach ---------- */
/* lock: { q: id zadania, n: wymagany krok } albo { f: [flagi] }, msg: tekst przy zamkniętych drzwiach */
api.lockOk = function lockOk(e, L) {
  if (!L || !e || !e.f) return !0;
  if (L.f && !L.f.every((k) => !!e.f[k])) return !1;
  if (L.q) {
    let s = e.f["sqd:" + L.q] ? 99 : e.f["sq:" + L.q] ? e.f["sqs:" + L.q] || 0 : -1;
    if (s < L.n) return !1;
  }
  return !0;
};
const prevExitOpen = api.exitOpen;
api.exitOpen = function exitOpen(e, zid, ex) {
  if (ex && ex.lock && !api.lockOk(e, ex.lock)) return !1;
  return prevExitOpen(e, zid, ex);
};
const prevGk = api.Gk;
api.Gk = function Gk(e, z, x, y) {
  let ex = z && (z.exits || []).find((q) => x >= q.x0 && x <= q.x1 && y >= q.y0 && y <= q.y1);
  if (ex && ex.lock && !api.lockOk(e, ex.lock)) {
    if ((e.lockHintT || 0) <= e.time) {
      e.lockHintT = e.time + 4;
      api.ne(e, ex.lock.msg || "Zamknięte.", 3.6);
      api.G(e, "block");
    }
    return !1;
  }
  return prevGk(e, z, x, y);
};

/* ---------- kafelki zależne od flag (ukryte kładki latarni) ---------- */
api.flagTiles = {};
const flagTile = (zid, x, y, on, flags) => ((api.flagTiles[zid] = api.flagTiles[zid] || {})[x + "," + y] = { on, flags });
const prevPe = api.Pe;
api.Pe = function Pe(e, t, n, i) {
  let r = prevPe(e, t, n, i),
    m = api.flagTiles[t];
  if (m) {
    let k = m[n + "," + i];
    if (k && e && e.f && k.flags.every((f) => !!e.f[f])) return k.on;
  }
  return r;
};

/* ---------- pomocnicze do budowy ---------- */
function outdoorTown(id, name, w, h) {
  let z = api.be(id, name, w, h, "t", "depot");
  rect(z, 1, 1, w - 2, h - 2, ".");
  Object.assign(z, { pal: "fog", fog: 1, town: 1, outdoor: 1, props: [], bld: {}, skins: SKINS });
  return z;
}
function room(id, name, w, h, theme, pal, to) {
  let z = api.be(id, name, w, h, "#", theme);
  rect(z, 1, 1, w - 2, h - 2, ".");
  let mid = w >> 1;
  set(z, mid, h - 1, "_");
  z.exits.push({ x0: mid, y0: h - 1, x1: mid, y1: h - 1, to, tx: 0, ty: 0 });
  Object.assign(z, { pal, fog: 1, town: 1, props: [], bld: {}, skins: SKINS });
  return z;
}
const SKINS = { zombie: "mglak", bat: "szarpak", rat: "kundel", charger: "rejestr", phantom: "ordynator" };
function road(z, x0, y0, x1, y1) {
  rect(z, Math.min(x0, x1), Math.min(y0, y1), Math.max(x0, x1), Math.max(y0, y1), ":");
}
/* budynek: blok 'h', drzwi 'd' na środku dolnego rzędu, droga od drzwi w dół do ulicy (wiersz toY) */
function bld(z, x0, y0, w, h, to, sign, style, toY, lock) {
  rect(z, x0 - 1, y0 - 1, x0 + w, y0 + h, ".");
  rect(z, x0, y0, x0 + w - 1, y0 + h - 1, "h");
  let dx = x0 + (w >> 1),
    dy = y0 + h - 1;
  set(z, dx, dy, "d");
  road(z, dx, dy + 1, dx, toY);
  z.bld[x0 + "," + y0] = { sign, style, w, h, lock };
  let ex = { x0: dx, y0: dy, x1: dx, y1: dy, to, tx: 0, ty: 0 };
  lock && (ex.lock = lock);
  z.exits.push(ex);
  return ex;
}
function edge(z, side, a0, w, to) {
  let ex = { x0: 0, y0: 0, x1: 0, y1: 0, to, tx: 0, ty: 0 };
  if (side === "W" || side === "E") {
    let x = side === "W" ? 0 : z.w - 1;
    for (let y = a0; y < a0 + w; y++) set(z, x, y, ":");
    Object.assign(ex, { x0: x, x1: x, y0: a0, y1: a0 + w - 1 });
  } else {
    let y = side === "N" ? 0 : z.h - 1;
    for (let x = a0; x < a0 + w; x++) set(z, x, y, ":");
    Object.assign(ex, { y0: y, y1: y, x0: a0, x1: a0 + w - 1 });
  }
  z.exits.push(ex);
  return ex;
}
function prop(z, k, x, y, w = 1, h = 1, extra = {}) {
  rect(z, x, y, x + w - 1, y + h - 1, "B");
  z.props.push({ k, x, y, w, h, ...extra });
}
/* martwe drzewa i trawa tylko z dala od dróg, budynków i wyjść */
function scatter(z, seed) {
  let near = (x, y, r, cs) => {
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (cs.includes((z.t[y + dy] || [])[x + dx])) return !0;
    return !1;
  };
  for (let y = 2; y < z.h - 2; y++)
    for (let x = 2; x < z.w - 2; x++) {
      if (z.t[y][x] !== "." || near(x, y, 2, ":hdB_UH")) continue;
      if (z.exits.some((e) => x >= e.x0 - 3 && x <= e.x1 + 3 && y >= e.y0 - 3 && y <= e.y1 + 3)) continue;
      let r = hash(x, y, seed);
      r < 0.05 ? set(z, x, y, "t") : r < 0.12 && set(z, x, y, ",");
    }
}

/* ---------- Ciche Wzgórza: ulice ---------- */
function build77() {
  let z = outdoorTown(77, "Ciche Wzgórza: Rogatki", 40, 28);
  road(z, 1, 12, 38, 15);
  edge(z, "W", 13, 2, 75);
  edge(z, "E", 13, 2, 78);
  // stacja benzynowa z wiatą i dystrybutorami
  road(z, 7, 8, 19, 11);
  bld(z, 6, 4, 7, 3, 81, "STACJA", "stacja", 11);
  prop(z, "pump", 14, 9);
  prop(z, "pump", 17, 9);
  prop(z, "pylon", 21, 7);
  prop(z, "welcome", 4, 17, 3, 1);
  // radiowóz Celiny, kapliczka, porzucone auta
  prop(z, "police", 27, 17, 2, 1);
  set(z, 32, 19, "H");
  prop(z, "car", 18, 13, 2, 1, { col: "#7a3a2a" });
  prop(z, "car", 33, 14, 2, 1, { col: "#3a5a7a" });
  prop(z, "car", 9, 15, 2, 1, { col: "#6a6a5a", wreck: 1 });
  prop(z, "barrier", 36, 11);
  prop(z, "barrier", 36, 16);
  scatter(z, 77);
  z.npcs = [{ id: "celina", tx: 25, ty: 17 }];
  z.spawns = [["zombie", 12, 21], ["zombie", 30, 6], ["bat", 22, 22], ["rat", 34, 22], ["zombie", 4, 6]];
  return z;
}
function build78() {
  let z = outdoorTown(78, "Ciche Wzgórza: Śródmieście", 48, 32);
  road(z, 1, 15, 46, 18);
  road(z, 22, 1, 25, 27);
  edge(z, "W", 15, 2, 77);
  edge(z, "E", 15, 2, 80);
  edge(z, "N", 23, 2, 79);
  bld(z, 8, 9, 7, 3, 82, "SKLEP 4,99", "sklep", 14);
  bld(z, 31, 9, 7, 3, 83, "APTEKA", "apteka", 14);
  road(z, 11, 12, 11, 14);
  road(z, 34, 12, 34, 14);
  // komisariat na południu: droga od drzwi w dół i do ulicy pionowej
  bld(z, 8, 22, 9, 3, 84, "POLICJA", "policja", 26);
  road(z, 12, 26, 25, 27);
  prop(z, "car", 16, 16, 2, 1, { col: "#8a7a3a" });
  prop(z, "car", 30, 18, 2, 1, { col: "#4a6a4a", wreck: 1 });
  prop(z, "car", 23, 6, 1, 2, { col: "#6a2a2a", vert: 1 });
  prop(z, "phone", 27, 20);
  prop(z, "bench", 18, 13, 2, 1);
  prop(z, "lamp", 20, 19);
  prop(z, "lamp", 27, 13);
  scatter(z, 78);
  z.spawns = [["zombie", 6, 20], ["charger", 38, 23], ["bat", 15, 5], ["rat", 40, 6], ["zombie", 30, 26], ["charger", 4, 4]];
  return z;
}
function build79() {
  let z = outdoorTown(79, "Ciche Wzgórza: Ulica Lipowa", 44, 30);
  road(z, 20, 12, 23, 28);
  road(z, 9, 12, 31, 15);
  edge(z, "S", 21, 2, 78);
  bld(z, 6, 5, 7, 3, 85, "DOM GODÓW", "dom", 11, {
    q: "mgla",
    n: 1,
    msg: "Dom Godów zamknięty na klucz. Na wycieraczce napis: „Klucz zostawiłem na stacji, pod kasą. Nie mówcie nikomu”. Właśnie powiedział wszystkim.",
  });
  bld(z, 26, 4, 11, 4, 86, "SZKOŁA", "szkola", 11, {
    q: "mgla",
    n: 2,
    msg: "Szkoła zamknięta. Na drzwiach kartka: „Klucz u woźnego”. Woźny mieszkał w Domu Godów, bo czynsz był niski, a towarzystwo wysokie.",
  });
  prop(z, "car", 14, 13, 2, 1, { col: "#5a4a6a" });
  prop(z, "car", 21, 22, 1, 2, { col: "#2a4a5a", vert: 1, wreck: 1 });
  prop(z, "lamp", 19, 17);
  prop(z, "lamp", 24, 10);
  prop(z, "swings", 38, 18, 2, 1);
  prop(z, "mailbox", 13, 10);
  scatter(z, 79);
  z.spawns = [["zombie", 8, 20], ["bat", 30, 21], ["rat", 38, 25], ["charger", 14, 24], ["zombie", 40, 9]];
  return z;
}
function build80() {
  let z = outdoorTown(80, "Ciche Wzgórza: Wzgórze Szpitalne", 40, 28);
  road(z, 1, 12, 20, 15);
  edge(z, "W", 13, 2, 78);
  road(z, 17, 7, 23, 11);
  bld(z, 14, 2, 13, 4, 87, "SZPITAL", "szpital", 11, {
    q: "mgla",
    n: 3,
    msg: "Szpital zamknięty. Czytnik przy drzwiach mruga: „Wstęp tylko z Kartą Oddziału”. Karta leży gdzieś w szkole, bo w tym mieście nic nie leży tam, gdzie powinno.",
  });
  prop(z, "ambulance", 24, 9, 2, 1);
  prop(z, "car", 8, 13, 2, 1, { col: "#7a7a7a", wreck: 1 });
  prop(z, "lamp", 13, 11);
  prop(z, "bench", 4, 17, 2, 1);
  scatter(z, 80);
  z.spawns = [["zombie", 6, 21], ["charger", 30, 20], ["bat", 33, 8], ["zombie", 22, 23], ["rat", 10, 5]];
  return z;
}

/* ---------- Ciche Wzgórza: wnętrza ---------- */
function build81() {
  let z = room(81, "Stacja Benzynowa", 13, 9, "depot", "hosp", 77);
  rect(z, 2, 2, 6, 2, "K");
  set(z, 9, 2, "T");
  set(z, 10, 2, "T");
  set(z, 2, 5, "T");
  set(z, 10, 5, "C");
  z.items.push({ kind: "notka", tx: 8, ty: 4, id: "n_stacja" });
  z.chests = [{ id: "cw_stacja", tx: 10, ty: 6 }];
  z.spawns = [["rat", 4, 6]];
  return z;
}
function build82() {
  let z = room(82, "Sklep „Wszystko po 4,99”", 15, 11, "inn", "", 78);
  rect(z, 2, 3, 2, 7, "T");
  rect(z, 12, 3, 12, 7, "T");
  rect(z, 5, 2, 9, 2, "K");
  set(z, 5, 6, "B");
  set(z, 9, 6, "B");
  z.npcs = [{ id: "halszka", tx: 7, ty: 3 }];
  z.items.push({ kind: "notka", tx: 11, ty: 8, id: "n_sklep" });
  return z;
}
function build83() {
  let z = room(83, "Apteka „Pod Białą Mgłą”", 13, 9, "depot", "hosp", 78);
  rect(z, 2, 2, 10, 2, "T");
  set(z, 6, 4, "K");
  z.chests = [{ id: "cw_apteka", tx: 10, ty: 5 }];
  z.items.push({ kind: "notka", tx: 3, ty: 5, id: "n_apteka" });
  z.spawns = [["bat", 5, 6]];
  return z;
}
function build84() {
  let z = room(84, "Komisariat", 15, 11, "depot", "hosp", 78);
  rect(z, 2, 2, 5, 2, "K");
  rect(z, 9, 2, 12, 2, "T");
  set(z, 3, 6, "C");
  set(z, 11, 6, "C");
  z.npcs = [{ id: "waclaw", tx: 4, ty: 3 }];
  z.items.push({ kind: "notka", tx: 11, ty: 4, id: "n_policja" });
  z.chests = [{ id: "cw_policja", tx: 12, ty: 8 }];
  return z;
}
function build85() {
  let z = room(85, "Dom Godów", 15, 11, "inn", "", 79);
  set(z, 2, 2, "B");
  set(z, 3, 2, "j");
  rect(z, 9, 2, 11, 2, "K");
  set(z, 12, 5, "J");
  set(z, 5, 5, "C");
  set(z, 6, 5, "T");
  z.items.push({ kind: "notka", tx: 4, ty: 7, id: "n_goda1" }, { kind: "notka", tx: 10, ty: 7, id: "n_goda2" });
  z.chests = [{ id: "cw_lodowka", tx: 12, ty: 2 }];
  return z;
}
function build86() {
  /* szkoła: hol z trzema dzwonkami (N), krata do pokoju nauczycielskiego */
  let z = room(86, "Szkoła Podstawowa nr 0", 19, 13, "depot", "school", 79);
  rect(z, 1, 4, 17, 4, "#");
  set(z, 9, 4, "E");
  rect(z, 2, 1, 4, 1, "#");
  rect(z, 3, 2, 5, 2, "T");
  rect(z, 13, 2, 15, 2, "K");
  for (let x of [3, 7, 11, 15]) set(z, x, 7, "C");
  set(z, 4, 10, "N");
  set(z, 9, 9, "N");
  set(z, 14, 10, "N");
  z.toggles = [{ tx: 4, ty: 10 }, { tx: 9, ty: 9 }, { tx: 14, ty: 10 }];
  z.solve = [!0, !1, !0];
  z.links = [[0, 1], [1, 2], [2]];
  z.gateFlag = "dzwonki";
  z.solveMsg = "Trzy dzwonki dzwonią naraz: przerwa! Krata pokoju nauczycielskiego puszcza.";
  z.gateHint = "Krata pokoju nauczycielskiego. Otwiera się dzwonkami na przerwę: wzór jest wyryty na kracie.";
  z.items.push({ kind: "notka", tx: 16, ty: 8, id: "n_szkola" });
  z.spawns = [["zombie", 6, 9], ["charger", 15, 7]];
  return z;
}
function build87() {
  let z = room(87, "Szpital: Izba Przyjęć", 19, 13, "depot", "hosp", 80);
  rect(z, 2, 2, 7, 2, "K");
  set(z, 15, 2, "U");
  z.exits.push({ x0: 15, y0: 2, x1: 15, y1: 2, to: 88, tx: 0, ty: 0 });
  rect(z, 11, 6, 13, 6, "C");
  set(z, 3, 9, "H");
  z.npcs = [{ id: "zosia", tx: 5, ty: 5 }];
  z.items.push({ kind: "notka", tx: 15, ty: 9, id: "n_szpital" });
  z.spawns = [["charger", 12, 9]];
  return z;
}
function build88() {
  let z = api.be(88, "Szpital: Oddział Oczekujących", 21, 11, "#", "depot");
  rect(z, 1, 1, 19, 9, ".");
  Object.assign(z, { pal: "hosp", fog: 1, town: 1, props: [], bld: {}, skins: SKINS });
  set(z, 3, 8, "U");
  z.exits.push({ x0: 3, y0: 8, x1: 3, y1: 8, to: 87, tx: 0, ty: 0 });
  set(z, 10, 0, "_");
  z.exits.push({ x0: 10, y0: 0, x1: 10, y1: 0, to: 89, tx: 0, ty: 0 });
  for (let x of [6, 9, 12, 15]) (set(z, x, 2, "C"), set(z, x, 7, "C"));
  rect(z, 17, 3, 17, 6, "T");
  z.items.push({ kind: "notka", tx: 15, ty: 5, id: "n_oddzial" });
  z.chests = [{ id: "cw_oddzial", tx: 18, ty: 8 }];
  z.spawns = [["charger", 8, 5], ["zombie", 13, 4], ["charger", 16, 8]];
  return z;
}
function build89() {
  let z = room(89, "Szpital: Sala Zabiegowa", 17, 13, "depot", "rust", 88);
  rect(z, 7, 3, 9, 3, "T");
  set(z, 3, 3, "K");
  set(z, 13, 3, "K");
  z.boss = 1;
  return z;
}

/* ---------- 72–76: zmiany pod nowe funkcje ---------- */
function tweakNew() {
  // 72: słupek przystanku przy drodze, miejsce na autobus
  let p = api.qe[72];
  rect(p, 12, 10, 16, 11, ".");
  p.npcs.push({ id: "slupek_72", tx: 13, ty: 10 });
  // 75: ukryta kładka na wysepkę (zawsze po zapaleniu latarni) i most we mgle na wschód (po Lidii)
  let L = api.qe[75];
  rect(L, 12, 8, 15, 8, ".");
  rect(L, 12, 9, 20, 12, "w");
  rect(L, 13, 11, 15, 12, ".");
  for (let y of [9, 10]) flagTile(75, 14, y, "=", ["latarniaOn"]);
  L.chests.push({ id: "wysepka", tx: 14, ty: 12 });
  // droga na wschód: kończy się przy wodzie, kładka we mgle pojawia się dopiero w świetle latarni (po Lidii)
  rect(L, 13, 6, 21, 7, ":");
  rect(L, 16, 5, 17, 8, "w");
  rect(L, 18, 5, 21, 5, "t");
  rect(L, 18, 8, 21, 8, "t");
  for (let x = 16; x <= 17; x++) for (let y = 6; y <= 7; y++) flagTile(75, x, y, "=", ["latarniaOn", "lich"]);
  L.exits.push({
    x0: 21, y0: 6, x1: 21, y1: 7, to: 77, tx: 0, ty: 0,
    lock: { f: ["latarniaOn", "lich"], msg: "Woda i mgła. Bez światła latarni nie widać, gdzie stanąć." },
  });
  L.light = { x: 15, y: 2 };
  // 76: grządka przy altanie
  let A = api.qe[76];
  A.plot = { x: 11, y: 6 };
}

/* słupki przystanków w odwiedzanych strefach: wybór otwartego kafla blisko podanego miejsca */
export const STOPS = { 0: [24, 15], 1: [10, 17], 38: [20, 14], 9: [24, 12], 11: [18, 20], 60: [10, 12], 13: [20, 18], 2: [12, 22], 43: [20, 12] };
function openFor(z, px, py) {
  let ok = (x, y) => {
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        let c = (z.t[y + dy] || [])[x + dx];
        if (!c || !".,:".includes(c)) return !1;
      }
    if (z.exits.some((e) => x >= e.x0 - 3 && x <= e.x1 + 3 && y >= e.y0 - 3 && y <= e.y1 + 3)) return !1;
    if ((z.npcs || []).concat(z.chests || [], z.items || []).some((n) => Math.abs(n.tx - x) + Math.abs(n.ty - y) < 3)) return !1;
    if ((z.spawns || []).some((s) => Math.abs(s[1] - x) + Math.abs(s[2] - y) < 2)) return !1;
    return z.t[y][x] !== ":";
  };
  for (let r = 0; r < 14; r++)
    for (let dy = -r; dy <= r; dy++)
      for (let dx = -r; dx <= r; dx++) if (Math.max(Math.abs(dx), Math.abs(dy)) === r && ok(px + dx, py + dy)) return [px + dx, py + dy];
  return null;
}
function placeStops() {
  for (let id in STOPS) {
    let z = api.qe[id];
    if (!z) continue;
    let s = openFor(z, STOPS[id][0], STOPS[id][1]);
    s && z.npcs.push({ id: "slupek_" + id, tx: s[0], ty: s[1] });
  }
}

api.buildTown = function buildTown() {
  if (api.qe[77]) return;
  tweakNew();
  const B = { 77: build77, 78: build78, 79: build79, 80: build80, 81: build81, 82: build82, 83: build83, 84: build84, 85: build85, 86: build86, 87: build87, 88: build88, 89: build89 };
  for (let id in B) api.qe[id] = B[id]();
  placeStops();
};
const prevFix = api.fixTransitions;
api.fixTransitions = function fixTransitions() {
  prevFix && prevFix();
  api.buildTown();
};
