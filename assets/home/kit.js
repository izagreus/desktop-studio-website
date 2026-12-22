// Language, sample desktop contents and small helpers for the home page.
export const root = document.documentElement;
export const isAr = () => root.lang === "ar";
export const T = (en, ar) => (isAr() ? ar : en);
export const onLang = (fn) => addEventListener("langchange", fn);
export const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
export const IMG = new URL("./", import.meta.url).href;

/** Calls fn(true/false) as the node enters or leaves the view, so nothing runs off screen. */
export function watchSeen(node, fn, margin = "60px") {
  new IntersectionObserver((es) => fn(es.at(-1).isIntersecting), { rootMargin: margin }).observe(node);
}
export const time = (d = new Date()) => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
const formats = new Map();
/** One formatter per language and shape: making them is slow. */
export function day(o, d = new Date()) {
  const loc = isAr() ? "ar-u-nu-latn" : "en-US", k = loc + JSON.stringify(o);
  if (!formats.has(k)) formats.set(k, new Intl.DateTimeFormat(loc, o));
  return formats.get(k).format(d);
}

/* ---------- the sample desktop ---------- */
const APPS = {
  racing: "CS2", chess: "Hollow Knight", pinball: "Geometry Dash", space: "Portal 2", cards: "Blasphemous",
  web: "Chrome", maps: "Edge", chat: "Discord", mail: "Telegram", msgs: "Signal", store: "Steam",
  photo: "OBS Studio", vid: "Resolve", music: "Audacity", model: "Blender", fonts: "VLC",
  cal: "GitHub", term: "Git Extensions", reports: "Postman", calc: "CPU-Z", backup: "Recuva", pass: "Bitwarden", meet: "AnyDesk",
};
const FILES = {
  budget: ["Budget.txt", "الميزانية.txt", "txt"], ideas: ["Ideas.txt", "أفكار.txt", "txt"], notes: ["Notes.txt", "ملاحظات.txt", "txt"],
  thispc: ["This PC", "هذا الكمبيوتر", "thispc"], bin: ["Recycle Bin", "سلة المحذوفات", "bin"], downloads: ["Downloads", "التنزيلات", "downloads"],
};
export const isApp = (id) => id in APPS;
export const nameOf = (id) => APPS[id] ?? T(FILES[id][0], FILES[id][1]);
export const srcOf = (id) => `${IMG}icons/${FILES[id]?.[2] ?? id}.webp`;

/** The app's own suggested groups, with the names it gives them. */
export const GROUPS = {
  games: { n: ["Games", "الألعاب"], i: "M7 8h10a5 5 0 0 1 4.8 6.4l-.6 2a2.6 2.6 0 0 1-4.6.7L15 15H9l-1.6 2.1a2.6 2.6 0 0 1-4.6-.7l-.6-2A5 5 0 0 1 7 8zM8 10.5v3M6.5 12h3M16 11.5h.01M18 13h.01" },
  media: { n: ["Media & Creative", "الوسائط والتصميم"], i: "M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.5-2.2-.6-1.5.3-2.8 2-2.8H18a3 3 0 0 0 3-3c0-5.5-4-10-9-10zM7.5 12h.01M9.5 7.8h.01M14.5 7.8h.01" },
  work: { n: ["Work & Dev", "العمل والبرمجة"], i: "M4 8h16v11H4zM9 8V5h6v3M4 13h16" },
  internet: { n: ["Internet & Social", "الإنترنت والتواصل"], i: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" },
  utilities: { n: ["Utilities", "الأدوات"], i: "M14.5 6.5a4 4 0 0 0-5.3 5.3L4 17l3 3 5.2-5.2a4 4 0 0 0 5.3-5.3L15 12l-3-3z" },
  documents: { n: ["Documents", "المستندات"], i: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6" },
  system: { n: ["System", "النظام"], i: "M4 5h16v11H4zM9 20h6M12 16v4" },
};
export const line = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;

/** Radio buttons: arrow keys move, one is tabbable. Returns a function that sets the choice silently. */
export function radios(box, pick) {
  const all = () => [...box.querySelectorAll('[role="radio"]')];
  const set = (b, tell = true) => { all().forEach((x) => { const on = x === b; x.setAttribute("aria-checked", on); x.tabIndex = on ? 0 : -1; }); if (tell) pick(b.dataset.v); };
  box.addEventListener("click", (e) => { const b = e.target.closest('[role="radio"]'); if (b) set(b); });
  box.addEventListener("keydown", (e) => {
    const step = { ArrowRight: isAr() ? -1 : 1, ArrowLeft: isAr() ? 1 : -1, ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!step) return;
    e.preventDefault(); const l = all(), n = l[(l.indexOf(document.activeElement) + step + l.length) % l.length]; n.focus(); set(n);
  });
  const first = all().find((x) => x.getAttribute("aria-checked") === "true") ?? all()[0]; if (first) set(first, false);
  return (v) => { const b = all().find((x) => x.dataset.v === v); if (b) set(b, false); };
}
