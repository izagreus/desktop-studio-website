// The notch and the island, with the released app's sizes and panels. Everything is simulated in the page:
// no microphone, camera, file or system access is ever asked for.
import { el, T, time, day, isAr, onLang, watchSeen, srcOf, nameOf } from "./kit.js";
import { SKY } from "./widgets.js";

const P = {
  prev: "M6 5h2v14H6zM19 5v14L9 12z", next: "M16 5h2v14h-2zM5 5v14l10-7z", play: "M7 4v16l13-8z", pause: "M6 4h4v16H6zM14 4h4v16h-4z",
  sound: "M3.5 9.2v5.6h3.8l4.9 4.2V5L7.3 9.2zM15 8.5a5 5 0 0 1 0 7l-1.4-1.4a3 3 0 0 0 0-4.2zM17.8 5.7a9 9 0 0 1 0 12.6l-1.4-1.4a7 7 0 0 0 0-9.8z",
  off: "M3.5 9.2v5.6h3.8l4.9 4.2V5L7.3 9.2zM15 9.4l1.3-1.3 2.2 2.2 2.2-2.2L22 9.4l-2.2 2.2 2.2 2.2-1.3 1.3-2.2-2.2-2.2 2.2-1.3-1.3 2.2-2.2z",
};
const S = {
  tools: "M4 7h9M17 7h3M4 17h3M11 17h9M15 4.8v4.4M9 14.8v4.4", shelf: "M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 12h18", timer: "M12 6a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15zM12 10v4l2.5 1.5M9.5 2.5h5",
  mic: "M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21", back: "M19 12H5M11 6l-6 6 6 6", down: "M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 20h14", sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2", x: "M6 6l12 12M18 6 6 18",
};
const solid = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${P[k]}"/></svg>`;
const ln = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${S[k]}"/></svg>`;
const SONGS = [["Low Tide", "المدّ المنخفض", "The Quiet Hours", "الساعات الهادئة", 214, "#ff9e7a"], ["Paper Lanterns", "فوانيس ورقية", "Mira Lane", "ميرا لين", 187, "#ffd36e"]];
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const SIZE = { notch: { closed: 350, idle: 296, open: 420, tall: 34, top: 0 }, island: { closed: 260, idle: 170, open: 330, tall: 38, top: 10 } };

/** What the pages offer to try. [id, English, Arabic] */
export const ACTS = [
  ["music", "Music", "الموسيقى"], ["volume", "Volume", "الصوت"], ["mic", "Microphone in use", "الميكروفون قيد الاستخدام"], ["download", "Download finished", "اكتمال التنزيل"],
  ["shelf", "File shelf", "رف الملفات"], ["timer", "Timer", "المؤقت"], ["tools", "Quick controls", "التحكم السريع"],
];

export function notch(host, { mode = "notch", act = "music", room = () => 1e4, onVolume = () => {} } = {}) {
  const st = { mode, act, open: false, panel: "main", song: 0, pos: 64, playing: true, vol: 62, light: 80, end: 0, files: ["budget"], pinned: false };
  const box = el("div", "nx"), inner = el("div", "nx-in"); box.append(inner); host.append(box);
  let t = 0;
  const song = () => SONGS[st.song], btn = (k, icon, label, cls = "") => `<button type="button" class="${cls}" data-k="${k}" aria-label="${label}" title="${label}">${icon}</button>`;
  const cover = (c = "") => `<i class="nx-art s${st.song} ${st.playing ? "" : "still"} ${c}" aria-hidden="true"></i>`;
  const bars = () => `<span class="nx-bars ${st.playing ? "" : "still"}" aria-hidden="true"><i></i><i></i><i></i><i></i></span>`;
  const sky = () => `<span class="nx-sky" dir="ltr">${SKY}18°</span>`, clock = () => `<b dir="ltr" data-now>${time()}</b>`;
  const range = (k, v, label, max = 100) => `<span class="rg" style="--v:${(v / max) * 100}%"><input type="range" data-r="${k}" min="0" max="${max}" value="${v}" aria-label="${label}"></span>`;
  const left = () => mmss(Math.max(0, Math.ceil((st.end - Date.now()) / 1000)));

  function closed() {
    if (st.act === "volume") return `<div class="nx-note vol" dir="ltr">${solid("sound")}<i style="--v:${st.vol}%"></i><b dir="ltr">${st.vol}%</b></div>`;
    if (st.act === "mic") return `<div class="nx-note"><span class="amber">${ln("mic")}</span>${T("Microphone", "الميكروفون")} · <bdi>Discord</bdi></div>`;
    if (st.act === "download") return `<div class="nx-note"><span class="blue">${ln("down")}</span><bdi>Guide.pdf</bdi><b>${T("Downloaded", "اكتمل التنزيل")}</b></div>`;
    if (st.end) return `<div class="nx-bar">${clock()}<span class="nx-tm amber">${ln("timer")}<b dir="ltr" data-left>${left()}</b></span>${sky()}</div>`;
    if (st.act === "idle") return `<div class="nx-bar">${clock()}${st.mode === "notch" ? `<span class="dim">${day({ weekday: "short", day: "numeric", month: "short" })}</span>` : ""}${sky()}</div>`;
    return `<div class="nx-bar">${st.mode === "notch" ? clock() + cover() : cover() + clock()}<span class="nx-title">${T(song()[0], song()[1])}</span>${bars()}${st.mode === "notch" ? sky() : ""}</div>`;
  }
  const tools = () => `<div class="nx-tools">${btn("go:tools", ln("tools"), T("Quick controls", "التحكم السريع"))}${btn("go:shelf", ln("shelf") + (st.files.length ? `<sup>${st.files.length}</sup>` : ""), T("File shelf", "رف الملفات"))}${btn("go:timer", ln("timer"), T("Timer", "المؤقت"))}</div>`;
  const vol = () => `<div class="nx-line" dir="ltr">${solid(st.vol ? "sound" : "off")}${range("vol", st.vol, T("Volume", "مستوى الصوت"))}<bdi dir="ltr" data-v="vol">${st.vol}%</bdi></div>`;
  const head = (t) => `<div class="nx-head">${btn("go:main", ln("back"), T("Back", "رجوع"), "back")}<strong>${t}</strong></div>`;
  const PANEL = {
    main: () => {
      const n = st.mode === "notch", keys = `<div class="nx-keys" dir="ltr">${btn("prev", solid("prev"), T("Previous", "السابق"))}${btn("play", solid(st.playing ? "pause" : "play"), st.playing ? T("Pause", "إيقاف مؤقت") : T("Play", "تشغيل"), "main")}${btn("next", solid("next"), T("Next", "التالي"))}</div>`;
      return `<div class="nx-top">${clock()}${sky()}${n ? tools() : ""}</div><div class="nx-day"><span>${day({ weekday: "long", day: "numeric", month: "long" })}</span><span>${T("Baghdad", "بغداد")} · <bdi dir="ltr">21° / 8°</bdi></span></div>
      <div class="nx-song">${cover("big")}<p><strong>${T(song()[0], song()[1])}</strong><small>${T(song()[2], song()[3])}</small></p>${n ? keys : bars()}</div>
      <div class="nx-line seek" dir="ltr"><bdi data-v="pos">${mmss(st.pos)}</bdi>${range("pos", st.pos, T("Song position", "موضع الأغنية"), song()[4])}<bdi>${mmss(song()[4])}</bdi></div>${n ? "" : keys}${vol()}${n ? "" : tools()}`;
    },
    tools: () => `${head(T("Quick controls", "التحكم السريع"))}<div class="nx-row"><span>${T("Sound output", "مخرج الصوت")}</span><em>${T("Headphones", "سماعات الرأس")}</em></div>${vol()}<div class="nx-line" dir="ltr">${ln("sun")}${range("light", st.light, T("Brightness", "السطوع"))}<bdi dir="ltr" data-v="light">${st.light}%</bdi></div>`,
    timer: () => `${head(T("Timer", "المؤقت"))}<div class="nx-count" dir="ltr" data-left>${st.end ? left() : "25:00"}</div><div class="nx-times">${st.end ? `<button type="button" data-k="stop">${T("Stop timer", "إيقاف المؤقت")}</button>` : [5, 15, 25].map((m) => `<button type="button" data-k="t:${m}">${T(`${m} min`, `${m} دقيقة`).replace("5 دقيقة", m === 5 ? "5 دقائق" : "5 دقيقة")}</button>`).join("")}</div>`,
    shelf: () => `${head(T("File shelf", "رف الملفات"))}<ul class="nx-files">${st.files.map((f) => `<li><img src="${srcOf(f)}" width="64" height="64" alt=""><bdi>${nameOf(f)}</bdi>${btn(`rm:${f}`, ln("x"), T("Take off the shelf", "إزالة من الرف"))}</li>`).join("") || `<li class="dim">${T("The shelf is empty", "الرف فارغ")}</li>`}</ul><p class="nx-hint">${T("Drag files here, then out into any app. The files themselves do not move.", "اسحب الملفات إلى هنا، ثم أفلتها في أي تطبيق. تبقى الملفات نفسها في مكانها.")}</p>`,
  };
  function draw() {
    const s = SIZE[st.mode], note = !st.open && ["volume", "mic", "download"].includes(st.act), busy = st.end || st.act !== "idle";
    const w = Math.min(st.open ? s.open : note ? 310 : busy ? s.closed : s.idle, room());
    box.className = `nx ${st.mode} ${st.open ? "open" : ""}`; box.style.setProperty("--ac", song()[5]);
    inner.dir = isAr() ? "rtl" : "ltr";
    inner.innerHTML = st.open ? `<div class="nx-pane" role="group" aria-label="${T("Notch demo", "عرض Notch")}">${PANEL[st.panel]()}</div>` : `<button type="button" class="nx-closed" aria-expanded="false" aria-label="${T("Open the Notch", "افتح Notch")}">${closed()}</button>`;
    inner.firstElementChild.style.width = `${w}px`; box.style.width = `${w}px`; box.style.height = `${st.open ? inner.firstElementChild.offsetHeight : note ? 44 : s.tall}px`; box.style.top = `${s.top}px`;
  }
  const open = (o, panel = "main") => { clearTimeout(t); st.open = o; st.panel = o ? panel : "main"; if (o && ["volume", "mic", "download"].includes(st.act)) st.act = "music"; draw(); };
  let drag = false; const fine = matchMedia("(hover:hover) and (pointer:fine)");
  box.addEventListener("pointerenter", (e) => { clearTimeout(t); if (e.pointerType === "mouse" && fine.matches && !st.open) t = setTimeout(() => open(true), 120); });
  box.addEventListener("pointerleave", (e) => { clearTimeout(t); if (e.pointerType === "mouse" && st.open && !drag) t = setTimeout(() => open(false), 450); });
  box.addEventListener("pointerdown", () => { drag = true; }); addEventListener("pointerup", () => { drag = false; });
  box.addEventListener("keydown", (e) => { if (e.key === "Escape" && st.open) { open(false); inner.querySelector("button")?.focus(); } });
  document.addEventListener("pointerdown", (e) => { if (st.open && !box.contains(e.target) && !e.target.closest("[data-acts]")) open(false); });
  box.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.classList.contains("nx-closed")) { open(true); inner.querySelector("button")?.focus({ preventScroll: true }); return; }
    const [k, v] = b.dataset.k.split(":");
    if (k === "go") st.panel = v;
    if (k === "play") st.playing = !st.playing;
    if (k === "next" || k === "prev") { st.song = (st.song + 1) % SONGS.length; st.pos = 0; }
    if (k === "t") st.end = Date.now() + v * 60000;
    if (k === "stop") st.end = 0;
    if (k === "rm") st.files = st.files.filter((f) => f !== v);
    draw(); (inner.querySelector(`[data-k="${b.dataset.k}"]`) ?? inner.querySelector("button"))?.focus({ preventScroll: true });
  });
  box.addEventListener("input", (e) => {
    const i = e.target, k = i.dataset.r; st[k] = +i.value; i.parentNode.style.setProperty("--v", `${(i.value / i.max) * 100}%`); if (k === "vol") onVolume(st.vol);
    const o = inner.querySelector(`[data-v="${k}"]`); if (o) o.textContent = k === "pos" ? mmss(st.pos) : `${st[k]}%`;
  });
  // Time passes only while it is on screen.
  let id = 0;
  watchSeen(host, (v) => {
    clearInterval(id); box.classList.toggle("off", !v); if (!v) return;
    id = setInterval(() => {
      if (document.hidden) return;
      if (st.playing && !drag) { st.pos += 1; if (st.pos >= song()[4]) { st.song = (st.song + 1) % SONGS.length; st.pos = 0; draw(); return; } const r = inner.querySelector('[data-r="pos"]'); if (r) { r.value = st.pos; r.parentNode.style.setProperty("--v", `${(st.pos / r.max) * 100}%`); inner.querySelector('[data-v="pos"]').textContent = mmss(st.pos); } }
      if (st.end) { if (st.end <= Date.now()) { st.end = 0; draw(); } else inner.querySelectorAll("[data-left]").forEach((n) => { n.textContent = left(); }); }
      inner.querySelectorAll("[data-now]").forEach((n) => { if (n.textContent !== time()) n.textContent = time(); });
    }, 1000);
  });
  onLang(draw); draw();
  return {
    act(a) {
      if (a === "timer" && !st.end) st.end = Date.now() + 25 * 60000;
      if (["shelf", "timer", "tools"].includes(a)) { st.act = "music"; open(true, a); return; }
      st.act = a; if (a === "music") open(true); else { st.open = false; draw(); }
    },
    rest(a = "music") { st.act = a; st.end = 0; open(false); }, mode(m) { st.mode = m; draw(); }, redraw: draw, node: box, get modeNow() { return st.mode; }, get volume() { return st.vol; },
    /** Files dragged near it: the shelf opens by itself, and closes again if they leave. */
    near(on) { if (on) { st.act = "music"; open(true, "shelf"); } else open(false); },
    keep(f) { if (!st.files.includes(f)) st.files = [f, ...st.files].slice(0, 4); open(true, "shelf"); t = setTimeout(() => open(false), 1800); },
  };
}
