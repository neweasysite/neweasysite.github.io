// @ts-nocheck
/* v1.6.1: Ciche Wzgórza, faza 2: Aleja Petentów, Zaułek Archiwalny, Cela nr 0 i kościół (nawa, dzwonnica z zakrystią, krypta).
   Strefy 103–108 (ciągłe numery po 102; w planie GRY-14 to 90/92/114/106–108, ale tamte numery zajęła faza 1).
   Łańcuch (bez przeskoków, każdy krok to zamek na flagę):
     Ordynator (piwnica szpitala) → kluczCela → Komisariat: drzwi celi → Cela nr 0: więzień (były kierownik archiwum)
     podaje kod → Aleja Petentów: bramka na kod (zaulekOtwarty) → Zaułek Archiwalny → kościół: nawa →
     dzwonnica: dzwony jak dźwignie w rytmie psalmu z ogłoszeń (dzwony) → krypta pod nawą: Proboszcz Petentów
     → Pieczęć 2/3, Klucz z Paragonem, Bilet Wstępu (nieważny). Spotkanie z Filipem zostaje w szpitalu.
   Logika: system/silent161.js. Rysunek: render/silent161.js (+ kafle SH w render/town.js i render/interiors.js). */
import { api } from "../runtime/api.js";

const SKINS = { zombie: "mglak", bat: "szarpak", rat: "kundel", charger: "rejestr", phantom: "ordynator" };
export const NEW_ZONES_161 = [103, 104, 105, 106, 107, 108];
api.town161Zones = NEW_ZONES_161;
api.isTownZone = (id) => id >= 77 && id <= 108;

function mk(id, name, w, h, pal = "hosp") {
  const K = api.townKit;
  let z = api.be(id, name, w, h, "#", "depot");
  K.rect(z, 1, 1, w - 2, h - 2, ".");
  Object.assign(z, { pal, fog: 1, town: 1, props: [], bld: {}, skins: SKINS });
  return z;
}
function door(z, x, y, to, ch = "_", extra = {}) {
  api.townKit.set(z, x, y, ch);
  let ex = { x0: x, y0: y, x1: x, y1: y, to, tx: 0, ty: 0, ...extra };
  z.exits.push(ex);
  return ex;
}
/* budynek-ozdoba: bez wyjścia, drzwi zabite (kafel 'h', twardy), kłódka na rysunku */
function deco(z, x0, y0, w, h, sign, style, toY) {
  const K = api.townKit;
  K.rect(z, x0 - 1, y0 - 1, x0 + w, y0 + h, ".");
  K.rect(z, x0, y0, x0 + w - 1, y0 + h - 1, "h");
  let dx = x0 + (w >> 1),
    dy = y0 + h - 1;
  /* v1.6.1f: drzwi jak w innych budynkach (kafel 'd' + wyjście z zamkiem), komunikat „Zamknięte.” przy każdym podejściu, nie jednorazowo */
  K.set(z, dx, dy, "d");
  K.road(z, dx, dy + 1, dx, toY);
  let lock = { f: ["nigdyNieOtwarte"], msg: "Zamknięte." };
  z.bld[x0 + "," + y0] = { sign, style, w, h, lock };
  z.exits.push({ x0: dx, y0: dy, x1: dx, y1: dy, to: z.id, tx: dx, ty: dy + 1, lock });
}

/* Śródmieście (78): przedłużenie ulicy pionowej na południe, do Alei Petentów */
function patch78() {
  const K = api.townKit, z = api.qe[78];
  if (!z || z.exits.some((x) => x.to === 103)) return;
  K.rect(z, 22, 28, 25, 30, ":");
  K.edge(z, "S", 23, 2, 103);
}
/* Komisariat (84): prawdziwe drzwi celi w górnej ścianie, klucz z kitla Ordynatora */
function patch84() {
  let z = api.qe[84];
  if (!z || z.exits.some((x) => x.to === 105)) return;
  door(z, 7, 0, 105, "_", { lock: { f: ["kluczCela"], msg: "Drzwi celi. Stalowe, z wizjerem na wysokości kolan. Zamek z numerkiem 0. Klucz nosi ten, kto przyjmuje najdłużej: Ordynator, w piwnicy szpitala." } });
}

function build103() {
  const K = api.townKit;
  let z = K.outdoorTown(103, "Ciche Wzgórza: Aleja Petentów", 40, 26);
  K.road(z, 18, 1, 21, 15);
  K.road(z, 1, 12, 38, 15);
  K.edge(z, "N", 19, 2, 78);
  /* brama Zaułka Archiwalnego na wschodnim końcu: kod od więźnia z Celi nr 0 */
  K.edge(z, "E", 13, 2, 104).lock = {
    f: ["zaulekOtwarty"],
    msg: "Brama Zaułka Archiwalnego. Siatka, drut kolczasty i klawiatura na kod. Tabliczka: „Wstęp tylko dla pracowników archiwum. Archiwum zamknięte od 1987”.",
  };
  deco(z, 4, 5, 9, 3, "BIURO PODAWCZE", "biuro", 11);
  deco(z, 25, 5, 9, 3, "PRALNIA 24h", "pralnia", 11);
  K.prop(z, "car", 8, 13, 2, 1, { col: "#5a5a6a", dir: "l" });
  K.prop(z, "car", 30, 14, 2, 1, { col: "#6a3a2a", wreck: 1 });
  K.prop(z, "car", 19, 4, 1, 2, { col: "#3a4a3a", dir: "d" });
  K.prop(z, "lamp", 17, 11);
  K.prop(z, "lamp", 33, 16);
  K.prop(z, "phone", 23, 17);
  K.prop(z, "hydrant", 14, 16);
  K.prop(z, "dumpster", 35, 9, 2, 1);
  K.prop(z, "boxes", 3, 17);
  K.prop(z, "bench", 9, 17, 2, 1);
  K.prop(z, "mailbox", 15, 10);
  K.scatter(z, 103);
  K.rimTrees(z, 103);
  z.npcs = [{ id: "bramka_103", tx: 37, ty: 11 }];
  z.items.push({ kind: "notka", tx: 12, ty: 17, id: "n_aleja" });
  z.spawns = [["zombie", 6, 20], ["charger", 28, 20], ["bat", 12, 4], ["rat", 34, 4], ["zombie", 25, 9]];
  return z;
}
function build104() {
  const K = api.townKit;
  let z = K.outdoorTown(104, "Ciche Wzgórza: Zaułek Archiwalny", 30, 22);
  K.road(z, 1, 12, 16, 15);
  K.road(z, 13, 7, 16, 15);
  K.edge(z, "W", 13, 2, 103);
  K.bld(z, 9, 2, 11, 4, 106, "KOŚCIÓŁ", "kosciol", 7);
  K.prop(z, "dumpster", 4, 10, 2, 1);
  K.prop(z, "boxes", 7, 10);
  K.prop(z, "boxes", 19, 13);
  K.prop(z, "boxes", 20, 16);
  K.prop(z, "cabinet", 3, 17);
  K.prop(z, "lamp", 12, 11);
  K.prop(z, "hydrant", 18, 11);
  K.prop(z, "car", 22, 14, 2, 1, { col: "#4a4a50", wreck: 1, dir: "l" });
  K.scatter(z, 104);
  K.rimTrees(z, 104);
  z.items.push({ kind: "notka", tx: 6, ty: 17, id: "n_zaulek" });
  z.spawns = [["zombie", 24, 6], ["rat", 8, 18], ["charger", 24, 18]];
  return z;
}
function build105() {
  let z = mk(105, "Komisariat: Cela nr 0", 11, 9, "hosp");
  door(z, 5, 8, 84);
  set2(z, [[1, 2], [2, 2]], "C");
  set2(z, [[9, 2]], "T");
  set2(z, [[9, 6]], "K");
  z.npcs = [{ id: "wiezien", tx: 5, ty: 3 }];
  z.items.push({ kind: "notka", tx: 2, ty: 6, id: "n_cela" });
  return z;
}
function set2(z, pts, c) {
  for (let [x, y] of pts) api.townKit.set(z, x, y, c);
}
function build106() {
  const K = api.townKit;
  let z = mk(106, "Kościół: Nawa", 21, 15, "school");
  door(z, 10, 14, 104);
  door(z, 18, 1, 107, "U", { dir: "up" });
  door(z, 10, 1, 108, "U", {
    dir: "down",
    lock: { f: ["dzwony"], msg: "Schody do krypty pod nawą. Krata z napisem: „Zejście po psalmie. Psalm dzwoni dzwonnica”. Dzwonnica jest po schodach w prawym rogu." },
  });
  K.rect(z, 8, 3, 12, 3, "K");
  for (let y of [6, 8, 10]) (K.rect(z, 3, y, 8, y, "C"), K.rect(z, 12, y, 17, y, "C"));
  set2(z, [[1, 1], [2, 1], [19, 12]], "T");
  set2(z, [[17, 12]], "H");
  z.npcs = [{ id: "ogloszenia_106", tx: 3, ty: 12 }];
  z.items.push({ kind: "notka", tx: 15, ty: 4, id: "n_kazanie" }, { kind: "notka", tx: 5, ty: 4, id: "f_rys8" });
  z.spawns = [["zombie", 6, 12], ["bat", 15, 2], ["zombie", 14, 12]];
  return z;
}
function build107() {
  const K = api.townKit;
  let z = mk(107, "Kościół: Dzwonnica i Zakrystia", 19, 13, "school");
  door(z, 2, 11, 106, "U", { dir: "down" });
  /* zakrystia za ścianą x=12, przejście w (12,9) */
  K.rect(z, 12, 1, 12, 11, "#");
  set2(z, [[12, 9]], ".");
  /* pięć lin od dzwonów: dźwignie 'N', liczone od schodów (od lewej) */
  const ropes = [[2, 4], [4, 4], [6, 4], [8, 4], [10, 4]];
  set2(z, ropes, "N");
  z.toggles = ropes.map(([tx, ty]) => ({ tx, ty }));
  z.solve = [!0, !1, !0, !0, !1];
  /* liny splątane: druga rusza trzecią, czwarta piątą (zeszyt kościelnego w zakrystii) */
  z.links = [[0], [1, 2], [2], [3, 4], [4]];
  z.gateFlag = "dzwony";
  z.solveMsg = "BIM, cisza, BIM, BIM, cisza. Psalm z ogłoszeń wybrzmiewa nad całym miastem. Pod nawą, za ołtarzem, krata krypty zgrzyta i opada.";
  K.rect(z, 14, 2, 16, 2, "J");
  set2(z, [[17, 6], [17, 7]], "T");
  set2(z, [[14, 7]], "C");
  z.items.push({ kind: "notka", tx: 15, ty: 5, id: "n_zakrystia" });
  z.chests = [{ id: "cw_zakrystia", tx: 16, ty: 10 }];
  z.spawns = [["bat", 6, 8], ["rat", 15, 9]];
  return z;
}
function build108() {
  const K = api.townKit;
  let z = mk(108, "Kościół: Krypta", 19, 13, "rust");
  z.skins = { ...SKINS, phantom: "proboszcz" };
  door(z, 2, 1, 106, "U", { dir: "up" });
  for (let x of [5, 8, 11, 14]) (set2(z, [[x, 1]], "K"), set2(z, [[x, 11]], "K"));
  set2(z, [[4, 5], [4, 7], [14, 5], [14, 7]], "T");
  z.items.push({ kind: "notka", tx: 16, ty: 2, id: "n_krypta" });
  z.chests = [{ id: "cw_krypta", tx: 17, ty: 10 }];
  z.boss = 1;
  return z;
}

const B = { 103: build103, 104: build104, 105: build105, 106: build106, 107: build107, 108: build108 };
const prevBuild = api.buildTown;
api.buildTown = function buildTown() {
  if (api.qe[103]) return;
  prevBuild();
  for (let id in B) api.qe[id] = B[id]();
  patch78();
  patch84();
};
