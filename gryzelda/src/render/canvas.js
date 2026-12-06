// @ts-nocheck
/* Płótno, piksele i pomocnicze rysowanie.
   Nazwy wewnętrzne zostały po minifikacji — logika jest ta sama co w oryginalnej paczce. */
import { api } from "../runtime/api.js";

api.o = function o(e, t, n, i, a, r) {
  ((e.fillStyle = t), e.fillRect(Math.round(n), Math.round(i), a, r));
};

api.ot = function ot(e, t) {
  let n = parseInt(e.slice(1), 16),
    i = (n >> 16) & 255,
    a = (n >> 8) & 255,
    r = n & 255,
    s = (u) => api.vt(Math.round(t < 0 ? u * (1 + t) : u + (255 - u) * t), 0, 255);
  return "rgb(" + s(i) + "," + s(a) + "," + s(r) + ")";
};

api.Ue = function Ue(e, t, n, i, a = "#1b1424") {
  let r = api.Wa.get(e);
  if (r) return r;
  api.Wa.size > 700 && api.Wa.clear();
  let s = api.$n(t + 2, n + 2),
    u = api.Vn(s);
  (u.translate(1, 1), i(u));
  let f = api.$n(t + 2, n + 2),
    c = api.Vn(f);
  for (let [y, w] of [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ])
    c.drawImage(s, y, w);
  return (
    (c.globalCompositeOperation = "source-in"),
    (c.fillStyle = a),
    c.fillRect(0, 0, t + 2, n + 2),
    (c.globalCompositeOperation = "source-over"),
    c.drawImage(s, 0, 0),
    api.Wa.set(e, f),
    f
  );
};

api.dp = function dp(e, t) {
  let n = e + "#f",
    i = api.Wa.get(n);
  if (i) return i;
  let a = api.$n(t.width, t.height),
    r = api.Vn(a);
  return (
    r.drawImage(t, 0, 0),
    (r.globalCompositeOperation = "source-in"),
    (r.fillStyle = "#ffffff"),
    r.fillRect(0, 0, a.width, a.height),
    api.Wa.set(n, a),
    a
  );
};

api.$n = function $n(e, t) {
  let n = document.createElement("canvas");
  return ((n.width = e), (n.height = t), n);
};

api.Vn = function Vn(e) {
  let t = e.getContext("2d");
  return ((t.imageSmoothingEnabled = !1), t);
};

/* v1.6.1g: kamera może wyjechać za krawędź mapy o ok. 2 kafelki (max 3), tam gdzie stoi HUD,
   żeby wejścia i drzwi nie chowały się pod menu, eliksirami i sterowaniem. Małe mapy nadal są wyśrodkowane. */
api.CAM_PAD_TILES = 2;
api.CAM_PAD_TILES_MAX = 3;
api.camPad = function camPad(hudPx, zoom) {
  let T = api.T || 16,
    z = zoom > 0 ? zoom : 1,
    pad = Math.max(api.CAM_PAD_TILES * T, (hudPx || 0) / z);
  return Math.min(api.CAM_PAD_TILES_MAX * T, pad);
};
api.Eh = function Eh(e, t, n, i, a) {
  let top = api.camPad(api.zp || 34, a),
    bot = api.camPad(api.xi ? api.wp || 8 : 0, a),
    side = api.camPad(api.xi ? api.Lf || 0 : 0, a);
  /* z boku na dotyku zawsze min. 2 kafelki (joystick / atak); na górze zawsze (menu) */
  if (api.xi) side = Math.max(side, api.CAM_PAD_TILES * (api.T || 16));
  return { x0: n - side, x1: e - n + side, y0: i - top, y1: t - i + bot };
};

api.cn = function cn(e, t, n, i, a) {
  (api.o(e, "#1b1424", t - 1, n - 1, i + 2, a + 2),
    api.o(e, "rgba(28,22,44,0.88)", t, n, i, a),
    api.o(e, "#5a4a7a", t, n, i, 1),
    api.o(e, "#3a2e52", t, n + a - 1, i, 1));
};
