// @ts-nocheck
/* v1.5.6: Ciche Wzgórza na serio.
   - auta: twarde przeszkody, które da się rozbić (2 ciosy) → grosze i ~30% apteczka, raz na auto (zapis: f["car:z:x:y"]),
   - latarka (od Celiny), radio (od Wacława) szumiące przy potworach, plan miasta z zaznaczonymi zamkniętymi drzwiami,
   - zagadki: kasa fiskalna (kod), wniosek o wejście do domu (3 pola), zegar przyjęć (godzina),
   - Filip: dzieciak z Wioski, który „wiedział za dużo” (że to gra) i wciągnęła go mgła; jego tata to Kamil.
     Scenka przy pierwszym wejściu, rysunki Filipa, klatka u Ordynatora, powrót do taty i do Wioski,
   - muzyka miasta: mandolina tremolo (Karplus-Strong) i dron „tamtej strony” przez istniejący system dźwięku. */
import { api } from "../runtime/api.js";

const say = (e, t, d = 3.6) => api.ne(e, t, d);
const T = () => api.T;
const CARS = new Set(["car", "police", "ambulance"]);
const TOWN = (z) => (api.isTownZone ? api.isTownZone(z) : z >= 77 && z <= 89);

/* ---------- twarde rekwizyty ---------- */
const prevQo = api.Qo;
api.Qo = function Qo(e, t) {
  return t === "Q" ? !0 : prevQo(e, t);
};

/* ---------- auta ---------- */
function propAt(Z, x, y) {
  return Z && Z.props && Z.props.find((p) => x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.h);
}
function hitCar(e, p) {
  let key = api.carKey(p);
  e._smash || (e._smash = {});
  if (e.swing > 0 && e._smash[key] === e.swingId) return !0;
  e.swing > 0 && (e._smash[key] = e.swingId);
  let h = e.f[key] || 0,
    cx = p.x * T() + (p.w * T()) / 2,
    cy = p.y * T() + (p.h * T()) / 2;
  if (h >= 2) {
    if ((e.carMsgT || 0) <= e.time) ((e.carMsgT = e.time + 3), say(e, "Wrak. Ktoś już go przeszukał. Ty.", 1.8));
    api.G(e, "thud");
    return !0;
  }
  h++;
  ((e.f[key] = h), (e.dirty = !0), (e.layerDirty = !0));
  (e.carAlarm || (e.carAlarm = {}))[key] = e.time + 4;
  api.G(e, "alarm");
  api.Bt(e, 1);
  if (h < 2) {
    api.Ne(e, cx, cy - 14, "1/2", "#ffffff");
    api.se(e, cx, cy, "#c8d8e0", 10, 50, 0.4);
    if (!e.f.carHint) ((e.f.carHint = !0), say(e, "Szyba pęka, alarm piszczy w mgle. Jeszcze jeden cios i auto odda, co ma w schowku.", 3));
    return !0;
  }
  api.se(e, cx, cy, "#c8d8e0", 22, 80, 0.6);
  api.G(e, "boom");
  let dx = cx,
    dy = (p.y + p.h) * T() + 6,
    v = (p.k === "police" ? 4 : 2) * api.coinV(e.zone),
    med = p.k === "ambulance" || Math.random() < 0.3;
  e.items.push({ kind: "coin", x: dx - 5, y: dy, v, id: "", taken: !1 });
  med && e.items.push({ kind: "apteczka", x: dx + 6, y: dy, v: 0, id: "", taken: !1 });
  say(
    e,
    p.k === "police"
      ? "Radiowóz rozbity. W schowku mandaty in blanco i drobne." + (med ? " Pod siedzeniem apteczka." : "")
      : p.k === "ambulance"
        ? "Karetka otwarta siłą. Apteczka w środku, nawet nie przeterminowana. Prawie."
        : med
          ? "Auto rozbite. W schowku drobne i apteczka samochodowa."
          : "Auto rozbite. W schowku tylko drobne i mapa, na której nie ma tego miasta.",
    2.8,
  );
  return !0;
}
const prevQp = api.Qp;
api.Qp = function Qp(e, x, y, i) {
  if (api.Pe(e, e.zone, x, y) === "Q") {
    let p = propAt(api.qe[e.zone], x, y);
    return p && CARS.has(p.k) ? hitCar(e, p) : !1;
  }
  return prevQp(e, x, y, i);
};

/* ---------- notatki, rysunki Filipa ---------- */
const NOTES = {
  n_stacja:
    "Kartka przy kasie: „Zaplecze zamknięte na kod. Kod to cena wszystkiego. Kto nie wie, ile kosztuje wszystko, niech zapyta w sklepie na Śródmieściu”. Pod spodem innym długopisem: „Wszystko kosztuje więcej, niż myślisz”.",
  n_goda1:
    "Kartka, która spadła z lodówki: „Wyjechałem po sok pomidorowy. Bez soli i pieprzu, bo tak się pije. Wracam za piętnaście minut. K. Goda”. Data: 1987. Ktoś obrysował ją długopisem tyle razy, że papier się przetarł.",
  n_goda3:
    "Wezwanie zatknięte za wycieraczką radiowozu: „Mieszkaniec K. Goda proszony jest o odbiór dziecka. Okienko 0, piętro. Godziny przyjęć: o właściwej godzinie. Sprawę prowadzi Komisariat, Śródmieście”. Pieczątka urzędu jest mokra, chociaż papier jest stary.",
  n_sklep2:
    "Lista zakupów, dziecięce pismo: „1× baterie do radia taty. 1× sok pomidorowy (dla taty). 1× wyjście”. Ostatnia pozycja przekreślona przez kasę: BRAK NA STANIE.",
  f_rys1:
    "Rysunek kredkami przypięty do tablicy ogłoszeń: chłopiec w czapce, nad nim wielki kciuk. Podpis: „TO JEST GRA. WIDZIAŁEM GUZIKI”. Pod spodem pieczątka komisariatu: „ZGŁOSZENIE PRZYJĘTE. ZGŁASZAJĄCY: ZAGINIONY”.",
  f_rys2:
    "Kartka z zeszytu w kratkę: „Tata mówił w żartach, że jak ktoś za dużo wie, że to gra, to gra go zabiera do środka. Tato, to nie był żart”. Litery z każdą linijką są coraz mniejsze, jakby ktoś je oddalał.",
  f_rys3:
    "Rysunek zostawiony na ławce pod szpitalem: ekran, a na nim dziewczyna z mieczem. Podpis: „ONA JESZCZE NIE WIE. JA WIEM. DLATEGO MNIE TU WZIĘLI”. Kredka przy słowie „WIEM” złamana.",
  f_rys4:
    "Rysunek zegara: mała wskazówka na siódemce, duża na dwunastce. Podpis: „O SIÓDMEJ TATA WOŁA NA KOLACJĘ. TU NIKT NIE WOŁA. MÓJ NUMEREK TO 0”.",
  f_rys5:
    "Ostatni rysunek. Kredka wciśnięta tak mocno, że przebiła kartkę: „TATO NIE SZUKAJ W KRZAKACH. JESTEM NA GÓRZE TAM GDZIE PRZYJMUJĄ. NIE MÓW IM ŻE WIEM”.",
};
function addNotes() {
  api.townNotes && Object.assign(api.townNotes, NOTES);
}
/* v1.5.6b: Dziennik → Notatki. Wszystkie znalezione kartki i rysunki Filipa z Cichych Wzgórz, w kolejności znalezienia
   (flaga nt:<id> jest w zapisie), z miejscem znalezienia i znacznikiem „nowa”, dopóki nie otworzysz Dziennika. */
api.noteWhere = function noteWhere(id) {
  for (let z of api.qe) if (z && z.items && z.items.some((it) => it.kind === "notka" && it.id === id)) return z.name;
  return "";
};
api.noteTitle = function noteTitle(id, text) {
  if (id.indexOf("f_rys") === 0) return "Rysunek Filipa " + id.slice(5);
  let m = String(text || "").match(/^([^:„.]{3,46})[:.]/);
  return m ? m[1].trim() : "Kartka";
};
api.foundNotes = function foundNotes(e) {
  let N = api.townNotes || {},
    out = [];
  for (let id in N) e && e.f && e.f["nt:" + id] && out.push({ id, title: api.noteTitle(id, N[id]), text: N[id], where: api.noteWhere(id), isNew: !e.f["ntr:" + id], drawing: id.indexOf("f_rys") === 0 });
  return out;
};
api.noteCount = () => Object.keys(api.townNotes || {}).length;
api.markNotesRead = function markNotesRead(e) {
  let ch = !1;
  for (let n of api.foundNotes(e)) n.isNew && ((e.f["ntr:" + n.id] = !0), (ch = !0));
  ch && (e.dirty = !0);
  return ch;
};

/* ---------- przedmioty: apteczka, plan miasta ---------- */
const prevPick = api.pickExtra;
api.pickExtra = function pickExtra(e, l) {
  if (l.kind === "apteczka") {
    api.G(e, "heal");
    if ((e.potsHp || 0) < api.vi) return ((e.potsHp = (e.potsHp || 0) + 1), (e.dirty = !0), say(e, "Apteczka samochodowa. +1 eliksir zdrowia. Bandaże pachną benzyną.", 2.4));
    return ((e.hp = api.Ze(e)), say(e, "Apteczka. Eliksirów masz komplet, więc opatrujesz się od razu.", 2.4));
  }
  if (l.kind === "plan") {
    ((e.f.planCW = !0), (e.dirty = !0), (e.layerDirty = !0), api.G(e, "item"));
    return say(e, "Plan Cichych Wzgórz! Ktoś zaznaczył czerwonym długopisem drzwi, które nie chcą się otworzyć. Minimapa w mieście pokazuje teraz ulice i czerwone krzyżyki.", 5);
  }
  if (l.kind === "rura") {
    e.weapons.indexOf("rura") < 0 && e.weapons.push("rura");
    ((e.weapon = "rura"), (e.dirty = !0), api.G(e, "item"));
    return say(e, "Zgięta rura. Ciężka, zimna, trochę za krótka na instalację, dobra na mopki. Zmiana broni tym samym przyciskiem co zwykle.", 4);
  }
  return prevPick && prevPick(e, l);
};

/* ---------- zadanie „Zgłoszenie z Mgły”: nowa kolejność z Filipem ---------- */
const STEPS = [
  {
    t: "talk", to: "waclaw", ask: "Celina mnie przysyła. Zgłoszenie zero?", hint: "Sierżant Wacław, Komisariat w Śródmieściu",
    txt: "Zgłoszenie zero. Przyszło bez nadawcy, pismem dziecka: „Zabrali mnie, bo wiem”. Od tamtej pory po mieście biega facet i woła syna. Weź radio z depozytu. Szumi, kiedy coś idzie we mgle, im bliżej, tym głośniej. Pierwszy klucz leży na stacji, na zapleczu. Kasjer zamknął zaplecze na kod i mówił, że kod to cena wszystkiego.",
    ok: "Biorę radio",
  },
  {
    t: "item", z: 81, tx: 4, ty: 3, name: "Klucz z breloczkiem psa", ic: "klucz2", hint: "Stacja Benzynowa: zaplecze za kratą, kod z kasy fiskalnej",
    fin: "Klucz z breloczkiem w kształcie psa. Na breloczku wydrapane: „Dom Godów, Ulica Lipowa”. Lipowa zaczyna się za Śródmieściem, na północ.",
  },
  {
    t: "item", z: 85, tx: 7, ty: 3, name: "Klucz do Szkoły", ic: "klucz2", hint: "Dom Godów: piętro za kratą, wypełnij wniosek",
    fin: "Klucz do Szkoły Podstawowej nr 0. Przypięta karteczka dziecięcym pismem: „Tu chodziłem, zanim się dowiedziałem”. Szkoła stoi przy tej samej ulicy.",
  },
  {
    t: "item", z: 86, tx: 9, ty: 2, name: "Karta Oddziału", ic: "karta", hint: "Szkoła Podstawowa nr 0, pokój nauczycielski za kratą",
    fin: "Karta Oddziału! Na odwrocie ktoś wydrapał: „F. — piętro”. Szpital stoi na Wzgórzu Szpitalnym, za Śródmieściem, tam gdzie kończy się asfalt.",
  },
  {
    t: "kill", kind: "phantom", z: 89, n: 1, at: [[8, 5]], hint: "Szpital: Sala Zabiegowa (drzwi z zegarem na Oddziale Oczekujących)",
    fin: "Ordynator Mgły rozwiewa się na strzępy kitla. Kłódka na klatce w rogu sali puszcza z westchnieniem.",
  },
  {
    t: "item", z: 89, tx: 3, ty: 4, name: "Wynik Badania", ic: "wynik", hint: "Szpital: Sala Zabiegowa",
    fin: "Wynik Badania Zosi, przez kopertę widać słowo „DOBRY”. Z klatki w rogu ktoś szepcze: „Pani Gryzeldo? To ty? Wiedziałem, że przyjdziesz, w grach zawsze ktoś przychodzi”.",
  },
  {
    t: "talk", to: "filip_t", hint: "Filip w klatce, Sala Zabiegowa",
    /* v1.5.6c: Filip pamięta tylko rozmowy, które naprawdę się odbyły (k:game = teoria o grze w Wiosce, met:filip = jakakolwiek rozmowa) */
    ask: (e) => (api.metNpc(e, "filip") ? "Filip? Mały Filip z Wioski?" : "Filip? Ty jesteś synem Kamila?"),
    txt: (e) =>
      (e.f["k:game"]
        ? "To ja. Mówiłem ci w Wiosce, że to gra, pamiętasz? Wiedziałem za dużo i gra wciągnęła mnie do środka,"
        : api.metNpc(e, "filip")
          ? "To ja. W Wiosce gadaliśmy o głupotach, a najważniejszego nie zdążyłem ci powiedzieć: to wszystko jest gra. Ktoś nas trzyma w telefonie i naciska guziki. Wiedziałem za dużo i gra wciągnęła mnie do środka,"
          : "To ja, Filip z Wioski. Nie znamy się, bo zawsze przebiegałaś obok placu z mieczem, a ja nie zdążyłem ci powiedzieć: to wszystko jest gra. Ktoś nas trzyma w telefonie i naciska guziki. Wiedziałem za dużo i gra wciągnęła mnie do środka,") +
      " tutaj, gdzie się czeka na numerek, który nigdy nie wychodzi. Tata mnie szuka? Tata Kamil? Ten, co gada do krzaków? Chodźmy do niego. Tylko trzymaj miecz, bo tu wszystko jest na niby, oprócz strachu.",
    ok: "Chodź, tata czeka przed szpitalem",
  },
  {
    t: "talk", to: "zosia", ask: "Zosiu, mam twój wynik", hint: "Mała Zosia, Szpital: Izba Przyjęć",
    txt: "Mój wynik! „Dobry”. Wiedziałam, tylko nikt nie chciał powiedzieć. Filip przebiegł tędy i pomachał, a pierwszy raz nie mówił, że to gra. Mówił, że idzie do taty. To ja też mogę już iść do domu?",
    ok: "Możesz",
  },
  {
    t: "talk", to: "kamil_t", ask: "Kamil, mam Filipa", hint: "Kamil przed szpitalem, Wzgórze Szpitalne",
    txt: "Filip. FILIP! (Kamil klęka i przez dłuższą chwilę nic nie mówi. Pierwszy raz w całej grze nie mówi nic). Dobra. Już. Synu, od dziś nie mówimy, że to gra. Mówimy, że to dobra gra, a za dobre gry nikogo nie wciąga. Najwyżej się gra do rana. Gryzelda, dziękuję. Wróć do Celiny, niech zamknie to zgłoszenie. My idziemy do domu. Prosto. Pierwszy raz w życiu prosto.",
    ok: "Idźcie do domu",
  },
];
function reworkQuest() {
  let q = api.Qi.find((x) => x.id === "mgla");
  if (!q || q.v6) return;
  Object.assign(q, {
    v6: 1,
    offer:
      "Zgłoszenie numer zero. Przyszło stąd trzydzieści lat temu, bez nadawcy, i nikt go nie zamknął. Od tamtej pory po mieście biega jakiś wariat i woła dziecko. Mgła rośnie od czekania. Sierżant Wacław na komisariacie ma akta i radio. Zacznij od niego. I weź moją latarkę, bez niej w budynkach nie zobaczysz własnych rąk.",
    accept: "Komisariat jest w Śródmieściu, na południe od skrzyżowania. Latarkę włączasz w menu albo klawiszem F. Nie świeć nią ludziom w oczy. Tutaj ludzie mają oczy tylko z grzeczności.",
    prog: "Zgłoszenie zero dalej otwarte. Radio szumi, a ja piszę raport. Raport pisze się sam, ja tylko pilnuję długopisu.",
    turn: "Filip jest u taty",
    done:
      "Zgłoszenie zero: zgłaszający ojciec, zaginiony syn. Status: ODNALEZIONY. Trzydzieści lat czekałam, żeby wpisać to słowo. Mgła rzednie, a ten wariat z synem zostawił dla ciebie karton soku pomidorowego bez soli i pieprzu. Powiedział, że to najważniejsza nagroda w grze. +5 maks. HP na stałe.",
    reward: { c: 250, xp: 450, p: 2 },
    steps: STEPS,
  });
  for (let z of api.qe) z && z.town && (z.items = z.items.filter((i) => !(i.kind === "qi" && String(i.id).indexOf("mgla:") === 0)));
  STEPS.forEach((s, i) => s.t === "item" && api.qe[s.z] && api.qe[s.z].items.push({ kind: "qi", tx: s.tx, ty: s.ty, id: "mgla:" + i }));
}
/* stare zapisy (v1.5.5): kroki przesunięte o jeden (doszedł Wacław), Filip i Kamil na końcu */
function migrate(e) {
  if (!e || !e.f || e.f.mglaV6) return;
  e.f.mglaV6 = !0;
  if (e.f["sq:mgla"] && !e.f["sqd:mgla"]) {
    let s = e.f["sqs:mgla"] || 0;
    e.f["sqs:mgla"] = s + 1;
    e.f.latarka = !0;
    e.f.latarkaOn = !0;
  }
  if (e.f["sqd:mgla"]) ((e.f.zegar = e.f.kasa = e.f.formularz = e.f.ordynator = !0), (e.f.filipHome = e.f.filipFound = !0), (e.f.latarka = !0));
  if (e.f["vz:77"]) e.f.introCW = e.f.filipReveal = !0;
}
const sqs = (e) => (e.f["sqd:mgla"] ? 99 : e.f["sq:mgla"] ? e.f["sqs:mgla"] || 0 : -1);

/* ---------- NPC i obiekty do rozmowy ---------- */
const LOOK_FILIP = { body: "#3a8ad8", head: "#f1c7a0", hair: "#f2d16b", style: 0, extra: "cap", legs: "#2a3a5a", kid: !0 };
const OBJ = {
  kasa_81: "Kasa fiskalna",
  form_85: "Wniosek na kracie",
  zegar_88: "Zegar przyjęć",
  drzwi_82: "Drzwi na zaplecze",
};
const DOORS = {
  drzwi_82: "Drzwi na zaplecze sklepu. Zamknięte, zablokowane od drugiej strony. Coś za nimi oddycha w rytmie kasy fiskalnej.",
};
/* v1.5.6h: zamknięte drzwi zostają tylko tam, gdzie za nimi jest coś, czego jeszcze nie ma w grze (zaplecze sklepu,
   cela, kostnica — za górną ścianą, poza mapą). Drzwi „sali gimnastycznej” w szkole wisiały na ścianie pokoju
   nauczycielskiego, do którego i tak wchodzi się przez kratę z dzwonkami — usunięte. */
/* v1.6.0: kostnica jest już prawdziwą salą (drzwi z kluczem z dyżurki), więc drzwi-obiekt kostnicy zniknęły */
/* v1.6.1: cela na komisariacie to już prawdziwe drzwi (strefa 105, klucz po Ordynatorze) */
const DOOR_AT = { drzwi_82: [82, 12, 1] };
/* v1.5.6b: zamknięte drzwi są twarde. Drzwi-obiekty (zaplecze, cela na komisariacie, sala gimnastyczna, kostnica)
   są zawsze zamknięte, a drzwi budynków i przejścia z warunkiem (lock) blokują, dopóki warunek nie jest spełniony.
   Wcześniej dało się w nie wejść i „przenikać” przez drzwi. Gracz, który już stoi na kafelku, nie zostaje zamurowany. */
api.closedDoorAt = function closedDoorAt(e, zid, tx, ty) {
  for (let id in DOOR_AT) {
    let [z, x, y] = DOOR_AT[id];
    if (z === zid && x === tx && y === ty) return { id };
  }
  let Z = api.qe[zid];
  if (!Z || !Z.exits || !api.lockOk) return null;
  for (let ex of Z.exits) if (ex.lock && tx >= ex.x0 && tx <= ex.x1 && ty >= ex.y0 && ty <= ex.y1 && !api.lockOk(e, ex.lock)) return { ex };
  return null;
};
const prevEf = api.Ef;
api.Ef = function Ef(e, tx, ty) {
  if (prevEf(e, tx, ty)) return !0;
  if (!e || !e.f || e.zone == null) return !1;
  let d = api.closedDoorAt(e, e.zone, tx, ty);
  if (!d) return !1;
  let T_ = T(),
    pt = Math.floor(e.px / T_),
    pq = Math.floor(e.py / T_);
  if (pt === tx && pq === ty) return !1;
  /* gracz wpada na zamknięte drzwi: komunikat (raz na 4 s) */
  if (d.ex && Math.hypot(e.px - (tx * T_ + 8), e.py - (ty * T_ + 8)) < 20 && (e.lockHintT || 0) <= e.time) {
    e.lockHintT = e.time + 4;
    api.ne(e, d.ex.lock.msg || "Zamknięte.", 3.6);
    api.G(e, "block");
  }
  return !0;
};
const KAMIL_T = [
  "Gryzelda? Ty też tutaj? Widziałaś małego? Czapka, buzia jak moja, tylko mądrzejsza. Filip. Mój syn.",
  "On zawsze mówił, że to wszystko gra. Śmiałem się i mówiłem, że jak ktoś za dużo wie, to gra go zabiera. To był żart. To miał być żart.",
  "Szukałem go w krzakach, bo ja zawsze tam wyskakuję. Ale tu nie ma krzaków. Są tylko drzewa, które umarły na stojąco.",
  "Dziś nie będę gadał głupot. No dobra, jedną: czwartek się boi. Ale ja bardziej.",
  "W szpitalu ktoś woła numerki. Nie wejdę tam sam. Ty masz miecz, ja mam tylko syna, którego nie ma.",
  "Jak zawyje syrena, siadam na krawężniku i liczę do stu. Filip mnie tego nauczył. Mówił, że w grach syrena to tylko efekt. Efekt mnie trzęsie.",
  "Na murach są jego rysunki. Każdy straszniejszy. Jakby ktoś mu dyktował.",
];
const KAMIL_HOSP = [
  "Słyszę go. Z góry, ze szpitala. Woła „proszę pana”, a przecież on zawsze mówił „tato”. Co oni mu tam zrobili?",
  "Ktoś na Oddziale wywołuje numerki. Siedemnaście, osiemnaście, Filip. Filip to nie numer. Filip to nie numer!",
  "Jak tam wejdziesz, nie patrz na zegary. One patrzą na ciebie i zapisują, ile ci zostało.",
  "Byłem raz na schodach. Na drugim piętrze schody idą w dół. Wróciłem tutaj. Przepraszam. Jestem słaby.",
  "Wiesz, co mi powiedział, zanim zniknął? „Tato, a jak się wyłączy grę, to my gdzie jesteśmy?” Nie wiedziałem, co odpowiedzieć.",
];
const KAMIL_FOUND = [
  "Ten chłopiec obok… ma czapkę jak Filip. Boję się spojrzeć. Jak spojrzę i to nie on, to już nie wstanę z tego krawężnika.",
  "Gryzelda, powiedz mi, że to on. Mnie w tym mieście nawet własny głos nie słucha.",
  "Mgła się przerzedziła. Pierwszy raz od tygodnia widzę własne buty. I czyjeś małe obok.",
];
const FILIP_CAGE = [
  "Pani Gryzeldo? Nie podchodź do kraty. Ordynator przyjmuje tu tylko tych, co wiedzą za dużo. Ja wiem najwięcej.",
  "Klucz do kłódki ma Ordynator, przy kitlu. On się pokazuje tylko osobiście.",
  "Tu się nie śpi. Tu się czeka na wynik. Ja czekam od zawsze, a wyniku dalej nie ma.",
  "Słyszałem tatę. Na dole. Woła mnie. Powiedz mu, żeby nie wchodził, tu wpuszczają tylko tych, co pytają.",
];
const FILIP_FREE = [
  "Krata puściła. Ordynator już nie przyjmuje. Weź kopertę, ja… ja nie umiem iść sam. Nogi mi zapomniały.",
  "Wiesz, czemu mnie zabrali? Bo powiedziałem głośno, że to gra. Gra nie lubi, jak ktoś na nią patrzy z boku.",
  "Tata tu jest? Na pewno? Bo tu wszyscy mówią, że są czyimś tatą, a potem mają twarz jak zegar.",
];
const FILIP_80 = [
  "Tata płakał. Nie mów nikomu. Ja też płakałem, ale to się nie liczy, bo jestem prawie dorosły.",
  "Już nie mówię, że to gra. Mówię, że to dobra gra. Za to nie wciągają.",
  "Tata siedzi na krawężniku i udaje, że mnie nie widzi. Chyba się boi, że jak mrugnie, to zniknę. Pogadasz z nim pierwsza?",
];
const FILIP_HOME = [
  "Wróciłem! Tata przyprowadził mnie za rękę. Szedł prosto, a mama mówi, że to cud większy niż mgła.",
  "Już nie gadam, że to gra. No, czasem. Szeptem. Gra chyba lubi, jak się szepcze.",
  "Tata obiecał, że nie będzie już wyskakiwał z krzaków. Wczoraj wyskoczył z szafy. Postęp.",
];
const VILLAGE_MISS = {
  grazyna: "Widziałaś małego Filipa? Od kiedy padła ta Lidia, nikt go nie widział. Ostatnio mówił, że gra mu się „przycięła” i że słyszy syrenę.",
  zdzich: "Mały Filip zostawił piłkę przy płocie i nie wrócił. Na piłce narysował kredą zegar. Nie podoba mi się ten zegar.",
  darek: "Miałem paczkę dla Filipa. Adresat nieznany. Pierwszy raz w życiu adresat jest naprawdę nieznany.",
};
const FILIP_SEEDS = [
  "Mój tata jest wędrownikiem. Mama mówi, że wędruje, bo w domu nie ma zasięgu na jego pomysły.",
  "Tata mówi, że czwartek to piątek, który się boi. Wierzę mu. Tata zawsze ma rację, nawet jak nie ma.",
  "Tata czasem znika w krzakach i wyskakuje na innej planszy. Mówi, że to skrót. Ja mówię, że to bug.",
  "Jak spotkasz kogoś, kto gada od rzeczy i pachnie sokiem pomidorowym, to się nie bój. On tak ma od zawsze.",
];
const FILIP_DARK = [
  "Wiesz, co jest najgorsze w grze? Że jak za dużo wiesz, to cię mogą przenieść na inną planszę. Taką, której nie ma na mapie.",
  "Wczoraj w nocy słyszałem syrenę. W Wiosce nie ma syreny.",
];

function setupNpcs() {
  if (api.bp.kamil_t) return;
  api.bp.kamil_t = KAMIL_T.slice();
  api.Zn.kamil_t = "Kamil";
  api.bp.filip_t = FILIP_CAGE.slice();
  api.Zn.filip_t = "Filip";
  api.Is.filip_t = LOOK_FILIP;
  for (let id in OBJ) ((api.bp[id] = ["..."]), (api.Zn[id] = OBJ[id]), api.ep && (api.ep[id] = 0), api.NPC_LINE && (api.NPC_LINE[id] = OBJ[id]));
  api.ep && ((api.ep.kamil_t = 0), (api.ep.filip_t = 0));
  api.NPC_LINE && ((api.NPC_LINE.kamil_t = "Filip?! Widziałaś Filipa?"), (api.NPC_LINE.filip_t = "Pani Gryzeldo?"));
  /* Kamil wygląda jak Kamil: krótkie, prawie czarne włosy tylko na górze, boki na zero */
  api.Is.kamil_t = api.Is.kamil;
  /* Filip w Wiosce: zalążki zwrotu (tata = wędrowny wariat), bez imienia taty */
  api.bp.filip && api.bp.filip.push(...FILIP_SEEDS);
  for (let id in DOOR_AT) {
    let [z, x, y] = DOOR_AT[id];
    api.qe[z] && !api.qe[z].npcs.some((n) => n.id === id) && api.qe[z].npcs.push({ id, tx: x, ty: y });
  }
}
const prevExt = api.extendNpcs;
api.extendNpcs = function extendNpcs() {
  prevExt && prevExt();
  addNotes();
  setupNpcs();
  reworkQuest();
};

/* rozmowy */
const prevFh = api.fh;
/* kolejne zdanie przy każdym otwarciu rozmowy (i po „Gadaj dalej”); licznik w zapisie, więc nie wraca od początku */
const cyc = (e, k, arr) => {
  let n = e.f["tk:" + k] || 0;
  e.f["tk:" + k] = n + 1;
  return arr[n % arr.length];
};
const bump = () => () => "";
api.fh = function fh(e, t, n) {
  if (DOORS[t]) return { lines: [DOORS[t]], opts: [{ label: "Odejdź", end: !0, act: (c) => api.G(c, "block") }] };
  if (t === "kasa_81") return kasa(e, n);
  if (t === "form_85") return form(e, n);
  if (t === "zegar_88") return zegar(e, n);
  let r = prevFh(e, t, n);
  if (!r || n !== "") return r;
  let s = sqs(e);
  if (t === "kamil_t") {
    r.lines = [s >= 7 ? cyc(e, "kamil_t2", KAMIL_FOUND) : s >= 4 ? cyc(e, "kamil_t3", KAMIL_HOSP) : cyc(e, "kamil_t", KAMIL_T)];
    s === 8 && r.lines.push("Kamil patrzy ci przez ramię: „Filip? To ty? To naprawdę ty?”");
    r.opts.push({ label: "Gadaj dalej", act: bump() });
  }
  if (t === "filip_t") {
    r.lines = [e.zone === 89 ? (e.f.ordynator ? cyc(e, "filip_t3", FILIP_FREE) : cyc(e, "filip_t", FILIP_CAGE)) : cyc(e, "filip_t2", FILIP_80)];
  }
  if (t === "filip" && e.f.filipHome) r.lines.splice(0, 1, cyc(e, "filip_h", FILIP_HOME));
  else if (t === "filip" && e.f["k:game"] && e.f.seal && Math.random() < 0.5) r.lines.push(FILIP_DARK[(e.f["tk:filip"] || 0) % 2]);
  if (VILLAGE_MISS[t] && e.f.lich && !e.f.filipHome && e.zone === 0) r.lines.push(VILLAGE_MISS[t]);
  if (VILLAGE_MISS[t] && e.f.filipHome && e.zone === 0 && t === "grazyna") r.lines.push("Filip wrócił! Z tatą, tym wariatem od krzaków. Obaj mówią, że byli „w innym mieście”. Nie dopytuję, bo mi się jeszcze spodoba.");
  if (t === "celina" && s >= 0 && s < 9 && !e.f["sqd:mgla"]) r.lines.push(s === 0 ? "Najpierw komisariat. Wacław da ci radio i akta. Ja tu stoję, bo ktoś musi pilnować, żeby mgła nie wyjechała." : "Ten wariat, co woła dziecko… Widziałam go przy szpitalu. Siedział na ławce i mówił do zegarka.");
  if (t === "zosia" && s >= 4 && s < 7 && !e.f.zegar)
    r.lines.push("Byłam na górze tylko raz. Drzwi mają zegar zamiast klamki. Przyszłam na badanie o czwartej, a pani powiedziała: „Proszę przyjść za trzy godziny”. To czekam. Był tu też chłopiec w czapce. Mówił, że to gra i że jak się za dużo wie, to zabierają na górę. Potem go zabrali na górę.");
  else if (t === "zosia" && s >= 4 && s < 7) r.lines.push("Słyszałam, jak zegar wybił siódmą. Pierwszy raz od zawsze.");
  if (t === "waclaw") {
    let h = WACLAW[Math.max(0, Math.min(WACLAW.length - 1, s))];
    s >= 0 && s < 9 && r.lines.splice(r.lines.length - 1, 1, h);
  }
  return r;
};
const WACLAW = [
  "Pogadaj ze mną o zgłoszeniu zero. Mam radio w depozycie, mnie już nie ma kto ostrzegać.",
  "Kod do zaplecza na stacji to cena wszystkiego. W tym mieście wszystko ma jedną cenę, napisaną na szyldzie sklepu w Śródmieściu.",
  "Krata w Domu Godów chce wniosku. Odpowiedzi są w domu, na kartce z lodówki. Urzędy zawsze pytają o to, co już wiesz.",
  "Szkoła wpuszcza na piętro tylko z trzema ocenami celującymi: biologia, muzyka, plastyka. Na piętrze dzwonki otwierają pokój nauczycielski, a tam rządzi Dyrektorka Dziennika.",
  "Ordynator zszedł do piwnicy, pod kostnicę. Klucz do kostnicy leży w dyżurce na I piętrze, a dyżurka otwiera się o właściwej godzinie. Mała Zosia czeka od czwartej, ona wie, ile się czeka.",
  "Koperta z wynikiem leży w Sali Zabiegowej na II piętrze. Plomba puściła razem z Ordynatorem. A w klatce… idź sama zobacz. Ja już za dużo widziałem.",
  "Chłopak z klatki? Zabierz go do ojca, przed szpital. Ojciec siedzi tam od trzydziestu lat i od wczoraj.",
  "Zosia czeka w Izbie Przyjęć. Daj jej wynik, zanim mgła zje kopertę.",
  "Kamil siedzi przed szpitalem. Zaprowadź mu syna. Raport napiszę sam, pierwszy raz z dobrym zakończeniem.",
  "Ojciec z synem poszli do domu, za rękę. Zgłoś to Celinie na Rogatkach, niech zamknie zgłoszenie zero.",
];

/* kasa fiskalna: trzy cyfry */
function kasa(e, n) {
  if (e.f.kasa) return { lines: ["Kasa milczy. Szuflada otwarta, paragon z napisem „DZIĘKUJEMY. NIE WRACAJCIE”."], opts: [{ label: "Odejdź", end: !0 }] };
  let k = (e.f.kasaK || "000").split("").map(Number),
    inc = (i) => (c) => {
      let a = (c.f.kasaK || "000").split("").map(Number);
      a[i] = (a[i] + 1) % 10;
      c.f.kasaK = a.join("");
      api.G(c, "swap");
      return "";
    };
  let lines = [
    n === "x:bad"
      ? "Kasa drukuje paragon: „KOD NIEPRAWIDŁOWY. PROSZĘ PODAĆ CENĘ WSZYSTKIEGO”. Z zaplecza dobiega pukanie. Trzy razy."
      : "Kasa fiskalna. Prądu nie ma od 1987, a wyświetlacz i tak świeci na zielono: „KOD ZAPLECZA: _ _ _”. Na obudowie naklejka: „Cena wszystkiego, bez przecinka”.",
    "Na wyświetlaczu: " + k.join(" ") + ".",
  ];
  return {
    lines,
    opts: [
      { label: "Pierwsza cyfra (" + k[0] + ") +1", act: inc(0) },
      { label: "Druga cyfra (" + k[1] + ") +1", act: inc(1) },
      { label: "Trzecia cyfra (" + k[2] + ") +1", act: inc(2) },
      {
        label: "Zatwierdź",
        act: (c) => {
          if ((c.f.kasaK || "000") !== "499") return (api.G(c, "hurt"), "x:bad");
          ((c.f.kasa = !0), (c.dirty = !0), (c.layerDirty = !0), api.G(c, "chime"), api.Bt(c, 2));
          say(c, "Kasa piszczy: „4,99. DZIĘKUJEMY ZA ZAKUPY. NIE WRACAJCIE”. Krata zaplecza odskakuje.", 4);
          return "";
        },
      },
      { label: "Odejdź", end: !0 },
    ],
  };
}
/* wniosek: trzy pola, odpowiedzi z kartki z lodówki */
const FORM = [
  ["Pole 1. Kto wyszedł z domu i nie wrócił?", ["Woźny ze szkoły", "K. Goda", "Mała Zosia"], 1],
  ["Pole 2. Po co wyszedł?", ["Po papierosy", "Po pomoc", "Po sok pomidorowy"], 2],
  ["Pole 3. Kiedy miał wrócić za piętnaście minut?", ["W 1987", "W 1994", "Jeszcze nie wrócił"], 0],
];
function form(e, n) {
  if (e.f.formularz) return { lines: ["Wniosek ostemplowany: „ROZPATRZONO POZYTYWNIE”. Krata stoi otworem i udaje, że zawsze tak stała."], opts: [{ label: "Odejdź", end: !0 }] };
  if (n === "" || n === "x:fbad") {
    return {
      lines: [
        n === "x:fbad"
          ? "Formularz drukuje się od nowa sam z siebie. Na marginesie ktoś dopisał ołówkiem: „Przeczytaj kartkę z lodówki”. Pismo jest twoje."
          : "Do kraty przypięty druk GW-0: „WNIOSEK O WEJŚCIE DO WŁASNEGO DOMU. Wypełnia osoba, która mieszka tu za długo”. Długopis przywiązany sznurkiem. Sznurek jest mokry.",
      ],
      opts: [{ label: "Wypełnij wniosek", act: (c) => ((c._fbad = 0), "x:f0") }, { label: "Odejdź", end: !0 }],
    };
  }
  let i = Number(n.slice(3)) || 0,
    [q, a, ok] = FORM[i];
  return {
    lines: [q],
    opts: a.map((lab, j) => ({
      label: lab,
      act: (c) => {
        j !== ok && (c._fbad = 1);
        if (i + 1 < FORM.length) return "x:f" + (i + 1);
        if (c._fbad) return (api.G(c, "hurt"), "x:fbad");
        ((c.f.formularz = !0), (c.dirty = !0), (c.layerDirty = !0), api.G(c, "chime"));
        say(c, "Pieczątka sama spada na papier: „ROZPATRZONO POZYTYWNIE. WITAMY W DOMU, PANIE GODA”. Krata na schodach puszcza. Nie jesteś panem Godą. Krata o tym nie wie.", 5);
        return "";
      },
    })),
  };
}
/* zegar przyjęć: godzina 7 (Zosia: czwarta + trzy godziny; rysunek Filipa: siódma) */
function zegar(e, n) {
  if (e.f.zegar) return { lines: ["Zegar stoi na siódmej. Tyka cicho, jakby się bał, że ktoś go znowu przestawi."], opts: [{ label: "Odejdź", end: !0 }] };
  let h = e.f.zegarH || 12;
  return {
    lines: [
      n === "x:zbad"
        ? "Zegar tyka głośniej. Za drzwiami dyżurki ktoś odsuwa krzesło i przysuwa je z powrotem. Zła godzina."
        : "Zegar przyjęć oddziału, bez cyfr na tarczy. Duża wskazówka przyspawana na dwunastce, mała chodzi luzem. Pod spodem tabliczka: „Przyjmujemy o właściwej godzinie”.",
      "Mała wskazówka pokazuje: " + h + ".",
    ],
    opts: [
      { label: "Przesuń małą wskazówkę o godzinę", act: (c) => ((c.f.zegarH = ((c.f.zegarH || 12) % 12) + 1), api.G(c, "swap"), "") },
      {
        label: "Zostaw na tej godzinie",
        act: (c) => {
          if ((c.f.zegarH || 12) !== 7) return (api.G(c, "thud"), "x:zbad");
          ((c.f.zegar = !0), (c.dirty = !0), (c.layerDirty = !0), api.G(c, "chime"), api.Bt(c, 2));
          say(c, "Zegar wybija siedem razy. Za siódmym razem zamek w drzwiach dyżurki sam się przekręca. Dyżurka przyjmuje.", 4.4);
          return "";
        },
      },
      { label: "Odejdź", end: !0 },
    ],
  };
}

/* ---------- nagroda i postęp ---------- */
const prevFp = api.Fp;
api.Fp = function Fp(e, t) {
  let was = !!e.f["sqd:" + t.id];
  prevFp(e, t);
  if (was || t.id !== "mgla") return;
  ((e.bonusHp = (e.bonusHp || 0) + 5), (e.hp += 5), (e.f.filipHome = !0), (e.layerDirty = !0), (e.dirty = !0));
};
const prevGf = api.Gf;
api.Gf = function Gf(e, t, n) {
  prevGf(e, t, n);
  if (t && t.id === "mgla") {
    e.layerDirty = !0;
    let s = sqs(e);
    s >= 7 && !e.f.filipFound && ((e.f.filipFound = !0), placeFilip(e));
  }
};
const prevPh = api.ph;
api.ph = function ph(e, t) {
  prevPh(e, t);
  if (e.zone === 102 && t.kind === "phantom" && !e.f.ordynator) ((e.f.ordynator = !0), (e.layerDirty = !0), (e.dirty = !0), api.G(e, "chest"));
};

/* Filip i Kamil: kto gdzie stoi (zależnie od zapisu) */
function setNpc(zid, id, x, y, on) {
  let z = api.qe[zid];
  if (!z) return;
  let has = z.npcs.some((n) => n.id === id);
  on && !has && z.npcs.push({ id, tx: x, ty: y });
  !on && has && (z.npcs = z.npcs.filter((n) => n.id !== id));
}
function placeFilip(e) {
  let f = e.f,
    s = sqs(e);
  /* Wioska: Filip znika po Lidii, wraca po szczęśliwym końcu */
  setNpc(0, "filip", 15, 26, !f.lich || !!f.filipHome || !!f["sqd:mgla"]);
  /* klatka w Sali Zabiegowej → przed szpitalem obok taty → do domu */
  setNpc(89, "filip_t", 13, 2, s < 7 && !f.filipHome);
  /* v1.5.6c: po rozmowie z Kamilem (krok 9) obaj odchodzą razem do Śródmieścia i znikają z mapy (flaga filipLeft w zapisie) */
  setNpc(80, "filip_t", 9, 18, s >= 7 && !f["sqd:mgla"] && !f.filipLeft);
  setNpc(80, "kamil_t", 8, 18, !f["sqd:mgla"] && !f.filipLeft);
  if (e.np && f.filipLeft) (delete e.np.filip_t, delete e.np.kamil_t);
  if (e.np && e.zone === 80) for (let id of ["filip_t", "kamil_t"]) {
    let n = api.qe[80].npcs.find((q) => q.id === id);
    n && !e.np[id] && (e.np[id] = { x: api.Y(n.tx), y: api.Y(n.ty), gx: api.Y(n.tx), gy: api.Y(n.ty), fx: 0, fy: 1, walk: 0, moving: !1, wait: 1 });
  }
}
api.placeFilip = placeFilip;

/* ---------- wejście do strefy: migracja, Filip, scenka ---------- */
const prevKs = api.Ks;
api.Ks = function Ks(e, t, n, i) {
  migrate(e);
  placeFilip(e);
  prevKs(e, t, n, i);
  e.items = e.items.filter((l) => !(l.kind === "plan" && e.f.planCW));
  if (t === 77 && !e.f.introCW && !e.cs) startScene(e);
};

/* ---------- scenka: Filip znika we mgle, Kamil biegnie za nim ----------
   v1.5.6d: dłuższa (~15,6 s zamiast 8,6 s), kamera bliżej (zoom 1,5), każda kwestia stoi co najmniej 3,4 s
   (tap/atak = dalej, ale nie wcześniej niż po 1 s; unik/umiejętność = pomiń całość).
   Trasa biegu kończy się przed pierwszym autem na Rogatkach (auto w (18,13)), więc nikt nie wbiega „pod” samochód:
   postacie scenki są rysowane pod warstwą rekwizytów, a wcześniej Kamil biegł aż do x≈25 przez auto. */
const BEATS = [3.0, 3.6, 3.6, 1.6, 3.6, 4.2];
api.CS_BEATS = BEATS;
api.CS_TOTAL = BEATS.reduce((a, b) => a + b, 0);
/* v1.5.6f: choreografia kamery niezależna od gracza (cel kamery liczony w scence, płynne przejazdy):
   0 kamera na Filipie (stoi w miasteczku) → 1 przejazd do wjazdu, wchodzi Kamil → 2 z powrotem na Filipa, kamera idzie
   za nim kawałek, Filip nagle wchodzi w mgłę i znika → 3 kamera stoi → 4 powoli wraca do Gryzeldy, Kamil przebiega
   i biegnie za nim („Filip? Czy to Filip?”) → 5 kwestia Gryzeldy. Postacie scenki mają własne „dziury” w mgle (render/silent.js). */
const CS_ZOOM = 1.25;
api.CS_ZOOM = CS_ZOOM;
function startScene(e) {
  let px = e.px,
    py = e.py,
    fx = px + 60; /* v1.5.6f: bliżej i bardziej w lewo — cały kadr mieści się na pionowym ekranie (128 px przy zoomie) */
  e.cs = { t: 0, b: 0, bt: 0, px, py, fx, fy: py - 6, kx: px + 2, ky: py + 18, said: 0, fa: 0, ka: 0, ffx: -1, fm: 0, km: 0, cx: fx, cy: py - 10, vx: 0 };
  /* kamera startuje od razu na Filipie */
  ((e.camX = fx), (e.camY = py - 14), (e.zoom = CS_ZOOM));
  api.G(e, "mus:filip");
}
function endScene(e) {
  let c = e.cs;
  e.cs = null;
  ((e.f.introCW = !0), (e.f.filipReveal = !0), (e.dirty = !0));
  api.Ct(e, 1, 0.01, -1, -1);
  say(e, api.introLine ? api.introLine(e) : "Gryzelda: „Filip?”", c && c.b >= 5 ? 2.4 : 5.5);
}
function beatStart(e, c) {
  let b = c.b;
  if (b === 1) say(e, "Kamil: „Kto tam stoi?… Ta czapka…”", BEATS[1] + 0.4);
  if (b === 2) (c.ffx = 1);
  if (b === 4) (say(e, "Kamil: „Filip? Czy to Filip?! FILIP, czekaj!”", BEATS[4] + 0.4), api.G(e, "dash"));
  if (b === 5) say(e, api.introLine ? api.introLine(e) : "Gryzelda: „Filip?”", BEATS[5] + 0.6);
}
const BLANK = { jx: 0, jy: 0, l: !1, r: !1, u: !1, d: !1 };
api.sceneTick = sceneTick;
function sceneTick(e, t, n, prev) {
  let c = e.cs;
  c.t += n;
  c.bt += n;
  let next = c.bt > 1.0 && t && (t.atk || t.talk),
    skip = c.t > 0.5 && t && (t.dash || t.skill);
  t && ((t.atk = !1), (t.talk = !1), (t.dash = !1), (t.skill = !1), (t.swap = !1));
  let en = e.enemies;
  e.enemies = [];
  prev(e, BLANK, n);
  e.enemies = en;
  ((e.px = c.px), (e.py = c.py), (e.inv = Math.max(e.inv, 0.3)));
  if (skip) return endScene(e);
  if (next || c.bt >= BEATS[c.b]) {
    c.b++;
    c.bt = 0;
    if (c.b >= BEATS.length) return endScene(e);
    beatStart(e, c);
  }
  let b = c.b,
    bt = c.bt,
    KIN = c.px + 24,
    VANISH = c.px + 95;
  c.fm = 0;
  c.km = 0;
  let tx = c.cx,
    ty = c.cy,
    rate = 2.2;
  if (b === 0) {
    c.fa = Math.min(1, bt / 0.6);
    bt > 1.2 && c.said < 1 && ((c.said = 1), api.Ne(e, c.fx, c.fy - 26, "?", "#ffffff"));
    ((tx = c.fx), (ty = c.fy - 8));
  } else if (b === 1) {
    c.ka = Math.min(1, bt / 0.3);
    c.kx < KIN && bt > 0.5 && ((c.kx = Math.min(KIN, c.kx + 70 * n)), (c.km = 1));
    ((tx = c.px + 15), (ty = c.py - 4));
  } else if (b === 2) {
    /* Filip idzie w prawo, kamera za nim; po 2,2 s nagle wchodzi w mgłę (szybkie zniknięcie) */
    c.fx < VANISH && ((c.fx = Math.min(VANISH, c.fx + 32 * n)), (c.fm = 1));
    c.fa = bt < 2.2 ? 1 : Math.max(0, 1 - (bt - 2.2) / 0.7);
    ((tx = c.fx), (ty = c.fy - 8), (rate = 3));
  } else if (b === 3) {
    c.fa = 0;
    /* kamera stoi tam, gdzie zniknął */
    ((tx = VANISH), (ty = c.fy - 8), (rate = 3));
  } else if (b === 4) {
    c.fa = 0;
    /* kamera powoli wraca do Gryzeldy, Kamil przebiega obok i biegnie za synem (trasa kończy się przed autem w (18,13)) */
    ((tx = c.px + 30), (ty = c.py), (rate = 0.9));
    bt > 0.4 && c.kx < VANISH && ((c.kx = Math.min(VANISH, c.kx + 40 * n)), (c.km = 1));
    c.ka = c.kx < VANISH - 40 ? 1 : Math.max(0, (VANISH - c.kx) / 40);
  } else {
    ((c.fa = 0), (c.ka = 0), (tx = c.px), (ty = c.py), (rate = 2));
  }
  let k = 1 - Math.exp(-rate * n);
  c.cx += (tx - c.cx) * k;
  c.cy += (ty - c.cy) * k;
  api.Ct(e, CS_ZOOM, 0.25, c.cx, c.cy);
}

/* ---------- co klatkę: latarka, radio, scenka, muzyka ---------- */
function patchAudio() {
  const P = api.Nf && api.Nf.prototype;
  if (!P || P._cw) return;
  P._cw = 1;
  const play = P.play,
    tick = P.tick;
  P.play = function (t) {
    if (t.indexOf("mus:") === 0) {
      let m = t.slice(4);
      m !== this.cwMode && ((this.cwMode = m), (this.cwStep = 0));
      return;
    }
    if (t.indexOf("radio:") === 0 || t.indexOf("estep:") === 0 || t === "static" || t.indexOf("static:") === 0 || t === "alarm" || t === "ring" || t.indexOf("ring:") === 0) return this.sfx && this.ctx && api.cwSfx && api.cwSfx(this, t);
    return play.call(this, t);
  };
  P.tick = function () {
    api.cwRadioWatch && api.cwRadioWatch(this);
    if (this.cwMode && this.cwMode !== "none") {
      if (!this.ctx || !this.music || this.ctx.state !== "running") return;
      return api.cwTick && api.cwTick(this);
    }
    return tick.call(this);
  };
}
api.cwPatchAudio = patchAudio;
/* v1.5.6b: do drzwi i przedmiotów się nie mówi. Przycisk akcji: „Mów” tylko przy ludziach (i duchach),
   „Użyj” przy drzwiach, dźwigniach, kasie, zegarze; „Sprawdź” przy słupkach, wnioskach, tablicach; kot: „Pogłaszcz”. */
const VERB_PREFIX = [["klasowka_", "Rozwiąż"], ["cymbalki_", "Zagraj"], ["karty_", "Ułóż"], ["szuflada_", "Otwórz"], ["zamek_", "Użyj"], ["zegar_2", "Sprawdź"], ["zegar_96", "Sprawdź"], ["drzwi_", "Użyj"], ["kasa_", "Użyj"], ["zegar_", "Użyj"], ["form_", "Sprawdź"], ["slupek_", "Sprawdź"], ["tablica_", "Sprawdź"], ["notes_", "Sprawdź"], ["budka_", "Odbierz"], ["skrzynka_", "Sprawdź"]];
api.objVerb = (id) => { id = String(id || ""); for (const [p, v] of VERB_PREFIX) if (id.indexOf(p) === 0) return v; return null; };
api.nearVerb = (n) => (!n ? "" : n.kind === "phone" ? "Odbierz" : n.kind === "lever" || n.kind === "toggle" ? "Użyj" : n.id === "kot" ? "Pogłaszcz" : api.objVerb(n.id) || "Mów");
api.nearLabel = (n) => (!n ? "" : n.kind === "phone" ? "Odbierz telefon" : n.kind === "lever" || n.kind === "toggle" ? "Użyj dźwigni" : n.id === "kot" ? "Pogłaszcz kota" : (api.objVerb(n.id) || "Mów") + ": " + api.Zn[n.id]);
/* faza dzwonienia budek: cykl 5 s, dwa dzwonki „drrr” po 0,4 s (od 0 i od 0,6 s). Dźwięk startuje dokładnie
   z początkiem dzwonka i trwa tyle, ile napis DRRR nad budką (api.phoneBurst wspólne dla dźwięku i rysunku) */
api.phoneRingPhase = (e) => ((e.time || 0) % 5 + 5) % 5;
api.phoneBurst = (e) => {
  let ph = api.phoneRingPhase(e);
  return ph < 0.4 ? 0 : ph >= 0.6 && ph < 1 ? 1 : -1;
};
api.PHONE_COOLDOWN = 28;
/* v1.6.1d: po odebraniu budka milczy przez 28 s, potem znów dzwoni */
api.phoneMuted = (e) => !!(e && e.f && (e.f.phoneMuteT || 0) > (e.time || 0));
api.phoneRinging = (e) => !api.phoneMuted(e) && api.phoneBurst(e) >= 0;
api.phoneCallable = (e) => !!(e && !api.phoneMuted(e));
api.PHONE_LINES = [
  "Halo? … — …szsz… Gryzeldo. Słyszę, jak oddychasz do słuchawki. Nie odkładaj. Po drugiej stronie szyby ktoś już stoi i czeka, aż pójdziesz dalej we mgłę.",
  "Halo? … — …krr… Numer, który wykręciłaś, nie istnieje od lutego. Mimo to połączenie doszło. Głos śmieje się bez ust i pyta, czy Filip jeszcze woła taty.",
  "Halo? … — …szsz… Tu centrala Cichych Wzgórz. Twoje zgłoszenie przyjęto. Kolejka wynosi zero osób, bo wszystkie już wyszły z domu i nie wróciły. Proszę czekać. Czekamy my.",
  "Halo? … — Cicho. Słychać tylko oddech i stukot jak po rurach. Potem szept: „Nie skręcaj w ulicę, której nie ma na planie. Tam mgła uczy imion na pamięć”.",
  "Halo? … — …krr… Dzień dobry, tu budka, z której dzwonisz. Słuchawka jest ciepła, bo ktoś trzymał ją przed tobą i nie odszedł daleko. Możesz jeszcze poczuć odcisk kciuka na bakelicie.",
  "Halo? … — …szsz… Pani Gryzeldo? Tu radio, tylko że z drugiej strony. Szum, który słyszysz przy potworach, to nie zakłócenia. To ktoś próbuje powiedzieć ci drogę do domu. Nie idź za nim.",
  "Halo? … — Głos dziecka, prawie jak Filip, tylko za daleko od ust: „Pani z mieczem. Jak zobaczysz tatę, nie mów mu, że dzwoniłam. Mgła słucha rozmów”.",
  "Halo? … — …krr… Połączenie międzynarodowe. Numer abonenta: twoje imię wspak. Cisza, potem: „Wróć do Rogatek, zanim tablica przywita kogoś innego twoim charakterem pisma”.",
  "Halo? … — Słychać dzwonek szkolny i śmiech za murem. Głos woźnego, ale bez ciała: „Przerwa się skończyła. Kto został na korytarzu, zostaje na zawsze. Drzwi nr 0 już się zamykają”.",
  "Halo? … — …szsz… Dziękuję za odebranie. Twoja obecność potwierdzona. Proszę nie odkładać słuchawki, dopóki nie usłyszysz swojej własnej odpowiedzi. Zaraz ją powiesz. Zaraz.",
];
const phoneNb = (t) =>
  String(t || "")
    .replace(/(^|[\s(„])([aiouwzAIOUWZ]) /g, "$1$2\u00A0")
    .replace(/(^|[\s(„])([aiouwzAIOUWZ]) /g, "$1$2\u00A0");
api.phoneNear = function phoneNear(e, maxD) {
  if (!e || api.phoneMuted(e)) return null;
  let Z = api.qe[e.zone];
  if (!Z || !Z.town || !Z.props) return null;
  let best = null,
    w = maxD == null ? 28 : maxD;
  for (let p of Z.props) {
    if (p.k !== "phone") continue;
    let d = Math.hypot(api.Y(p.x) - e.px, api.Y(p.y) - e.py);
    if (d < w) ((w = d), (best = { kind: "phone", id: "budka_" + e.zone + "_" + p.x + "_" + p.y, x: p.x, y: p.y, d: w }));
  }
  return best;
};
api.phoneAnswer = function phoneAnswer(e, near) {
  if (!e || api.phoneMuted(e)) return "";
  let heard = (e.f.phoneHeard || "").split(",").filter(Boolean),
    lines = api.PHONE_LINES,
    pool = lines.map((_, i) => String(i)).filter((i) => heard.indexOf(i) < 0);
  if (!pool.length) pool = lines.map((_, i) => String(i)).filter((i) => i !== String(e.f.phoneLast));
  let i = pool[Math.floor(Math.random() * pool.length)] || "0",
    txt = phoneNb(lines[+i]);
  heard.indexOf(i) < 0 && heard.push(i);
  ((e.f.phoneHeard = heard.join(",")),
    (e.f.phoneLast = i),
    (e.f.phoneMuteT = (e.time || 0) + api.PHONE_COOLDOWN),
    (e.dirty = !0),
    api.G(e, "item"),
    api.ne(e, txt, 5),
    api.zapisz && api.zapisz(e, txt));
  return txt;
};
/* głośność dzwonka z odległości w pikselach: 9 kratek zasięgu, pełna do ~1 kratki */
api.phoneGain = (d) => (d >= 144 ? 0 : Math.min(1, 0.15 + 0.85 * Math.pow(1 - Math.max(0, d - 16) / 128, 1.6)));
function musicMode(e, Z) {
  if (e.cs) return "filip";
  if (!Z || !Z.town) return "none";
  if (e.other) return "other";
  if ((e.zone === 89 && e.f.ordynator && sqs(e) < 7) || (e.zone === 80 && sqs(e) >= 7 && sqs(e) < 9)) return "filip";
  return "town";
}
/* latarka: kąt snopu dąży płynnie do kierunku ruchu (z joystickiem także po skosie), a na postoju do kierunku patrzenia */
api.torchTarget = (e) => {
  let mx = e.mvx || 0,
    my = e.mvy || 0;
  if (Math.hypot(mx, my) > 0.2) return Math.atan2(my, mx);
  let fx = e.fx || 0,
    fy = e.fy || 0;
  return !fx && !fy ? Math.PI / 2 : Math.atan2(fy, fx);
};
api.torchStep = (e, n) => {
  let goal = api.torchTarget(e);
  if (e.torchA == null || !isFinite(e.torchA)) return void (e.torchA = goal);
  let d = goal - e.torchA;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  let step = 7.5 * (n || 0);
  e.torchA = Math.abs(d) <= step ? goal : e.torchA + Math.sign(d) * step;
  e.torchA = Math.atan2(Math.sin(e.torchA), Math.cos(e.torchA));
};
const prevYh = api.yh;
api.yh = function yh(e, t, n) {
  patchAudio();
  if (e && e.cs) {
    sceneTick(e, t, n, prevYh);
    syncMusic(e);
    return;
  }
  if (t && t.torch) {
    t.torch = !1;
    e.f.latarka ? ((e.f.latarkaOn = !e.f.latarkaOn), (e.dirty = !0), api.G(e, "swap"), say(e, e.f.latarkaOn ? "Latarka włączona." : "Latarka zgaszona. Ciemność od razu się przysuwa.", 1.6)) : say(e, "Nie masz latarki.", 1.4);
  }
  if (t && t.radio) {
    t.radio = !1;
    e.f.radyjko ? ((e.f.radioOff = !e.f.radioOff), (e.dirty = !0), say(e, e.f.radioOff ? "Radio wyciszone. Teraz potwory przyjdą po cichu." : "Radio włączone. Szumi.", 1.6)) : say(e, "Nie masz radia.", 1.4);
  }
  prevYh(e, t, n);
  if (!e || e.dead) return;
  api.torchStep(e, n);
  let Z = api.qe[e.zone];
  if (e.f["sq:mgla"] && !e.f.latarka) {
    ((e.f.latarka = !0), (e.f.latarkaOn = !0), (e.dirty = !0), api.G(e, "item"));
    say(e, "Celina wciska ci latarkę: „Przypinasz do kurtki i świecisz przed siebie. Włączasz i gasisz w menu albo klawiszem F”.", 4.6);
  }
  if (sqs(e) >= 1 && !e.f.radyjko) {
    ((e.f.radyjko = !0), (e.dirty = !0), api.G(e, "item"));
    say(e, "Radio od Wacława! Małe, na baterie, z anteną z drutu. Szumi, kiedy coś zbliża się we mgle. Wyciszysz je w menu albo klawiszem R.", 4.6);
  }
  /* radio: szum tym mocniejszy, im bliżej potwór (wskaźnik nad głową + dźwięk) */
  e.radK = 0;
  if (e.f.radyjko && !e.f.radioOff && Z && Z.town) {
    let d = 1e9;
    for (let q of e.enemies) q.alive !== !1 && q.hp > 0 && (d = Math.min(d, Math.hypot(q.x - e.px, q.y - e.py)));
    e.radK = d < 170 ? 1 - d / 170 : 0;
    e.radT = (e.radT || 0) - n;
    /* v1.5.6b: szum co 1,1 s z daleka, prawie ciągły tuż przy potworze; głośność rośnie z bliskością */
    /* v1.5.6d: zamiast pojedynczych „puffów” szumu (brzmiały jak śmiech) poziom ciągłego szumu co 0,1 s; muzyka ścisza się pod szum */
    if (e.radT <= 0 && (e.radK > 0 || (e._radSent || 0) > 0)) ((e.radT = 0.1), (e._radSent = e.radK), api.G(e, "radio:" + e.radK.toFixed(2)));
  } else if ((e._radSent || 0) > 0) ((e._radSent = 0), api.G(e, "radio:0"));
  /* dzwoniące budki telefoniczne (v1.5.6b): dzwonią co 5 s dwa razy po 0,4 s (dwa „drrr”, dźwięk dokładnie wtedy, gdy nad budką widać DRRR), słychać je z daleka,
     a głośność rośnie, im bliżej budki (zasięg 9 kratek, z 2 kratek prawie pełna głośność) */
  if (Z && Z.town && Z.props && !api.phoneMuted(e)) {
    let burst = api.phoneBurst(e);
    if (burst >= 0 && e._ringB !== burst + "@" + Math.floor(e.time / 5)) {
      e._ringB = burst + "@" + Math.floor(e.time / 5);
      let d = 1e9;
      for (let p of Z.props) p.k === "phone" && (d = Math.min(d, Math.hypot(p.x * T() + 8 - e.px, p.y * T() + 8 - e.py)));
      let g = api.phoneGain(d);
      g > 0 && api.G(e, "ring:" + g.toFixed(2));
    }
  }
  syncMusic(e, Z);
};
function syncMusic(e, Z) {
  let m = musicMode(e, Z || api.qe[e.zone]);
  if (m !== e._mus || e.time - (e._musT || 0) > 3) ((e._mus = m), (e._musT = e.time), api.G(e, "mus:" + m));
}

/* ---------- latarka: zasięg widzenia i snop ---------- */
const prevFR = api.fogRadius;
api.fogRadius = function fogRadius(t, a) {
  let r = prevFR(t, a);
  if (!t || !t.f) return r;
  let on = t.f.latarka && t.f.latarkaOn;
  if (t.f.mglaDone) return on ? Math.max(r, 132) : r;
  if (t.other) return on ? 96 : 54;
  if (!a.outdoor) return on ? 112 : 62;
  return on ? 100 : r;
};
api.extraLights = function extraLights(t, a, L) {
  if (!a || !a.town || !t.f || !t.f.latarka || !t.f.latarkaOn) return;
  /* v1.5.6b: snop obraca się płynnie (kąt api.torchAngle, także po skosie), zamiast przeskakiwać pion↔poziom */
  let A = t.torchA != null ? t.torchA : api.torchTarget(t),
    fx = Math.cos(A),
    fy = Math.sin(A);
  /* v1.6.1i: snop jak prawdziwa latarka — wąski przy Gryzeldzie, szerszy z dystansem, miękki koniec (wcześniej promień malał, więc światło się zwężało) */
  for (let [d, rad, k] of [
    [12, 11, 0.92],
    [28, 20, 0.8],
    [46, 30, 0.62],
    [64, 40, 0.4],
    [80, 48, 0.2],
  ])
    L.push([t.px + fx * d, t.py - 4 + fy * d, rad, k]);
};
