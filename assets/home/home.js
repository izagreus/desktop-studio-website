// Home page wiring: language, the tour, release notes from the block tools/site-release.mjs writes, and the support number.
import { root, isAr, T, onLang, radios, nameOf, srcOf, GROUPS, IMG } from "./kit.js";
import { desk, ARRIVALS } from "./desk.js";
import { ACTS } from "./notch.js";
import { CLOCKS } from "./widgets.js";

const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const radio = ([id, en, ar], i) => `<button type="button" role="radio" aria-checked="${!i}" data-v="${id}"><span class="en">${en}</span><span class="ar">${ar}</span></button>`;
if ((navigator.deviceMemory ?? 8) <= 4 || (navigator.hardwareConcurrency ?? 8) <= 4) root.classList.add("lite");

/* ---------- the desktop and the chapters ---------- */
const box = $("#desk"), tour = $(".tour"), steps = $$(".step"), adds = $(".adds"), added = new Map();
const drawAdds = () => {
  adds.innerHTML = ARRIVALS.filter(([, g]) => !d || d.has(g)).map(([id]) => `<button type="button" data-id="${id}"${added.has(id) ? " disabled" : ""}><img src="${srcOf(id)}" width="96" height="96" alt=""><span>${nameOf(id)}</span><small>${added.has(id) ? T(`In ${GROUPS[added.get(id)].n[0]}`, `ضمن ${GROUPS[added.get(id)].n[1]}`) : T("Add", "أضف")}</small></button>`).join("");
};
let d = null; d = desk(box, { onChange: () => { added.clear(); if (d) drawAdds(); } });
adds.onclick = (e) => {
  const b = e.target.closest("button"); if (!b) return; const id = b.dataset.id;
  d.add(id, (g) => { added.set(id, g); const had = document.activeElement?.dataset.id === id; drawAdds(); if (had) adds.querySelector("button:not(:disabled)")?.focus({ preventScroll: true }); });
};
drawAdds();

// The chapter in the middle of the window sets the state of the one desktop. While the page is scrolled fast, the
// chapters in between are passed over: only the one where it settles is played. Nothing runs per scroll event.
let now = null, due = 0;
const act = () => $('[data-acts] [aria-checked="true"]').dataset.v;
function show(s) {
  if (s === now) return; now = s; const f = s.dataset.f;
  steps.forEach((x) => x.classList.toggle("now", x === s)); tour.dataset.at = f;
  if (f === "mess" && added.size) { added.clear(); drawAdds(); }
  d.show(f); if (f === "notch") d.notch.act(act()); else d.notch.rest("music");
}
const seen = new Set(), io = new IntersectionObserver((es) => {
  es.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
  const s = steps.findLast((x) => seen.has(x)); if (!s) return;
  clearTimeout(due); due = setTimeout(show, 90, s);
}, { rootMargin: "-50% 0px -49.9% 0px" });
steps.forEach((s) => io.observe(s)); show(steps[0]);
new IntersectionObserver(([e]) => $(".top").classList.toggle("past", e.isIntersecting), { rootMargin: "0px 0px -92% 0px" }).observe($("#more"));
const smooth = () => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");
$$("[data-go]").forEach((b) => { b.onclick = () => document.getElementById(b.dataset.go).scrollIntoView({ behavior: smooth() }); });

const clocks = $("[data-clock]"); clocks.innerHTML = CLOCKS.map(radio).join(""); radios(clocks, (v) => d.look("clock", { face: v }));
radios($("[data-cal]"), (v) => d.look("calendar", { hijri: v === "h" }));
const acts = $("[data-acts]"); acts.innerHTML = ACTS.map(radio).join(""); radios(acts, (v) => d.notch.act(v)); radios($("[data-mode]"), (v) => d.notch.mode(v));
const WALLS = [["", "Your own picture", "صورة من اختيارك"], ["aurora", "Aurora", "الشفق"], ["silk", "Silk", "حرير"], ["dunes", "Dunes", "كثبان"], ["space", "Space", "فضاء"], ["ocean", "Ocean", "محيط"], ["calm", "Calm", "هدوء"], ["blackhole", "Black hole", "ثقب أسود"], ["rain", "Rain", "مطر"], ["city", "City night", "ليل المدينة"], ["embers", "Embers", "جمر"]];
const walls = $("[data-walls]"), wallName = $("[data-wall-name]"); let wall = "";
walls.innerHTML = WALLS.map(([id, en, ar], i) => `<button type="button" role="radio" aria-checked="${!i}" data-v="${id}" data-al="${en}|${ar}" style="background-image:url(${IMG}walls/${id || "dawn"}-s.webp)"></button>`).join("");
const nameWall = () => { const w = WALLS.find((x) => x[0] === wall); wallName.textContent = T(w[1], w[2]); };
radios(walls, (v) => { wall = v; d.wall(v); if (v) tour.dataset.wall = v; else delete tour.dataset.wall; nameWall(); });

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
