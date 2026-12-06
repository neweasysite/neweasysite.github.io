// @ts-nocheck
/* Pieczęć menu. Hasło nie leży w źródle jako tekst. */
import { api } from "../runtime/api.js";

const MARK = "grz.q7";
const ACTIVE = "grz.qa";
const FLAGS = "grz.qf";

function mix(s) {
  let a = 0x811c9dc5 >>> 0;
  let b = 0x9e3779b9 >>> 0;
  for (let i = 0; i < s.length; i++) {
    let c = s.charCodeAt(i);
    a = Math.imul(a ^ c, 0x01000193) >>> 0;
    b = Math.imul(b ^ (c + ((i * 17) & 255)), 0x85ebca6b) >>> 0;
    a = (a ^ (b >>> 11)) >>> 0;
  }
  a = Math.imul(a ^ s.length, 0x27d4eb2f) >>> 0;
  b = Math.imul(b ^ (a >>> 16), 0xc2b2ae35) >>> 0;
  return [a >>> 0, b >>> 0];
}

const SEAL_A = (0x48604aae ^ 0x138c9cdf) >>> 0;
const SEAL_B = (0xdcc06dba ^ 0x132579df) >>> 0;

/* v1.6.1c: hasło wpisane raz (MARK) zostaje na stałe; osobna flaga ACTIVE włącza i wyłącza tryb boga. */
api.godUnlocked = function godUnlocked() {
  try {
    return window.localStorage.getItem(MARK) === "1";
  } catch {
    return false;
  }
};

api.godOn = function godOn() {
  if (!api.godUnlocked()) return !1;
  try {
    let v = window.localStorage.getItem(ACTIVE);
    if (v === "0") return !1;
    if (v === "1") return !0;
  } catch {}
  return !0;
};

api.godOpen = function godOpen() {
  return api.godUnlocked() && api.godOn();
};

api.godSetOn = function godSetOn(on) {
  if (!api.godUnlocked()) return !1;
  try {
    window.localStorage.setItem(ACTIVE, on ? "1" : "0");
  } catch {}
  return api.godOn();
};

api.godUnlock = function godUnlock() {
  try {
    window.localStorage.setItem(MARK, "1");
    if (window.localStorage.getItem(ACTIVE) !== "0" && window.localStorage.getItem(ACTIVE) !== "1")
      window.localStorage.setItem(ACTIVE, "1");
  } catch {
    /* ta sesja i tak trzyma stan w pamięci */
  }
};

api.godMatch = function godMatch(raw) {
  if (typeof raw !== "string") return false;
  let s = raw.trim();
  if (!s || s.length > 32) return false;
  let d = mix(s);
  return d[0] === SEAL_A && d[1] === SEAL_B;
};

api.godFlags = function godFlags() {
  let o = { imm: false, veil: false };
  try {
    let t = JSON.parse(window.localStorage.getItem(FLAGS) || "null");
    if (t && typeof t === "object") {
      o.imm = !!t.imm;
      o.veil = !!t.veil;
    }
  } catch {
    /* zostaw wyłączone */
  }
  return o;
};

api.godFlip = function godFlip(key) {
  let o = api.godFlags();
  if (key === "imm" || key === "veil") o[key] = !o[key];
  try {
    window.localStorage.setItem(FLAGS, JSON.stringify(o));
  } catch {
    /* tylko ta sesja */
  }
  return o;
};

api.godBind = function godBind(e) {
  if (!e) return e;
  e.god = api.godOpen() ? api.godFlags() : null;
  e.settings = e.settings || {};
  e.settings.godUnlocked = api.godUnlocked();
  e.settings.godOn = api.godUnlocked() ? api.godOn() : !1;
  return e;
};

/* przy wczytaniu zapisu: odtwórz odblokowanie i stan włącz/wyłącz, potem podepnij flagi */
api.godFromSave = function godFromSave(e) {
  let s = e && e.settings;
  if (s && s.godUnlocked) {
    try {
      window.localStorage.setItem(MARK, "1");
    } catch {}
    typeof s.godOn == "boolean" && api.godSetOn(s.godOn);
  }
  return api.godBind(e);
};

/* v1.5.5a: skrót testowy do Cichych Wzgórz (tylko w trybie boga, menu Postać).
   Ustawia fabułę do pokonania Lichwy Lidii włącznie, zapala latarnię, podciąga poziom i sprzęt
   i przenosi na Rogatki (albo do Latarni). Zmienia tylko bieżącą postać; zapis zostaje poprawny. */
const STORY = ["bogdan", "cellarQ", "cellarDone", "riverBlock", "bogdanBridge", "sq:kamMost", "sqd:kamMost", "mostOpen", "depotDoor", "kamienie", "waga", "golem", "westKey", "phantom", "southKey", "pieczatkarz", "reklamator", "king", "seal", "northOpen", "lever1", "plate", "gate", "key", "door", "lever2", "boss", "won", "act2", "westQ", "westDone", "southQ", "southDone", "undead", "lich", "latarniaOn", "mostSeen"];
const GEAR = { war: "eskalacja", ran: "kusza", mag: "burza" };
const landing = (from, to) => {
  let Z = api.qe[from],
    ex = Z && Z.exits.find((x) => x.to === to);
  return ex ? [ex.tx, ex.ty] : null;
};
api.godTown = function godTown(e, where) {
  if (!e || !api.qe[77]) return !1;
  for (let k of STORY) e.f[k] || (e.f[k] = !0);
  e.f["sqs:kamMost"] = e.f["sqs:kamMost"] || 1;
  for (let z of [0, 1, 2, 9, 11, 13, 15, 38, 60, 75]) e.f["vz:" + z] = !0;
  while (e.lvl < 16) (e.lvl++, (e.pts += e.lvl % 5 === 0 ? 2 : 1));
  e.xp = Math.min(e.xp, api.$o(e.lvl) - 1);
  let w = GEAR[e.look && e.look.cls];
  w && e.weapons.indexOf(w) < 0 && e.weapons.push(w);
  w && (e.weapon = w);
  /* v1.5.6b: skrót testowy daje latarkę i radio (żeby dało się testować szum).
     v1.6.1i: latarka jest wyłączona, dopóki gracz jej nie zapali — w normalnej grze oba przedmioty i tak dostaje dopiero od Celiny / Wacława. */
  ((e.f.latarka = !0), (e.f.latarkaOn = !1), (e.f.radyjko = !0), (e.f.radioOff = !1));
  e.coins = Math.max(e.coins, 300);
  e.potsHp = Math.max(e.potsHp || 0, api.vi || 4);
  e.potsMp = Math.max(e.potsMp || 0, api.vi || 4);
  e.hp = api.Ze(e);
  e.mp = api.ut(e);
  let to = where === "latarnia" ? 75 : 77,
    L = to === 77 ? landing(75, 77) : landing(60, 75);
  if (!L) return !1;
  to === 77 && (e.cp = { zone: 77, x: api.Y(32), y: api.Y(20) });
  api.Ks(e, to, api.Y(L[0]), api.Y(L[1]));
  e.layerDirty = !0;
  e.dirty = !0;
  api.ne(
    e,
    to === 77
      ? "Skrót testowy: Ciche Wzgórza. Fabuła aktu 2 zaliczona, latarnia świeci, poziom 16. Punkty rozdaj w menu Postać."
      : "Skrót testowy: Latarnia Opóźnień. Most do Cichych Wzgórz już widać.",
    4.2,
  );
  return !0;
};
