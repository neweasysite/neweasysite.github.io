// @ts-nocheck
/* v1.6.1: Zapiski: wszystkie ważne teksty z całej gry w pełnym brzmieniu, w osobnym oknie (nie w zakładkach menu).
   Źródła: kartki (api.townNotes, flaga nt:<id>), długie komunikaty z dymka (api.ne → api.zapisz) i tablice/obiekty
   „Sprawdź” (api.fh). Bez duplikatów: klucz = tekst bez cyfr, spacji i interpunkcji (np. „Oceny 1/3” i „2/3” to jeden wpis,
   zostaje najnowsze brzmienie). Zapis w e.f: zp:<klucz> = "kolejność|strefa|tekst", zpr:<klucz> = przeczytane.
   Okno: lista po lewej i przewijalny tekst po prawej, na wąskim ekranie lista nad tekstem. Otwierane przyciskiem
   z kartką obok mini-dziennika, przyciskiem w mini-dzienniku i z Menu → Dziennik (tryb gry „zapiski”, pauza). */
import { api } from "../runtime/api.js";

const norm = (s) => String(s || "").replace(/\u00A0/g, " ").replace(/\s+/g, " ").trim();
const keyOf = (s) => {
  let k = norm(s).toLowerCase().replace(/[0-9]+/g, "#").replace(/[^a-ząęółśżźćń#]/g, "");
  let h = 2166136261;
  for (let i = 0; i < k.length; i++) h = Math.imul(h ^ k.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
};
let noteKeys = null;
const isNoteText = (t) => {
  let N = api.townNotes || {};
  if (!noteKeys || noteKeys.n !== Object.keys(N).length) {
    noteKeys = new Set(Object.values(N).map((v) => keyOf(typeof v === "string" ? v : v && v.txt)));
    noteKeys.n = Object.keys(N).length;
  }
  return noteKeys.has(keyOf(t));
};
const nextN = (e) => (e.f.zpN = (e.f.zpN || 0) + 1);

/* zapisz tekst (pełne brzmienie); zwraca klucz albo null (pusty, kartka, już jest identyczny) */
api.zapisz = function zapisz(e, text, zone) {
  if (!e || !e.f || !text) return null;
  let t = norm(text);
  if (t.length < 40 || isNoteText(t)) return null;
  let k = "zp:" + keyOf(t),
    z = zone != null ? zone : e.zone,
    old = e.f[k];
  if (old) {
    let [n, oz, ot] = String(old).split("|");
    if (ot === t) return k;
    e.f[k] = n + "|" + z + "|" + t;
  } else e.f[k] = nextN(e) + "|" + z + "|" + t;
  e.dirty = !0;
  return k;
};
const titleOf = (t) => {
  let m = norm(t).match(/^(.{6,44}?)[:.!?„]/);
  return (m ? m[1] : norm(t).slice(0, 40)).replace(/[„”,;\s]+$/, "") + (m ? "" : "…");
};
const zname = (z) => (api.qe && api.qe[z] ? api.qe[z].name : "");
/* lista wpisów, najnowsze na górze */
api.zapiski = function zapiski(e) {
  if (!e || !e.f) return [];
  let out = [],
    N = api.townNotes || {};
  for (let id in N) {
    if (!e.f["nt:" + id]) continue;
    e.f["nto:" + id] || (e.f["nto:" + id] = nextN(e));
    let txt = typeof N[id] === "string" ? N[id] : N[id] && N[id].txt;
    out.push({ id: "nt:" + id, n: e.f["nto:" + id], title: api.noteTitle ? api.noteTitle(id, txt) : titleOf(txt), where: api.noteWhere ? api.noteWhere(id) : "", text: txt, isNew: !e.f["ntr:" + id], kind: id.indexOf("f_rys") === 0 ? "rys" : "kartka" });
  }
  for (let k in e.f) {
    if (k.indexOf("zp:") !== 0) continue;
    let v = String(e.f[k]),
      a = v.indexOf("|"),
      b = v.indexOf("|", a + 1),
      txt = v.slice(b + 1);
    out.push({ id: k, n: +v.slice(0, a) || 0, title: titleOf(txt), where: zname(+v.slice(a + 1, b)), text: txt, isNew: !e.f["zpr:" + k.slice(3)], kind: "info" });
  }
  return out.sort((p, q) => q.n - p.n);
};
api.zapiskiNew = (e) => api.zapiski(e).filter((q) => q.isNew).length;
api.zapiskiRead = function (e, id) {
  if (!e || !id) return;
  id.indexOf("nt:") === 0 ? (e.f["ntr:" + id.slice(3)] = !0) : (e.f["zpr:" + id.slice(3)] = !0);
  e.dirty = !0;
};

/* tablice, słupki, wnioski, ogłoszenia: tekst z okienka „Sprawdź” też trafia do Zapisków */
const prevFh = api.fh;
api.fh = function fh(e, t, n) {
  let r = prevFh(e, t, n);
  try {
    let v = api.objVerb && api.objVerb(t);
    if (r && r.lines && v === "Sprawdź" && String(t).indexOf("ogloszenia_") !== 0) {
      let txt = r.lines.map(norm).join(" ");
      txt.length >= 60 && api.zapisz(e, (api.Zn[t] ? api.Zn[t] + ": " : "") + txt);
    }
  } catch (x) {}
  return r;
};

/* ---------- okno ---------- */
api.zapSel = null;
api.zapiskiView = function zapiskiView(e, E, close, rerender) {
  const h = api.h,
    L = api.zapiski(e),
    narrow = typeof window !== "undefined" && (window.innerWidth < 700 || window.innerHeight > window.innerWidth);
  let sel = L.find((q) => q.id === api.zapSel) || L[0] || null;
  sel && sel.isNew && (api.zapiskiRead(e, sel.id), (sel.isNew = !1));
  const icon = (q) => (q.kind === "rys" ? "\u270E" : q.kind === "kartka" ? "\u25A4" : "\u2709");
  const item = (q) =>
    h.jsxs(
      "button",
      {
        type: "button",
        onClick: () => ((api.zapSel = q.id), rerender && rerender()),
        style: {
          display: "block", width: "100%", textAlign: "left", margin: 0, padding: "8px 10px", minHeight: 44, border: 0, cursor: "pointer",
          background: sel && q.id === sel.id ? E.panel2 : "transparent", color: E.text, borderBottom: `1px solid ${E.ink}`,
          fontFamily: "inherit", fontSize: 14, lineHeight: "18px", fontWeight: 400,
        },
        children: [
          h.jsx("span", { style: { color: q.kind === "rys" ? "#ff9a6a" : E.gold, marginRight: 6, fontWeight: 700 }, children: icon(q) }),
          q.title,
          q.isNew ? h.jsx("span", { style: { marginLeft: 6, background: E.gold, color: E.ink, fontSize: 10, fontWeight: 700, padding: "0 4px" }, children: "NOWA" }) : null,
          q.where ? h.jsx("div", { style: { fontSize: 12, color: E.dim, marginLeft: 20 }, children: q.where }) : null,
        ],
      },
      q.id,
    );
  const scroll = { overflowY: "auto", overscrollBehavior: "contain", WebkitOverflowScrolling: "touch", touchAction: "pan-y", minHeight: 0 };
  return h.jsx("div", {
    "aria-label": "Okno Zapisków", role: "dialog",
    style: { position: "fixed", inset: 0, zIndex: 30, display: "flex", padding: narrow || window.innerHeight < 520 ? 0 : 14, boxSizing: "border-box", background: "rgba(12,8,22,0.6)", pointerEvents: "auto", touchAction: "auto" },
    children: h.jsxs("div", {
      style: { flex: 1, display: "flex", flexDirection: "column", background: "rgba(32,21,46,0.98)", color: E.text, boxShadow: `0 0 0 2px ${E.ink}`, minHeight: 0, maxWidth: 1100, margin: "0 auto", width: "100%" },
      children: [
        h.jsxs("div", {
          style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, padding: "10px 12px", background: E.panel, flexShrink: 0 },
          children: [
            h.jsx("div", { style: { fontSize: 16, fontWeight: 700, color: E.gold, letterSpacing: "0.06em" }, children: "\u25A4 ZAPISKI \u00B7 " + L.length }),
            h.jsx("button", { type: "button", "aria-label": "Zamknij Zapiski", onClick: close, style: { margin: 0, minHeight: 44, minWidth: 44, padding: "4px 12px", fontSize: 14, fontFamily: "inherit", fontWeight: 700, textShadow: `1px 1px 0 ${E.ink}`, background: E.wood, color: E.text, border: 0, boxShadow: `0 0 0 2px ${E.ink}, inset 0 3px 0 ${E.woodL}, inset 0 -4px 0 ${E.woodD}` }, children: "Zamknij \u2715" }),
          ],
        }),
        L.length
          ? h.jsxs("div", {
              style: { flex: 1, display: "flex", flexDirection: narrow ? "column" : "row", minHeight: 0 },
              children: [
                h.jsx("div", { "aria-label": "Lista zapisków", style: { ...scroll, flex: narrow ? "0 0 auto" : "0 0 38%", maxHeight: narrow ? "38%" : "none", borderRight: narrow ? 0 : `2px solid ${E.ink}`, borderBottom: narrow ? `2px solid ${E.ink}` : 0, background: "#3a3344" }, children: L.map(item) }),
                h.jsxs("div", {
                  "aria-label": "Tekst zapiski",
                  style: { ...scroll, flex: "1 1 auto", padding: "12px 14px", background: "#20152e" },
                  children: [
                    h.jsx("div", { style: { fontSize: 15, fontWeight: 700, color: E.gold, marginBottom: 4 }, children: sel.title }),
                    sel.where ? h.jsx("div", { style: { fontSize: 12, color: E.dim, marginBottom: 8 }, children: sel.where }) : null,
                    h.jsx("div", { style: { fontSize: 16, lineHeight: "24px", whiteSpace: "pre-wrap", overflowWrap: "anywhere" }, children: api.nbsp ? api.nbsp(sel.text) : sel.text }),
                  ],
                }),
              ],
            })
          : h.jsx("div", { style: { padding: 16, fontSize: 14, color: E.dim }, children: "Jeszcze nic. Kartki, tablice i ważne komunikaty trafią tu w całości, gdy je przeczytasz." }),
      ],
    }),
  });
};
