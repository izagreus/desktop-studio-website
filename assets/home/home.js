// Home page wiring: language, the tour, release notes from the block tools/site-release.mjs writes, and the support number.
import { root, isAr, T, onLang, radios, nameOf, srcOf, GROUPS, IMG } from "./kit.js";
import { desk, ARRIVALS, CHAPTERS, cross } from "./desk.js";
import { ACTS } from "./notch.js";
import { CLOCKS } from "./widgets.js";

const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const radio = ([id, en, ar], i) => `<button type="button" role="radio" aria-checked="${!i}" data-v="${id}"><span class="en">${en}</span><span class="ar">${ar}</span></button>`;

/* ---------- the desktop and the chapters ---------- */
const box = $("#desk"), tour = $(".tour"), steps = $$(".step"), adds = $(".adds"), added = new Map();
const drawAdds = () => {
  adds.innerHTML = ARRIVALS.filter(([, g]) => !d || d.has(g)).map(([id]) => `<button type="button" data-id="${id}"${added.has(id) ? " disabled" : ""}><img src="${srcOf(id)}" width="96" height="96" alt=""><span>${nameOf(id)}</span><small>${added.has(id) ? T(`In ${GROUPS[added.get(id)].n[0]}`, `ضمن ${GROUPS[added.get(id)].n[1]}`) : T("Add", "أضف")}</small></button>`).join("");
};
let d = null; d = desk(box, { onChange: () => { added.clear(); if (d) drawAdds(); } }); // a phone turned on its side starts afresh
adds.onclick = (e) => {
  const b = e.target.closest("button"); if (!b) return; const id = b.dataset.id;
  d.add(id, (g) => { added.set(id, g); const had = document.activeElement?.dataset.id === id; drawAdds(); if (had) adds.querySelector("button:not(:disabled)")?.focus({ preventScroll: true }); });
};
drawAdds();

// The motion follows the scroll: each chapter has a short rest, and between two rests everything is drawn at the point
// the visitor has reached. A frame is only asked for while something still moves.
const still = matchMedia("(prefers-reduced-motion: reduce)"), shades = { widgets: $(".shade.side"), notch: $(".shade.low") }, wallShade = $(".shade.wall");
let now = -1, x = 0, goal = 0, raf = 0, last = 0, L = 1, end = 1;
const act = () => $('[data-acts] [aria-checked="true"]').dataset.v;
const measure = () => { L = $("#groups").offsetTop - $("#start").offsetTop; end = tour.offsetHeight; aim(); };
function aim() {
  const s = scrollY / L, k = Math.min(CHAPTERS.length - 1, Math.floor(s)), r = s - k;
  goal = Math.min(CHAPTERS.length - 1, k + Math.min(1, Math.max(0, (r - (k ? 0.24 : 0.04)) / (k ? 0.62 : 0.78)))); if (still.matches) goal = Math.round(goal);
  if (!raf && goal !== x) { last = performance.now(); raf = requestAnimationFrame(frame); }
}
function frame(t) {
  x = still.matches ? goal : goal + (x - goal) * Math.exp(-Math.min(50, t - last) / 70); last = t; if (Math.abs(goal - x) < 0.0008) x = goal;
  paint(); raf = x === goal ? 0 : requestAnimationFrame(frame);
}
function paint() {
  d.go(x);
  steps.forEach((s, i) => {
    const say = s.firstElementChild, far = i - x, o = Math.abs(far) >= 1 ? 0 : 1 - Math.min(1, Math.abs(far) / 0.5); // gone before the middle
    const v = o * o * (3 - 2 * o); if (say._v !== v) { say._v = v; say.style.opacity = Math.max(floor, v).toFixed(3); say.style.transform = `translate3d(0,${((1 - v) * (far > 0 ? 26 : -26)).toFixed(2)}px,0)`; }
  });
  const i = Math.min(CHAPTERS.length - 2, Math.floor(x)), f = x - i, on = (c) => cross(+(CHAPTERS[i] === c), +(CHAPTERS[i + 1] === c), f);
  for (const c in shades) shades[c].style.opacity = on(c).toFixed(3); wallShade.style.opacity = (wall ? on("wall") : 0).toFixed(3);
  const n = Math.round(x); if (n === now) return; now = n;
  steps.forEach((s, j) => { s.classList.toggle("now", j === n); s.inert = j !== n; });
  if (CHAPTERS[n] === "notch") d.notch.act(act()); else d.notch.rest("music");
}
let floor = 0.001, wall = ""; // unseen parts are drawn from the start, so nothing has to be made ready in the middle of a motion
addEventListener("scroll", aim, { passive: true }); new ResizeObserver(measure).observe(tour); measure(); x = goal; paint();
(self.requestIdleCallback ?? setTimeout)(() => d.warm()); setTimeout(() => { floor = 0; now = -1; steps.forEach((s) => { s.firstElementChild._v = -1; }); paint(); }, 4000);
new IntersectionObserver(([e]) => $(".top").classList.toggle("past", e.isIntersecting), { rootMargin: "0px 0px -92% 0px" }).observe($("#more"));
const smooth = () => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");
$$("[data-go]").forEach((b) => { b.onclick = () => document.getElementById(b.dataset.go).scrollIntoView({ behavior: smooth() }); });

const clocks = $("[data-clock]"); clocks.innerHTML = CLOCKS.map(radio).join(""); radios(clocks, (v) => d.look("clock", { face: v }));
radios($("[data-cal]"), (v) => d.look("calendar", { hijri: v === "h" }));
const acts = $("[data-acts]"); acts.innerHTML = ACTS.map(radio).join(""); radios(acts, (v) => d.notch.act(v)); radios($("[data-mode]"), (v) => d.notch.mode(v));
const WALLS = [["", "Your own picture", "صورة من اختيارك"], ["aurora", "Aurora", "الشفق"], ["silk", "Silk", "حرير"], ["dunes", "Dunes", "كثبان"], ["space", "Space", "فضاء"], ["ocean", "Ocean", "محيط"], ["calm", "Calm", "هدوء"], ["blackhole", "Black hole", "ثقب أسود"], ["rain", "Rain", "مطر"], ["city", "City night", "ليل المدينة"], ["embers", "Embers", "جمر"]];
const walls = $("[data-walls]"), wallName = $("[data-wall-name]");
walls.innerHTML = WALLS.map(([id, en, ar], i) => `<button type="button" role="radio" aria-checked="${!i}" data-v="${id}" data-al="${en}|${ar}" style="background-image:url(${IMG}walls/${id || "dawn"}-t.webp)"></button>`).join("");
const nameWall = () => { const w = WALLS.find((x) => x[0] === wall); wallName.textContent = T(w[1], w[2]); };
radios(walls, (v) => { wall = v; d.wall(v); paint(); nameWall(); });

/* ---------- what is new: the block written by the release script ---------- */
let rel = null; try { rel = JSON.parse($("#release").textContent); } catch {}
function drawNews() {
  const list = rel?.highlights?.version === rel?.version ? rel?.highlights?.[isAr() ? "ar" : "en"] ?? [] : [], ul = $("[data-news]");
  $(".news").hidden = !list.length; ul.replaceChildren(...list.map((s) => { const li = document.createElement("li"); li.textContent = s; return li; }));
  if (rel?.date) $("[data-news-date]").textContent = new Intl.DateTimeFormat(isAr() ? "ar-u-nu-latn" : "en-GB", { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${rel.date}T12:00:00Z`));
}

/* ---------- support: the number is written once, in #qi ---------- */
const copyBtn = $("[data-copy]"), copyText = () => { copyBtn.textContent = T("Copy number", "نسخ الرقم"); };
copyBtn.onclick = async () => { try { await navigator.clipboard.writeText($("#qi").textContent.replace(/\D/g, "")); copyBtn.textContent = T("Copied", "تم النسخ"); setTimeout(copyText, 2000); } catch { getSelection().selectAllChildren($("#qi")); } };

/* ---------- language ---------- */
const META = {
  en: ["Desktop Studio: organize your Windows desktop icons, free", "Group your Windows desktop icons, keep new ones sorted, and add widgets and a Notch. Your files stay where they are. Free on Microsoft Store."],
  ar: ["Desktop Studio: نظّم أيقونات سطح المكتب في Windows مجانًا", "اجمع أيقونات سطح المكتب في مجموعات ذكية، وأضف أدوات مفيدة وNotch أعلى الشاشة. تبقى ملفاتك في أماكنها. مجاني على Microsoft Store."],
};
function setLang(l, tell) {
  root.lang = l; root.dir = l === "ar" ? "rtl" : "ltr"; document.title = META[l][0]; $('meta[name="description"]').content = META[l][1];
  $('link[rel="canonical"]').href = `https://desktop.nezerostudio.com/${l === "ar" ? "?lang=ar" : ""}`;
  const b = $("[data-lang]"); b.textContent = l === "ar" ? "English" : "العربية"; b.lang = l === "ar" ? "en" : "ar";
  $$("[data-al]").forEach((n) => { const [en, ar] = n.dataset.al.split("|"); n.setAttribute("aria-label", l === "ar" ? ar : en); if (n.parentNode === walls) n.title = l === "ar" ? ar : en; });
  $$("img[data-alt]").forEach((n) => { n.alt = n.dataset.alt.split("|")[l === "ar" ? 1 : 0]; });
  drawNews(); copyText(); nameWall(); drawAdds(); if (tell) dispatchEvent(new Event("langchange"));
}
$("[data-lang]").onclick = () => {
  const l = isAr() ? "en" : "ar"; try { localStorage.setItem("lang", l); } catch {}
  const u = new URL(location.href); if (l === "ar") u.searchParams.set("lang", "ar"); else u.searchParams.delete("lang"); history.replaceState(null, "", u);
  setLang(l, true);
};
setLang(root.lang === "ar" ? "ar" : "en", false);
