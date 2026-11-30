// v1.5.6g: pchanie kamieni jak w Sokobanie — gracz nie ślizga się po kamieniu (także przy dolnej krawędzi muru),
// kamień rusza się dokładnie o jedno pole, zablokowany nie rusza się wcale, a cios mieczem go nie przesuwa.
globalThis.window = globalThis;
globalThis.document = { createElement: () => ({ getContext: () => null, style: {} }), addEventListener() {}, querySelector() { return null; } };
globalThis.localStorage = { getItem() { return null; }, setItem() {}, removeItem() {} };
import { readFileSync } from "fs";
const base = new URL("../", import.meta.url).pathname;
const mods = readFileSync(base + "main.js", "utf8").split("\n").map((l) => (l.match(/^import "\.\/(.+\.js)";/) || [])[1]).filter(Boolean);
const { api } = await import(base + "runtime/api.js");
for (const m of mods) { try { await import(base + m); } catch (x) {} }
api.initData();
const T = api.T;
let ok = 0, bad = 0;
const t = (name, c) => (c ? ok++ : bad++, console.log((c ? "OK  " : "BŁĄD") + " " + name));
const e = api.Np({ cls: Object.keys(api.et)[0], name: "Test", body: "#f00", head: "#fc9", hair: "#000", style: 0 });
const Z = 44;
api.Ks(e, Z, api.Y(6), api.Y(6));
const wall = (x, y) => api.Qo(e, api.Pe(e, Z, x, y));
// szukamy pola tuż pod murem: (x,y) wolne, (x,y-1) mur, gracz z lewej (x-1,y) wolne, cel (x+1,y) wolny
let spot = null, stuck = null;
const zw = api.qe[Z].w, zh = api.qe[Z].h;
for (let y = 1; y < zh - 1 && !spot; y++) for (let x = 2; x < zw - 2; x++)
  if (!wall(x, y) && wall(x, y - 1) && !wall(x - 1, y) && !wall(x + 1, y) && !wall(x - 1, y - 1) && !api.Ef(e, x, y) && !api.Ef(e, x + 1, y) && !api.Ef(e, x - 1, y)) { spot = [x, y]; break; }
for (let y = 1; y < zh - 1 && !stuck; y++) for (let x = 2; x < zw - 1; x++)
  if (!wall(x, y) && wall(x + 1, y) && !wall(x - 1, y) && !api.Ef(e, x, y) && !api.Ef(e, x - 1, y)) { stuck = [x, y]; break; }
const run = (secs, inp) => { for (let i = 0; i < secs * 60; i++) { e.hp = 999; api.yh(e, inp, 1 / 60); } };
const clear = () => { e.enemies = []; e.eshots = []; e.np = {}; };
t("znaleziono pole przy dolnej krawędzi muru", !!spot);
if (spot) {
  const [x, y] = spot;
  for (const jy of [-0.45, 0.45, -0.7]) {
    api.Ks(e, Z, api.Y(x - 1), api.Y(y)); clear();
    e.blocks = [{ tx: x, ty: y }];
    e.py += jy < 0 ? -3 : 3; // stoi lekko krzywo
    const b = e.blocks[0];
    let rows = new Set(), firstMove = null, steps = 0;
    for (let i = 0; i < 90; i++) {
      e.hp = 999; api.yh(e, { jx: 0.9, jy, u: 0, d: 0, l: 0, r: 0 }, 1 / 60);
      rows.add(Math.floor(e.py / T));
      if (firstMove == null && b.tx !== x) firstMove = b.tx, steps = i;
    }
    t(`skos jy=${jy}: gracz nie zjeżdża z rzędu kamienia (rzędy ${[...rows].join(",")})`, rows.size === 1 && rows.has(y));
    t(`skos jy=${jy}: kamień przesunięty dokładnie o 1 pole przy pierwszym pchnięciu`, firstMove === x + 1);
    t(`skos jy=${jy}: kamień w tym samym rzędzie`, b.ty === y);
  }
}
t("znaleziono pole z murem za kamieniem", !!stuck);
if (stuck) {
  const [x, y] = stuck;
  api.Ks(e, Z, api.Y(x - 1), api.Y(y)); clear();
  e.blocks = [{ tx: x, ty: y }];
  const x0 = e.px, y0 = e.py;
  let maxDy = 0;
  for (let i = 0; i < 120; i++) { e.hp = 999; api.yh(e, { jx: 0.85, jy: -0.5, u: 0, d: 0, l: 0, r: 0 }, 1 / 60); maxDy = Math.max(maxDy, Math.abs(e.py - y0)); }
  t("zablokowany kamień stoi", e.blocks[0].tx === x && e.blocks[0].ty === y);
  t(`gracz nie ślizga się wokół zablokowanego kamienia (odchył ${maxDy.toFixed(1)} px)`, maxDy <= 4 && Math.floor(e.py / T) === y);
  // cios mieczem w kamień
  for (let i = 0; i < 60; i++) { e.hp = 999; api.yh(e, { atk: i % 10 === 0, jx: 0, jy: 0, u: 0, d: 0, l: 0, r: 0 }, 1 / 60); }
  t("cios mieczem nie przesuwa kamienia", e.blocks[0].tx === x && e.blocks[0].ty === y);
}
console.log(`\n${ok}/${ok + bad} OK`);
process.exit(bad ? 1 : 0);
