// @ts-nocheck
/* v1.6.0: logika rozbudowanych Cichych Wzgórz (szkoła i szpital, strefy 86–102).
   - zagadki: klasówka z biologii (Sala 1), cymbałki (Sala 2), ławki = Sokoban (Sala 3, płyty z rysunkami dzieci),
     kartoteka w dyżurce (godziny z zegarów sal 201–204), szuflady kostnicy + zamek szyfrowy do piwnicy;
   - bossowie: Dyrektorka Dziennika (pokój nauczycielski, I piętro szkoły) i Ordynator Mgły (piwnica szpitala);
   - Pieczęć Wzgórza 1/3 po Ordynatorze (pozostałe dwie: kościół i wesołe miasteczko w v1.6.1–1.6.2);
   - krótkie scenki jak przy wjeździe do miasta: Filip mignie i znika we mgle, Kamil biegnie za nim i woła
     (parter szkoły, dziedziniec, II piętro szpitala), raz na zapis, do pominięcia unikiem, kadr pod pionowy ekran. */
import { api } from "../runtime/api.js";

/* typografia: jednoliterowe słowa (a, i, o, u, w, z) sklejone twardą spacją z następnym, żeby nie wisiały na końcu linii */
const nb = (s) => (typeof s === "string" ? s.replace(/(^|[\s(„])([aiouwzAIOUWZ]) /g, "$1$2\u00A0").replace(/(^|[\s(„])([aiouwzAIOUWZ]) /g, "$1$2\u00A0") : s);
api.nb160 = nb;
const say = (e, t, d = 3.6) => api.ne(e, nb(t), d);
const T = 16;
const PX = (t) => t * T + 8;
const sqs = (e) => (e.f["sqd:mgla"] ? 99 : e.f["sq:mgla"] ? e.f["sqs:mgla"] || 0 : -1);
const touch = (c) => ((c.dirty = !0), (c.layerDirty = !0));

/* ---------- notatki (Dziennik → Notatki) ---------- */
const NOTES = {
  n_oceny:
    "Ogłoszenie dyrekcji na tablicy korkowej: „Na I piętro wchodzą wyłącznie uczniowie z trzema ocenami celującymi: z biologii (Sala 1), muzyki (Sala 2) i plastyki (Sala 3). Oceny wystawia sala, nie nauczyciel. Nauczyciele są na zwolnieniu od 1987”.",
  n_gazetka:
    "Gazetka szkolna, dział „Przyroda naszego miasta”: „Rejestratorka żywi się numerkami. Najbardziej lubi numerek zero, bo nigdy się nie kończy”. Obok zdjęcie Rejestratorki. Patrzy w obiektyw, jakby chciała cię zapisać.",
  n_bio:
    "Opis w gablocie z okazami: „Mgławiec (łac. Nebula petentus) oddycha kolejką. Im dłuższa kolejka, tym głębszy oddech. Okaz nr 3 oddycha nadal”. Szyba gabloty jest zaparowana od środka.",
  n_wozny:
    "Zeszyt woźnego, zostawiony na murku: „Kundel z Mgły ma trzy nogi w dni robocze i cztery w weekend, kiedy urzędy są zamknięte. Nie karmić. Sam się karmi”.",
  n_muz:
    "Na tablicy kredą, program akademii „Dzień Petenta”: „Zagrać sprawy od najstarszej. Każda sprawa ma swoją sztabkę. Sprawa nr 6 wpłynęła w 1991, sprawa nr 2 w 1987, sprawa nr 8 w 1999, a sprawa nr 4 w 1994”. Pod spodem: „Kto pomyli kolejność, zaczyna od nowa. Jak w życiu”.",
  n_plast:
    "Lista obecności z plastyki: „Każde dziecko siedzi przy swoim rysunku. Ławki stoją krzywo, bo dzieci odeszły w pośpiechu. Proszę dosunąć ławki do rysunków i nie przesuwać ich mieczem, bo to szkoła, a nie szkoła rycerska”.",
  n_szkola:
    "Plan lekcji na tablicy: „Dzwonek na przerwę: pierwszy i trzeci dzwoni, środkowy śpi”. Ktoś dopisał kredą: „Dzwonki są połączone sznurkiem, nie ufaj im”.",
  n_dziennik:
    "Dziennik lekcyjny, ostatnia strona: „Filip G. Nieobecny. Usprawiedliwienie: zabrany na górę, Szpital, I piętro, okienko 0. Podpis rodzica: brak, bo rodzic szuka w krzakach”. Pieczątka Dyrekcji: „NIEOBECNOŚĆ NIEUSPRAWIEDLIWIONA NA ZAWSZE”.",
  f_rys6:
    "Rysunek Filipa w ławce Sali 4: szkoła z dwoma piętrami, a nad nią trzecie, narysowane innym kolorem. Podpis: „TU NIE MA TRZECIEGO PIĘTRA. ALE ONI I TAK TAM CHODZĄ”.",
  n_sala5:
    "Wypracowanie na ławce: „Kim chcę zostać. Chcę zostać kimś, kto wychodzi. Ocena: niedostateczna, temat niezgodny z rzeczywistością”.",
  n_rtg:
    "Zdjęcie RTG przypięte do podświetlarki: w klatce piersiowej zamiast serca segregator. Na marginesie flamastrem: „Kod do piwnicy znają tylko sprawy, których nikt nie skończył. Czytać od lewej, jak akta”.",
  n_magazyn:
    "Spis leków: „Na mgłę: brak. Na czekanie: brak. Na strach: dużo, ale wszystkie po terminie”. Ktoś dopisał: „Ordynator zabrał klucz od kostnicy do dyżurki. Kostnica jest za recepcją, pod schodami do piwnicy”.",
  n_dyzurka:
    "Grafik dyżurów: „Godziny przyjęć sprawdzać na zegarach w salach II piętra. Zegar staje w chwili przyjęcia pacjenta i więcej nie rusza. Karty układać od najwcześniej przyjętego”.",
  n_sale:
    "Tabliczka przy schodach: „II piętro. Sale 201–204. Sala Zabiegowa na końcu korytarza. Odwiedziny: nie”. Pod spodem ktoś dopisał długopisem: „Zegary w salach nie chodzą. Pokazują, kiedy kogo przyjęli”.",
  f_rys7:
    "Rysunek Filipa w składziku: tata biegnie po schodach, a za nim sto takich samych schodów. Podpis: „TATA ZAWSZE JEST O JEDNO PIĘTRO ZA MNĄ. TO NIE JEGO WINA. TO TAK NARYSOWALI”.",
  n_piwnica:
    "Kartka przyklejona do kotła: „Ordynator przyjmuje w kotłowni, bo tu najcieplej. Wyniki wydaje na II piętrze, w Sali Zabiegowej. Kto go pokona, dostanie pieczęć. Kto przegra, dostanie numerek”.",
};

/* ---------- obiekty do rozmowy ---------- */
const OBJ = {
  klasowka_90: "Klasówka na katedrze",
  cymbalki_91: "Cymbałki",
  karty_100: "Kartoteka pacjentów",
  zamek_99: "Zamek szyfrowy",
  zegar_96: "Zegar na dziedzińcu",
  zegar_201: "Zegar w sali 201",
  zegar_202: "Zegar w sali 202",
  zegar_203: "Zegar w sali 203",
  zegar_204: "Zegar w sali 204",
};
for (let i = 1; i <= 6; i++) OBJ["szuflada_" + i] = "Szuflada " + i;

const DRAWERS = [
  "Szuflada 1. Przywieszka: „Sprawa nr 5. ROZWIĄZANA. Wydano rodzinie”. W środku tylko szron.",
  "Szuflada 2. Przywieszka: „Sprawa nr 3. ZAMKNIĘTE BEZ ROZWIĄZANIA”. W środku segregator z jedną kartką: „Czekamy”.",
  "Szuflada 3. Przywieszka: „Sprawa nr 8. W TOKU. Proszę nie otwierać”. Otwierasz. Pusto. Sprawa dalej w toku.",
  "Szuflada 4. Przywieszka: „Sprawa nr 1. ZAMKNIĘTE BEZ ROZWIĄZANIA”. W środku kapelusz, który nigdy nie był modny.",
  "Szuflada 5. Przywieszka: „Sprawa nr 6. ZAMKNIĘTE Z ROZWIĄZANIEM, KTÓREGO NIKT NIE PRZECZYTAŁ”. Rozwiązanie leży obok, w nieotwartej kopercie.",
  "Szuflada 6. Przywieszka: „Sprawa nr 9. ZAMKNIĘTE BEZ ROZWIĄZANIA”. W środku dziecięca czapka. Nie, to nie czapka Filipa. Filip ma swoją na głowie.",
];
const WARDS = {
  zegar_201: "Zegar nad łóżkiem w sali 201 stanął na jedenastej. Karta na poręczy: „Henryk W. Przyjęty, kiedy zegar stanął. Czeka na wypis od trzydziestu lat i od wtorku”.",
  zegar_202: "Zegar w sali 202 stanął na czwartej. Karta na poręczy: „Bożena K. Przyjęta, kiedy zegar stanął. Prosiła o szklankę wody. Woda jest w drodze”.",
  zegar_203: "Zegar w sali 203 stanął na ósmej. Karta na poręczy: „Zenon M. Przyjęty, kiedy zegar stanął. Pacjent spokojny, bo nic się nie dzieje”.",
  zegar_204: "Zegar w sali 204 stanął na pierwszej. Karta na poręczy: „Lucyna P. Przyjęta, kiedy zegar stanął. Pierwsza w kolejce. Nadal”.",
};
const KLAS = [
  ["Pytanie 1. Czym oddycha Mgławiec?", ["Tlenem z butli", "Kolejką", "Kurzem z akt"], 1],
  ["Pytanie 2. Ile nóg ma Kundel z Mgły w dzień roboczy?", ["Cztery", "Trzy", "Tyle, ilu petentów"], 1],
  ["Pytanie 3. Czym żywi się Rejestratorka?", ["Numerkami", "Pieczątkami", "Ciszą w poczekalni"], 0],
];
const CYM = [2, 6, 4, 8];
const CARDS = ["Henryk W. (sala 201)", "Bożena K. (sala 202)", "Zenon M. (sala 203)", "Lucyna P. (sala 204)"];
const CARD_OK = [3, 1, 2, 0];
const KOD = "319";

const leave = { label: "Odejdź", end: !0 };
function grade(c, k, msg) {
  if (c.f[k]) return;
  ((c.f[k] = !0), touch(c), api.G(c, "chime"), api.Bt && api.Bt(c, 2));
  let n = ["ocena1", "ocena2", "ocena3"].filter((q) => c.f[q]).length;
  say(c, msg + " Oceny celujące: " + n + "/3." + (n >= 3 ? " Krata na schodach na I piętro odskakuje z hukiem, jakby ktoś jej wpisał uwagę." : ""), 5);
}
api.grade160 = grade;
function klasowka(e, n) {
  if (e.f.ocena1) return { lines: ["Klasówka z biologii. Na górze czerwonym tuszem: „6. Celujący. Wreszcie ktoś, kto czytał gabloty”."], opts: [leave] };
  if (n === "" || n === "x:kbad")
    return {
      lines: [
        n === "x:kbad"
          ? "Kartka sama się wymazuje. Na marginesie pojawia się czerwone: „Ściągać wolno tylko z gablot, gazetki i zeszytu woźnego”. Pismo jest twoje."
          : "Klasówka z biologii, trzy pytania o faunę Cichych Wzgórz. Długopis leży obok i drży. Na górze dopisek: „Odpowiedzi są w szkole. Szkoła nie ma nic do ukrycia, tylko dużo do pokazania”.",
      ],
      opts: [{ label: "Pisz klasówkę", act: (c) => ((c._kbad = 0), "x:k0") }, leave],
    };
  let i = Number(n.slice(3)) || 0,
    [q, a, ok] = KLAS[i];
  return {
    lines: [q],
    opts: a.map((lab, j) => ({
      label: lab,
      act: (c) => {
        j !== ok && (c._kbad = 1);
        if (i + 1 < KLAS.length) return "x:k" + (i + 1);
        if (c._kbad) return (api.G(c, "hurt"), "x:kbad");
        grade(c, "ocena1", "Czerwony długopis stawia szóstkę i mdleje. Ocena celująca z biologii!");
        return "";
      },
    })),
  };
}
function cymbalki(e, n) {
  if (e.f.ocena2) return { lines: ["Cymbałki milczą. Ostatni dźwięk wciąż wisi w powietrzu i nie chce zejść."], opts: [leave] };
  let pos = e.f.cymPos || 1,
    seq = e._cym || [];
  return {
    lines: [
      n === "x:cbad"
        ? "Fałsz! Sztabki brzęczą razem jak dzwonek na lekcję, której nikt nie chce. Ktoś w ostatniej ławce cicho się śmieje. Ławki są puste."
        : "Cymbałki szkolne na stojaku: osiem sztabek z numerkami od 1 do 8. Pałeczka jest przywiązana sznurkiem, żeby nie uciekła.",
      "Zagrane: " + [0, 1, 2, 3].map((k) => (seq[k] ? seq[k] : "_")).join(" · ") + ". Pałeczka nad sztabką " + pos + ".",
    ],
    opts: [
      { label: "Przesuń pałeczkę (" + pos + " → " + ((pos % 8) + 1) + ")", act: (c) => ((c.f.cymPos = ((c.f.cymPos || 1) % 8) + 1), api.G(c, "swap"), "") },
      {
        label: "Uderz w sztabkę " + pos,
        act: (c) => {
          let s = (c._cym = (c._cym || []).concat(c.f.cymPos || 1));
          api.G(c, "chime");
          if (s.length < 4) return "";
          c._cym = [];
          if (s.join() !== CYM.join()) return (api.G(c, "hurt"), "x:cbad");
          grade(c, "ocena2", "Cztery dźwięki od najstarszej sprawy. Z korytarza odpowiada dzwonek. Ocena celująca z muzyki!");
          return "";
        },
      },
      { label: "Zacznij od nowa", act: (c) => ((c._cym = []), "") },
      leave,
    ],
  };
}
function karty(e, n) {
  if (e.f.kluczKostnica) return { lines: ["Kartoteka ułożona. Pod kartami pusta przegródka po kluczu z przywieszką KOSTNICA."], opts: [leave] };
  let pick = e._karty || [];
  if (pick.length >= 4) pick = e._karty = [];
  let left = [0, 1, 2, 3].filter((k) => !pick.includes(k));
  return {
    lines: [
      n === "x:kbad"
        ? "Karty same się tasują i wracają do przegródki. Dyżurka szepcze: „Najwcześniej przyjęty na wierzch. Godziny są na zegarach w salach”."
        : "Kartoteka dyżurki: cztery karty pacjentów z II piętra. Na przegródce napis: „Układać według godziny przyjęcia, najwcześniej przyjęty na wierzch”.",
      "Na stosie: " + (pick.length ? pick.map((k) => CARDS[k].split(" (")[0]).join(", ") : "nic") + ".",
    ],
    opts: left
      .map((k) => ({
        label: "Połóż kartę: " + CARDS[k],
        act: (c) => {
          let p = (c._karty = (c._karty || []).concat(k));
          api.G(c, "swap");
          if (p.length < 4) return "";
          c._karty = [];
          if (p.join() !== CARD_OK.join()) return (api.G(c, "hurt"), "x:kbad");
          ((c.f.kluczKostnica = !0), touch(c), api.G(c, "chest"));
          say(c, "Karty układają się same, jakby czekały na to od zawsze. Pod spodem leży klucz z przywieszką KOSTNICA. Kostnica jest na parterze, za recepcją.", 5);
          return "";
        },
      }))
      .concat(pick.length ? [{ label: "Zbierz karty od nowa", act: (c) => ((c._karty = []), "") }] : [], [leave]),
  };
}
function zamek(e, n) {
  if (e.f.piwnicaKod) return { lines: ["Zamek szyfrowy pokazuje 3 1 9 i świeci na zielono. Krata nad schodami do piwnicy jest podniesiona."], opts: [leave] };
  let k = (e.f.zamekK || "000").split("").map(Number),
    inc = (i) => (c) => {
      let a = (c.f.zamekK || "000").split("").map(Number);
      a[i] = (a[i] + 1) % 10;
      c.f.zamekK = a.join("");
      api.G(c, "swap");
      return "";
    };
  return {
    lines: [
      n === "x:zbad"
        ? "Zamek brzęczy i pokazuje: „SPRAWA NIE ISTNIEJE”. Któraś szuflada za plecami lekko się wysuwa i wraca."
        : "Zamek szyfrowy przy kracie nad schodami do piwnicy. Trzy bębenki z cyframi. Na obudowie: „Tylko dla spraw, których nikt nie skończył”.",
      "Ustawione: " + k.join(" ") + ".",
    ],
    opts: [
      { label: "Pierwszy bębenek (" + k[0] + ") +1", act: inc(0) },
      { label: "Drugi bębenek (" + k[1] + ") +1", act: inc(1) },
      { label: "Trzeci bębenek (" + k[2] + ") +1", act: inc(2) },
      {
        label: "Przekręć klamkę",
        act: (c) => {
          if ((c.f.zamekK || "000") !== KOD) return (api.G(c, "hurt"), "x:zbad");
          ((c.f.piwnicaKod = !0), touch(c), api.G(c, "chime"), api.Bt && api.Bt(c, 2));
          say(c, "Zamek klika trzy razy. Krata nad schodami do piwnicy podnosi się sama. Z dołu bije ciepło kotłowni i zapach kitla.", 4.6);
          return "";
        },
      },
      leave,
    ],
  };
}

/* ---------- zadanie: nowe miejsca kroków (Karta w pokoju nauczycielskim, Ordynator w piwnicy) ---------- */
function patchQuest() {
  let q = api.Qi && api.Qi.find((x) => x.id === "mgla");
  if (!q || q.v160 || !q.steps) return;
  q.v160 = 1;
  let s = q.steps;
  Object.assign(s[3], { z: 93, tx: 33, ty: 4, hint: "Szkoła, I piętro: pokój nauczycielski za kratą z dzwonkami. Pilnuje go Dyrektorka Dziennika" });
  Object.assign(s[4], {
    z: 102, at: [[13, 7]],
    hint: "Szpital: piwnica pod kostnicą (klucz do kostnicy w dyżurce na I piętrze, kod z szuflad kostnicy)",
    fin: "Ordynator Mgły rozwiewa się na strzępy kitla. Zostaje po nim czerwona Pieczęć Wzgórza. Wysoko, na II piętrze, puszcza plomba Sali Zabiegowej.",
  });
  Object.assign(s[5], { hint: "Szpital: Sala Zabiegowa na końcu korytarza II piętra" });
  for (let i of [3, 4, 5]) for (let k of ["hint", "fin"]) typeof s[i][k] === "string" && (s[i][k] = nb(s[i][k]));
  for (let z of api.qe) z && z.town && (z.items = z.items.filter((i) => !(i.kind === "qi" && (i.id === "mgla:3" || i.id === "mgla:5"))));
  for (let i of [3, 5]) api.qe[s[i].z].items.push({ kind: "qi", tx: s[i].tx, ty: s[i].ty, id: "mgla:" + i });
}

/* ---------- skrzynie ---------- */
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
  cw_muz: chest(60, 0, "Futerał po skrzypcach. Skrzypiec brak, za to drobne z akademii i bilet na koncert, który się nie odbył."),
  cw_naucz: chest(140, 1, "Szafka w pokoju nauczycielskim. Kawa zbożowa, czerwone długopisy i koperta z napisem „premia”. Pusta, jak każda premia."),
  cw_sala5: chest(70, 0, "Szafka klasowa. Kredki, zeszyt w trzy linie i grosze zbierane na wycieczkę, która nigdy nie wyjechała."),
  cw_dziedz: chest(90, 0, "Skrzynka woźnego pod murkiem. Klucze do wszystkiego oprócz wyjścia i trochę groszy na sól do posypywania mgły."),
  cw_rtg: chest(80, 0, "Szuflada pod podświetlarką. Ołowiany fartuch, grosze i zdjęcie RTG czyjejś cierpliwości: ma pęknięcie."),
  cw_magazyn: chest(70, 0, "Szafka z lekami. Trzy eliksiry z napisem „na mgłę, doraźnie” i drobne.", (e) => (e.potsHp = Math.min(api.vi, (e.potsHp || 0) + 3))),
  cw_dyzurka: chest(110, 1, "Szuflada dyżurki. Grafik, który się nie zgadza, kubek z napisem „Najlepsza pielęgniarka” i grosze z automatu."),
  cw_skladzik: chest(100, 0, "Składzik na II piętrze. Bandaże, grosze i +1 eliksir zdrowia w szklanej ampułce.", (e) => (e.potsHp = Math.min(api.vi, (e.potsHp || 0) + 1))),
};

const ENTER = {
  86: "Szkoła Podstawowa nr 0, parter. Długi korytarz, trzy sale i schody na piętro za kratą. Na tablicy ogłoszeń wisi coś o ocenach.",
  90: "Sala 1, biologia. Szkielet w kącie trzyma się prosto, bo nikt mu nie powiedział, że lekcja się skończyła.",
  91: "Sala 2, muzyczna. Pianino ma jeden klawisz wciśnięty od 1987. Cymbałki czekają na akademię.",
  92: "Sala 3, plastyczna. Ławki stoją krzywo, a na podłodze leżą rysunki dzieci. Każdy rysunek czeka na swoją ławkę.",
  93: "Szkoła, I piętro. Dzwonki wiszą nisko, a na końcu korytarza krata pokoju nauczycielskiego ma wyryty wzór.",
  94: "Sala 4. W jednej ławce ktoś zostawił rysunek. W tej ławce siedział Filip.",
  95: "Sala 5. Na tablicy temat wypracowania: „Kim chcę zostać”. Nikt nie oddał pracy.",
  96: "Dziedziniec szkoły. Zegar na słupie stoi, ale co jakiś czas wybija. Nikt nie wie, którą.",
  87: "Szpital: Izba Przyjęć. Numerek w automacie: 0. Na ławce siedzi dziewczynka. Za recepcją drzwi do kostnicy.",
  88: "Szpital, I piętro: Oddział Oczekujących. Krzesła ustawione w kolejce do dyżurki z zegarem zamiast klamki.",
  97: "Gabinet RTG. Podświetlarka mruga. Na zdjęciach ludzie mają w środku segregatory.",
  98: "Magazyn Leków. Półki pełne pudełek z napisem „na później”.",
  99: "Kostnica. Sześć szuflad w ścianie i zamek szyfrowy nad schodami do piwnicy. Zimno pachnie papierem.",
  100: "Dyżurka. Kartoteka pacjentów i kubek po kawie, który pamięta lepsze czasy.",
  101: "Szpital, II piętro. Sale 201–204, w każdej zegar, który stanął. Na końcu korytarza zaplombowana Sala Zabiegowa.",
  102: "Piwnica, kotłownia. Kocioł dyszy jak ktoś, kto czeka w kolejce od rana. Ktoś tu przyjmuje.",
  89: "Sala Zabiegowa. Rdza na ścianach jest świeża. W rogu klatka, a w klatce ktoś mały w czapce.",
};
const DF = { 86: 21, 87: 21, 88: 22, 89: 23, 90: 21, 91: 21, 92: 21, 93: 22, 94: 22, 95: 22, 96: 21, 97: 21, 98: 21, 99: 22, 100: 22, 101: 22, 102: 23 };

function setupNpcs() {
  if (api.bp.klasowka_90) return;
  for (let id in OBJ) ((api.bp[id] = ["..."]), (api.Zn[id] = OBJ[id]), api.ep && (api.ep[id] = 0), api.NPC_LINE && (api.NPC_LINE[id] = OBJ[id]));
  for (let k in NOTES) typeof NOTES[k] === "string" ? (NOTES[k] = nb(NOTES[k])) : NOTES[k] && NOTES[k].txt && (NOTES[k].txt = nb(NOTES[k].txt));
  for (let k in ENTER) ENTER[k] = nb(ENTER[k]);
  api.townNotes && Object.assign(api.townNotes, NOTES);
  Object.assign(api.specialChests, CHESTS);
  Object.assign(api.enterHints, ENTER);
  for (let id in DF) api.Df && ((api.Df[id] = DF[id]), (api.Fk[id] = Math.round((4.4 + (DF[id] - 19) * 0.2) * 10) / 10));
  api.beastNames && (api.beastNames.dyrektorka = "Dyrektorka Dziennika");
}
const prevExt = api.extendNpcs;
api.extendNpcs = function extendNpcs() {
  prevExt && prevExt();
  setupNpcs();
  patchQuest();
};

const prevFh = api.fh;
api.fh = function fh(e, t, n) {
  let r = fh160(e, t, n);
  if (r === void 0) return prevFh(e, t, n);
  r && r.lines && (r.lines = r.lines.map(nb));
  return r;
};
function fh160(e, t, n) {
  if (t === "klasowka_90") return klasowka(e, n);
  if (t === "cymbalki_91") return cymbalki(e, n);
  if (t === "karty_100") return karty(e, n);
  if (t === "zamek_99") return zamek(e, n);
  if (WARDS[t]) return { lines: [WARDS[t]], opts: [leave] };
  if (t === "zegar_96")
    return {
      lines: [
        e.f.ocena1 && e.f.ocena2 && e.f.ocena3
          ? "Zegar na słupie wskazuje za kwadrans trzecią. Pod tarczą ktoś wydrapał: „F. był tu po lekcjach. Czekał na tatę. Tata się spóźnił o trzydzieści lat”."
          : "Zegar na słupie wskazuje za kwadrans trzecią i co jakiś czas wybija, nie zmieniając godziny. Pod tarczą tabliczka: „Szkoła nie odpowiada za czas spędzony na dziedzińcu”.",
      ],
      opts: [leave],
    };
  if (t && String(t).indexOf("szuflada_") === 0) {
    let i = Number(String(t).slice(9)) - 1;
    e.f["szu:" + (i + 1)] || ((e.f["szu:" + (i + 1)] = !0), (e.dirty = !0));
    return { lines: [DRAWERS[i] || "Pusta szuflada."], opts: [{ label: "Zasuń szufladę", end: !0, act: (c) => api.G(c, "thud") }] };
  }
  return void 0;
}

/* ---------- Sala 3: ławki na rysunkach = trzecia ocena ---------- */
const prevPlate = api.plateCheck;
api.plateCheck = function plateCheck(e, zone, tx, ty) {
  let was = !!e.f.ocena3;
  prevPlate(e, zone, tx, ty);
  if (!was && e.f.ocena3) ((e.f.ocena3 = !1), grade(e, "ocena3", "Ostatnia ławka staje przy swoim rysunku. Na tablicy sama pisze się kredą szóstka. Ocena celująca z plastyki!"));
};

/* ---------- bossowie ---------- */
function spawnDyrektorka(e) {
  let b = api.Pi(e, "phantom", PX(30), PX(6), "");
  b.hp = b.maxHp = Math.round(b.maxHp * 1.7);
  b.boosted = b.dyr = !0;
  e.enemies.push(b);
  say(e, "Dyrektorka Dziennika: „Spóźnienie. Bez usprawiedliwienia. I bez obuwia zmiennego”. Dziennik otwiera się z trzaskiem.", 4.4);
  api.G(e, "boss");
}
const prevPh = api.ph;
api.ph = function ph(e, t) {
  prevPh(e, t);
  if (e.zone === 93 && t.kind === "phantom" && !e.f.dyrektorka) {
    ((e.f.dyrektorka = !0), touch(e), api.G(e, "win"));
    for (let it of e._kartaStash || []) e.items.push(it);
    e._kartaStash = [];
    api.Ct(e, 1.4, 1.3, t.x, t.y);
    say(e, "Dyrektorka Dziennika zatrzaskuje dziennik po raz ostatni i rozsypuje się na oceny niedostateczne." + (sqs(e) === 3 ? " Na biurku leży Karta Oddziału." : ""), 4.8);
  }
  if (e.zone === 102 && t.kind === "phantom" && !e.f.pieczec1) {
    ((e.f.pieczec1 = !0), touch(e));
  }
};

/* ---------- wejście do strefy: bezpieczne miejsce, Karta pod strażą, scenki ---------- */
const REBUILT = new Set([86, 87, 88, 89]);
function landingInto(z) {
  for (let s of api.qe) if (s && s.exits) for (let x of s.exits) if (x.to === z) return [x.tx, x.ty];
  return null;
}
const prevKs = api.Ks;
api.Ks = function Ks(e, t, n, i) {
  let Z = api.qe[t];
  /* stare zapisy (≤ v1.5.6h): pozycja w przebudowanej strefie mogła wypaść w ścianie albo w meblu */
  if (Z && (REBUILT.has(t) || api.isTownZone(t)) && e && e.f) {
    let tx = Math.floor(n / T),
      ty = Math.floor(i / T),
      c = Z.t[ty] && Z.t[ty][tx];
    if (c == null || api.Qo({ zone: t, f: e.f }, c) || c === "_" || c === "U" || c === "d") {
      let L = landingInto(t);
      L && ((n = PX(L[0])), (i = PX(L[1])));
    }
  }
  prevKs(e, t, n, i);
  e._dyrSp = 0;
  if (t === 93 && !e.f.dyrektorka) {
    e._kartaStash = e.items.filter((it) => it.kind === "qi" && it.id === "mgla:3");
    e.items = e.items.filter((it) => !(it.kind === "qi" && it.id === "mgla:3"));
  }
  maybeScene(e, t);
};

const prevYh = api.yh;
api.yh = function yh(e, t, n) {
  if (e && e.cs && e.cs.def) return sceneTick(e, t, n, prevYh);
  prevYh(e, t, n);
  if (!e || e.dead || e.cs) return;
  if (e.zone === 93 && e.f.dzwonki && !e.f.dyrektorka && !e._dyrSp) {
    let inRoom = e.px > 26 * T;
    if (inRoom) ((e._dyrSp = 1), spawnDyrektorka(e));
  }
  for (let b of e.enemies) {
    if (!b.alive || !b.dyr || b.summoned || b.hp > b.maxHp * 0.5) continue;
    b.summoned = !0;
    for (let k = -1; k <= 1; k += 2) e.enemies.push(api.Pi(e, "zombie", b.x + k * 22, b.y + 14, ""));
    say(e, "Dyrektorka: „Dyżurni! Do tablicy!”. Z mgły wychodzą uczniowie, którzy nigdy nie skończyli szkoły.", 3.6);
    api.G(e, "boom");
  }
};

/* ---------- dziennik: pieczęcie ---------- */
const prevJ = api.journalExtra;
api.journalExtra = function journalExtra(e) {
  let out = prevJ ? prevJ(e) : [];
  let p = ["pieczec1", "pieczec2", "pieczec3"].filter((k) => e.f[k]).length;
  p && out.unshift("Pieczęcie Wzgórza: " + p + "/3. " + (p >= 2 ? "Po Ordynatorze i po Proboszczu. Ostatnia czeka w wesołym miasteczku." : "Pierwsza po Ordynatorze. Dwie kolejne czekają w kościele i w wesołym miasteczku."));
  let o = ["ocena1", "ocena2", "ocena3"].filter((k) => e.f[k]).length;
  o && o < 3 && out.unshift("Oceny celujące w szkole: " + o + "/3. Z trzema wpuszczą cię na I piętro.");
  return out;
};

/* ---------- scenki ---------- */
const ZOOM = 1.25;
const BLANK = { jx: 0, jy: 0, l: !1, r: !1, u: !1, d: !1 };
const toward = (c, k, x, y, v, n) => {
  let dx = x - c[k + "x"],
    dy = y - c[k + "y"],
    d = Math.hypot(dx, dy);
  if (d < 0.5) return !0;
  let s = Math.min(d, v * n);
  c[k + "x"] += (dx / d) * s;
  c[k + "y"] += (dy / d) * s;
  /* kierunek patrzenia: oś przeważająca */
  let f = Math.abs(dx) >= Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)];
  k === "f" ? ((c.ffx = f[0]), (c.ffy = f[1]), (c.fm = 1)) : ((c.kfx = f[0]), (c.kfy = f[1]), (c.km = 1));
  return !1;
};
/* trasa: lista punktów [x, y] w pikselach; idzie do kolejnych */
const path = (c, k, pts, v, n) => {
  let i = c[k + "i"] || 0;
  while (i < pts.length && toward(c, k, pts[i][0], pts[i][1], v, n)) i++;
  c[k + "i"] = i;
  return i >= pts.length;
};
export const SCENES = {
  /* parter szkoły: Filip na końcu korytarza przy drzwiach na dziedziniec, Kamil wbiega od wejścia */
  sz86: {
    zone: 86,
    setup: (c) => Object.assign(c, { fx: PX(31), fy: PX(5), ffx: -1, ffy: 0, kx: PX(18), ky: PX(10) - 4, kfx: 0, kfy: -1, vx: PX(35) - 4 }),
    beats: [
      { d: 2.8, run: (e, c, bt) => ((c.fa = Math.min(1, bt / 0.6)), bt > 1.2 && !c.q && ((c.q = 1), api.Ne(e, c.fx, c.fy - 26, "?", "#ffffff")), [c.fx, c.fy - 8, 2.2]) },
      {
        d: 3.2,
        on: (e) => say(e, "Filip: „Pani Gryzeldo? Jeszcze nie teraz. Najpierw oceny, potem piętro, potem ja”.", 3.6),
        run: (e, c, bt, n) => (bt > 1.4 && (path(c, "f", [[c.vx, c.fy]], 34, n), (c.mist = 1)), (c.fa = bt < 2.4 ? 1 : Math.max(0, 1 - (bt - 2.4) / 0.7)), [c.fx, c.fy - 8, 3]),
      },
      { d: 1.2, run: (e, c) => ((c.fa = 0), [c.vx, c.fy - 8, 3]) },
      {
        d: 4.2,
        on: (e) => (say(e, "Kamil: „Filip?! FILIP! To tata! Nie uciekaj, synku!”", 4.4), api.G(e, "dash")),
        run: (e, c, bt, n) => {
          c.ka = 1;
          bt > 0.3 && path(c, "k", [[PX(18), PX(6)], [c.vx - 10, PX(6)]], 78, n);
          c.ka = c.kx < c.vx - 60 ? 1 : Math.max(0, (c.vx - 10 - c.kx) / 50);
          /* kamera biegnie z Kamilem (pościg), na końcu korytarza zostaje przy mgle */
          return [Math.min(c.kx + (c.kfx || 0) * 26, c.vx - 40), c.ky - 8 + (c.kfy || 0) * 16, 6];
        },
      },
      { d: 3.0, on: (e) => say(e, "Gryzelda: „Kamil też go widzi. Na piętro wpuszczą mnie dopiero z trzema ocenami”.", 3.6), run: (e, c) => ((c.fa = c.ka = 0), [c.px, c.py, 2]) },
    ],
  },
  /* dziedziniec: Filip pod zegarem, zegar wybija, Filip znika; Kamil wbiega ze szkoły i biegnie w mgłę */
  dz96: {
    zone: 96,
    setup: (c) => Object.assign(c, { fx: PX(13), fy: PX(6), ffx: 0, ffy: -1, kx: PX(0) + 2, ky: PX(6), kfx: 1, kfy: 0, vx: PX(13) }),
    beats: [
      { d: 2.6, run: (e, c, bt) => ((c.fa = Math.min(1, bt / 0.6)), [c.fx - 10, c.fy - 10, 2.2]) },
      {
        d: 2.6,
        on: (e, c) => ((c.ffx = 0), (c.ffy = 1), say(e, "Filip: „Tata zawsze się spóźnia. Zegar też. Dlatego się lubią”.", 3.2)),
        run: (e, c, bt) => {
          bt > 1.6 && !c.ch && ((c.ch = 1), api.G(e, "chime"), (c.mist = 1));
          c.fa = bt < 1.8 ? 1 : Math.max(0, 1 - (bt - 1.8) / 0.4);
          return [c.fx - 10, c.fy - 10, 2.5];
        },
      },
      { d: 1.0, run: (e, c) => ((c.fa = 0), [c.fx - 10, c.fy - 10, 2]) },
      {
        d: 4.4,
        on: (e) => (say(e, "Kamil: „Filip! Słyszałem zegar! Słyszałem ciebie! FILIP!”", 4.4), api.G(e, "dash")),
        run: (e, c, bt, n) => {
          c.ka = 1;
          let done = path(c, "k", [[PX(10), PX(6)], [PX(10), PX(1)]], 70, n);
          c.ka = c.ky > PX(3) ? 1 : Math.max(0, (c.ky - PX(1)) / 32);
          done && (c.ka = 0);
          return [c.kx + (c.kfx || 0) * 26, c.ky - 8 + (c.kfy || 0) * 16, 6];
        },
      },
      { d: 2.8, on: (e) => say(e, "Gryzelda: „Zniknął dokładnie wtedy, kiedy wybił zegar. Tu nawet czas ma godziny przyjęć”.", 3.6), run: (e, c) => ((c.fa = c.ka = 0), [c.px, c.py, 2]) },
    ],
  },
  /* II piętro szpitala: Filip przy drzwiach Sali Zabiegowej, Kamil wbiega po schodach i szarpie zaplombowane drzwi */
  sp101: {
    zone: 101,
    setup: (c) => Object.assign(c, { fx: PX(25), fy: PX(6), ffx: -1, ffy: 0, kx: PX(2), ky: PX(6), kfx: 1, kfy: 0, vx: PX(28) - 2 }),
    beats: [
      { d: 2.6, run: (e, c, bt) => ((c.fa = Math.min(1, bt / 0.6)), bt > 1.2 && !c.q && ((c.q = 1), api.Ne(e, c.fx, c.fy - 26, "!", "#ffffff")), [c.fx, c.fy - 8, 2.2]) },
      {
        d: 3.0,
        on: (e) => say(e, "Filip: „Nie chodź tu, pani Gryzeldo. Tu przyjmują. A ja już jestem zapisany”.", 3.6),
        run: (e, c, bt, n) => (bt > 1.4 && (path(c, "f", [[c.vx, c.fy]], 30, n), (c.mist = 1)), (c.fa = bt < 2.3 ? 1 : Math.max(0, 1 - (bt - 2.3) / 0.6)), [c.fx, c.fy - 8, 3]),
      },
      { d: 1.0, run: (e, c) => ((c.fa = 0), [c.vx - 10, c.fy - 8, 3]) },
      {
        d: 4.6,
        on: (e) => (say(e, "Kamil: „FILIP! Tam nie! Otwierajcie, to mój syn! To tata!”", 4.6), api.G(e, "dash")),
        run: (e, c, bt, n) => {
          c.ka = 1;
          let done = path(c, "k", [[PX(26), PX(6)]], 80, n);
          done && !c.bl && ((c.bl = 1), api.G(e, "block"));
          c.ka = !done ? 1 : Math.max(0, 1 - (c.bt2 = (c.bt2 || 0) + n) / 1.2);
          return [c.kx + (c.kfx || 0) * 26, c.ky - 8 + (c.kfy || 0) * 16, 6];
        },
      },
      { d: 2.8, on: (e) => say(e, "Gryzelda: „Plomba Ordynatora. A Ordynator przyjmuje w piwnicy. Najpierw on”.", 3.6), run: (e, c) => ((c.fa = c.ka = 0), [c.px, c.py, 2]) },
    ],
  },
};
api.SCENES160 = SCENES;
api.noScenes = api.noScenes || 0; /* narzędzia testowe mogą wyłączyć nowe scenki */
for (let k in SCENES) SCENES[k].total = SCENES[k].beats.reduce((a, b) => a + b.d, 0);
function maybeScene(e, t) {
  if (!e || !e.f || e.cs || !e.f.introCW || e.f.filipFound || e.f["sqd:mgla"] || api.noScenes) return;
  for (let k in SCENES) if (SCENES[k].zone === t && !e.f["cs:" + k]) return startScene(e, k);
}
api.startScene160 = (e, k) => startScene(e, k);
function startScene(e, k) {
  let S = SCENES[k],
    c = { def: k, t: 0, b: 0, bt: 0, px: e.px, py: e.py, fa: 0, ka: 0, fm: 0, km: 0, mist: 0, total: S.total };
  S.setup(c);
  ((c.cx = c.fx), (c.cy = c.fy - 8));
  /* potwory czekają poza scenką (nie widać ich i nie ruszają się), wracają po jej końcu */
  ((c.en = e.enemies || []), (e.enemies = []));
  e.cs = c;
  ((e.camX = c.cx), (e.camY = c.cy), (e.zoom = ZOOM));
  api.G(e, "mus:filip");
}
function endScene(e) {
  let c = e.cs;
  e.cs = null;
  e.enemies = (c.en || []).concat(e.enemies || []);
  ((e.f["cs:" + c.def] = !0), (e.dirty = !0));
  api.Ct(e, 1, 0.01, -1, -1);
}
function sceneTick(e, t, n, prev) {
  let c = e.cs,
    S = SCENES[c.def];
  c.t += n;
  c.bt += n;
  let next = c.bt > 1.0 && t && (t.atk || t.talk),
    skip = c.t > 0.5 && t && (t.dash || t.skill);
  t && ((t.atk = !1), (t.talk = !1), (t.dash = !1), (t.skill = !1), (t.swap = !1));
  e.cs = null;
  prev(e, BLANK, n);
  e.cs = c;
  ((e.px = c.px), (e.py = c.py), (e.inv = Math.max(e.inv || 0, 0.3)));
  if (skip) return endScene(e);
  if (next || c.bt >= S.beats[c.b].d) {
    c.b++;
    c.bt = 0;
    if (c.b >= S.beats.length) return endScene(e);
    S.beats[c.b].on && S.beats[c.b].on(e, c);
  }
  c.fm = c.km = 0;
  let [tx, ty, rate] = S.beats[c.b].run(e, c, c.bt, n);
  let k = 1 - Math.exp(-rate * n);
  c.cx += (tx - c.cx) * k;
  c.cy += (ty - c.cy) * k;
  api.Ct(e, ZOOM, 0.25, c.cx, c.cy);
}
