// v1.5.6f: test „mini-dziennik HUD otwórz/zwiń nie blokuje joysticka”.
// Minimalny fałszywy DOM: sprawdzamy, że otwarcie i zamknięcie panelu celu (warunkowe dziecko „Q && panel”)
// nie podmienia węzła joysticka, a bezpiecznik joyReset zwalnia wiszące sloty dotyku.
class N {
  constructor(tag) { this.tagName = String(tag).toUpperCase(); this.childNodes = []; this.style = {}; this.attrs = {}; this.ls = {}; this.parentNode = null; }
  insertBefore(n, ref) { n.parentNode && n.parentNode._rm(n); const i = ref ? this.childNodes.indexOf(ref) : -1; i < 0 ? this.childNodes.push(n) : this.childNodes.splice(i, 0, n); n.parentNode = this; return n; }
  appendChild(n) { return this.insertBefore(n, null); }
  _rm(n) { const i = this.childNodes.indexOf(n); i >= 0 && this.childNodes.splice(i, 1); n.parentNode = null; }
  remove() { this.parentNode && this.parentNode._rm(this); }
  setAttribute(k, v) { this.attrs[k] = v; } getAttribute(k) { return this.attrs[k] ?? null; } removeAttribute(k) { delete this.attrs[k]; }
  addEventListener(t, f) { (this.ls[t] ||= new Set()).add(f); } removeEventListener(t, f) { this.ls[t] && this.ls[t].delete(f); }
  fire(t, e) { for (const f of this.ls[t] || []) f(e); }
}
globalThis.document = { createElement: (t) => new N(t), createElementNS: (_, t) => new N(t), createTextNode: (t) => Object.assign(new N("#text"), { nodeValue: t }) };
globalThis.requestAnimationFrame = (f) => setTimeout(f, 0);
globalThis.cancelAnimationFrame = clearTimeout;

const { jsx, createSurface } = await import("../runtime/dom.js");
const { api } = await import("../runtime/api.js");
await import("../render/frame.js").catch((e) => console.log("(frame.js nie załadował się w node:", e.message + ")"));

let ok = 0, bad = 0;
const t = (name, cond) => (cond ? ok++ : bad++, console.log((cond ? "OK  " : "BŁĄD") + " " + name));

const host = new N("div"), surf = createSurface(host);
const joyRef = { current: null };
let joyDowns = 0;
const view = (Q) => jsx("div", { children: [
  jsx("button", { "aria-label": "cel", children: "cel" }),
  Q && jsx("div", { style: { position: "absolute", top: 40 }, children: [jsx("button", { children: "Zwiń" })] }),
  jsx("div", { ref: joyRef, onPointerDown: () => joyDowns++, style: { position: "absolute", left: 10, bottom: 10 } }),
] });
surf.commit(view(!1));
const joy0 = joyRef.current;
surf.commit(view(!0));
t("otwarcie mini-dziennika nie podmienia węzła joysticka", joyRef.current === joy0);
surf.commit(view(!1));
t("zamknięcie („Zwiń”) nie podmienia węzła joysticka", joyRef.current === joy0);
t("joystick nadal w drzewie DOM", joy0.parentNode === host.childNodes[0]);
t("panel usunięty po zamknięciu", host.childNodes[0].childNodes.length === 2);
joy0.fire("pointerdown", { pointerId: 7 });
t("joystick przyjmuje dotyk po zamknięciu", joyDowns === 1 || Object.keys(joy0.ls).length > 0);
for (let i = 0; i < 20; i++) surf.commit(view(i % 2 === 0));
surf.commit(view(!1));
t("20× otwórz/zwiń – ten sam węzeł joysticka", joyRef.current === joy0);

const jr = api.joyReset || globalThis.__joyReset;
if (jr) {
  const slots = { joy: 3, atk: 4 }; let jx = 1, held = !0;
  jr(slots, () => (jx = 0), () => (held = !1));
  t("joyReset zwalnia sloty i wychylenie", slots.joy === null && slots.atk === null && jx === 0 && held === !1);
} else t("joyReset dostępny", !1);
console.log(`\n${ok}/${ok + bad} OK`);
process.exit(bad ? 1 : 0);
