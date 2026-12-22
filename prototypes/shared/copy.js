// Text the three prototypes share: privacy, requirements, questions. Checked against the released 0.1.42.
// In the final page this is written straight into index.html (search engines and no-script visitors need it there).
const b = (en, ar) => `<span class="en">${en}</span><span class="ar">${ar}</span>`;
const GH = "https://github.com/izagreus/desktop-studio";
export const PRIVACY = [
  [b("Your files", "ملفاتك"), b("The app changes icon positions only. It never renames, moves or deletes a file on its own.", "يغيّر التطبيق مواضع الأيقونات فقط، ولا يعيد تسمية أي ملف ولا ينقله ولا يحذفه من تلقاء نفسه.")],
  [b("Your permission", "موافقتك"), b("It asks once before it moves any icon, and saves a restore point before each arrangement. One button brings your original desktop back.", "يطلب موافقتك مرة واحدة قبل تحريك أي أيقونة، ويحفظ نقطة استعادة قبل كل ترتيب. وزرّ واحد يعيد سطح مكتبك الأصلي.")],
  [b("Your data", "بياناتك"), b("No account, no ads, no analytics. Your groups and settings stay on your PC.", "بلا حساب ولا إعلانات ولا تحليلات. وتبقى مجموعاتك وإعداداتك على جهازك.")],
  [b("Going online", "الاتصال بالإنترنت"), b("Only for weather and updates. If you add the weather widget, your city is found from your internet address (GeoJS) and the forecast comes from Open-Meteo. The Store version is updated by Microsoft Store; the direct version checks GitHub.", "للطقس والتحديثات فقط. إذا أضفت أداة الطقس، تُحدَّد مدينتك من عنوان الإنترنت (GeoJS) وتأتي التوقعات من Open-Meteo. تُحدَّث نسخة المتجر عبر Microsoft Store، أما النسخة المباشرة فتتحقق من GitHub.")],
];
export const NEEDS = [
  [b("Windows", "ويندوز"), b("Windows 11, or Windows 10 version 1809 and later", "Windows 11، أو Windows 10 بالإصدار 1809 وما بعده")],
  [b("Processor type", "نوع المعالج"), b("64-bit (x64)", "‎64-bit (x64)")],
  [b("Desktop setting", "إعداد سطح المكتب"), b("“Auto arrange icons” turned off", "إيقاف خيار «ترتيب الأيقونات تلقائيًا»")],
  [b("Languages", "اللغات"), b("English, Arabic, Chinese, French, Spanish", "العربية والإنجليزية والصينية والفرنسية والإسبانية")],
  [b("Price", "السعر"), b("Free. No account needed.", "مجاني، ولا يحتاج إلى حساب.")],
];
export const FAQ = [
  [b("Microsoft Store or direct download?", "Microsoft Store أم التنزيل المباشر؟"), b("It is the same app. Choose the Store: it installs and updates the app for you. The direct installer is not code-signed yet, so Windows may show a warning when you open it.", "التطبيق نفسه في الحالتين. ننصح بالمتجر، فهو يتولى التثبيت والتحديث. أما المثبّت المباشر فلا يحمل توقيعًا رقميًا بعد، وقد يعرض Windows تحذيرًا عند فتحه.")],
  [b("Can I get my old desktop back?", "هل يمكنني استعادة سطح مكتبي القديم؟"), b("Yes. In Settings choose “Restore my original desktop” and the icons return to where they were.", "نعم. من الإعدادات اختر «استرجع سطح مكتبي الأصلي» لتعود الأيقونات إلى أماكنها.")],
  [b("Can I use only some of it?", "هل يمكنني استخدام بعض المزايا فقط؟"), b("Yes. Sorting, panels, widgets, the notch and wallpapers each have their own switch.", "نعم. لكلٍّ من الترتيب واللوحات والأدوات والنتوء والخلفيات مفتاح مستقل.")],
  [b("Does it work with Wallpaper Engine?", "هل يعمل مع Wallpaper Engine؟"), b("Yes. Groups and widgets sit over your Wallpaper Engine wallpaper. Over a moving wallpaper the glass is a tint, without blur.", "نعم. تظهر المجموعات والأدوات فوق خلفية Wallpaper Engine. وفوق الخلفيات المتحركة يكون الزجاج ملوّنًا بلا تمويه.")],
  [b("Anything experimental?", "هل من مزايا تجريبية؟"), b(`The live panels behind the icons are. If your Windows version does not support them, groups are drawn into the wallpaper instead. Known issues are on <a href="${GH}/issues">GitHub</a>.`, `اللوحات الحية خلف الأيقونات تجريبية. وإذا لم يدعمها إصدار Windows لديك، تُرسم المجموعات على الخلفية نفسها. وتجد المشكلات المعروفة على <a href="${GH}/issues">GitHub</a>.`)],
];
export const fill = (sel, list, tpl) => { document.querySelectorAll(sel).forEach((n) => { n.innerHTML = list.map(([a, c]) => tpl(a, c)).join(""); }); };
