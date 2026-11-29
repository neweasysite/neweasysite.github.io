// @ts-nocheck
/* v1.5.6c: dialogi zależne od tego, co gracz NAPRAWDĘ zrobił.
   1) met:<npc> — pierwsza rozmowa z postacią (zapisywana w e.f, więc trafia do zapisu gry). Stare zapisy: tk:<npc> > 0
      albo flagi zadań tej postaci też liczą się jako „poznana”.
   2) AFTER — linie bazowe, które po oddaniu zadania/przedmiotu byłyby nieaktualne („czekam na wynik”), są podmieniane
      na wersję „po”. Dotyczy też krótkiej kwestii nad głową (bark).
   3) Po rozmowie Kamila z Filipem (krok 9 zadania „Zgłoszenie z Mgły”) obaj odchodzą razem do Śródmieścia i znikają,
      flaga filipLeft w zapisie. Wczytanie gry w trakcie: od razu filipLeft (nie stoją jak słupy, nie wraca „powiedz, że to on”). */
import { api } from "../runtime/api.js";

const sqs = (e) => (e.f["sqd:mgla"] ? 99 : e.f["sq:mgla"] ? e.f["sqs:mgla"] || 0 : -1);
const OLD_MET = {
  filip: (f) => f["k:game"] || f["sq:fil2"] || f["sq:fil1"],
  kamil: (f) => f.kamilMet,
};
api.metNpc = function metNpc(e, id) {
  let f = (e && e.f) || {};
  return !!(f["met:" + id] || (f["tk:" + id] || 0) > 0 || (OLD_MET[id] && OLD_MET[id](f)));
};

/* scenka na Rogatkach: Gryzelda mówi tylko to, co może wiedzieć */
api.introLine = function introLine(e) {
  let a = e.f["k:game"]
      ? "Filip? Mały Filip z Wioski, który mówił, że to wszystko gra?"
      : api.metNpc(e, "filip")
        ? "Filip? Mały Filip z Wioski? Co on tu robi?"
        : "Ten chłopiec w czapce… Filip? To ten mały z placu w Wiosce?",
    b = api.metNpc(e, "kamil") ? "Ten wariat z krzaków to… jego tata? Kamil?!" : "Ten facet, który za nim biegnie, to jego tata?";
  return "Gryzelda: „" + a + " " + b + "”";
};

/* ---------- AFTER: linie bazowe nieaktualne po zadaniu ---------- */
const done = (q) => Object.assign((e) => !!e.f["sqd:" + q], { q });
export const AFTER = [
  {
    npc: "zosia", when: (e) => sqs(e) >= 8,
    stale: [0, 1, 2], bark: "Mam wynik! Dobry!",
    lines: [
      "Mam wynik! „Dobry”. Trzymam go w obu rękach, żeby nikt mi go nie schował z powrotem do szuflady.",
      "Pierwszy raz od zawsze na nic nie czekam. Dziwne uczucie. Nogi nie wiedzą, co ze sobą zrobić.",
      "Zaraz pójdę do domu. Jeszcze chwilę posiedzę, ale już nie czekam, tylko siedzę. To duża różnica.",
    ],
  },
  {
    npc: "zosia", when: (e) => !!e.f.ordynator && sqs(e) < 8,
    stale: [2],
    lines: ["Coś huknęło na górze, aż mi się kartoteka przewróciła. Czy to znaczy, że Ordynator już nikogo nie przyjmuje?"],
  },
  { npc: "genowefa", when: done("gar1"), stale: [0], lines: ["Garnek wrócił, ciepły i pusty. Zupa nie dojechała, ale garnek ma się dobrze. Priorytety."] },
  {
    npc: "wladek", when: done("rek1"), stale: [0, 3, 4], bark: "Załatwione!",
    lines: [
      "Władek. Zgłoszenie numer jeden: ZAŁATWIONE. Powiesiłem to słowo nad łóżkiem.",
      "Nie wiem, co robić rano o ósmej. Chyba zadzwonię podziękować. Niech się zdziwią.",
      "Skrzynia z oryginałem pusta, teczka rozpatrzona. Pierwszy raz w życiu nie mam czego reklamować. Trochę mi smutno.",
    ],
  },
  { npc: "danuta", when: done("zguby"), stale: [4], lines: ["Rękawiczki już u ciebie, prawa i lewa. Biuro pierwszy raz w historii ma pusty regał. Aż się boję, że ktoś coś zgubi."] },
  { npc: "hela", when: done("hel1"), stale: [2], lines: ["Siano zważone co do kłaka. Środkowa belka śpi, nie budź jej."] },
  { npc: "hela", when: (e) => !!(e.f["sqd:helSzal"] || e.f["sqd:pas2"]), stale: [1], lines: ["Kłak z muru już nie wisi. Baran Support twierdzi, że to nie był jego kłak. Kłamie, jak każdy support."] },
  { npc: "hela", when: (e) => !!e.f.rekawica, stale: [4], lines: ["Skarbiec otwarty, a Rękawica Kustosza u ciebie. Kamienie na polach boją się teraz twoich rąk."] },
  { npc: "wicek", when: done("pas1"), stale: [0], lines: ["Owce: dwanaście. Policzone z dzwonkiem, więc się zgadza. Bunia dzwoni, jak tylko pomyśli o ucieczce."] },
  { npc: "wicek", when: done("pas2"), stale: [1], lines: ["To Przysiółek za Młynem. Baran za płotem oficjalnie istnieje, ma wełnę z pieczątką. Płotu dalej nie uznaje, ale już legalnie."] },
  { npc: "ola", when: done("ola1"), stale: [2], lines: ["Mój baran nazywa się Support, bo też nigdy nie odpowiada. Całe stado wróciło, Beczka prowadzi i beka na zakrętach."] },
  { npc: "eugeniusz", when: done("bilet"), stale: [2], lines: ["Autobus jeździ! Nie mówię kiedy, bo zapeszę. Bilet masz skasowany, wsiadaj przy słupku."] },
  { npc: "roma", when: (e) => !!e.f.audit, stale: [1], lines: ["AUDYT-BOT już nie mruczy. Paragrafy leżą na podłodze i nikt ich nie zbiera."] },
  { npc: "roma", when: done("rom1"), stale: [2], lines: ["Koniec świata podstemplowany w trzech egzemplarzach. Jeden masz ty, nie zgub, bo duplikatów nie wydaję."] },
  { npc: "zdzich", when: (e) => !!(e.f["sqd:kamMost"] || e.f.mostOpen), stale: [2], lines: ["Za wsią droga dochodzi do rzeki i, uwaga, idzie dalej. Po trzech deskach. Nie skacz na środkowej."] },
  { npc: "darek", when: done("dar1"), stale: [1], lines: ["Paczka bez adresu doręczona Mirkowi. Awizo zdjąłem z drzewa, drzewo przestało się obrażać."] },
  { npc: "staszek", when: done("sta1"), stale: [0], lines: ["Sieję zboże i, uwaga, wyrasta zboże. Pierwszy raz od lat. Tickety poszły w ballady."] },
];
api.dialogAfter = AFTER;
let BASE = null;
const base = () => {
  if (BASE) return BASE;
  BASE = {};
  for (let r of AFTER) BASE[r.npc] || (BASE[r.npc] = (api.bp[r.npc] || []).slice());
  return BASE;
};
/* czy linia jest nieaktualna w tym stanie gry; jeśli tak, zwróć zamiennik */
api.staleSwap = function staleSwap(e, npc, line) {
  let B = base()[npc];
  if (!B) return null;
  let idx = B.indexOf(line);
  if (idx < 0) return null;
  for (let r of AFTER) if (r.npc === npc && r.stale.includes(idx) && r.when(e)) return r.lines[((e.f["tk:" + npc] || 0) + idx) % r.lines.length];
  return null;
};
api.npcBark = function npcBark(e, npc) {
  if (!e || !e.f) return null;
  for (let r of AFTER) if (r.npc === npc && r.bark && r.when(e)) return r.bark;
  return null;
};
/* kamil_t: „Ty też tutaj?” tylko, jeśli gracz już zna Kamila z Wioski */
const KAMIL_NEW = "Ty jesteś Gryzelda? Ta z Wioski, z mieczem? Cała Wioska o tobie gada. Widziałaś małego? Czapka, buzia jak moja, tylko mądrzejsza. Filip. Mój syn.";
const prevFh = api.fh;
api.fh = function fh(e, t, n) {
  let r = prevFh(e, t, n);
  if (!e || !e.f) return r;
  if (r && n === "") {
    r.lines = r.lines.map((l) => {
      let s = api.staleSwap(e, t, l);
      if (s) return s;
      if (t === "kamil_t" && /^Gryzelda\? Ty też tutaj\?/.test(l) && !api.metNpc(e, "kamil")) return KAMIL_NEW;
      return l;
    });
    if ((t === "kamil_t" || t === "filip_t") && e.walkOff) r.lines = [t === "kamil_t" ? "Kamil macha ci ręką, nie puszczając dłoni Filipa. Idą do domu. Prosto." : "Filip ogląda się przez ramię i pokazuje kciuk. Tym razem nie od gry, tylko od siebie."];
  }
  n === "" && !e.f["met:" + t] && ((e.f["met:" + t] = 1), t === "kamil" && (e.f.kamilMet = 1));
  return r;
};

/* ---------- Kamil i Filip odchodzą razem ---------- */
const PATH = [[8.5, 14], [1, 14], [0, 13.5]];
api.walkOffStep = function walkOffStep(e, dt) {
  let w = e.walkOff;
  if (!w) return;
  w.t += dt;
  let all = !0;
  for (let id of ["kamil_t", "filip_t"]) {
    let a = e.np && e.np[id];
    if (!a) continue;
    let k = a._wp || 0;
    if (k >= PATH.length) continue;
    all = !1;
    let off = id === "filip_t" ? 10 : 0,
      gx = PATH[k][0] * 16 + 8 + (k === 0 ? off : 0),
      gy = PATH[k][1] * 16 + 8 + (k > 0 ? off * 0.6 : 0),
      dx = gx - a.x,
      dy = gy - a.y,
      d = Math.hypot(dx, dy),
      sp = 34 * dt;
    if (d <= sp) ((a.x = gx), (a.y = gy), (a._wp = k + 1));
    else ((a.x += (dx / d) * sp), (a.y += (dy / d) * sp));
    ((a.gx = a.x), (a.gy = a.y), (a.moving = !0), (a.walk = (a.walk || 0) + dt), (a.wait = 9));
    Math.abs(dx) > Math.abs(dy) ? ((a.fx = Math.sign(dx)), (a.fy = 0)) : ((a.fx = 0), (a.fy = Math.sign(dy) || 1));
  }
  if (all || w.t > 14) finishWalk(e);
};
function finishWalk(e) {
  e.walkOff = null;
  e.f.filipLeft = !0;
  e.f.filipHome = !0;
  api.placeFilip && api.placeFilip(e);
  e.layerDirty = !0;
  e.dirty = !0;
  api.ne(e, "Kamil i Filip znikają we mgle, za rękę. Na Rogatkach czeka Celina z raportem.", 3.4);
}
api.finishWalk = finishWalk;
const prevYh = api.yh;
api.yh = function yh(e, t, n) {
  prevYh(e, t, n);
  if (!e || !e.f || e.cs) return;
  if (sqs(e) >= 9 && !e.f.filipLeft) {
    if (e.zone === 80 && e.np && e.np.kamil_t) {
      e.walkOff || ((e.walkOff = { t: 0 }), api.ne(e, "Kamil bierze Filipa za rękę. Idą do domu.", 3));
      api.walkOffStep(e, n);
    } else finishWalk(e);
  }
};
/* wejście do strefy (też wczytanie zapisu): sekwencja nie wznawia się, po prostu już poszli */
const prevKs = api.Ks;
api.Ks = function Ks(e, t, x, y) {
  if (e && e.f && sqs(e) >= 9 && !e.f.filipLeft) ((e.walkOff = null), (e.f.filipLeft = !0), (e.f.filipHome = !0));
  if (e && e.f && e.f["sqd:mgla"]) e.f.filipLeft = !0;
  return prevKs(e, t, x, y);
};
