// @ts-nocheck
/* v1.5.5: unikalne funkcje nowych miejsc i życie Cichych Wzgórz.
   Przystanek Donikąd: autobus Linii Zero (szybka podróż między poznanymi słupkami, po zdobyciu biletu).
   Polana Zgubionych Rzeczy: zadanie „Biuro Rzeczy Znalezionych”, nagroda Rękawiczki Danuty (do założenia).
   Skup Makulatury: makulatura z potworów → grosze albo rzadkie rzeczy.
   Latarnia Opóźnień: światło Lecha odsłania ukryte kładki (po Lidii także most we mgle do miasta).
   Altana Ogrodniczki: grządka, z której po czasie zbierasz eliksir albo trwały bonus do HP.
   Ciche Wzgórza: zadanie „Zgłoszenie z Mgły”, notatki, syrena i druga strona mgły, Radyjko. */
import { api } from "../runtime/api.js";
import { STOPS } from "../world/town.js";

const BOSSY = new Set(["king", "golem", "phantom", "lich", "audit", "morok", "stamper", "reklamator", "nest"]);
const say = (e, t, d = 3.6) => api.ne(e, t, d);
const mins = (s) => (s >= 60 ? Math.floor(s / 60) + " min " + (Math.ceil(s) % 60) + " s" : Math.ceil(s) + " s");

/* ---------- NPC ---------- */
const NPCS = {
  celina: {
    name: "Policjantka Celina",
    look: { body: "#2a3a5a", head: "#f1c7a0", hair: "#3a2418", style: 1, extra: "cap", legs: "#1a2238" },
    speed: 0,
    line: "Posterunek Rogatki. Mgła nie ma prawa jazdy.",
    lines: [
      "Celina, posterunek Rogatki. Pilnuję wjazdu do miasta od trzydziestu lat. Nikt nie wjechał. Ty jesteś pierwsza, więc wypisuję mandat za odwagę.",
      "Radio w radiowozie szumi, jak coś się zbliża. Szumi cały czas. Przestałam je wyłączać, bo wtedy szumi we mnie.",
      "Jak zawyje syrena, mgła się odwraca na lewą stronę. Wszystko robi się rdzawe i głodne. Po chwili wraca. Prawie wszystko.",
      "Kapliczka za radiowozem działa. Ksiądz poświęcił ją od strony mgły, na wszelki wypadek.",
    ],
  },
  zosia: {
    name: "Mała Zosia",
    look: { body: "#6a6a8a", head: "#f1d7c0", hair: "#d8c890", style: 1, extra: "folder", legs: "#4a4a5a" },
    speed: 0,
    line: "Pani też czeka na wynik?",
    lines: [
      "Jestem Zosia. Czekam na wynik badania. Pani w rejestracji powiedziała, żebym chwilę poczekała. To było dawno, bo wtedy jeszcze była pani w rejestracji.",
      "Jak długo się czeka, to mgła rośnie. Ja czekam bardzo długo. Przepraszam za miasto.",
      "Ordynator ma mój wynik w szufladzie na górze. Mówi, że wydaje wyniki tylko osobiście. Osobiście się nie pokazuje.",
    ],
  },
  halszka: {
    name: "Kasjerka Halszka",
    look: { body: "#8a8a9a", head: "#d8dce0", hair: "#b0b4c0", style: 1, extra: "folder", legs: "#5a5a6a" },
    speed: 0,
    line: "Wszystko po 4,99. Ja też.",
    lines: [
      "Halszka, kasa numer jeden. Kasa numer dwa jest nieczynna od otwarcia. Wszystko po 4,99, a reszty nie wydaję, bo reszta zginęła we mgle.",
      "Klienci przestali przychodzić, ale ja dalej mówię „Dzień dobry” do drzwi. Drzwi czasem odpowiadają.",
      "Eliksiry mam na zapleczu. Termin ważności: do wyjaśnienia.",
    ],
  },
  waclaw: {
    name: "Sierżant Wacław",
    look: { body: "#2a3a5a", head: "#c8d0d8", hair: "#e0e0e8", style: 0, extra: "cap", legs: "#1a2238" },
    speed: 0,
    line: "Dyżur trwa. Ja też trwam.",
    lines: [
      "Sierżant Wacław, dyżurny. Służbę skończyłem w 1994, ale nikt mnie nie zmienił. Zmienił się tylko kolor skóry, na mglisty.",
      "W tym mieście klucze leżą tam, gdzie je ktoś zgubił w pośpiechu. Szuka się ich w szufladach, pod kasami i w lodówkach.",
      "Jak coś cię goni, to biegnij w stronę światła. Jak światło cię goni, to też biegnij.",
    ],
  },
};
const NOTES = {
  n_stacja:
    "Kartka przy kasie: „Benzyna skończyła się w czwartek. Mgła w piątek. W sobotę skończyła się kawa i wtedy zrobiło się naprawdę strasznie”.",
  n_sklep:
    "Paragon na podłodze: „1× chleb, 1× świeczki, 4× baterie do radia, 1× sok pomidorowy”. Na odwrocie: „Radio szumi, kiedy ONE są blisko. Nie wyłączać”.",
  n_apteka:
    "Recepta: „Na mgłę: dwa razy dziennie wyjść z miasta. Pacjent nie wykupił, bo wyjścia nie było w refundacji”.",
  n_policja:
    "Raport z dyżuru: „Zgłoszenie numer 0: dziecko czeka na wynik w szpitalu. Status: w trakcie. Przekazano do mgły”.",
  n_goda1:
    "Kartka na lodówce: „Wyjechałem po sok pomidorowy. Bez soli i pieprzu, bo tak się pije. Wracam za piętnaście minut. K. Goda”. Data: 1987.",
  n_goda2:
    "Pamiętnik K. Gody: „Woźny ze szkoły oddał mi klucz na przechowanie, bo u mnie nic nie ginie. Potem zgubiłem woźnego”.",
  n_szkola:
    "Plan lekcji na tablicy: „Dzwonek na przerwę: pierwszy i trzeci dzwoni, środkowy śpi”. Ktoś dopisał kredą: „Dzwonki są połączone sznurkiem, nie ufaj im”.",
  n_szpital:
    "Tabliczka w rejestracji: „Wyniki wydaje wyłącznie Ordynator. Ordynator przyjmuje na piętrze. Piętro przyjmuje tylko odważnych”.",
  n_oddzial:
    "Karta pacjenta: „Zosia, lat 8. Badanie: zwykłe. Wynik: dobry. Wydać: kiedyś”. Pieczątka Ordynatora jest rozmazana, jakby się bała.",
};
api.townNotes = NOTES;
/* od którego kroku zadania „mgla” notatka leży na ziemi */
api.noteReq = { f_rys1: 0, n_stacja: 1, n_sklep: 1, n_sklep2: 1, f_rys3: 4 };
const STOP_NAMES = { 72: "Przystanek Donikąd" };

/* ---------- zadania ---------- */
function freeNear(zid, px, py) {
  let z = api.qe[zid];
  for (let r = 0; r < 10; r++)
    for (let dy = -r; dy <= r; dy++)
      for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        let x = px + dx,
          y = py + dy,
          c = (z.t[y] || [])[x];
        if (!c || !".,:".includes(c)) continue;
        if ((z.npcs || []).concat(z.chests || [], z.items || []).some((n) => n.tx === x && n.ty === y)) continue;
        if (z.exits.some((e) => x >= e.x0 - 2 && x <= e.x1 + 2 && y >= e.y0 - 2 && y <= e.y1 + 2)) continue;
        return [x, y];
      }
  return [px, py];
}
function quests() {
  let [bx, by] = freeNear(30, 3, 7),
    [ox, oy] = freeNear(2, 20, 20),
    [px, py] = freeNear(38, 12, 8),
    [cx, cy] = freeNear(1, 52, 8);
  const Q = [
    {
      id: "bilet",
      name: "Bilet Linii Zero",
      giver: "eugeniusz",
      ask: "Kiedy odjazd?",
      offer:
        "Odjazd jest wtedy, kiedy masz bilet. Biletu nie mam, bo automat zjadł ostatni rulon, a Zegarmistrz Horacy zabrał automat do naprawy, bo tykał. Bilet został w Wieży Zegarowej. Przynieś go, to zawiozę cię wszędzie, gdzie stoi słupek przystanku.",
      accept: "Bilet jest żółty i pachnie smarem. Jak znajdziesz zielony, to nie jest bilet, tylko liść.",
      prog: "Bez biletu nie jeżdżę. Taki regulamin. Sam go napisałem.",
      turn: "Mam bilet!",
      done:
        "Skasowany! Linia Zero przyjmuje cię na pokład. Autobus podjeżdża co jakiś czas, a wsiąść możesz przy każdym słupku przystanku, który już zagadałaś. Słupki są obrażalskie, trzeba je najpierw zagadać.",
      reward: { c: 20, xp: 40 },
      steps: [
        {
          t: "item", z: 30, tx: bx, ty: by, name: "Bilet Linii Zero", ic: "bilet",
          hint: "Wnętrze Wieży Zegarowej w Wiosce",
          fin: "Bilet Linii Zero! Ważny od wczoraj do odwołania. Wracaj do Eugeniusza na Przystanek Donikąd.",
        },
      ],
    },
    {
      id: "zguby",
      name: "Biuro Rzeczy Znalezionych",
      giver: "danuta",
      ask: "Mogę coś oddać właścicielom?",
      offer:
        "Wreszcie ktoś z inicjatywą! Trzy zguby zgłoszono, ale nikt nie przyszedł ich szukać. Okulary Henia z karczmy wypadły mu w Lesie Szeptów, parasolka Grażyny poleciała do Przysiółka za Młynem, a czapka Zenka została na Łące, za rzeką. Znajdź i oddaj. Za komplet dam ci coś, czego nie oddałam nikomu: moją jedyną parę rękawiczek.",
      accept: "Najpierw okulary. Henio bez nich bierze kufel za kota i odwrotnie. Kot jest niezadowolony.",
      prog: "Zguby dalej leżą, właściciele dalej narzekają. Jak zawsze.",
      turn: "Wszystko oddane!",
      done:
        "Wszystko wróciło do właścicieli! Pierwszy raz od otwarcia biura. Proszę, oto para rękawiczek. Prawa i lewa, sprawdzone dwa razy. Załóż w menu broni.",
      reward: { c: 40, xp: 90, p: 1 },
      steps: [
        { t: "item", z: 2, tx: ox, ty: oy, name: "Okulary Henia", ic: "okulary", hint: "Las Szeptów", fin: "Okulary Henia! Jedno szkło pęknięte, drugie brudne. Zanieś je do karczmy." },
        {
          t: "talk", to: "henio", ask: "To pana okulary?", hint: "Stały Bywalec Henio, Karczma Pod Pełną Kolejką",
          txt: "Moje okulary! Teraz widzę, że to, co piłem od tygodnia, to był wazon z kwiatami. Dzięki. Nie mów Mietkowi.",
          ok: "Proszę bardzo",
        },
        { t: "item", z: 38, tx: px, ty: py, name: "Parasolka Grażyny", ic: "parasol", hint: "Przysiółek za Młynem", fin: "Parasolka w groszki. Jeden groszek odpadł, ale reszta się trzyma. Grażyna mieszka w Wiosce." },
        {
          t: "talk", to: "grazyna", ask: "Pani parasolka?", hint: "Sąsiadka Grażyna, Wioska Cierpliwość",
          txt: "Moja parasolka! Wiatr mi ją porwał, kiedy plotkowałam pod wiatr. Teraz będę plotkować z wiatrem.",
          ok: "Proszę",
        },
        { t: "item", z: 1, tx: cx, ty: cy, name: "Czapka Zenka", ic: "czapka", hint: "Łąka Czekania, za rzeką", fin: "Czapka myśliwska z piórkiem. Piórko wygląda na obrażone. Zenek poluje na Łące." },
        {
          t: "talk", to: "zenek", ask: "Pana czapka?", hint: "Myśliwy Zenek, Łąka Czekania",
          txt: "Czapka! Bez niej gluty mnie nie szanowały. Teraz będą się bać. Albo przynajmniej śmiać z daleka.",
          ok: "Proszę",
        },
      ],
    },
    {
      id: "mgla",
      name: "Zgłoszenie z Mgły",
      giver: "celina",
      gate: ["lich"],
      ask: "Co tu się stało?",
      offer:
        "Zgłoszenie numer zero. Przyszło stąd trzydzieści lat temu i nikt go nie zamknął. Mała Zosia czeka w szpitalu na wynik badania, a mgła rośnie od jej czekania. Szpital otwiera się tylko z Kartą Oddziału. Klucze w tym mieście krążą jak plotki: jeden prowadzi do drugiego. Pierwszy leży w Stacji Benzynowej, pod kasą.",
      accept: "Stacja jest tu, przy Rogatkach. Uważaj na mgłę. I na to, co w niej chodzi na czworakach.",
      prog: "Zgłoszenie zero dalej otwarte. Radio szumi, a ja piszę raport.",
      turn: "Zosia dostała wynik",
      done:
        "Mgła rzednie! Pierwszy raz od trzydziestu lat widzę drugą stronę ulicy. Okazało się, że tam też jest mgła, ale cieńsza. Zgłoszenie zero zamknięte. Masz nagrodę i radyjko z radiowozu: szumi, kiedy coś się zbliża.",
      reward: { c: 250, xp: 400, p: 2 },
      steps: [
        {
          t: "item", z: 81, tx: 4, ty: 3, name: "Klucz z breloczkiem psa", ic: "klucz2",
          hint: "Stacja Benzynowa, pod kasą",
          fin: "Klucz z breloczkiem w kształcie psa. Na breloczku wydrapane: „Dom Godów, Ulica Lipowa”. Lipowa zaczyna się za Śródmieściem.",
        },
        {
          t: "item", z: 85, tx: 7, ty: 3, name: "Klucz do Szkoły", ic: "klucz2",
          hint: "Dom Godów na Ulicy Lipowej",
          fin: "Klucz do Szkoły Podstawowej nr 0. Woźny przypiął do niego karteczkę: „Nie zgubić”. Szkoła stoi przy tej samej ulicy.",
        },
        {
          t: "item", z: 86, tx: 9, ty: 2, name: "Karta Oddziału", ic: "karta",
          hint: "Szkoła Podstawowa nr 0, pokój nauczycielski za kratą",
          fin: "Karta Oddziału! Czytnik w szpitalu ją przyjmie. Szpital stoi na Wzgórzu Szpitalnym, za Śródmieściem.",
        },
        {
          t: "kill", kind: "phantom", z: 89, n: 1, at: [[8, 5]],
          hint: "Szpital: Sala Zabiegowa, piętro nad Izbą Przyjęć",
          fin: "Ordynator Mgły rozwiewa się na strzępy kitla. Na podłodze leży koperta.",
        },
        {
          t: "item", z: 89, tx: 3, ty: 4, name: "Wynik Badania", ic: "wynik",
          hint: "Szpital: Sala Zabiegowa",
          fin: "Wynik Badania Zosi. Koperta zaklejona, ale przez papier widać słowo „DOBRY”. Zanieś ją Zosi do Izby Przyjęć.",
        },
        {
          t: "talk", to: "zosia", ask: "Zosiu, mam twój wynik", hint: "Mała Zosia, Szpital: Izba Przyjęć",
          txt: "Mój wynik! „Dobry”. Wiedziałam, tylko nikt mi nie chciał powiedzieć. To mogę już iść do domu? Pani Celina na Rogatkach na pewno się ucieszy.",
          ok: "Możesz",
        },
      ],
    },
  ];
  for (let q of Q) if (!api.Qi.some((x) => x.id === q.id)) api.Qi.push(q);
  for (let q of Q)
    q.steps.forEach((s, i) => s.t === "item" && api.qe[s.z] && api.qe[s.z].items.push({ kind: "qi", tx: s.tx, ty: s.ty, id: q.id + ":" + i }));
}

/* ---------- autobus ---------- */
const BUS_PERIOD = 50,
  BUS_STAY = 30;
api.busHere = (e) => (e.time % BUS_PERIOD) < BUS_STAY;
api.busWait = (e) => BUS_PERIOD - (e.time % BUS_PERIOD);
const stopZones = () => [72, ...Object.keys(STOPS).map(Number)].filter((z) => api.qe[z] && api.qe[z].npcs.some((n) => n.id === "slupek_" + z));
const knownStop = (e, z) => z === 72 ? !!e.f["sqd:bilet"] : !!e.f["bus:" + z];
const BUS_JOKES = [
  "Eugeniusz rusza z piskiem. Po drodze mija wszystkie dziury, bo jedzie przez nie środkiem. Jesteś na miejscu.",
  "Linia Zero jedzie skrótem przez rozkład jazdy. Wysiadasz punktualnie, choć nikt nie wie względem czego.",
  "Autobus pachnie kanapkami z 1998. Eugeniusz śpiewa pod nosem. Na szczęście krótko, bo trasa krótka.",
  "Kasownik zjada bilet i po namyśle go oddaje. Jedziesz. Dojeżdżasz. Eugeniusz macha na pożegnanie wycieraczką.",
];
function busTravel(e, z) {
  let n = api.qe[z].npcs.find((q) => q.id === "slupek_" + z);
  if (!n) return;
  api.Ks(e, z, api.Y(n.tx), api.Y(n.ty + 1));
  say(e, BUS_JOKES[Math.floor(Math.random() * BUS_JOKES.length)], 3.8);
  api.G(e, "chime");
}
function busOpts(e) {
  return stopZones()
    .filter((z) => z !== e.zone && knownStop(e, z) && e.f["vz:" + z])
    .map((z) => ({ label: STOP_NAMES[z] || api.qe[z].name, end: !0, act: (c) => busTravel(c, z) }));
}

/* ---------- grządka ---------- */
const SEEDS = { ziele: { name: "Ziele Zdrowia", t: 90 }, korzen: { name: "Korzeń Hartu", t: 180 } };
api.plantState = function plantState(e) {
  let p = e.f.plant;
  if (!p || !SEEDS[p]) return null;
  let left = SEEDS[p].t - (e.time - (e.f.plantT || 0));
  return { p, left: Math.max(0, left), k: Math.max(0, Math.min(1, 1 - left / SEEDS[p].t)) };
};

/* ---------- rozmowy ---------- */
const prevFh = api.fh;
api.fh = function fh(e, t, n) {
  if (t.indexOf("slupek_") === 0) return slupekTalk(e, t, n);
  if (n.indexOf("x:") === 0) return extraTopic(e, t, n);
  let r = prevFh(e, t, n);
  if (!r || n !== "") return r;
  let add = [],
    lines = [];
  if (t === "eugeniusz" && e.f["sqd:bilet"]) {
    if (api.busHere(e)) (lines.push("Autobus stoi. Silnik chodzi. Eugeniusz udaje, że nie czeka."), add.push({ label: "Wsiadam do autobusu", go: "x:bus" }));
    else lines.push("Autobus objeżdża trasę. Wróci za " + mins(api.busWait(e)) + ". Albo i nie, ale raczej tak.");
  }
  if (t === "dobromir") {
    let m = e.f.makul || 0;
    lines.push(m ? "Masz makulatury: " + m + ". Płacę 3 grosze za sztukę, a za większe stosy mam coś specjalnego." : "Makulaturę wypluwają potwory. Odrzucone wnioski, stare zgłoszenia, ulotki. Przynieś, kupię.");
    m > 0 && add.push({ label: "Sprzedaj makulaturę (" + m + " × 3 gr)", act: (c) => (sellMakul(c), "") });
    !e.f.papPancerz && add.push({ label: "Papierowy Pancerz (12 makulatury)", act: (c) => (buyRare(c, "pancerz"), "") });
    !e.f.skupPieczatka && add.push({ label: "Pieczątka Skupu (25 makulatury)", act: (c) => (buyRare(c, "pieczatka"), "") });
  }
  if (t === "latarnik") {
    if (!e.f.latarniaOn) add.push({ label: "Zapal latarnię", go: "x:lamp" });
    else if (e.f.lich) lines.push("Latarnia świeci na wschód. We mgle widać most, a za mostem miasto, którego nie ma na mapach. Ja tam nie idę, mam światło do pilnowania.");
    else lines.push("Latarnia świeci. Kładka na wysepkę widoczna, wysepka obrażona, że ktoś ją znalazł.");
  }
  if (t === "irena") {
    let s = api.plantState(e);
    if (!s) {
      add.push({ label: "Posadź Ziele Zdrowia", act: (c) => (plant(c, "ziele"), "") });
      (e.f.korzenN || 0) < 3 && add.push({ label: "Posadź Korzeń Hartu", act: (c) => (plant(c, "korzen"), "") });
    } else if (s.left <= 0) add.push({ label: "Zbierz: " + SEEDS[s.p].name, act: (c) => (harvest(c), "") });
    else lines.push(SEEDS[s.p].name + " rośnie. Jeszcze " + mins(s.left) + ". Nie podglądaj, bo się wstydzi.");
  }
  if (t === "halszka") {
    add.push({ label: "Eliksir zdrowia (30 gr)", act: (c) => (buyPot(c, "hp"), "") });
    add.push({ label: "Eliksir many (30 gr)", act: (c) => (buyPot(c, "mp"), "") });
  }
  if (t === "waclaw") lines.push(waclawHint(e));
  if (t === "zosia" && e.f["sqd:mgla"]) lines.push("Mgła się przerzedza. Słyszę ptaki. Albo to syrena się uczy śpiewać.");
  r.lines.push(...lines);
  r.opts.unshift(...add);
  return r;
};
function extraTopic(e, t, n) {
  if (n === "x:bus") {
    let o = busOpts(e);
    return {
      lines: [o.length ? "Eugeniusz: „Dokąd? Linia Zero jedzie do każdego słupka, który już zagadałaś”." : "Eugeniusz: „Żaden słupek cię jeszcze nie zna. Zagadaj słupki po drodze, to będę wiedział, gdzie stanąć”."],
      opts: [...o, { label: "Jednak zostaję", go: "" }],
    };
  }
  if (n === "x:lamp")
    return {
      lines: [
        e.f.lich
          ? "Lech kręci korbą. Snop światła przecina bagno i mgłę: na stawie widać kładkę na wysepkę, a na wschodzie, w mgle, most, którego wczoraj nie było."
          : "Lech kręci korbą. Snop światła przecina bagno: na stawie widać kładkę na wysepkę. „Ona tam zawsze była. Tylko nikt nie patrzył”.",
      ],
      opts: [
        {
          label: "Dzięki, Lech",
          act: (c) => {
            ((c.f.latarniaOn = !0), (c.dirty = !0), (c.layerDirty = !0), api.G(c, "chime"));
            say(c, c.f.lich ? "Latarnia świeci. Kładka na stawie i most we mgle na wschodzie są widoczne." : "Latarnia świeci. Kładka na stawie jest widoczna.", 3.6);
            return "";
          },
        },
      ],
    };
  return { lines: ["..."], opts: [{ label: "Wróć", go: "" }] };
}
function slupekTalk(e, t, n) {
  let z = Number(t.slice(7));
  if (n === "x:bus") return extraTopic(e, t, n);
  e.f["bus:" + z] || ((e.f["bus:" + z] = !0), (e.dirty = !0));
  let lines = ["Słupek przystanku Linii Zero. Rozkład jazdy: „Autobus jeździ”. Tyle. Ktoś dopisał długopisem: „Czasem”."],
    opts = [];
  if (!e.f["sqd:bilet"]) lines.push("Na słupku naklejka: „Bilety u kierowcy Eugeniusza, Przystanek Donikąd. Bez biletu nie wsiadać”.");
  else if (api.busHere(e)) (lines.push("Z mgły wytacza się autobus. Eugeniusz otwiera drzwi łokciem."), opts.push({ label: "Wsiadam", go: "x:bus" }));
  else (lines.push("Autobusu nie ma. Według słupka będzie za " + mins(api.busWait(e)) + "."), opts.push({ label: "Poczekam", act: () => "" }));
  opts.push({ label: "Odejdź", end: !0 });
  return { lines, opts };
}
function sellMakul(e) {
  let m = e.f.makul || 0;
  ((e.coins += m * 3), (e.f.makul = 0), (e.dirty = !0), api.G(e, "coin"));
  say(e, "Dobromir waży makulaturę na oko. Oko mówi: " + m * 3 + " groszy.", 3);
}
function buyRare(e, k) {
  let need = k === "pancerz" ? 12 : 25,
    m = e.f.makul || 0;
  if (m < need) return say(e, "Dobromir: „Za mało. Przynieś jeszcze " + (need - m) + " sztuk, to pogadamy”.", 3);
  e.f.makul = m - need;
  if (k === "pancerz") ((e.f.papPancerz = !0), (e.bonusHp = (e.bonusHp || 0) + 3), (e.hp += 3), say(e, "Papierowy Pancerz! Sprasowane wnioski chronią lepiej niż odpowiedzi na nie. +3 maks. HP.", 4));
  else ((e.f.skupPieczatka = !0), (e.pts += 2), say(e, "Pieczątka Skupu: „PRZYJĘTO NA WAGĘ”. Stempluje się nią poczucie wartości. +2 punkty rozwoju.", 4));
  ((e.dirty = !0), api.G(e, "level"));
}
function buyPot(e, k) {
  let key = k === "hp" ? "potsHp" : "potsMp";
  if ((e[key] || 0) >= api.vi) return say(e, "Halszka: „Więcej nie uniesiesz. Eliksiry mają limit, ja też”.", 2.6);
  if (e.coins < 30) return say(e, "Halszka: „30 groszy. Na kredyt dawałam w 1993 i dalej czekam”.", 2.6);
  ((e.coins -= 30), (e[key] = (e[key] || 0) + 1), (e.dirty = !0), api.G(e, "coin"));
  say(e, (k === "hp" ? "Eliksir zdrowia" : "Eliksir many") + " kupiony. Halszka nabija na kasę 4,99 i i tak bierze 30.", 2.8);
}
function plant(e, p) {
  ((e.f.plant = p), (e.f.plantT = e.time), (e.dirty = !0), api.G(e, "item"));
  say(e, "Posadzone: " + SEEDS[p].name + ". Irena: „Wróć za " + mins(SEEDS[p].t) + ". Rośliny nie lubią, jak ktoś stoi nad nimi i sapie”.", 3.8);
}
function harvest(e) {
  let p = e.f.plant;
  ((e.f.plant = ""), (e.f.plantT = 0), (e.dirty = !0), api.G(e, "level"));
  if (p === "ziele") {
    if ((e.potsHp || 0) < api.vi) ((e.potsHp = (e.potsHp || 0) + 1), say(e, "Ziele Zdrowia zebrane! Irena wyciska z niego eliksir zdrowia. +1 eliksir.", 3.6));
    else ((e.coins += 20), say(e, "Ziele Zdrowia zebrane, ale eliksirów masz komplet. Irena odkupuje je za 20 groszy.", 3.6));
  } else {
    e.f.korzenN = (e.f.korzenN || 0) + 1;
    ((e.bonusHp = (e.bonusHp || 0) + 1), (e.hp += 1));
    say(e, "Korzeń Hartu zjedzony na surowo. Smakuje jak rzodkiewka z charakterem. +1 maks. HP na stałe (" + e.f.korzenN + "/3).", 4);
  }
}
function waclawHint(e) {
  if (!e.f["sq:mgla"]) return "Zgłoszeniami zajmuje się Celina na Rogatkach. Ja tylko pilnuję, żeby długopis nie uciekł.";
  if (e.f["sqd:mgla"]) return "Mgła rzednie. Pierwszy raz widzę własne buty. Są niebieskie, kto by pomyślał.";
  let s = e.f["sqs:mgla"] || 0;
  return [
    "Klucz pod kasą na stacji. Kasjer zawsze tam chował wszystko, nawet obiad.",
    "Klucz z psem otwiera Dom Godów na Lipowej. Pan Goda pilnował kluczy całej ulicy, bo nikt nie podejrzewał człowieka, który pije sok pomidorowy bez soli.",
    "W szkole dzwonki otwierają kratę pokoju nauczycielskiego. Wzór jest na tablicy i na kracie. Dzwonki są połączone, jeden ciągnie drugi.",
    "Ordynator przyjmuje w Sali Zabiegowej, piętro nad Izbą Przyjęć. Weź eliksiry. On nie przyjmuje na NFZ.",
    "Koperta z wynikiem leży tam, gdzie padł Ordynator. Podnieś ją.",
    "Zosia czeka w Izbie Przyjęć. Daj jej wynik, zanim mgła zje kopertę.",
  ][Math.min(5, s)];
}

/* ---------- nagrody zadań ---------- */
const prevFp = api.Fp;
api.Fp = function Fp(e, t) {
  let was = !!e.f["sqd:" + t.id];
  prevFp(e, t);
  if (was) return;
  if (t.id === "zguby") ((e.f.rekDanuty = !0), (e.f.rekDanutyOn = !0), (e.hp += 3));
  if (t.id === "mgla") ((e.f.radyjko = !0), (e.f.mglaDone = !0), (e.layerDirty = !0)); // radio jest już od Wacława; nagroda +5 HP w system/silent.js
};

/* ---------- łup i podnoszenie ---------- */
const prevPh = api.ph;
api.ph = function ph(e, t) {
  let zone = e.zone;
  prevPh(e, t);
  if (e.f["vz:74"] && !BOSSY.has(t.kind) && Math.random() < 0.14)
    e.items.push({ kind: "makul", x: t.x + 4, y: t.y + 2, v: 0, id: "", taken: !1 });
  if (zone === 102 && t.kind === "phantom")
    say(e, "Ordynator Mgły rozwiewa się na strzępy kitla. Zostaje po nim Pieczęć Wzgórza (1/3), a wysoko, na II piętrze, puszcza plomba Sali Zabiegowej. Tam czeka koperta z wynikiem Zosi. Z kitla wypada też klucz z numerkiem 0: Cela nr 0 na komisariacie.", 6);
};
const prevPick = api.pickExtra;
api.pickExtra = function pickExtra(e, l) {
  if (l.kind === "makul") {
    ((e.f.makul = (e.f.makul || 0) + 1), (e.dirty = !0), api.G(e, "coin"));
    return say(e, "Makulatura (" + e.f.makul + "). Dobromir w Skupie Makulatury płaci za stos.", 2);
  }
  if (l.kind === "notka") {
    ((e.f["nt:" + l.id] = !0), (e.dirty = !0), api.G(e, "item"));
    return say(e, NOTES[l.id] || "Kartka. Pusta. To najstraszniejsze.", 7);
  }
  return prevPick && prevPick(e, l);
};
/* notatki zostają przeczytane (podniesione) także po wczytaniu: znikają z ziemi */
const prevKs = api.Ks;
api.Ks = function Ks(e, t, n, i) {
  let Z = api.qe[t];
  Z && Z.outdoor && Z.town && (Z.pal = e.other && !e.f.mglaDone ? "rust" : "fog");
  prevKs(e, t, n, i);
  /* v1.5.6b: część notatek pojawia się dopiero na swoim etapie zadania „Zgłoszenie z Mgły” (wątek po kolei) */
  let st = e.f["sqd:mgla"] ? 99 : e.f["sq:mgla"] ? e.f["sqs:mgla"] || 0 : -1;
  e.items = e.items.filter((l) => !(l.kind === "notka" && (e.f["nt:" + l.id] || (api.noteReq[l.id] != null && st < api.noteReq[l.id]))));
  if (t === 75 && e.f.lich && e.f.latarniaOn && !e.f.mostSeen)
    ((e.f.mostSeen = !0), say(e, "W świetle latarni z mgły wyłania się most. Wcześniej go tu nie było. Albo był, tylko się wstydził.", 4.4));
};

/* ---------- syrena, boss, radyjko ---------- */
const SIREN_CYCLE = 150,
  SIREN_AT = 115;
function otherSide(e, on) {
  let Z = api.qe[e.zone];
  e.other = on;
  for (let z of api.qe) z && z.outdoor && z.town && (z.pal = on ? "rust" : "fog");
  e.layerDirty = !0;
  if (on) {
    api.G(e, "siren");
    api.Bt && api.Bt(e, 4);
    say(e, "Syrena! Mgła odwraca się na drugą stronę: rdza, ciemność i coś, co oddycha za rogiem. Przetrwaj, aż ucichnie.", 4.4);
    for (let k = 0; k < 2; k++) {
      let a = Math.random() * Math.PI * 2;
      for (let d = 120; d >= 60; d -= 20) {
        let x = e.px + Math.cos(a) * d,
          y = e.py + Math.sin(a) * d,
          tx = Math.floor(x / api.T),
          ty = Math.floor(y / api.T);
        if (tx < 1 || ty < 1 || tx >= Z.w - 1 || ty >= Z.h - 1 || api.Qo(e, api.Pe(e, e.zone, tx, ty))) continue;
        e.enemies.push(api.Pi(e, "zombie", api.Y(tx), api.Y(ty), ""));
        break;
      }
    }
  } else say(e, "Syrena milknie. Mgła wraca na swoją stronę. Ty też, przynajmniej na razie.", 3);
}
const prevYh = api.yh;
api.yh = function yh(e, t, n) {
  prevYh(e, t, n);
  if (!e || e.dead) return;
  let Z = api.qe[e.zone];
  if (!Z || !Z.town) return;
  if (Z.outdoor && !e.f.mglaDone) {
    e.sirT = (e.sirT || 0) + n;
    if (!e.other && e.sirT >= SIREN_AT) otherSide(e, !0);
    if (e.sirT >= SIREN_CYCLE) ((e.sirT = 0), e.other && otherSide(e, !1));
  } else if (e.other && e.f.mglaDone) otherSide(e, !1);
  for (let en of e.enemies) {
    if (!en.alive || en.kind !== "phantom" || e.zone !== 102) continue;
    if (!en.boosted) ((en.boosted = !0), (en.hp = en.maxHp = Math.round(en.maxHp * 1.6)), say(e, "Ordynator Mgły: „Pani w jakiej sprawie? Wyniki wydaję osobiście. Osobiście się nie pokazuję”.", 4));
    if (!en.summoned && en.hp <= en.maxHp * 0.5) {
      en.summoned = !0;
      for (let k = -1; k <= 1; k += 2) e.enemies.push(api.Pi(e, "charger", en.x + k * 22, en.y + 14, ""));
      say(e, "Ordynator: „Rejestracja! Proszę pacjentkę wypisać!”. Z mgły wychodzą Rejestratorki.", 3.4);
      api.G(e, "boom");
    }
  }
  /* v1.5.6: radio (od Wacława) obsługuje system/silent.js: wskaźnik na ekranie i szum zależny od odległości */
};

/* ---------- rękawiczki, Dziennik, bestiariusz ---------- */
const prevBM = api.beastMult;
api.beastMult = function beastMult(e, kind) {
  return (prevBM ? prevBM(e, kind) : 1) * (e && e.f && e.f.rekDanutyOn ? 1.05 : 1);
};
const prevBK = api.beastKill;
api.beastKill = function beastKill(e, t) {
  let Z = api.qe[e.zone],
    s = Z && Z.skins && Z.skins[t.kind];
  /* v1.5.6b: boss w szpitalu (fantom w skórze Ordynatora) liczy się jako Ordynator Mgły, nie jako Fantom */
  if (s === "ordynator") return prevBK && prevBK(e, { ...t, kind: "ordynator" });
  return prevBK && prevBK(e, s && !BOSSY.has(t.kind) ? { ...t, kind: s } : t);
};
const prevJ = api.journalExtra;
api.journalExtra = function journalExtra(e) {
  let out = prevJ ? prevJ(e) : [],
    nt = Object.keys(NOTES).filter((k) => e.f["nt:" + k]).length;
  /* notatki: osobna sekcja Dziennik → Notatki (v1.5.6b) */
  e.f.makul && out.unshift("Makulatura: " + e.f.makul + ". Dobromir w Skupie Makulatury kupuje.");
  let s = api.plantState(e);
  s && out.unshift("Grządka w Altanie Ogrodniczki: " + SEEDS[s.p].name + (s.left > 0 ? ", jeszcze " + mins(s.left) : ", gotowe do zbioru") + ".");
  e.f.rekDanuty && out.unshift("Rękawiczki Danuty: " + (e.f.rekDanutyOn ? "założone, +3 maks. HP i +5% obrażeń." : "w kieszeni. Załóż je w menu broni."));
  e.f["sqd:bilet"] && out.unshift("Linia Zero: znane słupki " + stopZones().filter((z) => knownStop(e, z)).length + "/" + stopZones().length + ".");
  return out;
};

/* ---------- rejestracja po initData ---------- */
const prevExt = api.extendNpcs;
api.extendNpcs = function extendNpcs() {
  prevExt && prevExt();
  if (api.Ze && !api.Ze.gloves) {
    const baseZe = api.Ze;
    api.Ze = (e) => baseZe(e) + (e && e.f && e.f.rekDanutyOn ? 3 : 0);
    api.Ze.gloves = !0;
  }
  if (api.bp.celina) return;
  for (let id in NPCS) {
    let d = NPCS[id];
    ((api.bp[id] = d.lines.slice()), (api.Zn[id] = d.name), (api.Is[id] = d.look));
    api.ep && (api.ep[id] = d.speed);
    api.NPC_LINE && (api.NPC_LINE[id] = d.line);
  }
  for (let z of [72, ...Object.keys(STOPS).map(Number)]) api.Zn["slupek_" + z] = "Słupek przystanku";
  api.bp.latarnik.push("Latarnia ma korbę. Kręcę nią, kiedy ktoś poprosi. Nikt nie prosi, więc mam mocne ramiona i słabe kontakty.");
  api.bp.irena.push("Grządka przy altanie przyjmie każde nasiono. Ziele Zdrowia rośnie szybko, Korzeń Hartu wolno, ale zostaje w człowieku na zawsze.");
  api.bp.dobromir.push("Potwory wypluwają makulaturę. Wnioski, ulotki, regulaminy. Przynoś, kupię na wagę.");
  api.bp.eugeniusz.push("Linia Zero zatrzymuje się przy każdym słupku. Słupki stoją w różnych miejscach, trzeba je tylko zagadać.");
  api.bp.danuta.push("Rękawiczki? Mam tylko jedną parę, prawdziwą. Oddam ją komuś, kto odda innym ich rzeczy.");
  const DF = { 77: 19, 78: 20, 79: 20, 80: 21, 81: 19, 82: 20, 83: 20, 84: 20, 85: 20, 86: 21, 87: 21, 88: 22, 89: 23 };
  for (let id in DF) ((api.Df[id] = DF[id]), (api.Fk[id] = Math.round((4.4 + (DF[id] - 19) * 0.2) * 10) / 10));
  Object.assign(api.beastNames, { mglak: "Mgławiec", szarpak: "Szarpak", kundel: "Kundel z Mgły", rejestr: "Rejestratorka", ordynator: "Ordynator Mgły" });
  Object.assign(api.specialChests, CHESTS);
  Object.assign(api.enterHints, ENTER);
  quests();
};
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
  wysepka: chest(110, 1, "Skrzynia na wysepce. W środku zapasowa żarówka latarni, sucha mapa bagien i oszczędności poprzedniego latarnika."),
  cw_stacja: chest(80, 0, "Szuflada kasy. Kasjer zostawił utarg i bon na kawę z datą 1987."),
  cw_apteka: chest(60, 0, "Szafka z lekami. Dwa eliksiry zdrowia z napisem „na mgłę” i drobne.", (e) => (e.potsHp = Math.min(api.vi, (e.potsHp || 0) + 2))),
  cw_policja: chest(100, 1, "Szafka depozytowa. Dowody rzeczowe: grosze, kajdanki i kanapka, która dalej jest dowodem."),
  cw_lodowka: chest(50, 0, "Lodówka Godów. Karton soku pomidorowego, bez soli i pieprzu, tak jak trzeba. Wypijasz duszkiem. +2 maks. HP.", (e) => ((e.bonusHp = (e.bonusHp || 0) + 2), (e.hp += 2))),
  cw_oddzial: chest(120, 1, "Szafka oddziałowa. Grosze z automatu z kawą i mapa szpitala z dopiskiem „nie wchodzić na górę”."),
};
const ENTER = {
  77: "Ciche Wzgórza. Mgła tak gęsta, że widać tylko własne kroki. Przy radiowozie ktoś macha latarką.",
  78: "Śródmieście. Sklep, apteka, komisariat. Wszystko otwarte i nikogo w środku. Syrena czasem przypomina, że to nie jest dobry znak.",
  79: "Ulica Lipowa. Dom Godów i szkoła. Na skrzynce pocztowej nazwisko: GODA.",
  80: "Wzgórze Szpitalne. Karetka z otwartymi drzwiami. Nikt nie wysiadł, nikt nie wsiadł.",
  81: "Stacja Benzynowa. Na słupie z cenami zamiast cen tylko: „PALIWO — BRAK”. Od 1987.",
  82: "Sklep „Wszystko po 4,99”. Za kasą stoi ktoś, kto chyba dawno nie oddychał.",
  85: "Dom Godów. Pachnie sokiem pomidorowym i kurzem z 1987.",
  86: "Szkoła Podstawowa nr 0. Dzwonki wiszą nisko. Krata pokoju nauczycielskiego ma wyryty wzór.",
  87: "Szpital: Izba Przyjęć. Numerek w automacie: 0. Na ławce siedzi dziewczynka.",
  89: "Sala Zabiegowa. Rdza na ścianach jest świeża. W rogu klatka, a w klatce ktoś mały w czapce.",
  84: "Komisariat. Na tablicy ogłoszeń wisi rysunek kredkami. Za biurkiem ktoś, kto pilnuje długopisu.",
  88: "Oddział Oczekujących. Krzesła ustawione w kolejce do drzwi z zegarem zamiast klamki.",
};
