# Registry listing, README and icon Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the Marketplace / Open VSX listing complete: icon, banner, metadata, README, CHANGELOG.

**Architecture:** Static assets plus `package.json` fields. A new `test/listing.test.mjs` (node:test, like the existing suite) pins the metadata, the icon file and the README's image hygiene. `pnpm package` is the end-to-end check.

**Tech Stack:** Node `node:test`, ImageMagick (`/opt/homebrew/bin/magick`) for SVG→PNG, `@vscode/vsce` via `pnpm dlx`.

**Spec:** `docs/superpowers/specs/2026-11-29-registry-listing-and-icon-design.md`

## Global Constraints

- Brand hex values, exact: Near Black `#191918`, Amber Gold `#D78E38`, Burnt Orange `#E76725`, Signal Red `#EA2D3A`.
- Repo URL: `https://github.com/matthewatkins/aberration-theme`. `publisher` stays `aberrant-engineering`. `displayName` stays `Aberration Theme`.
- No theme colour changes; `themes/*.json` and `src/` untouched.
- pnpm, never npm.

## Review Focus

- Icon missing from the packaged .vsix (excluded by `.vscodeignore`) → `vsce ls` must list `images/icon.png` (Task 2, Step 4).
- README references an image that does not exist → store shows a broken image (Task 3 test `readme images exist`).
- Screenshots or the SVG source bloating the .vsix → `vsce ls` must not list `images/icon.svg` or `images/screenshots/` (Task 2, Step 4).
- PNG not actually 256×256 or not a PNG (Marketplace rejects SVG, wants ≥128px) → Task 1 test reads the IHDR.
- `pnpm package` failing once `--allow-missing-repository` is removed → Task 2, Step 4 runs it.

---

### Task 1: Icon

**Files:**
- Create: `images/icon.svg`, `images/icon.png`
- Create: `test/listing.test.mjs`

**Interfaces:**
- Produces: `images/icon.png` (256×256 PNG), used by Task 2's `icon` field.

- [ ] **Step 1: Write the failing test** in `test/listing.test.mjs`:

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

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
```

- [ ] **Step 2: Run** `pnpm test` → the two new tests FAIL (ENOENT).

- [ ] **Step 3: Write `images/icon.svg`.** `viewBox="0 0 256 256"`. Background: `<rect width="256" height="256" rx="56" fill="#191918"/>`. Stripes: the three rects from the Figma Thermal Stripes component, verbatim, inside `<g transform="translate(41.6 87.5) scale(1.6)">`:

```svg
<rect width="24.2006" height="53.8224" rx="6.13167" transform="matrix(1 0 -0.34202 0.939693 18.4083 0)" fill="#D78E38"/>
<rect width="24.2006" height="53.8224" rx="6.13167" transform="matrix(1 0 -0.34202 0.939693 51.0973 0)" fill="#E76725"/>
<rect width="24.2006" height="53.8224" rx="6.13167" transform="matrix(1 0 -0.34202 0.939693 83.7994 0.110748)" fill="#EA2D3A"/>
```

(The group's natural bbox is 108×50.6; ×1.6 = 173×81, centred in 256.)

- [ ] **Step 4: Render** `magick -background none -density 576 images/icon.svg -resize 256x256 images/icon.png`. Open the PNG and check it by eye: transparent corners, crisp skewed bars, visually centred. If magick's SVG delegate renders badly, use `pnpm dlx @resvg/resvg-js-cli --fit-width 256 images/icon.svg images/icon.png` instead. Record the command used in the README's Development section (Task 3).

- [ ] **Step 5: Run** `pnpm test` → all PASS.

- [ ] **Step 6: Commit** `git add images test/listing.test.mjs && git commit -m "feat: marketplace icon from the thermal stripes motif"`

### Task 2: package.json metadata and packaging

**Files:**
- Modify: `package.json`, `.vscodeignore`
- Test: `test/listing.test.mjs`

**Interfaces:**
- Consumes: `images/icon.png` from Task 1.

- [ ] **Step 1: Add failing test** to `test/listing.test.mjs`:

```js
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
```

- [ ] **Step 2: Run** `pnpm test` → "registry metadata" FAILS.

- [ ] **Step 3: Edit `package.json`** to the values asserted. Also: `description` → `"Dark and light themes in the Aberrant Engineering palette: green-tinted cream, amber, orange and red, on calm blue-grey or cream backgrounds."`; add keywords `"cream"`, `"amber"`, `"warm"`, `"aberrant"`, `"aberration"`. Edit `.vscodeignore`: add `images/icon.svg` and `images/screenshots/**`.

- [ ] **Step 4: Verify packaging.**
Run `pnpm test` → all PASS.
Run `pnpm package` → writes `aberration-theme-0.1.6.vsix` with no repository warning.
Run `pnpm dlx @vscode/vsce ls --no-dependencies` → lists `images/icon.png`, `README.md`, `CHANGELOG.md` (after Task 3), `LICENSE`, both theme JSONs; does **not** list `images/icon.svg`, `images/screenshots/`, `src/`, `test/`, `docs/`.

- [ ] **Step 5: Commit** `git add package.json .vscodeignore test/listing.test.mjs && git commit -m "chore: registry metadata, icon and banner"`

### Task 3: README and CHANGELOG

**Files:**
- Modify: `README.md`
- Create: `CHANGELOG.md`
- Test: `test/listing.test.mjs`

- [ ] **Step 1: Add failing tests:**

(Add `existsSync` to the file's existing `node:fs` import.)

```js
test("readme images exist", () => {
  const md = readFileSync(file("README.md"), "utf8").replace(/<!--[\s\S]*?-->/g, "");
  for (const [, src] of md.matchAll(/!\[[^\]]*\]\(([^)\s]+)/g))
    if (!/^https?:/.test(src)) assert.ok(existsSync(file(src)), src);
});
test("changelog covers the current version", () =>
  assert.match(readFileSync(file("CHANGELOG.md"), "utf8"), new RegExp(`## ${pkg.version.replace(/\./g, "\\.")}`)));
```

- [ ] **Step 2: Run** `pnpm test` → changelog test FAILS.

- [ ] **Step 3: Write `README.md`**, in this order: title + one-paragraph pitch; **Themes** (Dark: blue-grey editor `#15171E`, cream text; Light: editor on the brand cream); **Screenshots** inside an HTML comment, pre-wired as `![Aberration Dark](images/screenshots/dark.png)` and `![Aberration Light](images/screenshots/light.png)` with a note to uncomment once captured; **Install** (Marketplace search "Aberration", Open VSX, `ext install aberrant-engineering.aberration-theme`, then *Preferences: Color Theme*); **Palette** table (Near Black, Cream `#EEFCDC`, Amber `#D78E38`, Orange `#E76725`, Red `#EA2D3A`, Blue `#4D89C4`, Teal `#44A8B6`, Green `#5AB977`); existing **Development** section plus the icon render command from Task 1; **License** MIT, © Aberrant Engineering LLC.

- [ ] **Step 4: Write `CHANGELOG.md`** with `## 0.1.6` (first public release: Aberration Dark, Aberration Light, palette-driven build).

- [ ] **Step 5: Run** `pnpm test` → all PASS; re-run `pnpm dlx @vscode/vsce ls --no-dependencies` and confirm `CHANGELOG.md` is listed.

- [ ] **Step 6: Commit** `git add README.md CHANGELOG.md test/listing.test.mjs && git commit -m "docs: store README and changelog"`
