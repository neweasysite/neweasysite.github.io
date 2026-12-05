// @ts-nocheck
/* v1.6.1: logika Alei Petentów, Zaułka Archiwalnego, Celi nr 0 i kościoła (strefy 103–108).
   - klucz do Celi nr 0 wypada z kitla Ordynatora (stare zapisy po Ordynatorze dostają go przy wejściu do strefy),
   - więzień (były kierownik archiwum) zdradza kod bramy Zaułka; bramka przyjmuje kod tylko od kogoś, kto go usłyszał,
   - zagadka 5 (dzwonnica): pięć lin jak dźwignie, rytm psalmu z ogłoszeń parafialnych (BIM, cisza, BIM, BIM, cisza),
     liny 2→3 i 4→5 splątane (zeszyt kościelnego w zakrystii); zamek krypty = flaga „dzwony”,
   - boss: Proboszcz Petentów w krypcie → Pieczęć Wzgórza 2/3, Klucz z Paragonem, Bilet Wstępu (nieważny),
   - scenka: Filip mignie przy ołtarzu, Kamil biegnie nawą (raz na zapis, unik pomija, kadr pod pion). */
import { api } from "../runtime/api.js";

const nb = (s) => (typeof s === "string" ? (api.nbsp ? api.nbsp(s) : api.nb160 ? api.nb160(s) : s) : s);
const say = (e, t, d = 3.6) => api.ne(e, nb(t), d);
const T = 16;
const PX = (t) => t * T + 8;
const touch = (c) => ((c.dirty = !0), (c.layerDirty = !0));
const leave = { label: "Odejdź", end: !0 };
const KOD = "047";

const NOTES = {
  n_aleja:
    "List gończy przyklejony do latarni: „Poszukiwany: kierownik archiwum. Winny tego, że niczego nie zgubił. Ostatnio widziany w Celi nr 0, gdzie siedzi”. Ktoś dopisał długopisem: „To nie jest poszukiwanie, to jest adres”.",
  n_zaulek:
    "Karton z archiwum, rozmokły od mgły. Na wieku: „Sprawy przekazane do kościoła. Proboszcz przyjmuje, rozpatruje i zakopuje”. W środku same okładki. Treść poszła do krypty.",
  n_cela:
    "Wydrapane na ścianie celi, równymi rzędami: „0, 0, 0, 0”. Na samym dole, pismem kierownika archiwum: „Liczę sprawy, które załatwiono od ręki. Wynik się zgadza”.",
  n_ogloszenia:
    "Ogłoszenia parafialne: „Psalm na niedzielę zwykłą dzwonnik wydzwania w rytmie: BIM, cisza, BIM, BIM, cisza. Dzwony liczy się od schodów. Kto pomyli rytm, dzwoni od nowa, bo Pan Bóg nie przyjmuje poprawek”.",
  n_kazanie:
    "Kazanie zostawione na ambonie: „Błogosławieni czekający, albowiem ich jest kolejka. Nie lękajcie się numerka. Numerek zna was lepiej niż wy siebie”. Pod spodem podpis: Proboszcz Petentów.",
  f_rys8:
    "Rysunek Filipa wsunięty między ławki: kościół, nad nim dzwony, a pod podłogą ktoś w sutannie z pieczątką zamiast krzyża. Podpis: „PAN Z PIECZĄTKĄ MIESZKA POD SPODEM. NIE DAJ SIĘ OSTEMPLOWAĆ”.",
  n_zakrystia:
    "Zeszyt kościelnego, ostatnia strona: „Liny w dzwonnicy splątane od powodzi. Pociągniesz drugą, odezwie się też trzecia. Pociągniesz czwartą, odezwie się piąta. Pierwsza, trzecia i piąta chodzą osobno. Proboszcz każe nie rozplątywać, bo to tradycja”.",
  n_krypta:
    "Tabliczka nad niszami: „Tu spoczywają sprawy rozpatrzone odmownie. Requiescant in archivo”. Na każdej niszy ten sam stempel: ODRZUCONO.",
};
const OBJ = { bramka_103: "Klawiatura bramy", ogloszenia_106: "Ogłoszenia parafialne" };
const ENTER = {
  103: "Aleja Petentów. Biuro Podawcze ma przerwę od trzydziestu lat. Na wschodnim końcu brama Zaułka Archiwalnego, zamknięta na kod.",
  104: "Zaułek Archiwalny. Kartony z aktami mokną we mgle. Na końcu zaułka stoi kościół, a dzwonnica milczy.",
  105: "Cela nr 0. Na pryczy siedzi mężczyzna w szarym garniturze i odlicza do zera. Potem zaczyna od nowa.",
  106: "Kościół, nawa. Ławki ustawione jak w poczekalni. Przy wejściu tablica z ogłoszeniami parafialnymi, za ołtarzem krata do krypty.",
  107: "Dzwonnica. Pięć lin zwisa od dzwonów, liczonych od schodów. Za ścianą zakrystia.",
  108: "Krypta. Nisze z aktami zamiast trumien. Ktoś tu odprawia rozpatrywanie.",
};
const DF = { 103: 22, 104: 22, 105: 21, 106: 22, 107: 22, 108: 24 };
const chest = (c, pts, msg, extra) => ({
  c,
  pts,
  open(e) {
    ((e.coins += c), pts && (e.pts += pts), extra && extra(e), (e.dirty = !0));
    say(e, msg + " +" + c + " groszy" + (pts ? ", +" + pts + " punkt rozwoju." : "."), 4.4);
    api.G(e, "item");
  },
});
const CHESTS = {
  cw_zakrystia: chest(120, 0, "Szafa w zakrystii. Komże, kadzidło po terminie i taca z groszami, których nikt nie policzył.", (e) => (e.potsHp = Math.min(api.vi, (e.potsHp || 0) + 1))),
  cw_krypta: chest(160, 1, "Nisza z aktami. Teczka „Sprawy do rozpatrzenia po śmierci”, a w niej grosze i +1 eliksir zdrowia.", (e) => (e.potsHp = Math.min(api.vi, (e.potsHp || 0) + 1))),
};
const LOOK_WIEZIEN = { body: "#5a5a62", head: "#e0c4a4", hair: "#9a9a9a", style: 0, legs: "#3a3a42" };

function setup() {
  if (api.bp.bramka_103) return;
  for (let id in OBJ) ((api.bp[id] = ["..."]), (api.Zn[id] = OBJ[id]), api.ep && (api.ep[id] = 0), api.NPC_LINE && (api.NPC_LINE[id] = OBJ[id]));
  api.Zn.wiezien = "Więzień z Celi nr 0";
  api.bp.wiezien = ["..."];
  api.Is.wiezien = LOOK_WIEZIEN;
  api.ep && (api.ep.wiezien = 0);
  api.NPC_LINE && (api.NPC_LINE.wiezien = "…trzy, dwa, jeden, zero.");
  for (let k in NOTES) NOTES[k] = nb(NOTES[k]);
  for (let k in ENTER) ENTER[k] = nb(ENTER[k]);
  api.townNotes && Object.assign(api.townNotes, NOTES);
  Object.assign(api.specialChests, CHESTS);
  Object.assign(api.enterHints, ENTER);
  for (let id in DF) api.Df && ((api.Df[id] = DF[id]), (api.Fk[id] = Math.round((4.4 + (DF[id] - 19) * 0.2) * 10) / 10));
  api.beastNames && (api.beastNames.proboszcz = "Proboszcz Petentów");
}
const prevExt = api.extendNpcs;
api.extendNpcs = function extendNpcs() {
  prevExt && prevExt();
  setup();
};
const prevVerb = api.objVerb;
api.objVerb = (id) => (String(id || "").indexOf("bramka_") === 0 ? "Użyj" : String(id || "").indexOf("ogloszenia_") === 0 ? "Sprawdź" : prevVerb ? prevVerb(id) : null);

/* ---------- rozmowy ---------- */
function wiezien(e, n) {
  let base = [
    "Mężczyzna w szarym garniturze siedzi na pryczy i odlicza: „…trzy, dwa, jeden, zero. I od nowa”. Na klapie marynarki identyfikator: KIEROWNIK ARCHIWUM.",
  ];
  if (n === "x:kod")
    return {
      lines: [
        "„Zaułek Archiwalny? Brama na kod. Kod to sygnatura ostatniej sprawy, którą przyjąłem do archiwum: zero, cztery, siedem. Potem przyszedł Proboszcz Petentów, powiedział, że archiwum to grzech pychy, i zakopał akta pod kościołem”.",
        "„Mnie zamknęli tutaj, bo niczego nie zgubiłem. W tym mieście to podejrzane”.",
      ],
      opts: [{ label: "Zapytaj o kościół", act: () => "x:kos" }, leave],
    };
  if (n === "x:kos")
    return {
      lines: [
        "„Krypta jest pod nawą, za ołtarzem. Krata puszcza po psalmie, a psalm dzwoni dzwonnica. Rytm wisi w ogłoszeniach parafialnych, bo Proboszcz wszystko ogłasza, nawet tajemnice”.",
      ],
      opts: [leave],
    };
  if (n === "x:fil")
    return {
      lines: ["„Mały w czapce? Przechodził korytarzem. Pytał, czy archiwum ma kopię wyjścia. Powiedziałem, że oryginał zgubiono. Pierwszy raz w życiu skłamałem”."],
      opts: [{ label: "Zapytaj o Zaułek Archiwalny", act: (c) => kodAct(c) }, leave],
    };
  return {
    lines: base.concat(e.f.kodZaulek ? ["„Zero, cztery, siedem. Proszę nie zapisywać. Zapisane rzeczy trafiają do archiwum, a archiwum do krypty”."] : []),
    opts: [{ label: "Zapytaj o Zaułek Archiwalny", act: (c) => kodAct(c) }, { label: "Zapytaj o chłopca w czapce", act: () => "x:fil" }, leave],
  };
}
function kodAct(c) {
  if (!c.f.kodZaulek) ((c.f.kodZaulek = !0), touch(c), api.G(c, "item"));
  return "x:kod";
}
function bramka(e, n) {
  if (e.f.zaulekOtwarty) return { lines: ["Klawiatura świeci na zielono: 0 4 7. Brama Zaułka Archiwalnego stoi otworem i skrzypi na wietrze, którego nie ma."], opts: [leave] };
  let k = (e.f.bramkaK || "000").split("").map(Number),
    inc = (i) => (c) => {
      let a = (c.f.bramkaK || "000").split("").map(Number);
      a[i] = (a[i] + 1) % 10;
      c.f.bramkaK = a.join("");
      api.G(c, "swap");
      return "";
    };
  return {
    lines: [
      n === "x:bbad"
        ? "Klawiatura piszczy: „SYGNATURA NIEZNANA”. Gdzieś za bramą przewraca się karton z aktami."
        : n === "x:bguess"
          ? "Kod pasuje, ale klawiatura nie wierzy: „Skąd znasz sygnaturę? Podaj źródło”. Źródło siedzi w Celi nr 0 na komisariacie."
          : "Klawiatura przy bramie Zaułka Archiwalnego. Trzy pokrętła z cyframi. Napis: „Wpisz sygnaturę ostatniej przyjętej sprawy”.",
      "Ustawione: " + k.join(" ") + ".",
    ],
    opts: [
      { label: "Pierwsze pokrętło (" + k[0] + ") +1", act: inc(0) },
      { label: "Drugie pokrętło (" + k[1] + ") +1", act: inc(1) },
      { label: "Trzecie pokrętło (" + k[2] + ") +1", act: inc(2) },
      {
        label: "Zatwierdź",
        act: (c) => {
          if ((c.f.bramkaK || "000") !== KOD) return (api.G(c, "hurt"), "x:bbad");
          if (!c.f.kodZaulek) return (api.G(c, "block"), "x:bguess");
          ((c.f.zaulekOtwarty = !0), touch(c), api.G(c, "chime"), api.Bt && api.Bt(c, 2));
          say(c, "Zamek brzęczy, siatka odjeżdża na bok. Zaułek Archiwalny prowadzi prosto do kościoła.", 4);
          return "";
        },
      },
      leave,
    ],
  };
}
function ogloszenia(e) {
  e.f["nt:n_ogloszenia"] || ((e.f["nt:n_ogloszenia"] = !0), (e.dirty = !0));
  return {
    lines: [
      "Ogłoszenia parafialne. 1. Msza za petentów, którzy nie doczekali: codziennie, bez godziny. 2. Spowiedź tylko z numerkiem.",
      "3. Psalm na niedzielę zwykłą dzwonnik wydzwania w rytmie: BIM, cisza, BIM, BIM, cisza. Dzwony liczy się od schodów. 4. Proboszcz przyjmuje w krypcie, wyjątkowo zawsze.",
    ],
    opts: [leave],
  };
}
const prevFh = api.fh;
api.fh = function fh(e, t, n) {
  let r =
    t === "wiezien" ? wiezien(e, n) :
    t === "bramka_103" ? bramka(e, n) :
    t === "ogloszenia_106" ? ogloszenia(e) :
    t === "drzwi_82" && e.f.kluczParagon
      ? { lines: ["Drzwi na zaplecze sklepu. Klucz z Paragonem wchodzi w zamek do połowy i staje. Zza drzwi szept: „Najpierw Stempel Ważności. Bez stempla klucz jest nieważny, jak bilet”."], opts: [leave] }
      : void 0;
  if (r === void 0) return prevFh(e, t, n);
  r.lines = r.lines.map(nb);
  return r;
};

/* ---------- dzwonnica: odpowiedź dzwonów zamiast „wzoru na kracie” ---------- */
const prevFlip = api.flipToggle;
api.flipToggle = function flipToggle(e, id) {
  let was = e.f.dzwony;
  prevFlip(e, id);
  if (e.zone !== 107 || was) return;
  let z = api.qe[107];
  if (!e.f.dzwony) {
    let st = z.toggles.map((t) => (e.f["tog:107:" + t.tx + ":" + t.ty] ? "BIM" : "cisza")).join(", ");
    say(e, "Dzwony od schodów: " + st + ".", 3.2);
  } else ((e.layerDirty = !0), api.Bt && api.Bt(e, 3));
};

/* ---------- boss: Proboszcz Petentów ---------- */
function spawnProboszcz(e) {
  let b = api.Pi(e, "phantom", PX(12), PX(6), "");
  b.hp = b.maxHp = Math.round(b.maxHp * 2.1);
  b.boosted = b.prb = !0;
  e.enemies.push(b);
  say(e, "Proboszcz Petentów: „Proszę wziąć numerek i uklęknąć. Rozpatrzę cię odmownie”. Pieczątka w jego dłoni dymi jak kadzielnica.", 4.6);
  api.G(e, "boss");
}
const prevPh = api.ph;
api.ph = function ph(e, t) {
  let zone = e.zone;
  prevPh(e, t);
  if (zone === 102 && t.kind === "phantom" && !e.f.kluczCela) ((e.f.kluczCela = !0), touch(e));
  if (zone === 108 && t.kind === "phantom" && !e.f.proboszcz) {
    Object.assign(e.f, { proboszcz: !0, pieczec2: !0, kluczParagon: !0, biletNiewazny: !0 });
    touch(e);
    api.G(e, "win");
    api.Ct(e, 1.4, 1.3, t.x, t.y);
    say(e, "Proboszcz Petentów rozsypuje się na ostemplowane kartki. Zostaje Pieczęć Wzgórza (2/3), klucz z przypiętym paragonem i Bilet Wstępu do wesołego miasteczka. Na bilecie stempel: NIEWAŻNY.", 6);
  }
};
const prevKs = api.Ks;
api.Ks = function Ks(e, t, n, i) {
  /* stare zapisy: Ordynator pokonany przed v1.6.1, więc klucz do celi dochodzi teraz */
  e && e.f && e.f.ordynator && !e.f.kluczCela && (e.f.kluczCela = !0);
  prevKs(e, t, n, i);
  e._prbSp = 0;
};
const prevYh = api.yh;
api.yh = function yh(e, t, n) {
  prevYh(e, t, n);
  if (!e || e.dead || e.cs) return;
  if (e.zone === 108 && !e.f.proboszcz && !e._prbSp && e.py > 3 * T) ((e._prbSp = 1), spawnProboszcz(e));
  for (let b of e.enemies) {
    if (!b.alive || !b.prb || b.summoned || b.hp > b.maxHp * 0.5) continue;
    b.summoned = !0;
    for (let k = -1; k <= 1; k += 2) e.enemies.push(api.Pi(e, "zombie", b.x + k * 24, b.y + 12, ""));
    say(e, "Proboszcz: „Ministranci! Taca!”. Z nisz wychodzą petenci w komżach, z numerkami w zębach.", 3.6);
    api.G(e, "boom");
    api.Bt && api.Bt(e, 2);
  }
};

/* ---------- dziennik ---------- */
const prevJ = api.journalExtra;
api.journalExtra = function journalExtra(e) {
  let out = prevJ ? prevJ(e) : [];
  if (e.f.kluczParagon) out.push("Klucz z Paragonem i Bilet Wstępu (nieważny) po Proboszczu. Paragon jest ze sklepu „Wszystko po 4,99”, z zaplecza.");
  else if (e.f.zaulekOtwarty) out.push("Brama Zaułka otwarta. Kościół: dzwonnica, potem krypta pod nawą.");
  else if (e.f.kodZaulek) out.push("Kod bramy Zaułka Archiwalnego (Aleja Petentów): 0 4 7.");
  else if (e.f.kluczCela) out.push("Klucz do Celi nr 0: komisariat w Śródmieściu, drzwi w głębi.");
  return out.map(nb);
};

/* ---------- scenka: Filip przy ołtarzu ---------- */
const S = api.SCENES160;
const path = (c, k, pts, v, n) => {
  let i = c[k + "i"] || 0;
  while (i < pts.length) {
    let [x, y] = pts[i],
      dx = x - c[k + "x"],
      dy = y - c[k + "y"],
      d = Math.hypot(dx, dy);
    if (d < 0.5) {
      i++;
      continue;
    }
    let s = Math.min(d, v * n);
    c[k + "x"] += (dx / d) * s;
    c[k + "y"] += (dy / d) * s;
    let f = Math.abs(dx) >= Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)];
    k === "f" ? ((c.ffx = f[0]), (c.ffy = f[1]), (c.fm = 1)) : ((c.kfx = f[0]), (c.kfy = f[1]), (c.km = 1));
    break;
  }
  c[k + "i"] = i;
  return i >= pts.length;
};
if (S && !S.ko106) {
  S.ko106 = {
    zone: 106,
    setup: (c) => Object.assign(c, { fx: PX(10), fy: PX(4) + 6, ffx: 0, ffy: 1, kx: PX(10), ky: PX(13), kfx: 0, kfy: -1, vx: PX(14) }),
    beats: [
      { d: 2.6, run: (e, c, bt) => ((c.fa = Math.min(1, bt / 0.6)), bt > 1.2 && !c.q && ((c.q = 1), api.Ne(e, c.fx, c.fy - 26, "?", "#ffffff")), [c.fx, c.fy, 2.2]) },
      {
        d: 3.4,
        on: (e) => say(e, "Filip: „Pani Gryzeldo, tu się nie modli. Tu się czeka. Dzwony powiedzą kiedy”.", 3.6),
        run: (e, c, bt, n) => (bt > 1.5 && (path(c, "f", [[c.vx, c.fy]], 30, n), (c.mist = 1)), (c.fa = bt < 2.5 ? 1 : Math.max(0, 1 - (bt - 2.5) / 0.7)), [c.fx, c.fy, 3]),
      },
      { d: 1.0, run: (e, c) => ((c.fa = 0), [c.vx - 16, c.fy, 3]) },
      {
        d: 4.2,
        on: (e) => (say(e, "Kamil: „Filip! Synku, to tata! Nie chowaj się za ołtarzem!”", 4.2), api.G(e, "dash")),
        run: (e, c, bt, n) => {
          c.ka = 1;
          let done = bt > 0.3 && path(c, "k", [[PX(10), PX(5)], [c.vx - 12, PX(5)]], 74, n);
          c.ka = done ? Math.max(0, 1 - (c.kt = (c.kt || 0) + n) / 0.8) : 1;
          return [c.kx + (c.kfx || 0) * 20, c.ky - 10 + (c.kfy || 0) * 18, 6];
        },
      },
      { d: 3.0, on: (e) => say(e, "Gryzelda: „Kamil też go widział. Dzwony powiedzą kiedy, czyli trzeba je rozdzwonić”.", 3.6), run: (e, c) => ((c.fa = c.ka = 0), [c.px, c.py, 2]) },
    ],
  };
  S.ko106.total = S.ko106.beats.reduce((a, b) => a + b.d, 0);
}
api.NOTES161 = NOTES;
