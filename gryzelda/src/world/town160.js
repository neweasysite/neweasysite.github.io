// @ts-nocheck
/* v1.6.0: Ciche Wzgórza, faza 1 rozbudowy: szkoła (parter + I piętro, sale 1–5, dziedziniec z zegarem)
   i szpital (parter, I piętro, II piętro z salami 201–204, kostnica, RTG, magazyn leków, dyżurka, piwnica).
   Strefy 86–89 przebudowane, nowe 90–102 (ciągłe numery, bez dziur w api.qe).
   Postęp (zadanie „Zgłoszenie z Mgły” + flagi):
     szkoła: 3 oceny celujące (Sala 1 klasówka, Sala 2 cymbałki, Sala 3 ławki) → schody na I piętro →
     dzwonki (jak wcześniej) → pokój nauczycielski: Dyrektorka Dziennika → Karta Oddziału;
     szpital: Karta → Izba Przyjęć → I piętro: zegar przyjęć → dyżurka: kartoteka (godziny z zegarów sal 201–204)
     → klucz do kostnicy → kostnica: szuflady i zamek szyfrowy → piwnica: Ordynator Mgły (Pieczęć Wzgórza 1/3)
     → II piętro: Sala Zabiegowa (plomba Ordynatora puszcza) → Filip w klatce (spotkanie zostaje w szpitalu).
   Logika zagadek, bossów i scenek: system/silent160.js. Rysunek obiektów: render/silent160.js. */
import { api } from "../runtime/api.js";

const rect = (z, x0, y0, x1, y1, c) => {
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (z.t[y] && z.t[y][x] !== void 0) z.t[y][x] = c;
};
const set = (z, x, y, c) => z.t[y] && z.t[y][x] !== void 0 && (z.t[y][x] = c);
const SKINS = { zombie: "mglak", bat: "szarpak", rat: "kundel", charger: "rejestr", phantom: "ordynator" };
export const NEW_ZONES = [90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102];
api.town160Zones = NEW_ZONES;
api.isTownZone = (id) => (id >= 77 && id <= 89) || (id >= 90 && id <= 102);

function mk(id, name, w, h, pal = "hosp") {
  let z = api.be(id, name, w, h, "#", "depot");
  rect(z, 1, 1, w - 2, h - 2, ".");
  Object.assign(z, { pal, fog: 1, town: 1, props: [], bld: {}, skins: SKINS });
  return z;
}
function door(z, x, y, to, ch = "_", extra = {}) {
  set(z, x, y, ch);
  let ex = { x0: x, y0: y, x1: x, y1: y, to, tx: 0, ty: 0, ...extra };
  z.exits.push(ex);
  return ex;
}
/* mała sala z wejściem od dołu (na środku) */
function classroom(id, name, back, w = 15, h = 11, pal = "school") {
  let z = mk(id, name, w, h, pal);
  door(z, w >> 1, h - 1, back);
  return z;
}
const OCENY = { f: ["ocena1", "ocena2", "ocena3"], msg: "Krata na schodach. Tabliczka: „Na piętro wchodzą wyłącznie uczniowie z trzema ocenami celującymi: biologia (Sala 1), muzyka (Sala 2), plastyka (Sala 3)”. Krata liczy oceny na głos. Na razie liczy do zera." };

/* ---------- SZKOŁA ---------- */
function build86() {
  let z = mk(86, "Szkoła: Parter", 36, 11, "school");
  door(z, 18, 10, 79);
  door(z, 6, 0, 90);
  door(z, 17, 0, 91);
  door(z, 28, 0, 92);
  door(z, 35, 5, 96);
  door(z, 2, 1, 93, "U", { dir: "up", lock: OCENY });
  for (let [a, b] of [[9, 13], [20, 25], [31, 33]]) rect(z, a, 1, b, 1, "K");
  for (let x of [4, 11, 24, 30]) (set(z, x, 9, "C"), set(z, x + 1, 9, "C"));
  set(z, 34, 9, "H");
  z.items.push(
    { kind: "notka", tx: 15, ty: 3, id: "n_oceny" },
    { kind: "notka", tx: 33, ty: 8, id: "f_rys2" },
    { kind: "notka", tx: 22, ty: 7, id: "n_gazetka" },
  );
  z.spawns = [["zombie", 8, 6], ["charger", 26, 6], ["zombie", 31, 4]];
  return z;
}
function build90() {
  /* Sala 1: biologia. Klasówka na katedrze, szkielet i gablota z okazami z mgły. */
  let z = classroom(90, "Szkoła: Sala 1 (biologia)", 86);
  rect(z, 5, 2, 9, 2, "K");
  set(z, 2, 2, "T");
  set(z, 12, 2, "T");
  for (let y of [5, 7]) for (let x of [3, 5, 9, 11]) set(z, x, y, "C");
  z.npcs = [{ id: "klasowka_90", tx: 7, ty: 3 }];
  z.items.push({ kind: "notka", tx: 12, ty: 4, id: "n_bio" });
  z.spawns = [["rat", 4, 8]];
  return z;
}
function build91() {
  /* Sala 2: muzyczna. Cymbałki na stojaku, pianino, krzesła w półkolu. */
  let z = classroom(91, "Szkoła: Sala 2 (muzyczna)", 86);
  rect(z, 2, 2, 3, 2, "K");
  rect(z, 10, 2, 12, 2, "T");
  for (let x of [3, 5, 9, 11]) set(z, x, 6, "C");
  set(z, 4, 8, "C");
  set(z, 10, 8, "C");
  z.npcs = [{ id: "cymbalki_91", tx: 7, ty: 4 }];
  z.items.push({ kind: "notka", tx: 6, ty: 2, id: "n_muz" });
  z.chests = [{ id: "cw_muz", tx: 13, ty: 8 }];
  return z;
}
function build92() {
  /* Sala 3: plastyczna. Sokoban z ławkami: każda ławka musi stanąć na rysunku dziecka (płyty 'o'). */
  let z = classroom(92, "Szkoła: Sala 3 (plastyczna)", 86, 17, 11);
  for (let [x, y] of [[1, 1], [7, 1], [12, 1], [15, 1], [3, 3], [4, 3], [9, 3], [10, 3], [12, 3], [6, 5], [3, 7], [11, 7]]) set(z, x, y, "T");
  const plates = [[4, 2], [13, 2], [14, 7]];
  for (let [x, y] of plates) set(z, x, y, "o");
  z.plates = plates.map(([tx, ty]) => ({ tx, ty, flag: "ocena3" }));
  z.blocks = [
    { tx: 3, ty: 5, flag: "ocena3", goal: [4, 2] },
    { tx: 11, ty: 5, flag: "ocena3", goal: [13, 2] },
    { tx: 8, ty: 6, flag: "ocena3", goal: [14, 7] },
  ];
  z.items.push({ kind: "notka", tx: 2, ty: 9, id: "n_plast" });
  return z;
}
function build93() {
  /* I piętro: korytarz, dzwonki na przerwę (zagadka z v1.5.6), krata pokoju nauczycielskiego (wschód) */
  let z = mk(93, "Szkoła: I piętro", 36, 13, "school");
  /* fantom tego piętra to Dyrektorka Dziennika (ta sama mechanika, inna skóra) */
  z.skins = { ...SKINS, phantom: "dyrektorka" };
  door(z, 2, 1, 86, "U", { dir: "down" });
  door(z, 10, 0, 94);
  door(z, 19, 0, 95);
  for (let [a, b] of [[5, 8], [12, 17], [21, 24]]) rect(z, a, 1, b, 1, "K");
  /* pokój nauczycielski: ściana x=26 z kratą w (26,6) */
  rect(z, 26, 1, 26, 11, "#");
  set(z, 26, 6, "E");
  rect(z, 28, 2, 30, 2, "T");
  rect(z, 32, 2, 34, 2, "K");
  set(z, 30, 9, "T");
  set(z, 31, 9, "T");
  z.gateFlag = "dzwonki";
  z.gateHint = "Krata pokoju nauczycielskiego. Otwiera się dzwonkami na przerwę: wzór jest wyryty na kracie.";
  for (let [x, y] of [[6, 10], [13, 9], [21, 10]]) set(z, x, y, "N");
  z.toggles = [{ tx: 6, ty: 10 }, { tx: 13, ty: 9 }, { tx: 21, ty: 10 }];
  z.solve = [!0, !1, !0];
  z.links = [[0, 1], [1, 2], [2]];
  z.solveMsg = "Trzy dzwonki dzwonią naraz: przerwa! Krata pokoju nauczycielskiego puszcza. Ze środka dobiega szelest kartek dziennika.";
  z.items.push({ kind: "notka", tx: 15, ty: 4, id: "n_szkola" }, { kind: "notka", tx: 33, ty: 7, id: "n_dziennik" });
  z.chests = [{ id: "cw_naucz", tx: 34, ty: 10 }];
  z.spawns = [["zombie", 9, 6], ["charger", 18, 7], ["bat", 23, 4]];
  return z;
}
function build94() {
  let z = classroom(94, "Szkoła: Sala 4", 93);
  rect(z, 5, 2, 9, 2, "K");
  for (let y of [4, 6, 8]) for (let x of [3, 5, 9, 11]) (y !== 8 || x !== 5) && set(z, x, y, "C");
  z.items.push({ kind: "notka", tx: 5, ty: 8, id: "f_rys6" });
  z.spawns = [["rat", 11, 3], ["zombie", 3, 9]];
  return z;
}
function build95() {
  let z = classroom(95, "Szkoła: Sala 5", 93);
  rect(z, 2, 2, 4, 2, "K");
  rect(z, 10, 2, 12, 2, "T");
  for (let y of [5, 7]) for (let x of [3, 5, 9, 11]) set(z, x, y, "C");
  z.items.push({ kind: "notka", tx: 7, ty: 3, id: "n_sala5" });
  z.chests = [{ id: "cw_sala5", tx: 12, ty: 8 }];
  z.spawns = [["charger", 8, 6], ["bat", 4, 8]];
  return z;
}
function build96() {
  /* dziedziniec z zegarem: płyty chodnikowe, murek, martwe drzewa, zegar na słupie pośrodku */
  let z = mk(96, "Szkoła: Dziedziniec", 22, 14, "fog");
  door(z, 0, 6, 86);
  for (let [x, y] of [[3, 2], [18, 2], [3, 11], [18, 11], [9, 11], [14, 2]]) set(z, x, y, "T");
  rect(z, 6, 9, 7, 9, "C");
  rect(z, 14, 9, 15, 9, "C");
  z.npcs = [{ id: "zegar_96", tx: 11, ty: 5 }];
  z.items.push({ kind: "notka", tx: 19, ty: 7, id: "n_wozny" });
  z.chests = [{ id: "cw_dziedz", tx: 20, ty: 12 }];
  z.spawns = [["rat", 16, 4], ["bat", 6, 3]];
  return z;
}

/* ---------- SZPITAL ---------- */
function build87() {
  let z = mk(87, "Szpital: Izba Przyjęć", 23, 13);
  door(z, 11, 12, 80);
  door(z, 20, 1, 88, "U", { dir: "up" });
  door(z, 4, 0, 97);
  door(z, 11, 0, 99, "_", { lock: { f: ["kluczKostnica"], msg: "Drzwi do kostnicy. Zamknięte na klucz. Tabliczka: „Wydawanie: jutro. Klucz w dyżurce, I piętro”. Tabliczka ma trzydzieści lat, a jutro dalej nie przyszło." } });
  door(z, 16, 0, 98);
  rect(z, 6, 4, 9, 4, "K");
  rect(z, 13, 7, 17, 7, "C");
  rect(z, 13, 9, 17, 9, "C");
  set(z, 2, 10, "H");
  set(z, 1, 4, "T");
  set(z, 21, 9, "T");
  z.npcs = [{ id: "zosia", tx: 4, ty: 6 }];
  z.items.push({ kind: "notka", tx: 19, ty: 10, id: "n_szpital" }, { kind: "notka", tx: 9, ty: 9, id: "f_rys4" });
  z.spawns = [["charger", 15, 4]];
  return z;
}
function build97() {
  let z = classroom(97, "Szpital: Gabinet RTG", 87, 13, 9, "hosp");
  rect(z, 2, 2, 4, 2, "K");
  set(z, 6, 3, "T");
  set(z, 10, 2, "T");
  z.items.push({ kind: "notka", tx: 3, ty: 4, id: "n_rtg" });
  z.chests = [{ id: "cw_rtg", tx: 11, ty: 6 }];
  z.spawns = [["bat", 9, 5]];
  return z;
}
function build98() {
  let z = classroom(98, "Szpital: Magazyn Leków", 87, 13, 9, "hosp");
  rect(z, 2, 2, 10, 2, "T");
  rect(z, 2, 4, 2, 6, "T");
  rect(z, 10, 4, 10, 6, "T");
  z.items.push({ kind: "notka", tx: 6, ty: 5, id: "n_magazyn" });
  z.chests = [{ id: "cw_magazyn", tx: 9, ty: 6 }];
  z.spawns = [["rat", 4, 5], ["rat", 8, 4]];
  return z;
}
function build99() {
  /* kostnica: sześć szuflad w ścianie (obiekty), stół sekcyjny, schody w dół do piwnicy za zamkiem szyfrowym */
  let z = classroom(99, "Szpital: Kostnica", 87, 17, 11, "rust");
  door(z, 15, 8, 102, "U", { dir: "down", lock: { f: ["piwnicaKod"], msg: "Krata nad schodami do piwnicy. Zamek szyfrowy na trzy cyfry. Pod spodem wydrapane: „Tylko dla spraw, których nikt nie skończył”." } });
  rect(z, 7, 5, 9, 5, "T");
  set(z, 3, 7, "K");
  z.npcs = [3, 5, 7, 9, 11, 13].map((x, i) => ({ id: "szuflada_" + (i + 1), tx: x, ty: 1 }));
  z.npcs.push({ id: "zamek_99", tx: 14, ty: 7 });
  z.spawns = [["zombie", 12, 6]];
  return z;
}
function build88() {
  let z = mk(88, "Szpital: I piętro, Oddział Oczekujących", 23, 11);
  door(z, 3, 8, 87, "U", { dir: "down" });
  door(z, 20, 1, 101, "U", { dir: "up" });
  door(z, 11, 0, 100, "_", { lock: { f: ["zegar"], msg: "Drzwi dyżurki. Zamek zepsuty, ale nad nim wisi zegar bez wskazówek, a obok tabliczka: „Przyjmujemy o właściwej godzinie”. Zegar przyjęć stoi przy oknie." } });
  for (let x of [6, 9, 14, 17]) (set(z, x, 3, "C"), set(z, x, 7, "C"));
  rect(z, 21, 4, 21, 7, "T");
  z.npcs = [{ id: "zegar_88", tx: 13, ty: 1 }];
  z.items.push({ kind: "notka", tx: 16, ty: 5, id: "n_oddzial" }, { kind: "notka", tx: 5, ty: 3, id: "f_rys5" });
  z.chests = [{ id: "cw_oddzial", tx: 21, ty: 9 }];
  z.spawns = [["charger", 8, 5], ["zombie", 15, 4], ["charger", 18, 8]];
  return z;
}
function build100() {
  let z = classroom(100, "Szpital: Dyżurka", 88, 13, 9, "hosp");
  rect(z, 2, 2, 4, 2, "K");
  rect(z, 9, 2, 10, 2, "T");
  set(z, 2, 5, "C");
  z.npcs = [{ id: "karty_100", tx: 6, ty: 2 }];
  z.items.push({ kind: "notka", tx: 10, ty: 5, id: "n_dyzurka" });
  z.chests = [{ id: "cw_dyzurka", tx: 11, ty: 6 }];
  return z;
}
function build101() {
  /* II piętro: korytarz (wiersze 5–7), sale 201–202 u góry, 203–204 na dole, każda z zegarem na ścianie;
     na wschodnim końcu drzwi Sali Zabiegowej z plombą Ordynatora */
  let z = mk(101, "Szpital: II piętro", 29, 13);
  door(z, 2, 6, 88, "U", { dir: "down" });
  door(z, 28, 6, 89, "_", { lock: { f: ["ordynator"], msg: "Drzwi Sali Zabiegowej. Zaplombowane czerwoną pieczęcią: „PRZYJMUJE ORDYNATOR. ORDYNATOR PRZYJMUJE W PIWNICY”. Plomba jest ciepła." } });
  /* ściany sal: górne sale y1–3, ściana y4; dolne sale y9–11, ściana y8; przegrody x=7,14,21 */
  rect(z, 1, 4, 27, 4, "#");
  rect(z, 1, 8, 27, 8, "#");
  for (let x of [7, 14, 21]) (rect(z, x, 1, x, 3, "#"), rect(z, x, 9, x, 11, "#"));
  /* sale: 201 (x8–13 góra), 202 (x15–20 góra), 203 (x8–13 dół), 204 (x15–20 dół); x1–6 i x22–27 to składziki */
  for (let [x, y] of [[10, 4], [17, 4], [10, 8], [17, 8], [4, 4], [24, 8]]) set(z, x, y, ".");
  for (let [x, y] of [[9, 2], [12, 2], [16, 2], [19, 2], [9, 10], [12, 10], [16, 10], [19, 10]]) set(z, x, y, "C");
  rect(z, 1, 1, 2, 1, "T");
  rect(z, 25, 11, 27, 11, "T");
  z.npcs = [
    { id: "zegar_201", tx: 11, ty: 1 },
    { id: "zegar_202", tx: 18, ty: 1 },
    { id: "zegar_203", tx: 11, ty: 11 },
    { id: "zegar_204", tx: 18, ty: 11 },
  ];
  z.items.push({ kind: "notka", tx: 5, ty: 2, id: "n_sale" }, { kind: "notka", tx: 23, ty: 10, id: "f_rys7" });
  z.chests = [{ id: "cw_skladzik", tx: 26, ty: 2 }];
  z.spawns = [["zombie", 12, 6], ["charger", 20, 6], ["zombie", 25, 3]];
  return z;
}
function build89() {
  let z = mk(89, "Szpital: Sala Zabiegowa", 17, 13, "rust");
  door(z, 0, 6, 101);
  rect(z, 7, 3, 9, 3, "T");
  set(z, 3, 3, "K");
  /* klatka w rogu sali, a w niej Filip. Otwiera się, gdy padnie Ordynator. */
  rect(z, 11, 1, 11, 4, "#");
  rect(z, 11, 4, 15, 4, "#");
  set(z, 13, 4, "E");
  z.gateFlag = "ordynator";
  z.gateHint = "Krata z kłódką w kształcie pieczątki. Klucz nosił Ordynator, przy kitlu.";
  z.npcs = [{ id: "filip_t", tx: 13, ty: 2 }];
  z.boss = 1;
  return z;
}
function build102() {
  /* piwnica z kotłownią: rury, kocioł, kałuże; arena Ordynatora Mgły */
  let z = mk(102, "Szpital: Piwnica, Kotłownia", 21, 13, "rust");
  door(z, 2, 1, 99, "U", { dir: "up" });
  rect(z, 15, 1, 18, 2, "K");
  rect(z, 1, 10, 3, 11, "T");
  rect(z, 17, 10, 19, 11, "T");
  for (let [x, y] of [[6, 4], [14, 4], [6, 9], [14, 9]]) set(z, x, y, "T");
  z.items.push({ kind: "notka", tx: 10, ty: 11, id: "n_piwnica" });
  return z;
}

const B = { 86: build86, 87: build87, 88: build88, 89: build89, 90: build90, 91: build91, 92: build92, 93: build93, 94: build94, 95: build95, 96: build96, 97: build97, 98: build98, 99: build99, 100: build100, 101: build101, 102: build102 };
const prevBuild = api.buildTown;
api.buildTown = function buildTown() {
  if (api.qe[90]) return;
  prevBuild();
  for (let id in B) api.qe[id] = B[id]();
};
