import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const file = (p) => new URL(`../${p}`, import.meta.url);

test("icon is a 256x256 PNG", () => {
  const buf = readFileSync(file("images/icon.png"));
  assert.equal(buf.subarray(1, 4).toString("ascii"), "PNG");
  assert.equal(buf.readUInt32BE(16), 256); // IHDR width
  assert.equal(buf.readUInt32BE(20), 256); // IHDR height
});
test("icon source uses only brand colours", () => {
  const svg = readFileSync(file("images/icon.svg"), "utf8");
  const hexes = new Set(svg.match(/#[0-9A-Fa-f]{6}/g).map((h) => h.toUpperCase()));
  assert.deepStrictEqual([...hexes].sort(), ["#191918", "#D78E38", "#E76725", "#EA2D3A"]);
});

const pkg = JSON.parse(readFileSync(file("package.json")));
const repo = "https://github.com/matthewatkins/aberration-theme";

test("registry metadata", () => {
  assert.deepStrictEqual(pkg.repository, { type: "git", url: `${repo}.git` });
  assert.equal(pkg.homepage, `${repo}#readme`);
  assert.deepStrictEqual(pkg.bugs, { url: `${repo}/issues` });
  assert.equal(pkg.icon, "images/icon.png");
  assert.deepStrictEqual(pkg.galleryBanner, { color: "#191918", theme: "dark" });
  assert.equal(pkg.publisher, "aberrant-engineering");
  assert.ok(!pkg.scripts.package.includes("--allow-missing-repository"));
});

test("readme images exist", () => {
  const md = readFileSync(file("README.md"), "utf8").replace(/<!--[\s\S]*?-->/g, "");
  for (const [, src] of md.matchAll(/!\[[^\]]*\]\(([^)\s]+)/g))
    if (!/^https?:/.test(src)) assert.ok(existsSync(file(src)), src);
});
test("changelog covers the current version", () =>
  assert.match(readFileSync(file("CHANGELOG.md"), "utf8"), new RegExp(`## ${pkg.version.replace(/\./g, "\\.")}`)));
