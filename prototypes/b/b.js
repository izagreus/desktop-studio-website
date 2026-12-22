import { setupPage, radios, T, onLang, nameOf, srcOf, GROUPS, IMG } from "../shared/kit.js";
import { desk, ARRIVALS } from "../shared/desk.js";
import { ACTS } from "../shared/notch.js";
import { CLOCKS } from "../shared/widgets.js";
import { PRIVACY, NEEDS, FAQ, fill } from "../shared/copy.js";

const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const row = (a, b) => `<div><dt>${a}</dt><dd>${b}</dd></div>`, radio = ([id, en, ar], i) => `<button type="button" role="radio" aria-checked="${!i}" data-v="${id}"><span class="en">${en}</span><span class="ar">${ar}</span></button>`;
fill("[data-privacy]", PRIVACY, row); fill("[data-needs]", NEEDS, row); fill("[data-faq]", FAQ, (q, a) => `<details><summary>${q}</summary><p>${a}</p></details>`);

const d = desk($("#desk"), { wall: "aurora", fill: true }), tour = $(".tour"), steps = $$(".step");
/* Which chapter is in the middle of the window decides the state of the one desktop. Nothing runs per scroll event. */
let now = null;
const show = (s) => {
  if (s === now) return; now = s; const f = s.dataset.f;
  steps.forEach((x) => x.classList.toggle("now", x === s)); tour.dataset.at = f;
  d.focus(f); d.arrange(f !== "mess");
  if (f === "notch") d.notch?.act($('[data-acts] [aria-checked="true"]').dataset.v); else d.notch?.rest("music");
};
const seen = new Set();
const io = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target))); const s = steps.findLast((x) => seen.has(x)); if (s) show(s); }, { rootMargin: "-55% 0px -44.9% 0px" });
steps.forEach((s) => io.observe(s)); show(steps[0]);
new IntersectionObserver(([e]) => $(".top").classList.toggle("past", e.isIntersecting), { rootMargin: "0px 0px -92% 0px" }).observe($("#after"));
$$("[data-go]").forEach((b) => { b.onclick = () => document.getElementById(b.dataset.go).scrollIntoView(); });

const adds = $(".adds");
const drawAdds = () => { adds.innerHTML = ARRIVALS.map(([id]) => `<button type="button" data-id="${id}"><img src="${srcOf(id)}" width="64" height="64" alt=""><span>${T("Add ", "أضف ")}${nameOf(id)}</span></button>`).join(""); };
adds.onclick = (e) => { const b = e.target.closest("button"); if (b) d.add(b.dataset.id); }; drawAdds(); onLang(drawAdds);

const cs = $("[data-clock]"); cs.innerHTML = CLOCKS.map(radio).join(""); radios(cs, (v) => $("#desk .wg-k-clock").set({ face: v }));
const acts = $("[data-acts]"); acts.innerHTML = ACTS.map(radio).join(""); radios(acts, (v) => d.notch.act(v)); radios($("[data-mode]"), (v) => d.notch.mode(v));
const WALLS = [["aurora", "Aurora", "الشفق"], ["silk", "Silk", "حرير"], ["dunes", "Dunes", "كثبان"], ["space", "Space", "فضاء"], ["ocean", "Ocean", "محيط"], ["calm", "Calm", "هدوء"], ["blackhole", "Black hole", "ثقب أسود"], ["rain", "Rain", "مطر"], ["city", "City night", "ليل المدينة"], ["embers", "Embers", "جمر"]];
const walls = $("[data-walls]"); walls.innerHTML = WALLS.map(([id, en, ar], i) => `<button type="button" role="radio" aria-checked="${!i}" data-v="${id}" data-al="${en}|${ar}" style="background-image:url(${IMG}wall-${id}-s.webp)"></button>`).join(""); radios(walls, (v) => d.wall(v));

setupPage(["Desktop Studio: arrange your Windows desktop in one click", "Desktop Studio: رتّب سطح مكتب Windows بنقرة واحدة"]);
