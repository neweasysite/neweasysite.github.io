// @ts-nocheck
/* v1.5.6: kierunki potworów i wygląd Kamila.
   Potwory: z jednej klatki „przodem” robimy bok (prawo/lewo) i tył. Bok: sylwetka węższa o ~15%,
   oczy i znaki z jednej połowy głowy znikają, z drugiej przesuwają się o piksel w stronę ruchu, góra ciała
   pochyla się w przód. Tył: bez oczu i ust, ciemniejszy. Wynik w pamięci podręcznej (api.Wa).
   Kamil: krótkie, prawie czarne włosy tylko na górze, boki na zero (undercut), we wszystkich kierunkach. */
import { api } from "../runtime/api.js";

const dist = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);

function analyse(src) {
  let w = src.width,
    h = src.height,
    d = api.Vn(src).getImageData(0, 0, w, h).data,
    top = h,
    bot = -1,
    left = w,
    right = -1,
    cnt = new Map();
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let i = (y * w + x) * 4;
      if (d[i + 3] < 100) continue;
      top = Math.min(top, y);
      bot = Math.max(bot, y);
      left = Math.min(left, x);
      right = Math.max(right, x);
      if (d[i] + d[i + 1] + d[i + 2] < 60) continue;
      /* v1.5.6f: kolor dominujący razem z alfą — zamalowanie oczu używa dokładnie piksela z przodu */
      let k = [d[i], d[i + 1], d[i + 2], d[i + 3]].join(",");
      cnt.set(k, (cnt.get(k) || 0) + 1);
    }
  let best = 0,
    dom = [128, 128, 128, 255];
  for (let [k, n] of cnt) if (n > best) ((best = n), (dom = k.split(",").map(Number)));
  return { w, h, d, top, bot, left, right, dom, cx: (left + right) / 2 };
}
function isFeature(A, x, y) {
  let { w, d, dom } = A,
    i = (y * w + x) * 4;
  if (d[i + 3] < 100) return !1;
  if (dist([d[i], d[i + 1], d[i + 2]], dom) < 110) return !1;
  /* wewnątrz sylwetki: po obu stronach w rzędzie coś jest */
  let l = !1,
    r = !1;
  for (let k = 1; k <= 4; k++) {
    if (x - k >= 0 && d[(y * w + x - k) * 4 + 3] > 100) l = !0;
    if (x + k < w && d[(y * w + x + k) * 4 + 3] > 100) r = !0;
  }
  return l && r;
}
function build(src, face) {
  let A = analyse(src);
  if (A.bot < 0) return src;
  let { w, h, d, top, bot, dom, cx } = A,
    headEnd = top + Math.round((bot - top) * 0.5),
    out = api.$n(w, h),
    c = api.Vn(out),
    img = c.getImageData(0, 0, w, h),
    o = img.data,
    put = (x, y, r, g, b, a) => {
      if (x < 0 || y < 0 || x >= w || y >= h) return;
      let i = (y * w + x) * 4;
      ((o[i] = r), (o[i + 1] = g), (o[i + 2] = b), (o[i + 3] = a));
    };
  if (face === "u") {
    /* tył = lustro przodu względem środka sylwetki: to, co potwór trzyma w prawej ręce
       (na przodzie po prawej stronie ekranu), od tyłu jest po lewej (v1.5.6a) */
    let mx = Math.round(2 * cx);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        let sx = mx - x;
        if (sx < 0 || sx >= w) continue;
        let i = (y * w + sx) * 4;
        if (d[i + 3] < 10) continue;
        let r = d[i],
          g = d[i + 1],
          b = d[i + 2],
          al = d[i + 3];
        if (y <= headEnd && isFeature(A, sx, y)) ((r = dom[0]), (g = dom[1]), (b = dom[2]), (al = dom[3]));
        /* v1.5.6f: bez przyciemniania i bez „szwu” — tył używa wyłącznie kolorów z przodu (ta sama paleta) */
        put(x, y, r, g, b, al);
      }
  } else {
    /* bok w prawo; w lewo = lustro */
    let k = 0.85;
    for (let y = 0; y < h; y++) {
      let lean = y < top + (bot - top) * 0.55 ? 1 : 0;
      for (let nx = 0; nx < w; nx++) {
        let sx = Math.round(cx + (nx - cx) / k);
        if (sx < 0 || sx >= w) continue;
        let i = (y * w + sx) * 4;
        if (d[i + 3] < 10) continue;
        let r = d[i],
          g = d[i + 1],
          b = d[i + 2],
          al = d[i + 3];
        if (y <= headEnd && isFeature(A, sx, y)) {
          if (sx < cx) ((r = dom[0]), (g = dom[1]), (b = dom[2]), (al = dom[3]));
          else {
            /* oko „z przodu”: kolor i alfa zostają, przesuwamy je w stronę ruchu */
            put(nx + lean + 1, y, r, g, b, al);
            ((r = dom[0]), (g = dom[1]), (b = dom[2]), (al = dom[3]));
          }
        }
        let j = (y * w + nx + lean) * 4;
        if (nx + lean < w && o[j + 3] && dist([o[j], o[j + 1], o[j + 2]], dom) >= 110 && y <= headEnd) continue;
        put(nx + lean, y, r, g, b, al);
      }
    }
    /* v1.5.6f: bez cienia na krawędzi (nowe, ciemniejsze kolory zmieniały paletę potwora w bok) */
  }
  c.putImageData(img, 0, 0);
  if (face !== "l") return out;
  let m = api.$n(w, h),
    mc = api.Vn(m);
  mc.save();
  mc.translate(w, 0);
  mc.scale(-1, 1);
  mc.drawImage(out, 0, 0);
  mc.restore();
  return m;
}
/* v1.5.6f: kierunki tylko dla potworów z wyraźnym przodem i tyłem (człekokształtne). Gluty, nietoperze, latające
   zgłoszenia, spam, węże, gniazda, korzenie, fantomy itp. mają jeden obrazek (przód) we wszystkich kierunkach —
   ich „plecy” z automatu miały oczy i zmieniały kolor. */
export const DIRECTIONAL = new Set(["zombie", "mglak", "mglak_r", "shield", "stamper", "reklamator", "ordynator", "ordynator_r", "lich", "golem", "audit", "morok", "rejestr", "rejestr_r"]);
api.DIRECTIONAL = DIRECTIONAL;
api.dirKind = (key) => String(key || "").replace(/\d+$/, "");
api.dirSprite = function dirSprite(src, key, face) {
  if (!src || face === "d") return src;
  if (!DIRECTIONAL.has(api.dirKind(key))) return src;
  let k = "dir:" + key + ":" + face,
    hit = api.Wa.get(k);
  if (hit) return hit;
  let r;
  try {
    r = face === "l" ? build(src, "l") : build(src, face);
  } catch (x) {
    r = src;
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
    /* tył: gęsta góra, kark i boki wygolone (lekki cień zarostu) */
    (o(e, hair, n - 3, j - 2, 6, 1), o(e, hair, n - 4, j - 1, 8, 2), o(e, hi, n - 1, j - 2, 2, 1));
    (o(e, stub, n - 4, j + 1, 8, 2), o(e, api.ot(t.head, -0.1), n - 4, j + 3, 8, 2));
  } else if (f) {
    /* bok: góra z lekkim „quiffem” nad czołem, bok głowy na zero */
    let fr = c > 0 ? n + 1 : n - 4;
    (o(e, hair, n - 3, j - 2, 6, 1), o(e, hair, n - 4, j - 1, 8, 2), o(e, hair, fr, j - 3, 3, 1), o(e, hi, fr, j - 2, 3, 1));
    (o(e, stub, n - 3, j + 1, 4, 2), o(e, stub, c > 0 ? n - 4 : n + 3, j + 1, 1, 3));
  } else {
    /* przód: krótka góra z grzywką do góry, skronie wygolone */
    (o(e, hair, n - 3, j - 2, 6, 1), o(e, hair, n - 4, j - 1, 8, 1), o(e, hair, n - 3, j, 6, 1), o(e, hair, n - 2, j - 3, 4, 1), o(e, hi, n - 1, j - 2, 2, 1));
    (o(e, stub, n - 4, j, 1, 3), o(e, stub, n + 3, j, 1, 3));
  }
};
