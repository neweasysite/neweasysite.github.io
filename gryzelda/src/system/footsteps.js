// @ts-nocheck
/* v1.5.6d: kroki przeciwników. Wcześniej „tupanie”, które słyszał gracz, to były rytmiczne puffy szumu radia
   (przyspieszały, gdy zbliżał się KAŻDY potwór, także latający). Radio szumi teraz ciągle (system/music.js),
   a prawdziwe kroki mają tylko potwory, które chodzą: cicho, z odległością (zasięg ~9 kratek), z limitem częstotliwości.
   Latające, pełzające, ślizgające się i nieruchome nie wydają kroków. */
import { api } from "../runtime/api.js";

/* sposób poruszania się każdego rodzaju przeciwnika (po skórce miasteczka, jeśli jest) */
export const MOVE = {
  /* chodzą: [rodzaj kroku, krok w pikselach] */
  zombie: "walk", mglak: "walk", charger: "walk", rejestr: "walk", shield: "walk", stamper: "walk",
  reklamator: "walk", ordynator: "walk", audit: "heavy", golem: "heavy", spider: "light", rat: "light", kundel: "light", phone: "light",
  /* latają albo unoszą się */
  bat: "fly", szarpak: "fly", spam: "fly", ticket: "fly", phantom: "fly", lich: "fly", morok: "fly",
  /* ślizgają się, pełzają albo stoją */
  slime: "none", gold: "none", king: "none", snake: "none", nest: "none", root: "none",
};
const STRIDE = { walk: 13, heavy: 16, light: 9 };
const GAIN = { walk: 0.55, heavy: 0.8, light: 0.35 };
const RANGE = 150;
api.enemyMove = function enemyMove(q, z) {
  let s = z && z.skins && z.skins[q.kind];
  return MOVE[s || q.kind] || "none";
};
api.footTick = function footTick(e, n) {
  if (!e || !e.enemies || !(n > 0)) return;
  let z = api.qe && api.qe[e.zone];
  e._stepCd = Math.max(0, (e._stepCd || 0) - n);
  let best = null;
  for (let q of e.enemies) {
    if (q.alive === !1 || !(q.hp > 0)) continue;
    let m = api.enemyMove(q, z);
    if (!STRIDE[m]) continue;
    if (q._fx == null) ((q._fx = q.x), (q._fy = q.y), (q._fd = 0));
    let d = Math.hypot(q.x - q._fx, q.y - q._fy);
    (q._fx = q.x), (q._fy = q.y);
    /* teleport/odrzut (duży skok) to nie kroki */
    if (d > 6) continue;
    q._fd = (q._fd || 0) + d;
    if (q._fd < STRIDE[m]) continue;
    q._fd = 0;
    let r = Math.hypot(q.x - e.px, q.y - e.py);
    if (r >= RANGE) continue;
    let g = GAIN[m] * Math.pow(1 - r / RANGE, 2);
    (!best || g > best.g) && (best = { g, m });
  }
  /* najwyżej jeden krok na 0,11 s ze wszystkich potworów razem; słychać najbliższy */
  if (best && e._stepCd <= 0 && best.g > 0.02) ((e._stepCd = 0.11), api.G(e, "estep:" + best.g.toFixed(2) + ":" + best.m));
};
const prevYh = api.yh;
api.yh = function yh(e, t, n) {
  let r = prevYh(e, t, n);
  try {
    e && e.mode !== "dead" && api.footTick(e, n);
  } catch (x) {}
  return r;
};
