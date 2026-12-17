# Desktop Studio website

Source of https://desktop.nezerostudio.com, the website of [Desktop Studio](https://github.com/izagreus/desktop-studio) by Nezero Studio.

- Static site: `index.html` (Arabic and English), `privacy.html`, `assets/`.
- `release.json` and the `<!--release-->` block in `index.html` are written by `node tools/site-release.mjs` from the
  newest public release of `izagreus/desktop-studio`. The live download counter reads the same public API in the
  visitor's browser. No credentials are used anywhere.
- Deployed by `.github/workflows/pages.yml` (GitHub Pages, Actions) on every push to `main`.

The app's source code is not in this repository.

Site history up to 2026-12-17 comes from the `site/` folder of `izagreus/desktop-studio`.
