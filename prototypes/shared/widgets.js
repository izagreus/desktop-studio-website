// The app's seven widget kinds, drawn for the page. Readings are samples; nothing is read from the visitor's PC.
import { el, T, time, day, isAr, srcOf, nameOf, onLang, watchSeen } from "./kit.js";

const SUN = `<circle cx="24" cy="24" r="9" fill="#ffc83d"/><path d="M24 6v5M24 37v5M6 24h5M37 24h5M11.3 11.3l3.5 3.5M33.2 33.2l3.5 3.5M11.3 36.7l3.5-3.5M33.2 14.8l3.5-3.5" stroke="#ffc83d" stroke-width="3" stroke-linecap="round"/>`;
const CLOUD = `<path d="M14 38a9 9 0 0 1 1.6-17.8A12 12 0 0 1 38 24a7 7 0 0 1-1 14z" fill="#eef2f8"/>`;
const RAIN = `<path d="M14 32a9 9 0 0 1 1.6-17.8A12 12 0 0 1 38 18a7 7 0 0 1-1 14z" fill="#dbe2ec"/><path d="M17 37l-2 5M25 37l-2 5M33 37l-2 5" stroke="#7db4ff" stroke-width="2.5" stroke-linecap="round"/>`;
const pic = (d) => `<svg viewBox="0 0 48 48" aria-hidden="true">${d}</svg>`;
export const SKY = pic(`<g transform="translate(9 -5) scale(.8)">${SUN}</g><g transform="translate(-2 4)">${CLOUD}</g>`);
const SPEAKER = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3.5 9.2v5.6h3.8l4.9 4.2V5L7.3 9.2zM15 8.5a5 5 0 0 1 0 7l-1.4-1.4a3 3 0 0 0 0-4.2z"/></svg>`;

const dial = (d) => {
  const h = (d.getHours() % 12) * 30 + d.getMinutes() / 2, m = d.getMinutes() * 6;
  const tick = Array.from({ length: 12 }, (_, i) => `<path d="M50 6v${i % 3 ? 4 : 7}" transform="rotate(${i * 30} 50 50)" stroke="#fff" stroke-opacity="${i % 3 ? .5 : .95}" stroke-width="${i % 3 ? 1.2 : 2.2}"/>`).join("");
  return `<svg class="wg-dial" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47" fill="none" stroke="#fff" stroke-opacity=".4"/>${tick}<path d="M50 50V27" transform="rotate(${h} 50 50)" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/><path d="M50 50V15" transform="rotate(${m} 50 50)" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/><circle cx="50" cy="50" r="3" fill="#ffb340"/></svg>`;
};
/** Six of the app's ten clock styles. */
export const CLOCKS = [["digital", "Classic", "كلاسيكي"], ["analog", "Ring", "عقارب"], ["flip", "Flip", "قلّاب"], ["thin", "Thin", "رفيع"], ["neon", "Neon", "نيون"], ["lcd", "LCD", "LCD"]];
function clock(o) {
  const d = new Date(), t = time(d), long = day({ weekday: "long", month: "long", day: "numeric" }, d), [h, m] = t.split(":");
  if (o.face === "analog") return dial(d);
  if (o.face === "flip") return `<div class="wg-flip" dir="ltr"><b>${h}</b><b>${m}</b></div>`;
  return `<div class="wg-clock ${o.face ?? "digital"}"><b dir="ltr">${t}</b><span>${long}</span></div>`;
}
/** The month, Gregorian or Hijri (Umm al-Qura), as the app's calendar offers both. */
function calendar(o) {
  const now = new Date(), cal = o.hijri ? "islamic-umalqura" : "gregory", loc = isAr() ? "ar" : "en";
  const num = new Intl.DateTimeFormat(`en-u-ca-${cal}-nu-latn`, { day: "numeric" }), of = (d) => parseInt(num.format(d), 10);
  const title = new Intl.DateTimeFormat(`${loc}-u-ca-${cal}-nu-latn`, { month: "long", year: "numeric" }).format(now);
  const start = new Date(now); start.setHours(12, 0, 0, 0); start.setDate(start.getDate() - of(now) + 1);
  const days = []; const d = new Date(start); do { days.push(of(d)); d.setDate(d.getDate() + 1); } while (of(d) !== 1);
  const wk = Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(loc, { weekday: "narrow" }).format(new Date(2026, 10, 1 + i)));
  return `<div class="wg-cal"><strong>${title}</strong><div>${wk.map((w) => `<i>${w}</i>`).join("")}${days.map((n, i) => `<span${i ? "" : ` style="grid-column-start:${start.getDay() + 1}"`}${n === of(now) ? ' class="now"' : ""}>${n}</span>`).join("")}</div></div>`;
}
const weather = () => `<div class="wg-wx"><div>${SKY}<b dir="ltr">18°</b><p><strong>${T("Baghdad", "بغداد")}</strong><span>${T("Partly cloudy", "غائم جزئيًا")}</span></p></div><ul>${[[4, SUN, "21° 8°"], [5, CLOUD, "19° 10°"], [6, RAIN, "16° 9°"]].map(([k, i, r]) => `<li>${new Intl.DateTimeFormat(isAr() ? "ar" : "en", { weekday: isAr() ? "long" : "short" }).format(new Date(2026, 10, 1 + k))}${pic(i)}<bdi dir="ltr">${r}</bdi></li>`).join("")}</ul></div>`;
const usage = () => `<div class="wg-use" dir="ltr"><svg viewBox="0 0 120 30" preserveAspectRatio="none" aria-hidden="true"><path d="M0 18 8 14 16 15 24 11 32 13 40 12 48 16 56 15 64 19 72 21 80 18 88 19 96 14 104 15 112 11 120 12" stroke="#a78bfa"/><path d="M0 24 8 20 16 21 24 18 32 20 40 19 48 23 56 25 64 26 72 23 80 21 88 18 96 19 104 20 112 22 120 23" stroke="#2fd7a8"/></svg>${[["CPU", "61°", 27, "#2fd7a8"], ["GPU", "52°", 46, "#a78bfa"], ["RAM", "18.6 / 32 GB", 58, "#5ee09a"]].map(([n, s, v, c]) => `<p><b>${n}</b><small>${s}</small><em>${v}%</em><i style="--v:${v}%;--c:${c}"></i></p>`).join("")}</div>`;
const mixer = () => `<div class="wg-mix">${[["web", 64], ["chat", 80], ["racing", 45]].map(([a, v]) => `<label><img src="${srcOf(a)}" width="64" height="64" alt=""><span>${nameOf(a)}</span><input type="range" min="0" max="100" value="${v}" style="--v:${v}%" aria-label="${T(`${nameOf(a)} volume (sample)`, `مستوى صوت ${nameOf(a)} (مثال)`)}">${SPEAKER}</label>`).join("")}</div>`;
const specs = () => `<dl class="wg-spec" dir="ltr">${[["CPU", "8 cores, 16 threads"], ["GPU", "12 GB"], ["RAM", "32 GB"], ["SSD", "1 TB"]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl>`;
const folder = () => `<div class="wg-fold"><strong><img src="${srcOf("projects")}" width="64" height="64" alt="">${T("Downloads", "التنزيلات")}</strong>${["budget", "ideas", "notes"].map((f) => `<span><img src="${srcOf(f)}" width="64" height="64" alt="">${nameOf(f)}</span>`).join("")}</div>`;
const KIND = { clock, calendar, weather, usage, mixer, specs, folder };

/** A widget element; set(o) changes its options. Clocks follow the time only while they are on screen. */
export function widget(kind, opts = {}) {
  const w = el("div", `wg wg-k-${kind}`); let o = opts, last = "";
  const draw = () => { w.style.setProperty("--tint", o.color ?? "#3d8bff"); w.classList.toggle("bare", !!o.bare); last = time(); w.innerHTML = KIND[kind](o); };
  w.set = (n) => { o = { ...o, ...n }; draw(); };
  w.addEventListener("input", (e) => e.target.style.setProperty("--v", `${e.target.value}%`));
  if (kind === "clock") { let id = 0; watchSeen(w, (v) => { clearInterval(id); if (v) { if (last !== time()) draw(); id = setInterval(() => { if (last !== time()) draw(); }, 5000); } }); }
  onLang(draw); draw();
  return w;
}
