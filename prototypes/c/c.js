import { setupPage, radios, root, T, onLang, nameOf, srcOf, GROUPS } from "../shared/kit.js";
import { desk, ARRIVALS } from "../shared/desk.js";
import { notch, ACTS } from "../shared/notch.js";
import { widget, CLOCKS } from "../shared/widgets.js";
import { PRIVACY, NEEDS, FAQ, fill } from "../shared/copy.js";

const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const radio = ([id, en, ar], i) => `<button type="button" role="radio" aria-checked="${!i}" data-v="${id}"><span class="en">${en}</span><span class="ar">${ar}</span></button>`;
const row = (a, b) => `<div><b>${a}</b><p>${b}</p></div>`;
fill("[data-privacy]", PRIVACY, row); fill("[data-needs]", NEEDS, row); fill("[data-faq]", FAQ, (q, a) => `<details><summary>${q}</summary><p>${a}</p></details>`);

/* home: the switches act on the desktop above them */
const home = desk($(".d-home"), { wall: "aurora" }), sw = (k) => $(`[data-sw="${k}"]`);
sw("arrange").onchange = (e) => home.arrange(e.target.checked);
sw("w").onchange = (e) => home.host.classList.toggle("no-w", !e.target.checked);
sw("n").onchange = (e) => home.host.classList.toggle("no-n", !e.target.checked);
let once = false; // it arranges itself once, so nobody misses what the first switch does
const first = new IntersectionObserver(([e]) => { if (!e.isIntersecting || once) return; once = true; first.disconnect(); setTimeout(() => { if (!sw("arrange").checked) { sw("arrange").checked = true; home.arrange(true); } }, 1600); }, { threshold: .4 }); first.observe($(".d-home"));

/* notch */
const host = $(".host"), k = () => Math.max(1, Math.min(1.3, host.parentNode.clientWidth / 760)), n = notch(host, { act: "music", room: () => (host.parentNode.clientWidth - 40) / k() });
const fit = () => { host.style.setProperty("--k", k()); n.redraw(); }; addEventListener("resize", fit); fit();
$("[data-acts]").innerHTML = ACTS.map(radio).join(""); radios($("[data-acts]"), (v) => n.act(v)); radios($("[data-mode]"), (v) => n.mode(v));

/* smart groups */
const g = desk($(".d-groups"), { wall: "calm", arranged: true, widgets: false, notchOn: false, taskbar: false, crop: [8, 46, 900, 640] });
const auto = $("[data-auto]"), note = () => { $("[data-auto-note]").textContent = auto.checked ? T("On: new icons join the group for their kind", "مفعّل: تنضم الأيقونات الجديدة إلى مجموعة نوعها") : T("Off: new icons stay unsorted until you move them", "متوقف: تبقى الأيقونات الجديدة غير مصنّفة حتى تنقلها"); };
auto.onchange = note;
const drawAdds = () => { note(); $(".adds").innerHTML = ARRIVALS.map(([id]) => `<button type="button" data-id="${id}"><img src="${srcOf(id)}" width="64" height="64" alt="">${nameOf(id)}</button>`).join(""); };
$(".adds").onclick = (e) => { const b = e.target.closest("button"); if (b) g.add(b.dataset.id, auto.checked); }; drawAdds(); onLang(drawAdds);

/* widgets */
const KINDS = [["clock", "Clock", "الساعة"], ["calendar", "Calendar", "التقويم"], ["weather", "Weather", "الطقس"], ["usage", "PC usage", "استهلاك الجهاز"], ["mixer", "Sound mixer", "مازج الصوت"], ["folder", "Folder", "مجلد"], ["specs", "PC parts", "قطع الجهاز"]];
const st = { kind: "clock", color: "#3d8bff", face: "digital", hijri: false }; let w = null;
const show = () => { w = widget(st.kind, st); $(".show").replaceChildren(w); $$("[data-opt]").forEach((o) => { o.hidden = o.dataset.opt !== st.kind; }); };
$("[data-kinds]").innerHTML = KINDS.map(radio).join(""); radios($("[data-kinds]"), (v) => { st.kind = v; show(); });
$("[data-clock]").innerHTML = CLOCKS.map(radio).join(""); radios($("[data-clock]"), (v) => { st.face = v; w.set(st); });
radios($("[data-cal]"), (v) => { st.hijri = v === "h"; w.set(st); });
const COLORS = [["#3d8bff", "Blue", "أزرق"], ["#1fa3c4", "Teal", "فيروزي"], ["#2bb673", "Green", "أخضر"], ["#e2a52f", "Gold", "ذهبي"], ["#f07a32", "Orange", "برتقالي"], ["#e5534b", "Red", "أحمر"], ["#a05ce0", "Purple", "بنفسجي"], ["#8a94a8", "Grey", "رمادي"]];
$("[data-colors]").innerHTML = COLORS.map(([c, en, ar], i) => `<button type="button" role="radio" aria-checked="${!i}" data-v="${c}" style="--c:${c}" data-al="${en}|${ar}"></button>`).join(""); radios($("[data-colors]"), (v) => { st.color = v; w.set(st); });
show();

/* navigation pane and theme */
const links = $$(".nav a"), io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) links.forEach((a) => { const on = a.hash === `#${e.target.id}`; if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); }); }), { rootMargin: "-30% 0px -65% 0px" });
$$("main>section[id]").forEach((s) => io.observe(s));
$("[data-theme-btn]").onclick = () => { root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark"; try { localStorage.setItem("c-theme", root.dataset.theme); } catch {} };

setupPage(["Desktop Studio: icon groups, widgets and a notch for Windows", "Desktop Studio: مجموعات وأدوات ونتوء لسطح مكتب Windows"]);
