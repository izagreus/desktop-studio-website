# Desktop Studio website

Source of https://desktop.nezerostudio.com, the website of [Desktop Studio](https://github.com/izagreus/desktop-studio) by Nezero Studio.

- Static site, no build step: `index.html` (English and Arabic; `?lang=ar` opens Arabic), `privacy.html`, `assets/home/`.
- `assets/home/`: `home.css`, `home.js` (page), `desk.js` (the demo desktop), `notch.js`, `widgets.js`, `kit.js`, the wallpapers, icons and font. The page loads nothing from other sites.
- After changing a file in `assets/home/`, raise every `?v=` in `index.html`: files are cached for 10 minutes, and old and new ones must not mix.
- Phones and upright tablets get an app-like version of the same page (tab bar, `phone` in `home.js`); `app.webmanifest` lets it be added to the home screen.
- `release.json` and the `<!--release-->` block in `index.html` are written by `node tools/site-release.mjs` from the
  newest public release of `izagreus/desktop-studio`. The page shows its date and highlights; downloads go to Microsoft Store.
- Preview on this PC: `node tools/preview.mjs`, then http://localhost:4192.
- Deployed by `.github/workflows/pages.yml` (GitHub Pages, Actions) on every push to `main`. Only the files listed there are published.

Product names and icons in the demo belong to their owners. The font is Rubik (SIL Open Font License, see `assets/home/rubik-license.txt`).

The app's source code is not in this repository.

Site history up to 2026-12-17 comes from the `site/` folder of `izagreus/desktop-studio`.
