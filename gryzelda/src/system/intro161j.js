// @ts-nocheck
/* v1.6.1j: scenka otwierająca — sen na polanie.
   Nowa gra zaczyna się we śnie (strefa 109): bez broni, krowa do pogłaskania, piłka Filipa wpada do okienka,
   support obiecuje 400 lat oczekiwania, przychodzi Konsultant Pierwszej Linii. Broń startowa klasy leży na polanie.
   Po pokonaniu Konsultanta (albo po śmierci we śnie, albo po wczytaniu zapisu zrobionego we śnie) — normalny start w wiosce. */
import { api } from "../runtime/api.js";

const SEN = 109;
const T = () => api.T || 16;
const Y = (t) => api.Y(t);
const nb = (t) =>
  String(t || "")
    .replace(/(^|[\s(„])([aiouwzAIOUWZ]) /g, "$1$2 ")
    .replace(/(^|[\s(„])([aiouwzAIOUWZ]) /g, "$1$2 ");
const say = (e, t, n) => api.ne(e, nb(t), n);
const startWeapon = (e) => (api.et[e.look && e.look.cls] || api.et.war).start;
const inDream = (e) => !!e && e.zone === SEN;

/* ---------- mapa snu ---------- */
function buildDream() {
  if (api.qe[SEN]) return;
  const w = 22,
    h = 15,
    z = api.be(SEN, "Sen: Polana", w, h, ".", "forest");
  for (let x = 0; x < w; x++) z.t[0][x] = z.t[h - 1][x] = "t";
  for (let y = 0; y < h; y++) z.t[y][0] = z.t[y][w - 1] = "t";
  for (const [x, y] of [[3, 2], [4, 2], [18, 2], [3, 12], [18, 12], [10, 1], [11, 13]]) z.t[y][x] = "t";
  z.outdoor = 1;
  z.npcs.push({ id: "krowa_sen", tx: 6, ty: 5 });
  z.items.push({ kind: "senbron", tx: 15, ty: 10, id: "senbron" });
  api.qe[SEN] = z;
  while (api.Fk.length <= SEN) api.Fk.push(1);
  while (api.Df.length <= SEN) api.Df.push(1);
  api.jn[""] = { name: "Bez broni", desc: "Gołe ręce. We śnie to za mało.", aff: "", cd: 0.5 };
}
/* strefy powstają dopiero w initData/buildTown, więc mapa snu dokładana jest przy pierwszej nowej grze lub wczytaniu */

/* ---------- start i pobudka ---------- */
function enterDream(e) {
  e.f.senStart = !0;
  e.f.senDone = !1;
  e.weapons = [];
  e.weapon = "";
  e.sen = { step: 0, ball: null, wakeT: 0, cowT: 0 };
  api.Ks(e, SEN, Y(4), Y(9));
  e.hp = api.Ze(e);
  e.mp = api.ut(e);
  say(e, "Śnisz. Słoneczna polana, trawa po kolana i krowa, która patrzy na ciebie jak na numer w kolejce. Nie masz broni.", 5);
}
function wake(e, died) {
  const w = startWeapon(e);
  e.f.senDone = !0;
  e.weapons = [w];
  e.weapon = w;
  e.lvl = 1;
  e.xp = 0;
  e.pts = 0;
  e.coins = 0;
  e.kills = 0;
  for (const k in e.f) k.indexOf("bk:") === 0 && delete e.f[k];
  e.sen = null;
  e.dead = !1;
  api.Ks(e, 0, Y(api.Qn.x), Y(api.Qn.y));
  e.enemies = e.enemies || [];
  e.hp = api.Ze(e);
  e.mp = api.ut(e);
  e.dirty = !0;
  say(
    e,
    (died ? "Konsultant cię uśpił na dobre… i budzisz się. " : "Budzisz się. ") +
      "Wioska Cierpliwość. " +
      (e.f.sygnet
        ? "Sygnet Jednego Ciosu jest na palcu: każde trafienie kończy mobka. Zdejmiesz go w menu, przy broniach. Potem Bogdan."
        : "Support nie odpisał. Porozmawiaj z mistrzem Bogdanem (żółty wykrzyknik)."),
    5,
  );
}
api.senWake = wake;

const prevNp = api.Np;
api.Np = function Np(e) {
  buildDream();
  const p = prevNp(e);
  if (p && api.qe[SEN] && !p.f.senDone) enterDream(p);
  return p;
};
/* zapis zrobiony we śnie: po wczytaniu gra rusza normalnie w wiosce, z bronią startową */
const prevAk = api.Ak;
api.Ak = function Ak(e) {
  const p = prevAk(e);
  if (p && p.f && p.f.senStart && !p.f.senDone) wake(p, !1);
  else if (p && (!p.weapons || !p.weapons.length)) {
    p.weapons = [startWeapon(p)];
    p.weapon = p.weapons[0];
  }
  return p;
};
/* śmierć we śnie: bez ekranu śmierci, od razu pobudka w wiosce */
const prevKs = api.Ks;
api.Ks = function Ks(e, t, n, i) {
  const r = prevKs.apply(this, arguments);
  if (e && t === SEN && e.sen == null) e.sen = { step: e.f.senDone ? 9 : 0, ball: null, wakeT: 0, cowT: 0 };
  return r;
};

/* ---------- przebieg snu ---------- */
function spawnConsultant(e) {
  const m = api.Pi(e, "slime", Y(18), Y(6));
  m.hp = m.maxHp = 6;
  m.konsultant = !0;
  e.enemies.push(m);
  e.sen.step = 3;
  say(e, "Z okienka wypełza Konsultant Pierwszej Linii. „Proszę czekać na linii”. Nie czekaj. Masz broń, użyj jej.", 4.2);
  api.G(e, "block");
}
function ballStart(e) {
  if (!e.sen || e.sen.step >= 1) return;
  e.sen.step = 1;
  e.sen.ball = { x: Y(2), y: Y(11), t: 0 };
  say(e, "Nagle zza drzew wytacza się piłka Filipa, turla się przez polanę i… znika w okienku przy płocie.", 3.6);
}
function tickDream(e, t, n) {
  if (e.dead) return wake(e, !0);
  const s = e.sen || (e.sen = { step: 0, ball: null, wakeT: 0, cowT: 0 });
  /* bez broni nie ma ataku */
  if (!e.weapons.length) {
    if (t && t.atk) {
      t.atk = !1;
      if ((s.noWpnT || 0) <= e.time) ((s.noWpnT = e.time + 2.5), say(e, "Gołe ręce? We śnie też nie. Broń leży gdzieś na polanie.", 2));
    }
    t && (t.atkHeld = !1);
    e.swing = 0;
    e.atkCd = Math.max(e.atkCd, 0.2);
  }
  if (t && t.swap && !e.weapons.length) t.swap = !1;
  /* piłka rusza też, gdy gracz wejdzie w głąb polany */
  if (s.step === 0 && e.px > Y(10)) ballStart(e);
  if (s.step === 0 && s.ballDelay > 0 && (s.ballDelay -= n) <= 0) ballStart(e);
  if (s.step === 1 && s.ball) {
    s.ball.t += n;
    const k = Math.min(1, s.ball.t / 1.8);
    s.ball.x = Y(2) + (Y(19) - Y(2)) * k;
    s.ball.y = Y(11) + (Y(4) - Y(11)) * k - Math.sin(k * Math.PI) * 10;
    if (k >= 1) {
      s.ball = null;
      s.step = 2;
      s.supT = 1.6;
      say(e, "Okienko: „Zgłoszenie przyjęte. Szacowany czas oczekiwania: 400 lat. Proszę się nie rozłączać”.", 4.2);
      api.G(e, "block");
    }
  }
  if (s.step === 2 && (s.supT -= n) <= 0) spawnConsultant(e);
  if (s.step === 3 && !e.enemies.some((m) => m.konsultant && m.alive)) {
    s.step = 4;
    s.wakeT = 2.6;
    say(e, "Konsultant Pierwszej Linii znika z komunikatem: „Twoja sprawa została zamknięta”. Sen się kończy.", 2.6);
  }
  if (s.step === 4 && (s.wakeT -= n) <= 0) wake(e, !1);
}
const prevYh = api.yh;
api.yh = function yh(e, t, n) {
  if (inDream(e) && t && !e.weapons.length) {
    /* atak bez broni: blokujemy przed symulacją */
    if (t.atk) {
      const s = e.sen || (e.sen = { step: 0 });
      if ((s.noWpnT || 0) <= e.time) ((s.noWpnT = e.time + 2.5), say(e, "Gołe ręce? We śnie też nie. Broń leży gdzieś na polanie.", 2));
    }
    t.atk = !1;
    t.atkHeld = !1;
    if (t.swap) t.swap = !1;
  }
  /* krowę głaszczemy przed symulacją, żeby gra nie próbowała z nią „rozmawiać” */
  if (inDream(e) && t && t.talk && e.near && e.near.kind === "npc" && e.near.id === "krowa_sen") {
    t.talk = !1;
    const s = e.sen || (e.sen = { step: 0, ball: null, wakeT: 0, cowT: 0 });
    api.G(e, "chime");
    api.se(e, e.px, e.py, "#ffb0d0", 10, 36, 0.6);
    say(e, s.step >= 1 ? "Krowa przeżuwa dalej. Widziała już gorsze zgłoszenia." : "Głaszczesz krowę. Muuu. Krowa mruga porozumiewawczo, jakby wiedziała, co zaraz będzie.", 3);
    if (s.step === 0) s.ballDelay = 2.6;
  }
  prevYh(e, t, n);
  if (!inDream(e)) return;
  tickDream(e, t || {}, n || 0);
};
/* podniesienie broni startowej */
const prevPick = api.pickExtra;
api.pickExtra = function pickExtra(e, l) {
  if (l && l.kind === "senbron") {
    const w = startWeapon(e);
    e.weapons.indexOf(w) < 0 && e.weapons.push(w);
    e.weapon = w;
    e.dirty = !0;
    api.G(e, "item");
    return say(e, api.jn[w].name + (w === "miecz" ? " leży" : w === "luk" ? " leży" : " leży") + " w trawie, jakby czekał na ciebie. We śnie wszystko jest na swoim miejscu… prawie.", 3.6);
  }
  return prevPick && prevPick(e, l);
};
/* przycisk akcji przy krowie */
const prevVerb = api.nearVerb;
api.nearVerb = (n) => (n && n.id === "krowa_sen" ? "Pogłaszcz" : prevVerb ? prevVerb(n) : "");

/* ---------- rysowanie ---------- */
const o = (c, col, x, y, w, h) => api.o(c, col, Math.round(x), Math.round(y), w, h);
const prevSi = api.Si;
api.Si = function Si(c, t, n, i, a) {
  if (t === "senbron") {
    const e = api._lastE,
      w = e ? startWeapon(e) : "miecz";
    if (w === "luk") return (o(c, "#6b4423", n - 1, i - 7, 2, 14), o(c, "#e8dcc0", n + 2, i - 6, 1, 12), o(c, "#8b5a2b", n - 3, i - 6, 2, 2), o(c, "#8b5a2b", n - 3, i + 4, 2, 2));
    if (w === "iskry") return (o(c, "#6b4423", n - 1, i - 5, 2, 12), o(c, "#c49bff", n - 3, i - 9, 6, 5), o(c, "#ffffff", n - 1, i - 8, 2, 2));
    return (o(c, "#c9ced8", n - 1, i - 8, 2, 11), o(c, "#ffffff", n - 1, i - 8, 1, 9), o(c, "#c9a227", n - 4, i + 3, 8, 2), o(c, "#6b4423", n - 1, i + 5, 2, 3));
  }
  return prevSi(c, t, n, i, a);
};
const prevJp = api.Jp;
api.Jp = function Jp(e, t) {
  if (t === "") return;
  return prevJp.apply(this, arguments);
};
const prevXp = api.Xp;
api.Xp = function Xp(id, t) {
  if (id === "krowa_sen")
    return api.Ue("krowa_sen" + t, 28, 24, (c) => {
      const b = t ? 1 : 0;
      o(c, "rgba(0,0,0,0.25)", 3, 21, 22, 2);
      o(c, "#3a2a22", 5, 15, 2, 7);
      o(c, "#3a2a22", 9, 15, 2, 7);
      o(c, "#3a2a22", 16, 15, 2, 7);
      o(c, "#3a2a22", 20, 15, 2, 7);
      o(c, "#f4f0e6", 3, 7 + b, 20, 10);
      o(c, "#2a2220", 6, 8 + b, 5, 4);
      o(c, "#2a2220", 14, 11 + b, 5, 4);
      o(c, "#f4f0e6", 20, 4 + b, 7, 7);
      o(c, "#e8a0a8", 22, 8 + b, 5, 3);
      o(c, "#2a2220", 22, 6 + b, 1, 1);
      o(c, "#d8c890", 19, 2 + b, 2, 3);
      o(c, "#d8c890", 25, 2 + b, 2, 3);
      o(c, "#3a2a22", 1, 8 + b, 2, 6);
    });
  return prevXp(id, t);
};
const prevZd = api.zoneDraw;
api.zoneDraw = function zoneDraw(c, t, a, r) {
  prevZd && prevZd(c, t, a, r);
  if (!a || a.id !== SEN) return;
  /* okienko supportu przy płocie */
  const x = 18 * T(),
    y = 2 * T();
  o(c, "#1b1424", x, y - 6, 34, 30);
  o(c, "#8a6a3a", x + 2, y - 4, 30, 26);
  o(c, "#2a2438", x + 5, y - 1, 24, 14);
  o(c, "#d8c890", x + 4, y + 14, 26, 3);
  o(c, "#ffd84a", x + 8, y + 19, 18, 3);
  c.save();
  c.font = "bold 6px monospace";
  c.fillStyle = "#f0ead0";
  c.textAlign = "center";
  c.fillText("OKIENKO 0", x + 17, y + 8);
  c.restore();
  const s = t.sen;
  if (s && s.ball) {
    const b = s.ball;
    o(c, "rgba(0,0,0,0.25)", b.x - 4, b.y + 4, 8, 2);
    c.fillStyle = "#f4f0e6";
    c.beginPath();
    c.arc(b.x, b.y, 4, 0, Math.PI * 2);
    c.fill();
    o(c, "#1b1424", b.x - 1, b.y - 1, 3, 3);
  }
  for (const m of t.enemies || [])
    if (m.konsultant && m.alive) {
      c.save();
      c.font = "bold 6px monospace";
      c.textAlign = "center";
      c.fillStyle = "#1b1424";
      c.fillText("Konsultant Pierwszej Linii", m.x + 1, m.y - 15);
      c.fillStyle = "#ffd84a";
      c.fillText("Konsultant Pierwszej Linii", m.x, m.y - 16);
      c.restore();
    }
};
