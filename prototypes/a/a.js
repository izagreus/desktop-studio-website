import { setupPage, radios, el, T, isAr, onLang, nameOf, srcOf, GROUPS, calm } from "../shared/kit.js";
import { desk, ARRIVALS } from "../shared/desk.js";
import { notch, ACTS } from "../shared/notch.js";
import { widget, CLOCKS } from "../shared/widgets.js";
import { PRIVACY, NEEDS, FAQ, fill } from "../shared/copy.js";

const $ = (s) => document.querySelector(s);
const row = (a, b) => `<div><dt>${a}</dt><dd>${b}</dd></div>`;
fill("[data-privacy]", PRIVACY, row); fill("[data-needs]", NEEDS, row); fill("[data-faq]", FAQ, (q, a) => `<details><summary>${q}</summary><p>${a}</p></details>`);

/* before / after: one handle over two desktops */
const stage = $("#wipe"), handle = stage.querySelector(".handle");
desk(stage.querySelector(".before"), { wall: "dunes", notchOn: false, widgets: false, live: false });
desk(stage.querySelector(".after"), { wall: "dunes", arranged: true });
let p = 100;
const setP = (v, ease) => { p = Math.max(0, Math.min(100, v)); stage.classList.toggle("ease", !!ease); stage.style.setProperty("--p", p); handle.setAttribute("aria-valuenow", Math.round(p)); };
handle.addEventListener("pointerdown", (e) => { handle.setPointerCapture(e.pointerId); e.preventDefault(); handle.focus({ preventScroll: true }); });
handle.addEventListener("pointermove", (e) => { if (!handle.hasPointerCapture(e.pointerId)) return; const r = stage.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * 100; setP(Math.max(3, Math.min(97, isAr() ? 100 - x : x))); });
handle.addEventListener("keydown", (e) => { const s = { ArrowRight: isAr() ? -5 : 5, ArrowLeft: isAr() ? 5 : -5, Home: -100, End: 100 }[e.key]; if (s) { e.preventDefault(); setP(p + s, true); } });
document.querySelectorAll("[data-to]").forEach((b) => { b.onclick = () => setP(+b.dataset.to === 100 ? 97 : 3, true); });
setP(97); setTimeout(() => setP(36, !calm.matches), 700);

/* notch */
const host = $(".host"), n = notch(host, { room: () => (innerWidth - 40) / k() });
function k() { return Math.max(1, Math.min(1.45, innerWidth / 900)); }
const fit = () => { host.style.setProperty("--k", k()); n.redraw(); }; addEventListener("resize", fit); fit();
const acts = $("[data-acts]"); acts.innerHTML = ACTS.map(([id, en, ar], i) => `<button type="button" role="radio" aria-checked="${!i}" data-v="${id}"><span class="en">${en}</span><span class="ar">${ar}</span></button>`).join("");
radios(acts, (v) => n.act(v)); radios($("[data-mode]"), (v) => n.mode(v));

/* smart groups */
const g = desk($(".g-desk"), { wall: "ocean", arranged: true, notchOn: false, widgets: false, taskbar: false, crop: [8, 46, 900, 688] });
const adds = $(".adds");
const WHAT = { space: ["a game", "لعبة"], model: ["a creative app", "تطبيق تصميم"], msgs: ["a chat app", "تطبيق مراسلة"], notes: ["a text file", "ملف نصي"] };
const drawAdds = () => { adds.innerHTML = ARRIVALS.map(([id, to]) => `<button type="button" data-id="${id}"><img src="${srcOf(id)}" width="64" height="64" alt=""><span>${nameOf(id)}${T(", ", "، ")}${T(...WHAT[id])}</span><small>${T(...GROUPS[to].n)}</small></button>`).join(""); };
adds.onclick = (e) => { const b = e.target.closest("button"); if (b) { g.add(b.dataset.id); setTimeout(() => b.classList.add("done"), 1500); } };
drawAdds(); onLang(drawAdds);

/* widgets */
const grid = $(".wd-grid"), put = (k, o, wide, tall) => { const w = widget(k, o); w.style.gridColumn = `span ${wide}`; w.style.gridRow = `span ${tall}`; grid.append(w); return w; };
const clock = put("clock", { color: "#3d8bff" }, 4, 3), cal = put("calendar", { color: "#a05ce0" }, 3, 3);
put("usage", { color: "#2bb673" }, 3, 3); put("folder", { color: "#e2a52f" }, 2, 3);
put("weather", { color: "#1fa3c4" }, 4, 2); put("mixer", { color: "#f07a32" }, 4, 2); put("specs", { color: "#8a94a8" }, 4, 2);
const cs = $("[data-clock]"); cs.innerHTML = CLOCKS.map(([id, en, ar], i) => `<button type="button" role="radio" aria-checked="${!i}" data-v="${id}"><span class="en">${en}</span><span class="ar">${ar}</span></button>`).join("");
radios(cs, (v) => clock.set({ face: v })); radios($("[data-cal]"), (v) => cal.set({ hijri: v === "h" }));

setupPage(["Desktop Studio: a tidy Windows desktop", "Desktop Studio: سطح مكتب Windows مرتّب"]);
