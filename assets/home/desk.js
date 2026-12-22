// The Windows desktop of the home page: before (icons as Windows leaves them) and after (Smart Groups, widgets, Notch).
// It fills its box: groups run from one side, widgets from the other. Everything is laid out in virtual pixels and
// scaled by one transform; only transform and opacity animate, and only while something is being arranged.
import { el, watchSeen, GROUPS, IMG, nameOf, srcOf, isApp, onLang, T, isAr, line, time, day } from "./kit.js";
import { widget } from "./widgets.js";
import { notch } from "./notch.js";

const HEAD = 38, GAP = 14;
/** The page puts the text under the desktop here (same rule in home.css): the desktop then uses its compact layout. */
const stacked = matchMedia("(max-width:639px),(max-aspect-ratio:19/20)");
const WIDE = {
  narrow: false, w: 1440, min: 786, cell: [84, 88], pad: 10, bar: 48, top: 66, rows: 7, from: [16, 72],
  cols: [[36, ["internet", "games"]], [322, ["media", "utilities"]], [608, ["work", "system", "documents"]]],
  strays: [[4, 0], [5, 2], [4, 3], [5, 5], [4, 6]], spot: [420, 610],
  widgets: [["clock", 912, 66, 176], ["calendar", 912, 254, 264], ["mixer", 912, 530, 176], ["weather", 1172, 66, 176], ["usage", 1172, 254, 264], ["folder", 1172, 530, 176]], ww: 248,
};
const NARROW = {
  narrow: true, w: 400, min: 446, cell: [60, 63], pad: 4, bar: 38, top: 42, rows: 5, from: [16, 10],
  cols: [[8, ["games", "media"]], [204, ["internet", "work"]]],
  strays: [[5, 1], [4, 3], [5, 4]], spot: [170, 340],
  widgets: [["clock", 8, 42, 150], ["calendar", 8, 200, 196], ["weather", 204, 42, 150], ["usage", 204, 200, 196]], ww: 188,
};
const START = {
  internet: ["web", "maps", "chat", "mail", "store"], media: ["photo", "vid", "music", "fonts"], work: ["cal", "term", "reports"], games: ["racing", "chess", "pinball", "cards"],
  utilities: ["calc", "backup", "pass", "meet"], system: ["thispc", "bin"], documents: ["budget", "ideas"],
};
/** Icons a visitor can add, and the group the app's own sorting picks for each. */
export const ARRIVALS = [["space", "games"], ["model", "media"], ["msgs", "internet"], ["notes", "documents"]];
const copy = () => Object.fromEntries(Object.entries(START).map(([k, v]) => [k, [...v]]));
/** Always the same mess, whatever order the icons are in. */
const jumble = (id) => { let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 9973; return h; };
const PINNED = { false: ["explorer", "maps", "msstore", "web", "chat", "store"], true: ["explorer", "maps", "msstore", "web"] }, RUNNING = { explorer: 2, web: 1, chat: 1 };
const TRAY = {
  up: "M6 15l6-6 6 6", wifi: "M3 9.5a13 13 0 0 1 18 0M6.2 13a8.5 8.5 0 0 1 11.6 0M9.3 16.5a4 4 0 0 1 5.4 0M12 19.5h.01", bell: "M6 17V11a6 6 0 0 1 12 0v6l1.5 1.5h-15zM10 21h4",
  sound: "M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11", mute: "M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.8l4.5 4.5M20.5 9.8 16 14.3", find: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16.2 16.2 21 21",
};

export function desk(host, { onChange = () => {} } = {}) {
  host.classList.add("ds");
  const cam = el("div", "ds-cam"), say = el("p", "sr"); say.setAttribute("aria-live", "polite"); host.append(cam, say);
  const st = { on: false, focus: "mess", items: copy(), loose: null, sel: null, wall: null, look: { clock: { face: "digital" }, calendar: { hijri: false } } };
  let L = null, icons = new Map(), boxes = new Map(), wids = [], isle = null, frames = {}, settle = 0, wait = 0;
  const ids = () => L.cols.flatMap((c) => c[1]);
  const mx = (x, w) => (isAr() ? L.W - x - w : x); // an Arabic Windows desktop runs from the right
  function put(n, x, y, w, h) {
    const X = mx(x, w ?? L.cell[0]); n.style.transform = `translate3d(${X}px,${y}px,0)`;
    if (w) { n.style.width = `${w}px`; n.style.height = `${h}px`; n.style.setProperty("--x", `${-X}px`); n.style.setProperty("--y", `${-y}px`); }
  }
  /* ---------- building ---------- */
  function build() {
    clearTimeout(wait); d = null; st.loose = st.sel = null;
    cam.replaceChildren(el("div", "ds-wall")); icons = new Map(); boxes = new Map(); wids = [];
    cam.classList.toggle("narrow", L.narrow); cam.style.setProperty("--cw", `${L.cell[0]}px`); cam.style.setProperty("--ch", `${L.cell[1]}px`);
    for (const id of ids()) { const g = el("div", "ds-grp glass", `<h4>${line(GROUPS[id].i)}<span></span></h4>`); g.dataset.g = id; boxes.set(id, g); cam.append(g); }
    for (const [k, x, y, h] of L.widgets) { const n = widget(k, st.look[k]); n.classList.add("ds-wg", "glass"); wids.push([n, x, y, h, k]); cam.append(n); }
    for (const id of ids()) st.items[id].forEach(icon);
    cam.append(el("div", "ds-bar"));
    const h = el("div", "ds-notch"); cam.append(h); isle = notch(h, { mode: isle?.modeNow ?? "notch", room: () => L.W - 36, onVolume: tray });
  }
  function icon(id) {
    const n = el("div", `ds-ico${isApp(id) ? " lnk" : ""}`, `<i><img src="${srcOf(id)}" width="96" height="96" alt="" draggable="false" decoding="async"></i><small></small>`);
    n.dataset.id = id; n.style.setProperty("--d", `${(jumble(id) % 12) * 22}ms`); n.lastChild.textContent = nameOf(id); icons.set(id, n); cam.append(n); return n;
  }
  function tray(v) { const s = cam.querySelector(".tb-sound"); if (s) s.innerHTML = line(v ? TRAY.sound : TRAY.mute); }
  function bar() {
    const b = cam.querySelector(".ds-bar"), start = `<span class="tb"><svg viewBox="0 0 24 24"><path fill="#4cc2ff" d="M2.5 2.5h9v9h-9zM12.5 2.5h9v9h-9zM2.5 12.5h9v9h-9zM12.5 12.5h9v9h-9z"/></svg></span>`;
    b.setAttribute("aria-hidden", "true"); b.dir = isAr() ? "rtl" : "ltr";
    b.innerHTML = `<div class="tb-mid">${start}${L.narrow ? "" : `<span class="tb-find">${line(TRAY.find)}${T("Search", "بحث")}</span>`}${PINNED[L.narrow].map((a) => `<span class="tb${RUNNING[a] ? ` run${RUNNING[a]}` : ""}"><img src="${IMG}icons/${a}.webp" width="96" height="96" alt=""></span>`).join("")}</div>
      <div class="tb-tray">${L.narrow ? "" : `${line(TRAY.up)}<span>${T("ENG", "ع")}</span>`}<span class="tb-net">${line(TRAY.wifi)}<span class="tb-sound">${line(TRAY.sound)}</span></span><time dir="ltr"></time>${L.narrow ? "" : line(TRAY.bell)}</div>`;
    clock(); tray(isle?.volume ?? 1);
  }
  function clock() {
    const t = cam.querySelector(".ds-bar time"); if (!t) return; const d = new Date();
    const v = `${time(d)}|${isAr() ? `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}` : `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`}`;
    if (t.dataset.v !== v) { t.dataset.v = v; const [a, b] = v.split("|"); t.innerHTML = L.narrow ? a : `${a}<br>${b}`; }
  }
  /* ---------- where everything goes ---------- */
  function flow(items = st.items) {
    const out = {}, w = 3 * L.cell[0] + 2 * L.pad;
    let fits = true;
    for (const [x, list] of L.cols) {
      let y = L.top;
      for (const id of list) { const h = HEAD + Math.max(1, Math.ceil(items[id].length / 3)) * L.cell[1] + L.pad; out[id] = [x + L.ox, y, w, h]; y += h + (L.narrow ? 8 : GAP); }
      if (y > L.H - L.bar) fits = false;
    }
    return { out, fits };
  }
  function mess() {
    const all = ids().flatMap((g) => st.items[g]).sort((a, b) => jumble(a) - jumble(b)), out = {}; let k = 0;
    all.forEach((id, i) => {
      let c, r; if (i < L.strays.length) [c, r] = L.strays[i]; else { if (k % 9 === 7) k++; c = Math.floor(k / L.rows); r = k % L.rows; k++; }
      out[id] = [L.from[0] + L.ox + c * L.cell[0], L.from[1] + r * L.cell[1]];
    });
    return out;
  }
  /** Puts everything in its place. Without `anim` it is there at once: a new size or language never plays an animation
   *  over positions that no longer exist. */
  function place(anim = false) {
    clearTimeout(settle); cam.classList.toggle("anim", anim); if (anim) settle = setTimeout(() => cam.classList.remove("anim"), 1200);
    host.classList.toggle("on", st.on); frames = flow().out; const m = st.on ? null : mess();
    for (const [id, g] of boxes) {
      const [x, y, w, h] = frames[id]; put(g, x, y, w, h);
      st.items[id].forEach((a, i) => {
        const n = icons.get(a); if (!n) return;
        if (st.loose === a) put(n, L.spot[0] + L.ox, L.spot[1]);
        else if (st.on) put(n, x + L.pad + (i % 3) * L.cell[0], y + HEAD + Math.floor(i / 3) * L.cell[1] + 2);
        else put(n, ...m[a]);
      });
    }
    for (const [n, x, y, h] of wids) put(n, x + (L.narrow ? L.ox : L.W - L.w), y, L.ww, h);
  }
  function size() {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    const base = w < 640 || stacked.matches ? NARROW : WIDE, s = Math.min(w / base.w, h / base.min), fresh = L?.narrow !== base.narrow;
    L = { ...base, W: w / s, H: h / s, ox: base.narrow ? (w / s - base.w) / 2 : 0 };
    host.classList.toggle("phone", L.narrow); host.style.setProperty("--s", s); cam.style.width = `${L.W}px`; cam.style.height = `${L.H}px`;
    const bw = Math.max(L.W, (L.H * 16) / 9); cam.style.setProperty("--bw", `${bw}px`); cam.style.setProperty("--bh", `${(bw * 9) / 16}px`); cam.style.setProperty("--bo", `${(L.W - bw) / 2}px`); cam.style.setProperty("--by", `${L.H - (bw * 9) / 16}px`);
    if (fresh) { build(); bar(); }
    place(); isle.redraw(); if (fresh) onChange();
  }
  /* ---------- dragging, or tapping an icon and then a group ---------- */
  let d = null;
  const at = (e) => { const r = cam.getBoundingClientRect(), k = r.width / L.W; return [(e.clientX - r.left) / k, (e.clientY - r.top) / k]; };
  const under = ([x, y]) => [...boxes.keys()].find((id) => { const [gx, gy, w, h] = frames[id], X = mx(gx, w); return x > X && x < X + w && y > gy && y < gy + h; });
  const onNotch = ([x, y]) => y < 60 && Math.abs(x - L.W / 2) < 200;
  const home = (id) => [...boxes.keys()].find((g) => st.items[g].includes(id));
  const select = (id) => { icons.get(st.sel)?.classList.remove("sel"); st.sel = id; icons.get(id)?.classList.add("sel"); };
  function move(id, to) {
    const from = home(id); if (!to || to === from) { place(true); return; }
    const next = { ...st.items, [from]: st.items[from].filter((x) => x !== id), [to]: [...st.items[to], id] };
    if (flow(next).fits) { st.items = next; say.textContent = T(`${nameOf(id)} moved to ${GROUPS[to].n[0]}`, `نُقل ${nameOf(id)} إلى ${GROUPS[to].n[1]}`); }
    place(true);
  }
  cam.addEventListener("pointerdown", (e) => {
    const n = e.target.closest(".ds-ico"); if (!n || !st.on || e.button || e.pointerType !== "mouse" || st.loose) return;
    d = { n, id: n.dataset.id, p: at(e), moved: false }; n.setPointerCapture(e.pointerId); e.preventDefault();
  });
  cam.addEventListener("pointermove", (e) => {
    if (!d) return; const p = at(e); if (!d.moved && Math.hypot(p[0] - d.p[0], p[1] - d.p[1]) < 5) return;
    if (!d.moved) { d.moved = true; select(null); d.n.classList.add("held"); }
    d.n.style.transform = `translate3d(${p[0] - L.cell[0] / 2}px,${p[1] - 32}px,0)`;
    const u = under(p); if (u !== d.hot) { boxes.get(d.hot)?.classList.remove("hot"); boxes.get(u)?.classList.add("hot"); d.hot = u; }
    if (onNotch(p) !== !!d.shelf) { d.shelf = onNotch(p); isle.near(d.shelf); }
  });
  const drop = (e) => {
    if (!d) return; const { id, n, moved, hot, shelf } = d; d = null; n.classList.remove("held"); boxes.get(hot)?.classList.remove("hot");
    if (!moved) { select(st.sel === id ? null : id); return; }
    if (shelf) isle.keep(id);
    if (e.type === "pointercancel" || shelf) place(true); else move(id, under(at(e)));
  };
  cam.addEventListener("pointerup", drop); cam.addEventListener("pointercancel", drop);
  cam.addEventListener("click", (e) => {
    if (!st.on || st.loose || e.target.closest(".nx,.wg")) return;
    const n = e.target.closest(".ds-ico"), g = under(at(e));
    if (st.sel && g && g !== home(st.sel) && !(n && n.dataset.id === st.sel)) { const id = st.sel; select(null); move(id, g); }
    else if (e.pointerType !== "mouse") select(n && n.dataset.id !== st.sel ? n.dataset.id : null); // the mouse already chose on release
    else if (!n) select(null);
  });

  new ResizeObserver(size).observe(host); size();
  onLang(() => { d = null; icons.forEach((n, id) => { n.classList.remove("held"); n.lastChild.textContent = nameOf(id); }); names(); bar(); place(); });
  function names() { boxes.forEach((g, id) => { g.querySelector("span").textContent = T(...GROUPS[id].n); }); }
  names(); const rebuilt = onChange; onChange = () => { names(); rebuilt(); };
  let tick = 0; watchSeen(host, (v) => { clearInterval(tick); host.classList.toggle("off", !v); if (v) { clock(); tick = setInterval(clock, 5000); } });

  return {
    get notch() { return isle; }, get narrow() { return L.narrow; }, has: (g) => boxes.has(g),
    /** What the page is talking about: mess, groups, widgets, notch or wall. The rest steps aside. */
    show(f) {
      if (st.focus === f) return; st.focus = f; host.dataset.focus = f; clearTimeout(wait); st.loose = null; select(null);
      const on = f !== "mess", turn = on !== st.on;
      if (!on) { for (const [id] of ARRIVALS) { icons.get(id)?.remove(); icons.delete(id); for (const g in st.items) st.items[g] = st.items[g].filter((x) => x !== id); } }
      st.on = on; place(turn);
    },
    look(kind, o) { Object.assign(st.look[kind], o); wids.filter((w) => w[4] === kind).forEach((w) => w[0].set(st.look[kind])); },
    wall(w) { cam.style.setProperty("--wall", w ? `url("${IMG}walls/${w}.webp")` : ""); cam.style.setProperty("--blur", w ? `url("${IMG}walls/${w}-b.webp")` : ""); },
    /** A new shortcut appears loose on the desktop, then its Smart Group takes it. */
    add(id, done) {
      const to = ARRIVALS.find((a) => a[0] === id)[1]; if (!boxes.has(to) || !st.on || home(id) || st.loose) return false;
      select(null); st.items[to] = [...st.items[to], id]; st.loose = id; const n = icon(id); n.classList.add("new"); place();
      wait = setTimeout(() => {
        st.loose = null; place(true); boxes.get(to).classList.add("took"); say.textContent = T(`${nameOf(id)} was sorted into ${GROUPS[to].n[0]}`, `صُنّف ${nameOf(id)} ضمن ${GROUPS[to].n[1]}`); done(to);
        setTimeout(() => { n.classList.remove("new"); boxes.get(to)?.classList.remove("took"); }, 1400);
      }, 800);
      return true;
    },
  };
}
