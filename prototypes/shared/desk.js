// A sample Windows desktop that Desktop Studio arranges: before (icons as Windows leaves them) and after (smart groups,
// widgets, notch). Drawn once at a fixed size and scaled with one transform; only transforms and opacity animate.
import { el, watchSeen, GROUPS, IMG, nameOf, srcOf, onLang, T, isAr, line, time } from "./kit.js";
import { widget } from "./widgets.js";
import { notch } from "./notch.js";

const WIDE = {
  w0: 1440,  w: 1440, h: 810, cell: [84, 88], bar: 48,
  groups: { internet: [36, 76, 6], media: [322, 76, 6], work: [608, 76, 6], games: [36, 322, 9], utilities: [322, 322, 9], system: [608, 322, 3], documents: [608, 478, 6] },
  widgets: [["clock", { color: "#3d8bff" }, 912, 76, 248, 176], ["weather", { color: "#1fa3c4" }, 1172, 76, 248, 176], ["calendar", { color: "#a05ce0" }, 912, 264, 248, 264], ["usage", { color: "#2bb673" }, 1172, 264, 248, 264], ["mixer", { color: "#f07a32" }, 912, 540, 248, 176], ["clock", { color: "#e2a52f", face: "flip" }, 1172, 540, 248, 176]],
  strays: [[5, 1], [8, 4], [12, 2], [10, 6], [6, 6], [14, 5], [9, 0]], rows: 8, spot: [1010, 730],
};
const NARROW = {
  w0: 400,  w: 400, h: 716, cell: [60, 72], bar: 40,
  groups: { games: [8, 58, 6], internet: [204, 58, 6], media: [8, 250, 6], work: [204, 250, 6], documents: [8, 442, 3], system: [204, 442, 3] },
  widgets: [["clock", { color: "#3d8bff" }, 8, 562, 188, 104, [8, 62, 188, 130]], ["weather", { color: "#1fa3c4" }, 204, 562, 188, 104, [204, 62, 188, 130]], ["calendar", { color: "#a05ce0" }, 8, 562, 188, 104, [8, 200, 188, 190]], ["usage", { color: "#2bb673" }, 204, 562, 188, 104, [204, 200, 188, 190]]],
  strays: [[5, 1], [4, 4], [5, 7], [4, 8]], rows: 8, spot: [200, 610],
};
const START = { internet: ["web", "maps", "chat", "mail", "store"], media: ["photo", "vid", "music", "fonts"], work: ["cal", "term", "reports"], games: ["racing", "chess", "pinball", "puzzle", "cards"], utilities: ["calc", "backup", "pass", "meet"], system: ["thispc", "bin"], documents: ["budget", "ideas"] };
/** Icons a visitor can "install": the smart group that takes each is the one the app's own sorting picks. */
export const ARRIVALS = [["space", "games"], ["model", "media"], ["msgs", "internet"], ["notes", "documents"]];
const HEAD = 42, PAD = 10;

export function desk(host, { wall = "aurora", arranged = false, widgets = true, notchOn = true, taskbar = true, live = true, fixed = null, crop = null, fill = false } = {}) {
  host.classList.add("ds"); host.innerHTML = "";
  const cam = el("div", "ds-cam"); host.append(cam);
  const st = { on: arranged, wall, items: Object.fromEntries(Object.entries(START).map(([k, v]) => [k, [...v]])), loose: null, wideNow: null };
  let L = WIDE, icons = new Map(), boxes = new Map(), wids = [], isle = null, scale = 1;
  const say = el("p", "sr"); say.setAttribute("aria-live", "polite"); host.append(say);
  const mx = (x, w) => (isAr() ? L.w - x - w : x); // an Arabic Windows desktop runs from the right
  const put = (n, x, y, w, h) => { const X = mx(x, w ?? L.cell[0]); n.style.transform = `translate3d(${X}px,${y}px,0)`; if (w) { n.style.width = `${w}px`; n.style.height = `${h}px`; n.style.setProperty("--x", `${-X}px`); n.style.setProperty("--y", `${-y}px`); } };

  function build() {
    cam.innerHTML = ""; icons = new Map(); boxes = new Map(); wids = [];
    cam.classList.toggle("narrow", L.w0 === 400);
    cam.style.setProperty("--cw", `${L.cell[0]}px`); cam.style.setProperty("--ch", `${L.cell[1]}px`);
    cam.append(el("div", "ds-wall")); setWall(st.wall);
    for (const id of Object.keys(L.groups)) { const g = el("section", "ds-grp", `<h4>${line(GROUPS[id].i)}<span></span></h4>`); g.style.setProperty("--tint", GROUPS[id].c); g.dataset.g = id; boxes.set(id, g); cam.append(g); }
    if (widgets) for (const [k, o, x, y, w, h, solo] of L.widgets) { const n = widget(k, o); n.classList.add("ds-wg"); if (solo && !["clock", "weather"].includes(k)) n.classList.add("extra"); wids.push([n, x, y, w, h, solo]); cam.append(n); }
    let i = 0; for (const id of Object.keys(L.groups).flatMap((g) => st.items[g])) icon(id, i++);
    if (taskbar) cam.append(bar());
    if (notchOn) { const h = el("div", "ds-notch"); cam.append(h); isle = notch(h, { room: () => L.w - 40 }); }
    label(); place(false);
  }
  function sheet() {
    cam.style.width = `${L.w}px`; cam.style.height = `${L.h}px`;
    const bw = Math.max(L.w, (L.h * 16) / 9); cam.style.setProperty("--bw", `${bw}px`); cam.style.setProperty("--bo", `${(L.w - bw) / 2}px`); cam.style.setProperty("--bh", `${(bw * 9) / 16}px`);
  }
  function icon(id, i = 0) {
    const n = el("div", "ds-ico", `<img src="${srcOf(id)}" width="64" height="64" alt="" draggable="false"><small></small>`);
    n.dataset.id = id; n.style.setProperty("--d", `${(i * 47) % 23 * 14}ms`); icons.set(id, n); cam.append(n); return n;
  }
  function bar() {
    const b = el("div", "ds-bar", `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4cc2ff" d="M2 2h9.5v9.5H2zM12.5 2H22v9.5h-9.5zM2 12.5h9.5V22H2zM12.5 12.5H22V22h-9.5z"/></svg><img src="${srcOf("projects")}" width="64" height="64" alt=""><img src="${srcOf("maps")}" width="64" height="64" alt=""><img src="${srcOf("store")}" width="64" height="64" alt=""><time dir="ltr">${time()}</time>`);
    b.setAttribute("aria-hidden", "true"); return b;
  }
  function label() {
    icons.forEach((n, id) => { n.querySelector("small").textContent = nameOf(id); });
    boxes.forEach((g, id) => { g.querySelector("span").textContent = T(...GROUPS[id].n); });
  }
  // Before: columns from the edge, as Windows fills them, with gaps and strays. Always the same mess.
  function mess() {
    const ids = [...icons.keys()].map((id, i) => [id, (i * 7919 + 13) % 101]).sort((a, b) => a[1] - b[1]).map((x) => x[0]), out = {}; let k = 0;
    ids.forEach((id, i) => {
      if (i < L.strays.length) { const [c, r] = L.strays[i]; out[id] = [16 + (L.ox ?? 0) + c * L.cell[0], (L.y0 ?? 14) + r * L.cell[1]]; return; }
      if (k % 9 === 7) k++; // a gap
      out[id] = [16 + (L.ox ?? 0) + Math.floor(k / L.rows) * L.cell[0], (L.y0 ?? 14) + (k % L.rows) * L.cell[1]]; k++;
    });
    return out;
  }
  function frame(id) { const [x, y] = L.groups[id], n = st.items[id].length, r = Math.max(1, Math.ceil(n / 3)); return [x + (L.ox ?? 0), y, 3 * L.cell[0] + (L.w0 === 400 ? 8 : 20), HEAD + r * L.cell[1] + (L.w0 === 400 ? 4 : PAD)]; }
  function place(anim = true) {
    cam.classList.toggle("anim", anim); host.classList.toggle("on", st.on);
    const m = mess();
    boxes.forEach((g, id) => put(g, ...frame(id)));
    for (const id of boxes.keys()) st.items[id].forEach((a, i) => {
      const n = icons.get(a); if (!n) return;
      if (st.loose === a) put(n, ...L.spot);
      else if (st.on) { const [x, y] = frame(id); put(n, x + (L.w0 === 400 ? 4 : PAD) + (i % 3) * L.cell[0], y + HEAD + Math.floor(i / 3) * L.cell[1]); }
      else put(n, ...m[a]);
    });
    wids.forEach(([n, x, y, w, h, solo]) => { if (solo && host.dataset.focus === "widgets") put(n, solo[0] + (L.ox ?? 0), ...solo.slice(1)); else put(n, x + (L.dx ?? 0), y, w, h); });
  }
  function setWall(w) { st.wall = w; cam.style.setProperty("--wall", `url("${IMG}wall-${w}.webp")`); cam.style.setProperty("--blur", `url("${IMG}wall-${w}-b.webp")`); }
  function size() {
    const w = host.clientWidth, h = host.clientHeight; if (!w) return;
    const narrow = fixed ? fixed === "narrow" : w < 640 || (fill && w < h * 0.95), /* a tall window: the phone layout */ base = narrow ? NARROW : WIDE, first = st.wideNow === !narrow;
    if (fill) { // the desktop takes the shape of the window: groups from one side, widgets from the other
      scale = Math.min(w / base.w, h / (narrow ? 700 : 786)); const ox = narrow ? (w / scale - base.w) / 2 : 0;
      L = { ...base, w: w / scale, h: h / scale, ox, dx: narrow ? ox : w / scale - base.w, spot: narrow ? [170 + ox, 480] : [920, h / scale - 160], strays: narrow ? [[5, 1], [5, 4]] : [[4, 0], [5, 2], [4, 3], [5, 6], [4, 5]], rows: narrow ? 5 : 7, y0: narrow ? 14 : 72 };
    } else { L = crop && !narrow ? { ...base, spot: [crop[0] + 400, crop[1] + crop[3] - 102] } : base; scale = w / (crop && !narrow ? crop[2] : L.w); }
    if (!first) { st.wideNow = !narrow; host.classList.toggle("ds-n", narrow); host.classList.toggle("cropped", !!crop && !narrow); build(); }
    sheet(); if (first) place(false);
    host.style.setProperty("--s", scale);
    if (crop && !narrow) { host.style.aspectRatio = `${crop[2]}/${crop[3]}`; host.style.setProperty("--tx", `${-mx(crop[0], crop[2]) * scale}px`); host.style.setProperty("--ty", `${-crop[1] * scale}px`); }
    else if (crop) { host.style.aspectRatio = ""; host.style.setProperty("--tx", "0px"); host.style.setProperty("--ty", "0px"); }
  }
  host.classList.toggle("ds-n", fixed ? fixed === "narrow" : host.clientWidth < 640);
  new ResizeObserver(size).observe(host); size();
  onLang(() => { label(); place(false); size(); cam.querySelectorAll(".ds-bar").forEach((b) => b.replaceWith(bar())); });

  let tick = 0; watchSeen(host, (v) => { clearInterval(tick); const f = () => cam.querySelectorAll(".ds-bar time").forEach((n) => { n.textContent = time(); }); if (v) { f(); tick = setInterval(f, 10000); } });

  /* ---------- drag an icon to another group ---------- */
  let d = null;
  const at = (e) => { const r = cam.getBoundingClientRect(), k = r.width / L.w; return [(e.clientX - r.left) / k, (e.clientY - r.top) / k]; };
  const under = ([x, y]) => [...boxes.keys()].find((id) => { const [gx, gy, w, h] = frame(id), X = mx(gx, w); return x > X && x < X + w && y > gy && y < gy + h; });
  if (live) cam.addEventListener("pointerdown", (e) => {
    const n = e.target.closest(".ds-ico"); if (!n || !st.on || e.button || (e.pointerType !== "mouse" && !host.dataset.touchdrag)) return;
    d = { n, id: n.dataset.id, p: at(e), moved: false }; n.setPointerCapture(e.pointerId); e.preventDefault();
  });
  cam.addEventListener("pointermove", (e) => {
    if (!d) return; const p = at(e); if (!d.moved && Math.hypot(p[0] - d.p[0], p[1] - d.p[1]) < 5) return;
    if (!d.moved) { d.moved = true; d.n.classList.add("held"); }
    d.n.style.transform = `translate3d(${p[0] - L.cell[0] / 2}px,${p[1] - 34}px,0) scale(1.08)`;
    const u = under(p); boxes.forEach((g, id) => g.classList.toggle("hot", id === u));
  });
  const drop = (e) => {
    if (!d) return; const { id, n, moved } = d; d = null; n.classList.remove("held"); boxes.forEach((g) => g.classList.remove("hot")); if (!moved) return;
    const to = under(at(e)), from = [...boxes.keys()].find((g) => st.items[g].includes(id));
    if (to && to !== from && st.items[to].length < L.groups[to][2]) { st.items[from] = st.items[from].filter((x) => x !== id); st.items[to].push(id); say.textContent = T(`${nameOf(id)} moved to ${GROUPS[to].n[0]}`, `نُقل ${nameOf(id)} إلى ${GROUPS[to].n[1]}`); }
    place();
  };
  cam.addEventListener("pointerup", drop); cam.addEventListener("pointercancel", drop);

  let wait = 0;
  return {
    host, focus(f) { host.dataset.focus = f; place(); }, get on() { return st.on; }, get notch() { return isle; }, get scale() { return scale; }, wall: setWall,
    arrange(on, anim = true) { if (st.on === on) return; clearTimeout(wait); st.loose = null; st.on = on; place(anim); if (!on) isle?.rest("music"); },
    /** A new shortcut appears loose on the desktop, then its smart group takes it. Returns that group's id. */
    add(id, auto = true) {
      const to = ARRIVALS.find((a) => a[0] === id)[1]; if (!boxes.has(to)) return to;
      if (!st.on) { st.on = true; place(); }
      if (icons.has(id)) { icons.get(id).remove(); icons.delete(id); for (const g of Object.keys(st.items)) st.items[g] = st.items[g].filter((x) => x !== id); place(); }
      if (st.items[to].length >= L.groups[to][2]) return to;
      clearTimeout(wait); st.items[to].push(id); st.loose = id;
      const n = icon(id); label(); cam.classList.remove("anim"); put(n, ...L.spot); n.classList.add("new"); n.style.setProperty("--d", "0ms");
      if (!auto) { say.textContent = T(`${nameOf(id)} stays unsorted`, `بقي ${nameOf(id)} غير مصنّف`); setTimeout(() => n.classList.remove("new"), 1500); return null; }
      wait = setTimeout(() => {
        st.loose = null; place(); boxes.get(to).classList.add("took"); say.textContent = T(`${nameOf(id)} was sorted into ${GROUPS[to].n[0]}`, `صُنّف ${nameOf(id)} ضمن ${GROUPS[to].n[1]}`);
        setTimeout(() => { n.classList.remove("new"); boxes.get(to)?.classList.remove("took"); }, 1500);
      }, 950);
      return to;
    },
  };
}
