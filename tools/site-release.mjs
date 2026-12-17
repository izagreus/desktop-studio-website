// Writes release.json, and the same data into index.html, from the newest stable release of the PUBLIC distribution
// repo izagreus/desktop-studio, so the website shows the right version and installer link without asking GitHub when
// a visitor opens it. Run after a release is published (tools/publish-release.mjs --finalize in the private repo):
//   node tools/site-release.mjs
// Reads public data only: works with or without a GitHub login (uses `gh` when present, else the public API).
// The three highlights (Arabic MSA and English) are kept from the file; the script warns when they belong to an
// older version, so they get rewritten for the new one.
// Keep the markers in index.html exactly: <!--release--><script id="release" type="application/json">…</script><!--/release-->
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const repo = "izagreus/desktop-studio";
const file = new URL("../release.json", import.meta.url);
const page = new URL("../index.html", import.meta.url);

async function api(path) {
  try {
    return JSON.parse(execFileSync("gh", ["api", path], { encoding: "utf8", maxBuffer: 64 << 20, stdio: ["ignore", "pipe", "ignore"] }));
  } catch {
    const r = await fetch(`https://api.github.com/${path}`, { headers: { accept: "application/vnd.github+json" } });
    if (!r.ok) throw new Error(`GitHub API ${r.status} for ${path}`);
    return r.json();
  }
}

const r = await api(`repos/${repo}/releases/latest`); // newest release that is not a draft or pre-release
const exe = r.assets.find((a) => /_x64-setup\.exe$/.test(a.name));
const all = await api(`repos/${repo}/releases?per_page=100`);
const downloads = all.flatMap((x) => x.assets).filter((a) => a.name.endsWith("-setup.exe")).reduce((t, a) => t + a.download_count, 0);

const old = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
const version = r.tag_name.replace(/^v/, "");
const out = {
  version,
  date: r.published_at.slice(0, 10),
  notes: r.html_url,
  exe: exe ? { url: exe.browser_download_url, name: exe.name, size: exe.size } : null,
  downloads,
  highlights: old.highlights ?? { version, ar: [], en: [] },
};
if (exe && !exe.browser_download_url.startsWith(`https://github.com/${repo}/releases/download/`)) throw new Error("installer link is not on the public distribution repo");
writeFileSync(file, JSON.stringify(out, null, 2) + "\n");
// The page reads it from a <script type="application/json"> block, so a visitor's browser asks no other site.
const html = readFileSync(page, "utf8");
const block = `<!--release--><script id="release" type="application/json">${JSON.stringify(out).replace(/</g, "\\u003c")}</script><!--/release-->`;
if (!/<!--release-->[\s\S]*?<!--\/release-->/.test(html)) throw new Error("index.html has no <!--release--> block");
writeFileSync(page, html.replace(/<!--release-->[\s\S]*?<!--\/release-->/, () => block));
console.log(`release.json: v${version} (${out.date}), installer ${exe ? exe.name : "NOT FOUND"}, ${downloads} downloads`);
if (out.highlights.version !== version) console.warn(`! highlights are for ${out.highlights.version}: rewrite them for ${version} in release.json`);
