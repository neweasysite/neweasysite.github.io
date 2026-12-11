// @ts-nocheck
/* v1.6.1k: scenka otwierająca — sen na polanie.
   Nowa gra: zbliżenie śpiącej Gryzeldy w łóżku (pixel-art), rozmycie i falowanie, polana (strefa 109):
   bez broni, krowa do pogłaskania, Filip biegnie za piłką, która wpada do okienka SUPPORT (400 lat czekania),
   przychodzi Konsultant Pierwszej Linii, broń startowa klasy leży w trawie.
   Po jego pokonaniu: rozmycie, budząca się Gryzelda w łóżku, rozmycie i wioska. */
import { api } from "../runtime/api.js";

const SEN = 109;
const T = () => api.T || 16;
const Y = (t) => api.Y(t);
const nb = (t) =>
  String(t || "")
    .replace(/(^|[\s(„])([aiouwzAIOUWZ]) /g, "$1$2\u00A0")
    .replace(/(^|[\s(„])([aiouwzAIOUWZ]) /g, "$1$2\u00A0");
const startWeapon = (e) => (api.et[e.look && e.look.cls] || api.et.war).start;
const inDream = (e) => !!e && e.zone === SEN;
const dur = (t) => Math.max(5.5, 3 + String(t).length * 0.055);
/* kolejka komunikatów snu: każdy wisi do końca, dopiero potem wchodzi następny (nic nie nadpisuje się za szybko) */
function say(e, t) {
  const s = e.sen || (e.sen = { step: 0, q: [] });
  (s.q || (s.q = [])).push(nb(t));
}
const idle = (e) => !(e.sen && e.sen.q && e.sen.q.length) && e.msgT <= 0.2;

/* ---------- ekran snu: zbliżenie śpiącej Gryzeldy, rozmycie, falowanie ---------- */
const fx = (api.senFx = { busy: !1, mode: "", el: null, raf: 0 });
const FXOK = () => typeof document !== "undefined" && !!document.body && typeof document.body.appendChild === "function" && typeof requestAnimationFrame === "function";
const R = (g, c, x, y, w, h) => ((g.fillStyle = c), g.fillRect(x, y, w, h));
function drawBed(g, look, t, eyes, zzz) {
  const hair = api.Of[look.hairColor] || "#d9572b",
    skin = api.Ts[look.skin] || "#f1c7a0",
    quilt = api.If[look.outfitColor] || "#2a9d8f",
    br = Math.round(Math.sin(t * 1.6) * 1);
  R(g, "#1d1630", 0, 0, 128, 96);
  for (let x = 0; x < 128; x += 16) R(g, "#241b3a", x, 0, 8, 76);
  R(g, "#3a2a22", 0, 76, 128, 20);
  for (let y = 80; y < 96; y += 5) R(g, "#2e2019", 0, y, 128, 1);
  /* okno z księżycem */
  R(g, "#8a6a3a", 88, 8, 30, 36);
  R(g, "#16224f", 90, 10, 26, 32);
  for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) {
    if (x * x + y * y <= 26) R(g, x * x + y * y > 18 ? "#d8d0b0" : "#f0ead0", 103 + x, 21 + y, 1, 1);
  }
  for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) x * x + y * y <= 20 && R(g, "#16224f", 106 + x, 19 + y, 1, 1);
  for (const [x, y] of [[93, 13], [112, 14], [95, 33], [108, 30], [104, 38]]) R(g, Math.floor(t * 2 + x) % 3 ? "#ffffff" : "#6a76b0", x, y, 1, 1);
  R(g, "#8a6a3a", 102, 10, 2, 32);
  R(g, "#8a6a3a", 90, 26, 26, 2);
  R(g, "rgba(180,200,255,0.07)", 60, 44, 60, 32);
  /* łóżko */
  R(g, "#4a2f18", 4, 30, 7, 48);
  R(g, "#6b4423", 5, 31, 5, 46);
  R(g, "#8a5a2b", 3, 28, 9, 4);
  R(g, "#6b4423", 4, 70, 118, 8);
  R(g, "#4a2f18", 118, 62, 6, 16);
  R(g, "#e8e4d0", 11, 52, 108, 18);
  R(g, "#cfc8b4", 11, 66, 108, 4);
  /* poduszka */
  R(g, "#f4f0e6", 13, 38 + br, 34, 18);
  R(g, "#cfc8b4", 13, 53 + br, 34, 3);
  /* włosy rozsypane na poduszce, twarz */
  R(g, hair, 15, 40 + br, 28, 15);
  R(g, hair, 13, 46 + br, 6, 11);
  R(g, skin, 21, 42 + br, 17, 13);
  R(g, hair, 20, 40 + br, 19, 5);
  R(g, hair, 20, 44 + br, 3, 4);
  R(g, "rgba(255,120,140,0.5)", 23, 50 + br, 3, 2);
  R(g, "rgba(255,120,140,0.5)", 33, 50 + br, 3, 2);
  const ey = 47 + br;
  if (eyes === 0) {
    R(g, "#3a2430", 24, ey + 1, 4, 1);
    R(g, "#3a2430", 31, ey + 1, 4, 1);
  } else if (eyes === 1) {
    R(g, "#ffffff", 24, ey, 4, 2);
    R(g, "#3a2430", 25, ey + 1, 3, 1);
    R(g, "#ffffff", 31, ey, 4, 2);
    R(g, "#3a2430", 31, ey + 1, 3, 1);
  } else {
    R(g, "#ffffff", 24, ey - 1, 4, 4);
    R(g, "#3a2430", 25, ey, 2, 3);
    R(g, "#ffffff", 31, ey - 1, 4, 4);
    R(g, "#3a2430", 32, ey, 2, 3);
    R(g, "#3a2430", 24, ey - 2, 4, 1);
    R(g, "#3a2430", 31, ey - 2, 4, 1);
  }
  R(g, eyes === 2 ? "#a8584a" : "#b8685a", 27, 52 + br, eyes === 2 ? 4 : 3, eyes === 2 ? 2 : 1);
  /* kołdra z pagórkiem ciała */
  for (let x = 40; x < 122; x++) {
    const top = 56 - Math.round(Math.sin(((x - 40) / 82) * Math.PI) * 9) + br;
    R(g, quilt, x, top, 1, 72 - top);
    R(g, "rgba(255,255,255,0.28)", x, top, 1, 2);
    if (((x - 40) >> 3) % 2) R(g, "rgba(0,0,0,0.16)", x, top + 2, 1, 72 - top - 2);
  }
  R(g, "rgba(0,0,0,0.25)", 40, 70, 82, 2);
  R(g, "rgba(0,0,0,0.18)", 38, 56 + br, 3, 16);
  /* Zzz */
  if (zzz)
    for (let i = 0; i < 3; i++) {
      const k = (t * 0.5 + i * 0.33) % 1;
      g.globalAlpha = Math.sin(k * Math.PI);
      g.fillStyle = "#e8e4ff";
      g.font = "bold " + (6 + i * 3) + "px monospace";
      g.fillText("Z", 46 + i * 9 + k * 6, 40 - i * 7 - k * 10);
      g.globalAlpha = 1;
    }
}
function fxLoop() {
  const f = fx;
  if (!f.busy || !f.el) return;
  const t = (performance.now() - f.t0) / 1000;
  let op = 1, amp = 0, blur = 0, eyes = 0, zzz = !0, done = !1;
  if (f.mode === "in") {
    const HOLD = 5.8, TR = 1.8;
    if (t < 0.8) op = t / 0.8;
    if (t >= HOLD) {
      const k = Math.min(1, (t - HOLD) / TR);
      amp = k * 6;
      blur = k * 10;
      op = 1 - k * k;
      done = k >= 1;
    }
  } else {
    /* koniec snu: rozmycie z polany do łóżka, oczy się otwierają, rozmycie do wioski */
    const A = 1.6, OPEN = 3.0, MID = 4.3, B = 4.9, TR = 1.6;
    if (t < A) {
      const k = t / A;
      op = k;
      amp = (1 - k) * 6;
      blur = (1 - k) * 10;
    }
    eyes = t < OPEN ? 0 : t < OPEN + 0.15 ? 1 : t < OPEN + 0.3 ? 0 : t < OPEN + 0.5 ? 1 : 2;
    zzz = t < OPEN;
    if (t >= MID && !f.mid) {
      f.mid = !0;
      f.cb && f.cb(f.e);
    }
    if (t >= B) {
      const k = Math.min(1, (t - B) / TR);
      amp = k * 6;
      blur = k * 10;
      op = 1 - k * k;
      done = k >= 1;
    }
  }
  const g = f.src.getContext("2d");
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.textBaseline = "alphabetic";
  drawBed(g, f.look, t, eyes, zzz);
  const d = f.cv.getContext("2d");
  d.clearRect(0, 0, 128, 96);
  for (let y = 0; y < 96; y++) {
    const dx = Math.round(Math.sin(y * 0.33 + t * 7) * amp);
    d.drawImage(f.src, 0, y, 128, 1, dx, y, 128, 1);
  }
  f.cv.style.filter = blur > 0.2 ? "blur(" + blur.toFixed(1) + "px)" : "none";
  f.el.style.opacity = String(Math.max(0, Math.min(1, op)));
  if (done) return fxEnd();
  f.raf = requestAnimationFrame(fxLoop);
}
function fxEnd() {
  const f = fx;
  f.raf && typeof cancelAnimationFrame === "function" && cancelAnimationFrame(f.raf);
  f.el && f.el.parentNode && f.el.parentNode.removeChild(f.el);
  f.el = null;
  f.busy = !1;
  typeof window.removeEventListener === "function" && window.removeEventListener("resize", fxSize);
}
function fxSize() {
  const f = fx;
  if (!f.cv) return;
  const dpr = window.devicePixelRatio || 1,
    sc = Math.max(1, Math.floor(Math.min((window.innerWidth * dpr) / 128, (window.innerHeight * dpr) / 96))) / dpr;
  f.cv.style.width = 128 * sc + "px";
  f.cv.style.height = 96 * sc + "px";
}
fx.start = function start(mode, e, cb) {
  if (!FXOK() || !e) return !1;
  fxEnd();
  const el = document.createElement("div");
  el.style.cssText = "position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:99999;background:#1d1630;display:flex;align-items:center;justify-content:center;overflow:hidden;touch-action:none;opacity:0;box-shadow:inset 0 0 140px 50px rgba(0,0,0,0.7)";
  const cv = document.createElement("canvas");
  cv.width = 128;
  cv.height = 96;
  cv.style.cssText = "image-rendering:pixelated;image-rendering:crisp-edges;display:block";
  const src = document.createElement("canvas");
  src.width = 128;
  src.height = 96;
  el.appendChild(cv);
  document.body.appendChild(el);
  Object.assign(fx, { busy: !0, mode, el, cv, src, look: e.look, e, cb, mid: !1, t0: performance.now(), skip: !1, skipAt: 5.8 });
  el.addEventListener("pointerdown", () => {
    const t = (performance.now() - fx.t0) / 1000;
    if (fx.mode === "in" && t > 1.5 && t < 5.8) ((fx.skip = !0), (fx.skipAt = t), (fx.t0 -= (5.8 - t) * 1000));
  });
  window.addEventListener("resize", fxSize);
  fxSize();
  fx.raf = requestAnimationFrame(fxLoop);
  return !0;
};
fx.cancel = fxEnd;

/* ---------- mapa snu ---------- */
const BX = 17; /* kafelek budki SUPPORT */
function buildDream() {
  if (api.qe[SEN]) return;
  const w = 22,
    h = 15,
    z = api.be(SEN, "Sen: Polana", w, h, ".", "forest");
  for (let x = 0; x < w; x++) z.t[0][x] = z.t[h - 1][x] = "t";
  for (let y = 0; y < h; y++) z.t[y][0] = z.t[y][w - 1] = "t";
  for (const [x, y] of [[3, 2], [4, 2], [3, 12], [18, 12], [10, 1], [11, 13]]) z.t[y][x] = "t";
  /* budka SUPPORT: krzaki pod spodem dają kolizję, sprite rysuje zoneDraw */
  for (let y = 2; y <= 4; y++) for (let x = BX; x <= BX + 2; x++) z.t[y][x] = "b";
  z.outdoor = 1;
  z.npcs.push({ id: "krowa_sen", tx: 6, ty: 5 });
  z.items.push({ kind: "senbron", tx: 15, ty: 10, id: "senbron" });
  api.qe[SEN] = z;
  api.Zn.krowa_sen = "Krowa";
  api.Zn.filip_sen = "Filip";
  while (api.Fk.length <= SEN) api.Fk.push(1);
  while (api.Df.length <= SEN) api.Df.push(1);
  api.jn[""] = { name: "Bez broni", desc: "Gołe ręce. We śnie to za mało.", aff: "", cd: 0.5 };
}

/* ---------- start i pobudka ---------- */
function enterDream(e) {
  e.f.senStart = !0;
  e.f.senDone = !1;
  e.weapons = [];
  e.weapon = "";
  e.sen = { step: 0, q: [], ball: null, filip: null };
  api.Ks(e, SEN, Y(4), Y(9));
  e.hp = api.Ze(e);
  e.mp = api.ut(e);
  e.msgT = 0;
  e.msg = "";
  fx.start("in", e);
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
  e.msgT = 0;
  e.dirty = !0;
  api.ne(
    e,
    nb(
      (died ? "Konsultant cię uśpił na dobre… i budzisz się. " : "Budzisz się. ") +
        "Wioska Cierpliwość. " +
        (e.f.sygnet
          ? "Sygnet Jednego Ciosu jest na palcu: każde trafienie kończy mobka. Zdejmiesz go w menu, przy broniach. Potem Bogdan."
          : "Support nie odpisał. Porozmawiaj z mistrzem Bogdanem (żółty wykrzyknik)."),
    ),
    6,
  );
}
function finish(e, died) {
  const s = e.sen;
  s.step = 5;
  if (died) {
    e.dead = !1;
    e.hp = api.Ze(e);
    e.inv = 5;
  }
  if (!fx.start("out", e, (x) => wake(x, died))) wake(e, died);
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
  buildDream();
  const p = prevAk(e);
  fx.cancel();
  if (p && p.f && p.f.senStart && !p.f.senDone) wake(p, !1);
  else if (p && (!p.weapons || !p.weapons.length)) {
    p.weapons = [startWeapon(p)];
    p.weapon = p.weapons[0];
  }
  return p;
};
const prevKs = api.Ks;
api.Ks = function Ks(e, t, n, i) {
  const r = prevKs.apply(this, arguments);
  if (e && t === SEN && e.sen == null) e.sen = { step: e.f.senDone ? 9 : 0, q: [], ball: null, filip: null };
  return r;
};

/* ---------- przebieg snu ---------- */
const PATH = (k) => ({ x: Y(2) - 8 + (Y(BX + 1) - (Y(2) - 8)) * k, y: Y(11) + (62 - Y(11)) * k });
function spawnConsultant(e) {
  const m = api.Pi(e, "slime", Y(BX + 1), Y(5));
  m.hp = m.maxHp = 6;
  m.konsultant = !0;
  e.enemies.push(m);
  e.sen.step = 3;
  say(e, "Z okienka wypełza Konsultant Pierwszej Linii. „Proszę czekać na linii”. Nie czekaj, bij!");
  api.G(e, "block");
}
function ballStart(e) {
  const s = e.sen;
  if (!s || s.step >= 1) return;
  s.step = 1;
  s.ball = { k: 0, vis: !0 };
  s.filip = { x: PATH(0).x - 22, y: PATH(0).y, run: !0, face: 1, wait: 0 };
  say(e, "Zza drzew wytacza się piłka, a za nią biegnie mały Filip.");
}
function tickDream(e, t, n) {
  if (e.dead) return finish(e, !0);
  const s = e.sen || (e.sen = { step: 0, q: [], ball: null, filip: null });
  s.q || (s.q = []);
  /* kolejka komunikatów */
  if (e.msgT <= 0.05 && s.q.length) {
    const m = s.q.shift();
    api.ne(e, m, dur(m));
  }
  if (!s.intro) {
    s.intro = !0;
    say(e, "Śnisz. Słoneczna polana i krowa, która patrzy na ciebie jak na numer w kolejce.");
    say(e, "Nie masz broni. Coś błyszczy w trawie po prawej.");
  }
  if (s.step === 0 && !s.petted && e.px > Y(10)) s.petted = !0;
  if (s.step === 0 && s.petted && idle(e)) ballStart(e);
  if (s.step === 1 && s.ball) {
    s.ball.k = Math.min(1, s.ball.k + n / 4.2);
    const f = s.filip,
      b = PATH(s.ball.k),
      fk = Math.min(0.8, Math.max(0, s.ball.k - 0.1)),
      fp = PATH(fk);
    f.run = s.ball.k - 0.1 < 0.8;
    f.x = fp.x - (s.ball.k > 0.1 ? 6 : 20 * (1 - s.ball.k * 10));
    f.y = fp.y + 6;
    f.face = b.x > f.x ? 1 : -1;
    f.wait += n;
    if (s.ball.k >= 1) {
      s.ball = null;
      s.step = 2;
      f.run = !1;
      f.face = 1;
      f.wait = 0;
      say(e, "Filip: „Moja piłka! Była tu przed chwilą… Gdzie ona się podziała?”");
      say(e, "Okienko: „Zgłoszenie przyjęte. Szacowany czas oczekiwania: 400 lat”.");
      api.G(e, "block");
    }
  }
  if (s.filip && s.step >= 2) s.filip.wait += n;
  if (s.step === 2 && idle(e)) spawnConsultant(e);
  if (s.step === 3 && !e.enemies.some((m) => m.konsultant && m.alive)) {
    s.step = 4;
    say(e, "Konsultant: „Twoja sprawa została zamknięta”. Sen się kończy.");
  }
  if (s.step === 4 && idle(e)) finish(e, !1);
}
const prevYh = api.yh;
api.yh = function yh(e, t, n) {
  if (fx.busy && inDream(e)) return; /* ekran snu: gra stoi, dopóki trwa przejście */
  if (fx.busy && !inDream(e) && e && e.f && e.f.senDone && fx.mode === "out") return; /* wioska pod zanikającym ekranem */
  if (inDream(e) && t) {
    const s = e.sen || (e.sen = { step: 0, q: [] });
    /* przycisk Atak jest zawsze na ekranie; bez broni Gryzelda macha pustą ręką */
    if (t.atk && !e.weapons.length) {
      t.atk = !1;
      t.atkHeld = !1;
      if ((s.punchT || 0) <= e.time) {
        s.punchT = e.time + 0.5;
        api.G(e, "swap");
        api.se(e, e.px + (e.fx || 0) * 10, e.py + (e.fy || 0) * 10, "#ffffff", 5, 30, 0.3);
        api.Ne(e, e.px, e.py - 16, "puf!", "#ffffff");
        if ((s.hintT || 0) <= e.time && idle(e)) {
          s.hintT = e.time + 12;
          say(e, "Gołe ręce? Najpierw znajdź broń. Błyszczy w trawie.");
        }
      }
    }
    if (t.swap) t.swap = !1;
    /* krowę głaszczemy przed symulacją, żeby gra nie próbowała z nią „rozmawiać” */
    if (t.talk && e.near && e.near.kind === "npc" && e.near.id === "krowa_sen") {
      t.talk = !1;
      api.G(e, "chime");
      api.se(e, e.px, e.py, "#ffb0d0", 10, 36, 0.6);
      say(e, s.step >= 1 || s.petted ? "Krowa przeżuwa dalej. Widziała już gorsze zgłoszenia." : "Głaszczesz krowę. Muuu. Krowa mruga, jakby wiedziała, co zaraz będzie.");
      s.petted = !0;
    }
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
    return say(e, api.jn[w].name + " leży w trawie, jakby czekał na ciebie. We śnie wszystko jest na swoim miejscu… prawie.");
  }
  return prevPick && prevPick(e, l);
};
/* etykiety akcji przy krowie (wcześniej „Mów: undefined”) */
const prevVerb = api.nearVerb;
api.nearVerb = (n) => (n && n.id === "krowa_sen" ? "Głaszcz" : prevVerb ? prevVerb(n) : "");
const prevLabel = api.nearLabel;
api.nearLabel = (n) => (n && n.id === "krowa_sen" ? "Pogłaszcz krowę" : prevLabel ? prevLabel(n) : "");

/* ---------- rysowanie ---------- */
const o = (c, col, x, y, w, h) => api.o(c, col, Math.round(x), Math.round(y), w, h);
const prevSi = api.Si;
api.Si = function Si(c, t, n, i, a) {
  if (t === "senbron") {
    const e = api._lastE,
      w = e ? startWeapon(e) : "miecz",
      b = Math.round(Math.sin((a || 0) * 3));
    i += b;
    Math.floor((a || 0) * 4) % 2 && (o(c, "#fff6b0", n + 5, i - 9, 1, 3), o(c, "#fff6b0", n + 4, i - 8, 3, 1), o(c, "#fff6b0", n - 7, i + 2, 1, 1));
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
function drawFilip(c, f, time) {
  const x = Math.round(f.x),
    y = Math.round(f.y),
    st = f.run ? Math.floor(time * 12) % 2 : 0,
    sw = f.run ? (st ? 1 : -1) : 0;
  o(c, "rgba(0,0,0,0.28)", x - 5, y - 1, 10, 3);
  o(c, "#2a3a5a", x - 3, y - 6 - (st && f.run ? 1 : 0), 3, 6);
  o(c, "#2a3a5a", x + 1, y - 6 - (!st && f.run ? 1 : 0), 3, 6);
  o(c, "#3a2a22", x - 3, y - 1, 3, 1);
  o(c, "#3a2a22", x + 1, y - 1, 3, 1);
  o(c, "#1b1424", x - 5, y - 13, 10, 8);
  o(c, "#3a8ad8", x - 4, y - 12, 8, 7);
  o(c, "#5fa8f0", x - 3, y - 11, 2, 2);
  o(c, "#f2d16b", x - 4, y - 9, 8, 1);
  o(c, "#f1c7a0", x - 6, y - 11 + sw, 2, 5);
  o(c, "#f1c7a0", x + 4, y - 11 - sw, 2, 5);
  o(c, "#f1c7a0", x - 3, y - 18, 6, 6);
  o(c, "#f2d16b", x - 3, y - 14, 6, 1);
  o(c, "#d8452a", x - 4, y - 20, 8, 3);
  o(c, "#d8452a", f.face > 0 ? x + 2 : x - 6, y - 18, 4, 1);
  o(c, "#1b1424", x + (f.face > 0 ? 0 : -2), y - 16, 1, 1);
  o(c, "#1b1424", x + (f.face > 0 ? 2 : 0), y - 16, 1, 1);
  if (!f.run && f.wait > 0.2 && Math.floor(time * 2) % 2) {
    c.save();
    c.font = "bold 8px monospace";
    c.textAlign = "center";
    c.fillStyle = "#1b1424";
    c.fillText("?", x + 1, y - 22);
    c.fillStyle = "#ffd84a";
    c.fillText("?", x, y - 23);
    c.restore();
  }
}
function drawBooth(c, time) {
  const x = BX * T();
  c.save();
  c.translate(0, 16);
  o(c, "rgba(0,0,0,0.3)", x + 1, 62, 50, 4);
  o(c, "#1b1424", x - 1, 28, 50, 36);
  o(c, "#8a6a3a", x, 29, 48, 34);
  for (let i = 0; i < 4; i++) o(c, "#6b4a2a", x, 36 + i * 7, 48, 1);
  /* markiza w pasy */
  o(c, "#1b1424", x - 4, 22, 56, 11);
  for (let i = 0; i < 9; i++) o(c, i % 2 ? "#f2f2e8" : "#c0392b", x - 3 + i * 6, 23, 6, 8);
  for (let i = 0; i < 9; i++) o(c, i % 2 ? "#d8d8cc" : "#9a2a20", x - 3 + i * 6, 31, 6, 1);
  /* szyld SUPPORT */
  o(c, "#1b1424", x + 1, 8, 46, 14);
  o(c, "#2a2438", x + 2, 9, 44, 12);
  o(c, "#ffd84a", x + 3, 10, 42, 1);
  c.save();
  c.font = "bold 8px monospace";
  c.textAlign = "center";
  c.fillStyle = "#ffd84a";
  c.fillText("SUPPORT", x + 24, 19);
  c.restore();
  /* okienko */
  o(c, "#1b1424", x + 9, 38, 30, 17);
  o(c, "#0c0a14", x + 10, 39, 28, 15);
  o(c, "rgba(255,216,74,0.18)", x + 11, 40, 26, 6);
  o(c, "#d8c890", x + 7, 54, 34, 3);
  o(c, "#a89860", x + 7, 57, 34, 1);
  o(c, "#ffd84a", x + 22, 51, 4, 3);
  o(c, "#c0392b", x + 40, 32, 6, 4);
  o(c, "#1b1424", x + 41, 33, 4, 2);
  if (Math.floor(time * 2) % 2) o(c, "#ff5050", x + 42, 33, 2, 1);
  c.restore();
}
const prevZd = api.zoneDraw;
api.zoneDraw = function zoneDraw(c, t, a, r) {
  prevZd && prevZd(c, t, a, r);
  if (!a || a.id !== SEN) return;
  drawBooth(c, r);
  const s = t.sen;
  if (s && s.filip) drawFilip(c, s.filip, r);
  if (s && s.ball) {
    const k = s.ball.k,
      b = PATH(k),
      hop = Math.abs(Math.sin(k * Math.PI * 9)) * 6 * (1 - k * 0.5),
      rad = k > 0.9 ? 4 * (1 - (k - 0.9) * 8) : 4;
    o(c, "rgba(0,0,0,0.25)", b.x - 4, b.y + 4, 8, 2);
    c.fillStyle = "#f4f0e6";
    c.beginPath();
    c.arc(b.x, b.y - hop, Math.max(0.5, rad), 0, Math.PI * 2);
    c.fill();
    o(c, "#c0392b", b.x - 1, b.y - hop - 1, 3, 3);
  }
  for (const m of t.enemies || [])
    if (m.konsultant && m.alive) {
      o(c, "#1b1424", m.x - 6, m.y - 10, 12, 2);
      o(c, "#3a3a48", m.x - 6, m.y - 8, 2, 5);
      o(c, "#c0392b", m.x - 1, m.y + 1, 3, 5);
      o(c, "#1b1424", m.x - 6, m.y - 3, 4, 2);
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
