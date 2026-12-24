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
// the visitor has reached. However hard the wheel or touchpad is pushed, one chapter takes about a second to become the
// next (PACE, chapters a second), and the motion starts and stops softly (SOFT, seconds). A frame is only asked for while something still moves.
const phone = matchMedia("(max-width:639px),(max-aspect-ratio:19/20)"); // the same rule as in home.css and desk.js
const still = matchMedia("(prefers-reduced-motion: reduce)"), shades = { widgets: $(".shade.side"), notch: $(".shade.low") }, wallShade = $(".shade.wall");
let now = -1, x = 0, goal = 0, raf = 0, last = 0, L = 1, end = 1, vel = 0, fade = null;
const PACE = 1.05, SOFT = 0.2;
const act = () => $('[data-acts] [aria-checked="true"]').dataset.v;
const measure = () => { if (phone.matches) return; L = $("#groups").offsetTop - $("#start").offsetTop; end = tour.offsetHeight; aim(); };
function aim() {
  if (phone.matches) return;
  const s = scrollY / L, k = Math.min(CHAPTERS.length - 1, Math.floor(s)), r = s - k;
  goal = Math.min(CHAPTERS.length - 1, k + Math.min(1, Math.max(0, (r - (k ? 0.24 : 0.04)) / (k ? 0.62 : 0.78)))); if (still.matches) { goal = Math.round(goal); swap(); return; }
  if (!raf && goal !== x) { last = performance.now(); raf = requestAnimationFrame(frame); }
}
function frame(t) {
  const dt = Math.min(50, Math.max(0, t - last)) / 1000; last = t;
  if (scrollY > end) { x = goal; vel = 0; } // the desktop has left the screen: nothing to watch
  else if (dt) { // a critically damped spring with a speed limit
    const k = 2 / SOFT, e = Math.exp(-k * dt), far = Math.max(-PACE * SOFT, Math.min(PACE * SOFT, x - goal)), to = x - far, q = (vel + k * far) * dt, was = x;
    x = to + (far + q) * e; vel = (vel - k * q) * e; if ((was < goal) === (x > goal) || (Math.abs(goal - x) < 0.0008 && Math.abs(vel) < 0.01)) { x = goal; vel = 0; }
  }
  at(x); raf = x === goal ? 0 : requestAnimationFrame(frame);
}
/** Windows' animation effects are off: nothing travels, the picture fades out and the next one fades in. */
function swap() {
  if (fade || x === goal) return; const el = $(".scene"), away = scrollY > end;
  if (away || now < 0) { x = goal; at(x); return; }
  fade = el.animate({ opacity: [1, 0] }, { duration: 220, easing: "ease-in", fill: "forwards" });
  fade.onfinish = () => { x = goal; at(x); const out = fade; fade = el.animate({ opacity: [0, 1] }, { duration: 380, easing: "ease-out" }); out.cancel(); fade.onfinish = () => { fade = null; swap(); }; };
}
const at = (v) => { const i = Math.min(CHAPTERS.length - 2, Math.max(0, Math.floor(v))); paint(i, i + 1, Math.max(0, v - i)); };
/** Draws the page at the point t of the way from chapter a to chapter b. */
let here = [0, 1, 0];
function paint(a, b, t) {
  here = [a, b, t]; d.go(CHAPTERS[a], CHAPTERS[b], t);
  steps.forEach((s, i) => {
    const say = s.firstElementChild, o = i === a ? 1 - Math.min(1, t * 2) : i === b ? Math.max(0, t * 2 - 1) : 0; // gone before the middle
    const v = o * o * (3 - 2 * o); if (say._v !== v) { say._v = v; say.style.opacity = Math.max(floor, v).toFixed(3); say.style.transform = `translate3d(0,${phone.matches ? 0 : ((1 - v) * (i === b ? 26 : -26)).toFixed(2)}px,0)`; }
  });
  const on = (c) => cross(+(CHAPTERS[a] === c), +(CHAPTERS[b] === c), t);
  for (const c in shades) shades[c].style.opacity = on(c).toFixed(3); wallShade.style.opacity = (wall ? on("wall") : 0).toFixed(3);
  const n = t < 0.5 ? a : b; if (n === now) return; now = n;
  steps.forEach((s, j) => { s.classList.toggle("now", j === n); s.inert = j !== n; });
  if (CHAPTERS[n] === "notch") d.notch.act(act()); else d.notch.rest("music");
}

/* ---------- on a phone: an app with a tab bar ---------- */
// Nothing follows the scroll there. A tab (or a swipe) plays one short motion from where the desktop is to where it goes.
const tabs = $$(".tabs button"), TABS = tabs.map((b) => b.dataset.tab); let tab = "mess", tween = 0;
function travel(b) {
  cancelAnimationFrame(tween); const a = now < 0 ? 0 : now; if (a === b || still.matches) { paint(b, b ? b - 1 : 1, 0); return; }
  const from = performance.now(), ms = Math.min(a, b) === 0 && Math.max(a, b) === 1 ? 720 : 380;
  const go = (n) => { const t = Math.min(1, Math.max(0, (n - from) / ms)); paint(a, b, t); if (t < 1) tween = requestAnimationFrame(go); }; tween = requestAnimationFrame(go);
}
let sorted = false; // the first tab shows the mess until it is arranged
function openTab(t, push = true) {
  if (t === tab && t !== "more") return; const was = tab; tab = t; root.dataset.tab = t;
  tabs.forEach((b) => { if (b.dataset.tab === t) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
  if (push) history.pushState({ tab: t }, ""); scrollTo(0, 0);
  const to = t === "mess" ? +sorted : CHAPTERS.indexOf(t); if (t !== "more") { if (was === "more") { cancelAnimationFrame(tween); paint(to, to ? to - 1 : 1, 0); } else travel(to); }
}
tabs.forEach((b) => { b.onclick = () => openTab(b.dataset.tab); });
addEventListener("popstate", (e) => { if (phone.matches) openTab(e.state?.tab ?? "mess", false); });
let touch = null; const scene = $(".scene");
scene.addEventListener("touchstart", (e) => { const p = e.touches[0]; touch = e.touches.length > 1 || e.target.closest(".nx,input") ? null : [p.clientX, p.clientY]; }, { passive: true });
scene.addEventListener("touchend", (e) => {
  if (!touch || !phone.matches) return; const p = e.changedTouches[0], dx = p.clientX - touch[0], dy = p.clientY - touch[1]; touch = null;
  if (Math.abs(dx) < 56 || Math.abs(dx) < 2 * Math.abs(dy)) return; const i = TABS.indexOf(tab) + ((dx < 0) !== isAr() ? 1 : -1); if (TABS[i]) openTab(TABS[i]);
}, { passive: true });
/** Turned on its side or a window made narrow: the other way of showing the page takes over where it was. */
function mode() {
  cancelAnimationFrame(tween); cancelAnimationFrame(raf); raf = 0; now = -1; vel = 0;
  if (phone.matches) { root.dataset.tab = tab; const to = tab === "mess" || tab === "more" ? +sorted : CHAPTERS.indexOf(tab); paint(to, to ? to - 1 : 1, 0); }
  else { delete root.dataset.tab; measure(); x = goal; at(x); }
}
phone.addEventListener("change", mode);
let floor = 0.001, wall = ""; // unseen parts are drawn from the start, so nothing has to be made ready in the middle of a motion
addEventListener("scroll", aim, { passive: true }); new ResizeObserver(measure).observe(tour); mode();
if (phone.matches && location.hash && $("#more").querySelector(CSS.escape ? `#${CSS.escape(location.hash.slice(1))}` : "#none")) { openTab("more", false); $(location.hash).scrollIntoView(); }
(self.requestIdleCallback ?? setTimeout)(() => d.warm()); setTimeout(() => { floor = 0; now = -1; steps.forEach((s) => { s.firstElementChild._v = -1; }); if (!raf) paint(...here); }, 4000);
new IntersectionObserver(([e]) => $(".top").classList.toggle("past", e.isIntersecting), { rootMargin: "0px 0px -92% 0px" }).observe($("#more"));
const smooth = () => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");
$$("[data-go]").forEach((b) => { b.onclick = () => { if (phone.matches) { sorted = b.dataset.go === "groups"; travel(+sorted); } else document.getElementById(b.dataset.go).scrollIntoView({ behavior: smooth() }); }; });
$("[data-share]").onclick = async () => {
  const url = "https://desktop.nezerostudio.com/"; try { if (navigator.share) await navigator.share({ title: "Desktop Studio", url }); else { await navigator.clipboard.writeText(url); const s = $("[data-share]"), old = s.innerHTML; s.textContent = T("Link copied", "تم نسخ الرابط"); setTimeout(() => { s.innerHTML = old; }, 2000); } } catch {}
};

const clocks = $("[data-clock]"); clocks.innerHTML = CLOCKS.map(radio).join(""); radios(clocks, (v) => d.look("clock", { face: v }));
radios($("[data-cal]"), (v) => d.look("calendar", { hijri: v === "h" }));
const acts = $("[data-acts]"); acts.innerHTML = ACTS.map(radio).join(""); radios(acts, (v) => d.notch.act(v)); radios($("[data-mode]"), (v) => d.notch.mode(v));
const WALLS = [["", "Your own picture", "صورة من اختيارك"], ["aurora", "Aurora", "الشفق"], ["silk", "Silk", "حرير"], ["dunes", "Dunes", "كثبان"], ["space", "Space", "فضاء"], ["ocean", "Ocean", "محيط"], ["calm", "Calm", "هدوء"], ["blackhole", "Black hole", "ثقب أسود"], ["rain", "Rain", "مطر"], ["city", "City night", "ليل المدينة"], ["embers", "Embers", "جمر"]];
const walls = $("[data-walls]"), wallName = $("[data-wall-name]");
walls.innerHTML = WALLS.map(([id, en, ar], i) => `<button type="button" role="radio" aria-checked="${!i}" data-v="${id}" data-al="${en}|${ar}" style="background-image:url(${IMG}walls/${id || "dawn"}-t.webp)"></button>`).join("");
const nameWall = () => { const w = WALLS.find((x) => x[0] === wall); wallName.textContent = T(w[1], w[2]); };
radios(walls, (v) => { wall = v; d.wall(v); paint(...here); nameWall(); });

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
  en: ["Desktop Studio: organize your Windows desktop icons", "Group your Windows desktop icons, keep new ones sorted, and add widgets and a Notch. Your files stay where they are."],
  ar: ["Desktop Studio: نظّم أيقونات سطح المكتب في Windows", "اجمع أيقونات سطح المكتب في مجموعات ذكية، وأضف أدوات مفيدة وNotch أعلى الشاشة. تبقى ملفاتك في أماكنها."],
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
