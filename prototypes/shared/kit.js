// Shared by the three prototypes: language, sample desktop contents, small helpers. Text is English / Modern Standard Arabic.
export const root = document.documentElement;
export const isAr = () => root.lang === "ar";
export const T = (en, ar) => (isAr() ? ar : en);
export const onLang = (fn) => addEventListener("langchange", fn);
export const calm = matchMedia("(prefers-reduced-motion: reduce)");
export const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
export const IMG = new URL("./img/", import.meta.url).href;
const ICONS = new URL("../../assets/icons/", import.meta.url).href;

/** Calls fn(true/false) as the node enters or leaves the view, so nothing runs off screen. */
export function watchSeen(node, fn, margin = "60px") {
  new IntersectionObserver((es) => fn(es.at(-1).isIntersecting), { rootMargin: margin }).observe(node);
}
export const time = (d = new Date()) => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
export const day = (o, d = new Date()) => new Intl.DateTimeFormat(isAr() ? "ar-u-nu-latn" : "en-US", o).format(d);

/* ---------- the sample desktop: the icons already used on the live site, plus stock Windows icons ---------- */
export const APPS = {
  racing: "CS2", chess: "Hollow Knight", pinball: "Geometry Dash", space: "Portal 2", puzzle: "GRIS", cards: "Blasphemous",
  web: "Chrome", maps: "Edge", chat: "Discord", mail: "Telegram", msgs: "Signal", store: "Steam",
  photo: "OBS Studio", vid: "Resolve", music: "Audacity", model: "Blender", fonts: "VLC",
  cal: "GitHub", term: "Git Extensions", reports: "Postman",
  calc: "CPU-Z", backup: "Recuva", pass: "Bitwarden", meet: "AnyDesk",
};
const FILES = {
  budget: ["Budget.txt", "الميزانية.txt", "txt"], ideas: ["Ideas.txt", "أفكار.txt", "txt"], notes: ["Notes.txt", "ملاحظات.txt", "txt"],
  thispc: ["This PC", "هذا الكمبيوتر", "thispc"], bin: ["Recycle Bin", "سلة المحذوفات", "bin"], projects: ["Projects", "المشاريع", "folder"],
};
export const nameOf = (id) => APPS[id] ?? T(FILES[id][0], FILES[id][1]);
export const srcOf = (id) => (APPS[id] ? `${ICONS}${id}.png` : `${IMG}${FILES[id][2]}.webp`);

/** The app's own suggested groups (names and Arabic names as in the app). */
export const GROUPS = {
  games: { n: ["Games", "الألعاب"], c: "#e5534b", i: "M7 8h10a5 5 0 0 1 4.8 6.4l-.6 2a2.6 2.6 0 0 1-4.6.7L15 15H9l-1.6 2.1a2.6 2.6 0 0 1-4.6-.7l-.6-2A5 5 0 0 1 7 8zM8 10.5v3M6.5 12h3M16 11.5h.01M18 13h.01" },
  media: { n: ["Media & Creative", "الوسائط والتصميم"], c: "#c678dd", i: "M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.5-2.2-.6-1.5.3-2.8 2-2.8H18a3 3 0 0 0 3-3c0-5.5-4-10-9-10zM7.5 12h.01M9.5 7.8h.01M14.5 7.8h.01" },
  work: { n: ["Work & Dev", "العمل والبرمجة"], c: "#3d8bff", i: "M4 8h16v11H4zM9 8V5h6v3M4 13h16" },
  internet: { n: ["Internet & Social", "الإنترنت والتواصل"], c: "#2bb673", i: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" },
  utilities: { n: ["Utilities", "الأدوات"], c: "#d19a66", i: "M14.5 6.5a4 4 0 0 0-5.3 5.3L4 17l3 3 5.2-5.2a4 4 0 0 0 5.3-5.3L15 12l-3-3z" },
  documents: { n: ["Documents", "المستندات"], c: "#56b6c2", i: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6" },
  system: { n: ["System", "النظام"], c: "#9aa0aa", i: "M4 5h16v11H4zM9 20h6M12 16v4" },
};
export const line = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;

/* ---------- page wiring every prototype needs ---------- */
export const STORE = "https://apps.microsoft.com/detail/9P6R2FS53653";
/** Language buttons, title and direction. Titles: [en, ar]. */
export function setupPage(titles) {
  const set = (l, tell = true) => {
    root.lang = l; root.dir = l === "ar" ? "rtl" : "ltr"; document.title = titles[l === "ar" ? 1 : 0];
    document.querySelectorAll("[data-lang]").forEach((b) => { b.textContent = l === "ar" ? "English" : "العربية"; b.lang = l === "ar" ? "en" : "ar"; });
    document.querySelectorAll("[data-al]").forEach((n) => { const [en, ar] = n.dataset.al.split("|"); n.setAttribute("aria-label", l === "ar" ? ar : en); });
    document.querySelectorAll("img[data-alt]").forEach((n) => { const [en, ar] = n.dataset.alt.split("|"); n.alt = l === "ar" ? ar : en; });
    drawRelease(); if (tell) dispatchEvent(new Event("langchange"));
  };
  document.querySelectorAll("[data-lang]").forEach((b) => { b.onclick = () => { const l = isAr() ? "en" : "ar"; try { localStorage.setItem("lang", l); } catch {} set(l); }; });
  document.querySelectorAll("a[data-store]").forEach((a) => { a.href = STORE; a.target = "_blank"; a.rel = "noopener"; });
  set(root.lang === "ar" ? "ar" : "en", false);
  fetch(new URL("../../release.json", import.meta.url)).then((r) => r.json()).then((r) => { rel = r; drawRelease(); }).catch(() => {});
}
// The same release.json the live site's automation writes: version, installer link, size, download count, highlights.
let rel = null;
function drawRelease() {
  if (!rel) return;
  const put = (k, v) => document.querySelectorAll(`[data-rel="${k}"]`).forEach((n) => { n.textContent = v; });
  put("version", rel.version); put("downloads", rel.downloads.toLocaleString("en-US")); put("size", rel.exe ? `${(rel.exe.size / 1048576).toFixed(1)} MB` : "");
  put("date", new Intl.DateTimeFormat(isAr() ? "ar-u-nu-latn" : "en-GB", { dateStyle: "long", timeZone: "UTC" }).format(new Date(rel.date + "T12:00:00Z")));
  document.querySelectorAll("a[data-exe]").forEach((a) => { if (rel.exe) a.href = rel.exe.url; });
  document.querySelectorAll("[data-news]").forEach((u) => { u.innerHTML = ""; if (rel.highlights.version === rel.version) for (const s of rel.highlights[isAr() ? "ar" : "en"]) { const li = el("li"); li.textContent = s; u.append(li); } });
}
/** Radio-like buttons: arrow keys move, one is tabbable. */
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
