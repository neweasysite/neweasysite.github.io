// @ts-nocheck
/* v1.5.6: kierunki potworów i wygląd Kamila.
   Potwory: z jednej klatki „przodem” robimy bok (prawo/lewo) i tył. Bok: sylwetka węższa o ~15%,
   oczy i znaki z jednej połowy głowy znikają, z drugiej przesuwają się o piksel w stronę ruchu, góra ciała
   pochyla się w przód. Tył: bez oczu i ust, ciemniejszy. Wynik w pamięci podręcznej (api.Wa).
   Kamil: krótkie, prawie czarne włosy tylko na górze, boki na zero (undercut), we wszystkich kierunkach. */
import { api } from "../runtime/api.js";

/* v1.5.6g: widoki boczne i tylne potworów są RYSOWANE RĘCZNIE (prostokątami, tymi samymi kolorami co przód),
   a nie wyliczane z obrazka przodu. Koniec z przyciemnioną połową twarzy, pochylaniem i przesuwaniem połowy
   sprajta o piksel. Zasady:
   - bok w prawo = prawdziwy profil (jedno oko, twarz/pysk/trzymany przedmiot z przodu), postać stoi prosto,
     chodzący mają w profilu krok: klatka 0 nogi rozstawione, klatka 1 nogi razem (mijanie);
   - bok w lewo = dokładne lustro boku w prawo;
   - tył = bez oczu, ust i znaków z przodu, ta sama paleta;
   - zwierzęta narysowane z profilu (szczur, kundel, wąż, szarpak) mają przód/tył dorysowane, a w lewo są odbite;
     wąż i szarpak idąc w górę/dół patrzą w ostatnią stronę, w którą szły;
   - gluty z jednym, okrągłym kształtem: bok przesuwa oczy w stronę ruchu, tył bez oczu.
   Rodzaje bez wpisu (bilet, gniazdo, pająk, fantom, szarżownik, root, król) mają jeden obrazek. */
const o = (i, c, x, y, w, h) => api.o(i, c, x, y, w, h);
const pal = (k) => {
  let other = /_r$/.test(k);
  return { sh: (c) => (other ? api.ot(c, -0.35) : c), red: other ? "#d8402a" : "#a8b0b8", other };
};
/* nogi w profilu: rozstawione (t=0) albo razem (t=1); x = środek, y = góra nóg */
const legs = (i, c, cx, y, w, h, t, gap = 2) =>
  t ? o(i, c, cx - Math.floor(w / 2), y, w, h) : (o(i, c, cx - w - gap + 1, y, w, h), o(i, c, cx + gap, y, w, h));

const SPEC = {
  zombie: {
    w: 16, h: 20,
    side(i, t) {
      legs(i, "#2a4a2a", 8, 15, 2, 4, t);
      (o(i, "#3a5a3a", 5, 8 + t, 6, 8), o(i, "#4a7a4a", 6, 7 + t, 4, 7));
      o(i, "#3a5a3a", 9, 9 + t, 6, 2); /* wyciągnięte ręce zombie */
      (o(i, "#6adf6a", 6, 2 + t, 5, 6), o(i, "#6adf6a", 11, 4 + t, 1, 2), o(i, "#1a2a1a", 9, 4 + t, 1, 2));
    },
    back(i, t) {
      (o(i, "#3a5a3a", 4, 8 + t, 8, 8), o(i, "#4a7a4a", 5, 7 + t, 6, 7), o(i, "#6adf6a", 5, 2 + t, 6, 6), o(i, "#4a7a4a", 5, 2 + t, 6, 1));
      (o(i, "#2a4a2a", 4, 15 + t, 3, 4), o(i, "#2a4a2a", 9, 15 + (1 - t), 3, 4));
    },
  },
  lich: { w: 32, h: 36, side: (i, t) => robeSide(i, t, 0), back: (i, t) => robeBack(i, t, 0) },
  audit: { w: 32, h: 36, side: (i, t) => robeSide(i, t, 1), back: (i, t) => robeBack(i, t, 1) },
  morok: {
    w: 28, h: 32,
    side(i, t) {
      (o(i, "#140810", 8, 14 + t, 12, 16), o(i, "#2a1028", 9, 12 + t, 10, 16), o(i, "#3a1840", 8, 10 + t, 12, 6));
      (o(i, "#c8b8a0", 12, 8 + t, 6, 7), o(i, "#c8b8a0", 18, 11 + t, 1, 1), o(i, "#7ff7ff", 15, 10 + t, 2, 2), o(i, "#1a1020", 16, 13 + t, 2, 1));
      (o(i, "#d8d0c0", 10, 2 + t, 10, 6), o(i, "#e0b060", 10, 3 + t, 10, 1), o(i, "#e0b060", 15, 1 + t, 2, 3));
      (o(i, "#e8dcc0", 18, 18 + t, 4, 8), o(i, "#e0b060", 19, 22 + t, 3, 3), o(i, "#fff4c8", 20, 23 + t, 1, 1));
    },
    back(i, t) {
      (o(i, "#140810", 6, 14 + t, 16, 16), o(i, "#2a1028", 8, 12 + t, 12, 16), o(i, "#3a1840", 7, 10 + t, 14, 6));
      (o(i, "#2a1028", 10, 8 + t, 8, 7), o(i, "#d8d0c0", 8, 2 + t, 12, 6), o(i, "#e0b060", 9, 3 + t, 10, 1));
      (o(i, "#6a1830", 20, 18 + t, 4, 8), o(i, "#e8dcc0", 4, 18 + t, 4, 8));
    },
  },
  stamper: {
    w: 32, h: 34,
    side(i, t) {
      legs(i, "#2a1a10", 16, 28, 5, 5, t, 1);
      (o(i, "#1b1424", 11, 0 + t, 10, 9), o(i, "#8a5a32", 12, 1 + t, 8, 7), o(i, "#c08a52", 13, 2 + t, 3, 2), o(i, "#5a3a20", 14, 8 + t, 4, 5));
      (o(i, "#1b1424", 8, 12 + t, 16, 16), o(i, "#6a4a2a", 9, 13 + t, 14, 6), o(i, "#8a6a42", 10, 13 + t, 12, 2));
      (o(i, "#b8243a", 9, 19 + t, 14, 8), o(i, "#ff4d6d", 10, 20 + t, 12, 2));
      (o(i, "#ffffff", 18, 15 + t, 4, 3), o(i, "#1b1424", 20, 16 + t, 2, 2), o(i, "#1b1424", 17, 14 + t, 6, 1));
      (o(i, "#ffd8d8", 16, 23 + t, 7, 2), o(i, "#7a1020", 18, 23 + t, 1, 2), o(i, "#7a1020", 21, 23 + t, 1, 2));
    },
    back(i, t) {
      (o(i, "#1b1424", 11, 0 + t, 10, 9), o(i, "#8a5a32", 12, 1 + t, 8, 7), o(i, "#c08a52", 16, 2 + t, 3, 2), o(i, "#5a3a20", 14, 8 + t, 4, 5));
      (o(i, "#1b1424", 3, 12 + t, 26, 16), o(i, "#6a4a2a", 4, 13 + t, 24, 6), o(i, "#8a6a42", 5, 13 + t, 22, 2));
      (o(i, "#b8243a", 4, 19 + t, 24, 8), o(i, "#ff4d6d", 5, 20 + t, 22, 2));
      (o(i, "#2a1a10", 7, 28 + t, 5, 5), o(i, "#2a1a10", 20, 28 + (1 - t), 5, 5));
    },
  },
  reklamator: {
    w: 40, h: 44,
    side(i, t) {
      legs(i, "#2a2a32", 20, 40, 6, 4, t, 1);
      (o(i, "#1b1424", 12, 14 + t, 16, 26), o(i, "#4a5a6a", 13, 15 + t, 14, 24), o(i, "#6a7a8a", 25, 16 + t, 2, 22));
      (o(i, "#d23", 27, 14 + t, 2, 3), o(i, "#b01020", 27, 17 + t, 2, 9), o(i, "#d23", 27, 26 + t, 2, 2));
      (o(i, "#1b1424", 13, 1 + t, 14, 14), o(i, "#2a3a4a", 14, 2 + t, 12, 12), o(i, "#3a1418", 21, 3 + t, 5, 10));
      (o(i, "#ff4d6d", 22, 5 + t, 3, 3), o(i, "#ffd84a", 23, 6 + t, 2, 1), o(i, "#ff4d6d", 21, 10 + t, 5, 1));
      (o(i, "#3a4a5a", 18, 18 + t, 4, 10), o(i, "#f1c7a0", 22, 26 + t, 4, 3));
      (o(i, "#1b1424", 26, 20 + t, 8, 9), o(i, "#ffd84a", 27, 21 + t, 6, 7), o(i, "#fff4b0", 32, 21 + t, 1, 7));
    },
    back(i, t) {
      (o(i, "#1b1424", 6, 14 + t, 28, 26), o(i, "#4a5a6a", 7, 15 + t, 26, 24), o(i, "#6a7a8a", 8, 16 + t, 24, 1), o(i, "#6a7a8a", 8, 37 + t, 24, 1));
      (o(i, "#1b1424", 9, 1 + t, 22, 14), o(i, "#2a3a4a", 10, 2 + t, 20, 12), o(i, "#4a5a6a", 18, 6 + t, 4, 4));
      (o(i, "#1b1424", 33, 18 + t, 7, 10), o(i, "#ffd84a", 34, 19 + t, 5, 8));
      (o(i, "#3a4a5a", 2, 18 + t, 4, 12), o(i, "#f1c7a0", 2, 30 + t, 4, 3));
      (o(i, "#2a2a32", 10, 40 + t, 6, 4), o(i, "#2a2a32", 24, 40 + (1 - t), 6, 4));
    },
  },
  golem: {
    w: 36, h: 32,
    side(i, t) {
      (o(i, "#6a5e4e", 8, 10 + t, 20, 20), o(i, "#8a7e6a", 9, 8 + t, 18, 18), o(i, "#c9a676", 12, 4 + t, 15, 8));
      (o(i, "#ffd84a", 22, 12 + t, 4, 3), o(i, "#5a4e3e", 20, 18 + t, 7, 2), o(i, "#fff4b0", 15, 6 + t, 8, 1));
    },
    back(i, t) {
      (o(i, "#6a5e4e", 4, 10 + t, 28, 20), o(i, "#8a7e6a", 6, 8 + t, 24, 18), o(i, "#c9a676", 8, 4 + t, 20, 8));
      (o(i, "#fff4b0", 14, 6 + t, 8, 1), o(i, "#5a4e3e", 17, 13 + t, 2, 10), o(i, "#5a4e3e", 12, 20 + t, 5, 1));
    },
  },
  shield: {
    w: 18, h: 18,
    side(i, t) {
      (o(i, "#4a5568", 6, 4, 6, 12), o(i, "#7a8498", 7, 5, 4, 10), o(i, "#222", 10, 8, 1, 1));
      (o(i, "#c9ced8", 12, 5 + t, 3, 10), o(i, "#e8e8f4", 13, 6 + t, 1, 3), o(i, "#c9a227", 14, 9 + t, 1, 3));
    },
    back(i, t) {
      (o(i, "#4a5568", 6, 4, 6, 12), o(i, "#7a8498", 7, 5, 4, 10));
      (o(i, "#c9ced8", 10, 5 + t, 7, 10), o(i, "#7a8498", 11, 9 + t, 5, 1));
    },
  },
  mglak: {
    w: 16, h: 22,
    side(i, t, c) {
      let b = t;
      legs(i, c.sh("#5a5a60"), 8, 18, 2, 4, t, 1);
      (o(i, c.sh("#8a8a90"), 5, 6 + b, 6, 12), o(i, c.sh("#a0a0a6"), 6, 1 + b, 5, 6));
      (o(i, "#1b1424", 9, 3 + b, 2, 2), o(i, c.red, 10, 3 + b, 1, 1));
      o(i, c.sh("#6a6a70"), 6 + 2 * b, 8 + b, 3, 8);
      (o(i, "rgba(220,224,230,0.6)", 1, 12 + b, 3, 1), o(i, "rgba(220,224,230,0.6)", 12, 5, 3, 1));
    },
    back(i, t, c) {
      let b = t;
      (o(i, c.sh("#8a8a90"), 4, 6 + b, 8, 12), o(i, c.sh("#a0a0a6"), 5, 1 + b, 6, 6));
      (o(i, c.sh("#6a6a70"), 2, 9 - b, 3, 8), o(i, c.sh("#6a6a70"), 11, 8 + b, 3, 8));
      (o(i, c.sh("#5a5a60"), 5, 18, 2, 4 - b), o(i, c.sh("#5a5a60"), 9, 18, 2, 3 + b));
      (o(i, "rgba(220,224,230,0.6)", 12, 12 + b, 3, 1), o(i, "rgba(220,224,230,0.6)", 1, 5, 3, 1));
    },
  },
  rejestr: {
    w: 16, h: 22,
    side(i, t, c, O) {
      legs(i, c.sh("#9a9a92"), 8, 18, 2, 4, t, 1);
      (o(i, c.sh("#c8c8c0"), 5, 7, 6, 11), o(i, c.sh("#d8d0c0"), 6, 1, 5, 6), o(i, c.sh("#b0a898"), 6, 1, 5, 2));
      o(i, c.other ? "#5a1a1a" : "#8a8478", 9, 4, 2, 2);
      (o(i, c.sh("#8a6a3a"), 11, 9, 4, 6), o(i, "#e8e8e0", 12, 10, 2, 4));
      O && (o(i, "#d8402a", 7, 0, 1, 2), o(i, "#d8402a", 9, 0, 1, 2));
    },
    back(i, t, c, O) {
      let b = t;
      (o(i, c.sh("#c8c8c0"), 4, 7, 8, 11), o(i, c.sh("#d8d0c0"), 5, 1, 6, 6), o(i, c.sh("#b0a898"), 5, 1, 6, 3));
      o(i, c.sh("#8a6a3a"), 1, 9, 4, 6);
      (o(i, c.sh("#9a9a92"), 5, 18, 2, 4 - b), o(i, c.sh("#9a9a92"), 9, 18, 2, 3 + b));
      O && (o(i, "#d8402a", 3, 0, 1, 2), o(i, "#d8402a", 12, 0, 1, 2));
    },
  },
  ordynator: {
    w: 30, h: 36,
    side(i, t, c) {
      let b = t;
      legs(i, c.sh("#6a6a70"), 15, 30, 3, 6, t, 1);
      (o(i, c.sh("#d8d8d0"), 10, 10 + b, 11, 20), o(i, c.sh("#b8b8b0"), 10, 26 + b, 11, 4));
      (o(i, c.sh("#c8b8a8"), 11, 1 + b, 8, 9), o(i, "#1b1424", 15, 4 + b, 4, 3), o(i, c.other ? "#ff4020" : "#a8b8c8", 17, 5 + b, 2, 1));
      (o(i, c.sh("#8a8a90"), 17, 12 + b, 3, 3), o(i, "rgba(140,40,30,0.7)", 16, 18 + b, 4, 6));
      (o(i, c.sh("#b8b8b0"), 13 + b, 12 + b, 5, 12), o(i, "#9a9aa2", 18 + b, 20 + b, 2, 8));
    },
    back(i, t, c) {
      let b = t;
      (o(i, c.sh("#d8d8d0"), 8, 10 + b, 14, 20), o(i, c.sh("#b8b8b0"), 8, 26 + b, 14, 4));
      (o(i, c.sh("#c8b8a8"), 10, 1 + b, 10, 9), o(i, "#1b1424", 10, 5 + b, 10, 1));
      (o(i, c.sh("#b8b8b0"), 22, 12 + b, 5, 12), o(i, c.sh("#b8b8b0"), 3, 12 - b, 5, 12), o(i, "#9a9aa2", 2, 20 - b, 2, 8));
      (o(i, c.sh("#6a6a70"), 17, 30, 3, 6 - b), o(i, c.sh("#6a6a70"), 10, 30, 3, 5 + b));
    },
  },
  /* zwierzęta z profilu: przód (d) i tył (u) dorysowane, bok = oryginał / lustro */
  kundel: {
    w: 18, h: 12, profile: 1,
    front(i, t, c) {
      let b = t;
      (o(i, c.sh("#6a6460"), 5, 4, 8, 5), o(i, c.other ? "#8a2a1a" : "#8a5a50", 7, 6, 4, 2));
      (o(i, c.sh("#7a7470"), 6, 1, 6, 5), o(i, c.sh("#5a5450"), 5, 1, 1, 3), o(i, c.sh("#5a5450"), 12, 1, 1, 3));
      (o(i, c.red, 7, 3, 1, 1), o(i, c.red, 10, 3, 1, 1), o(i, "#1b1424", 8, 5, 2, 1));
      (o(i, c.sh("#5a5450"), 6, 9, 2, 3 - b), o(i, c.sh("#5a5450"), 10, 9, 2, 2 + b));
    },
    back(i, t, c) {
      let b = t;
      (o(i, c.sh("#6a6460"), 5, 3, 8, 6), o(i, c.sh("#7a7470"), 6, 1, 6, 3));
      (o(i, c.sh("#5a5450"), 5, 1, 1, 3), o(i, c.sh("#5a5450"), 12, 1, 1, 3), o(i, c.sh("#5a5450"), 8, 6 - b, 2, 4));
      (o(i, c.sh("#5a5450"), 6, 9, 2, 2 + b), o(i, c.sh("#5a5450"), 10, 9, 2, 3 - b));
    },
  },
  rat: {
    w: 14, h: 10, profile: 1,
    front(i, t) {
      (o(i, "#3a2a1a", 3, 4 + t, 8, 5), o(i, "#6a4a2a", 4, 3 + t, 6, 5), o(i, "#8a6a3a", 5, 2 + t, 4, 4));
      (o(i, "#5a3a22", 4, 1 + t, 1, 2), o(i, "#5a3a22", 9, 1 + t, 1, 2), o(i, "#1a1010", 5, 3 + t, 1, 1), o(i, "#1a1010", 8, 3 + t, 1, 1));
      (o(i, "#4a3020", 4, 8, 2, 2 - t), o(i, "#4a3020", 8, 8, 2, 1 + t));
    },
    back(i, t) {
      (o(i, "#3a2a1a", 3, 3 + t, 8, 5), o(i, "#6a4a2a", 4, 2 + t, 6, 5));
      (o(i, "#5a3a22", 4, 1 + t, 1, 2), o(i, "#5a3a22", 9, 1 + t, 1, 2), o(i, "#5a3a22", 7, 8, 1, 2));
      (o(i, "#4a3020", 4, 8, 2, 1 + t), o(i, "#4a3020", 8, 8, 2, 2 - t));
    },
  },
  snake: { w: 18, h: 12, profile: 1 },
  szarpak: { w: 22, h: 12, profile: 1 },
  bat: {
    w: 20, h: 12,
    side(i, t) {
      (o(i, "#3b2058", 8, 3, 5, 6), o(i, "#5b3088", 9, 3, 4, 2), o(i, "#ff5050", 11, 5, 1, 1), o(i, "#ffffff", 11, 8, 1, 1));
      t
        ? (o(i, "#5b3088", 2, 1, 7, 3), o(i, "#3b2058", 3, 4, 4, 1), o(i, "#5b3088", 13, 2, 4, 2))
        : (o(i, "#5b3088", 2, 5, 7, 3), o(i, "#3b2058", 4, 8, 3, 1), o(i, "#5b3088", 13, 5, 4, 2));
    },
    back(i, t) {
      (o(i, "#3b2058", 7, 3, 6, 6), o(i, "#5b3088", 8, 3, 4, 2));
      t
        ? (o(i, "#5b3088", 0, 1, 7, 3), o(i, "#5b3088", 13, 1, 7, 3), o(i, "#3b2058", 1, 4, 4, 1), o(i, "#3b2058", 15, 4, 4, 1))
        : (o(i, "#5b3088", 0, 5, 7, 3), o(i, "#5b3088", 13, 5, 7, 3), o(i, "#3b2058", 2, 8, 3, 1), o(i, "#3b2058", 15, 8, 3, 1));
    },
  },
  slime: { w: 16, h: 14, side: (i, t) => blobSide(i, t, 0), back: (i, t) => blobBack(i, t, 0) },
  gold: { w: 16, h: 14, side: (i, t) => blobSide(i, t, 1), back: (i, t) => blobBack(i, t, 1) },
  spam: {
    w: 16, h: 16,
    front(i, t) {
      /* wyraźny chód: jedna noga stoi, druga uniesiona i zgięta */
      t ? (o(i, "#3b2a20", 4, 12, 2, 2), o(i, "#3b2a20", 3, 13, 2, 1), o(i, "#3b2a20", 10, 12, 2, 4)) : (o(i, "#3b2a20", 4, 12, 2, 4), o(i, "#3b2a20", 10, 12, 2, 2), o(i, "#3b2a20", 11, 13, 2, 1));
      (o(i, "#f4f4f4", 1, 3, 14, 10), o(i, "#d8d8d8", 1, 11, 14, 2), o(i, "#d23", 1, 3, 7, 1), o(i, "#d23", 8, 3, 7, 1));
      (o(i, "#d23", 3, 4, 10, 1), o(i, "#d23", 6, 5, 4, 1), o(i, "#222", 4, 8, 2, 2), o(i, "#222", 10, 8, 2, 2));
      (o(i, "#d23", 6, 0, 4, 3), o(i, "#ffffff", 7, 1, 1, 1));
    },
    side(i, t) {
      legs(i, "#3b2a20", 9, 12, 2, 4, t, 1);
      (o(i, "#f4f4f4", 4, 3, 10, 10), o(i, "#d8d8d8", 4, 11, 10, 2), o(i, "#d23", 4, 3, 10, 1), o(i, "#d23", 6, 4, 7, 1), o(i, "#d23", 8, 5, 4, 1));
      (o(i, "#222", 11, 8, 2, 2), o(i, "#d23", 8, 0, 4, 3), o(i, "#ffffff", 10, 1, 1, 1));
    },
    back(i, t) {
      (o(i, "#3b2a20", 4, 12, 2, 3 + t), o(i, "#3b2a20", 10, 12, 2, 4 - t));
      (o(i, "#f4f4f4", 1, 3, 14, 10), o(i, "#d8d8d8", 1, 11, 14, 2), o(i, "#d8d8d8", 2, 5, 4, 1), o(i, "#d8d8d8", 10, 5, 4, 1), o(i, "#d8d8d8", 5, 7, 6, 1));
      o(i, "#d23", 6, 0, 4, 3);
    },
  },
  phone: {
    w: 14, h: 18,
    side(i, t) {
      /* telefon obraca się bokiem: widać krawędź i skrawek ekranu */
      (o(i, "#2a2a32", 5, 2, 4, 14), o(i, "#3a3a48", 6, 3, 2, 12), o(i, t ? "#5cf28a" : "#3a5a3a", 7, 5, 1, 3), o(i, "#888", 8, 8, 1, 2));
      t && (o(i, "#5cf28a", 1, 4, 2, 2), o(i, "#5cf28a", 11, 4, 2, 2));
    },
    back(i, t) {
      (o(i, "#2a2a32", 3, 2, 8, 14), o(i, "#3a3a48", 4, 3, 6, 12), o(i, "#888", 7, 4, 2, 2), o(i, "#888", 6, 11, 2, 2));
      t && (o(i, "#5cf28a", 1, 4, 2, 2), o(i, "#5cf28a", 11, 4, 2, 2));
    },
  },
};
SPEC.mglak_r = SPEC.mglak;
SPEC.rejestr_r = SPEC.rejestr;
SPEC.ordynator_r = SPEC.ordynator;
SPEC.kundel_r = SPEC.kundel;
SPEC.szarpak_r = SPEC.szarpak;

function robeSide(i, t, au) {
  (o(i, au ? "#142028" : "#1a2a1a", 10, 14 + t, 13, 18), o(i, au ? "#1a4060" : "#2a4a2a", 11, 12 + t, 10, 16));
  (o(i, au ? "#7ff7ff" : "#6adf6a", 12, 4 + t, 9, 10), o(i, "#c49bff", 10, 2 + t, 13, 4), o(i, au ? "#ffd84a" : "#9b6bd1", 14, 0 + t, 7, 4));
  o(i, "#ff5050", 18, 8 + t, 2, 2);
  (o(i, "#7ff7ff", 20, 18 + t, 4, 4), o(i, "#ffffff", 21, 19 + t, 2, 2));
}
function robeBack(i, t, au) {
  (o(i, au ? "#142028" : "#1a2a1a", 8, 14 + t, 16, 18), o(i, au ? "#1a4060" : "#2a4a2a", 10, 12 + t, 12, 16));
  (o(i, au ? "#7ff7ff" : "#6adf6a", 10, 4 + t, 12, 10), o(i, "#c49bff", 8, 2 + t, 16, 8), o(i, au ? "#ffd84a" : "#9b6bd1", 12, 0 + t, 8, 4));
}
function blobSide(i, u, g) {
  let a = g ? "#f2c94c" : "#3fbf6f", r = g ? "#b8860b" : "#258a4a", s = g ? "#fff4b0" : "#a6f5c0";
  (o(i, r, 1, 6 + u, 14, 7 - u), o(i, a, 2, 4 + u, 12, 8 - u), o(i, a, 4, 2 + u, 8, 3), o(i, s, 3, 3 + u, 3, 2), o(i, s, 2, 5 + u, 1, 2));
  (o(i, "#123", 8, 7 + u, 2, 2), o(i, "#123", 12, 7 + u, 1, 2), o(i, "#ffffff", 9, 7 + u, 1, 1));
  g && o(i, "#ffffff", 11, 2 + u, 1, 1);
}
function blobBack(i, u, g) {
  let a = g ? "#f2c94c" : "#3fbf6f", r = g ? "#b8860b" : "#258a4a", s = g ? "#fff4b0" : "#a6f5c0";
  (o(i, r, 1, 6 + u, 14, 7 - u), o(i, a, 2, 4 + u, 12, 8 - u), o(i, a, 4, 2 + u, 8, 3), o(i, s, 9, 3 + u, 3, 2), o(i, s, 12, 5 + u, 1, 2));
  g && o(i, "#ffffff", 4, 2 + u, 1, 1);
}

export const DIRECTIONAL = new Set(Object.keys(SPEC));
api.DIRECTIONAL = DIRECTIONAL;
api.DIR_SPEC = SPEC;
api.dirKind = (key) => String(key || "").replace(/\d+$/, "");
const mirror = (src) => {
  let m = api.$n(src.width, src.height),
    mc = api.Vn(m);
  (mc.save(), mc.translate(src.width, 0), mc.scale(-1, 1), mc.drawImage(src, 0, 0), mc.restore());
  return m;
};
/* src = obrazek przodu (z api.bh), key = wygląd + klatka + wariant, face = d/l/r/u, hf = ostatni kierunek poziomy */
api.dirSprite = function dirSprite(src, key, face, hf) {
  if (!src) return src;
  let kind = api.dirKind(key),
    sp = SPEC[kind];
  if (!sp) return src;
  let dg = String(key).slice(kind.length),
    t = +dg[0] || 0,
    O = +dg[1] || 0;
  if (sp.profile && (face === "u" || face === "d") && !sp.front) face = hf === "l" ? "l" : "r";
  let k = "dir6g:" + key + ":" + face,
    hit = api.Wa.get(k);
  if (hit) return hit;
  let c = pal(kind),
    draw = (fn) => api.Ue("dv6g:" + key + ":" + face, sp.w, sp.h, (i) => fn(i, t, c, O)),
    r;
  if (face === "d") r = sp.front ? draw(sp.front) : src;
  else if (face === "u") r = sp.back ? draw(sp.back) : src;
  else {
    let right = sp.profile ? src : sp.side ? api.Ue("dv6g:" + key + ":r", sp.w, sp.h, (i) => sp.side(i, t, c, O)) : src;
    r = face === "l" ? mirror(right) : right;
  }
  api.Wa.set(k, r);
  return r;
};
/* kierunek z ruchu (z małą histerezą, żeby nie migało); stojący potwór patrzy na gracza */
api.enemyFace = function enemyFace(z) {
  let dx = z.x - (z._lx ?? z.x),
    dy = z.y - (z._ly ?? z.y);
  ((z._lx = z.x), (z._ly = z.y));
  let s = Math.abs(dx) + Math.abs(dy);
  if (s > 0.15) {
    let f = Math.abs(dx) > Math.abs(dy) * 1.15 ? (dx > 0 ? "r" : "l") : dy > 0 ? "d" : "u";
    if (f !== z._face) {
      z._fcand === f ? (z._fn = (z._fn || 0) + 1) : ((z._fcand = f), (z._fn = 1));
      if (z._fn >= 3 || !z._face) z._face = f;
    }
  } else if (api._lastE && !z._face) z._face = "d";
  (z._face === "l" || z._face === "r") && (z._hf = z._face);
  return z._face || "d";
};

/* ---------- Kamil: undercut ---------- */
const baseZh = api.zh;
api.zh = function zh(e, t, n, i, a, r, s) {
  if (!t || !t.undercut) return baseZh(e, t, n, i, a, r, s);
  /* baza bez włosów (kolor włosów = skóra, boki to uszy), potem krótka góra */
  baseZh(e, { ...t, style: 3, hair: t.head }, n, i, a, r, s);
  let u = r < 0 && a === 0,
    f = a !== 0,
    c = a > 0 ? 1 : -1,
    y = s % 2 === 1 ? -1 : 0,
    b = t.kid ? 3 : 0,
    j = i - 4 + b + y - 7,
    hair = t.hair,
    hi = api.ot(hair, 0.18),
    stub = api.ot(t.head, -0.22),
    o = api.o;
  if (u) {
    /* v1.5.6h: tył — tak samo nisko jak z boku: cienka czapeczka włosów, kark i boki na zero */
    (o(e, hair, n - 3, j - 1, 6, 1), o(e, hair, n - 4, j, 8, 2), o(e, hi, n - 1, j - 1, 2, 1));
    (o(e, stub, n - 4, j + 2, 8, 2), o(e, api.ot(t.head, -0.1), n - 4, j + 4, 8, 1));
  } else if (f) {
    /* v1.5.6g: bok — krótka glaca: cienka ciemna czapeczka włosów, bez czupryny nad czołem, tył i bok na zero,
       jedno ucho (rysuje je baza) za okiem */
    (o(e, hair, n - 3, j - 1, 6, 1), o(e, hair, c > 0 ? n - 4 : n - 2, j, 6, 1), o(e, hi, c > 0 ? n - 1 : n - 2, j - 1, 3, 1));
    o(e, stub, c > 0 ? n - 4 : n + 3, j + 1, 1, 3);
  } else {
    /* v1.5.6h: przód — niska glaca jak z boku (bez „kapelusza”): jeden rząd nad czołem, skronie na zero */
    (o(e, hair, n - 3, j - 1, 6, 1), o(e, hair, n - 4, j, 8, 1), o(e, hi, n - 1, j - 1, 2, 1));
    (o(e, stub, n - 4, j + 1, 1, 2), o(e, stub, n + 3, j + 1, 1, 2));
  }
};
