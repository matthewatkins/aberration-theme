# Palette Build + Light Theme Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Generate the existing dark theme and a new cream light theme from one role-based palette, with zero dependencies.

**Architecture:** `src/palettes/{dark,light}.mjs` export flat objects mapping role names to hex values. `src/template.mjs` exports `buildTheme(palette)`, which returns the complete VS Code theme object, with every colour a palette role (plus an optional alpha suffix). `build.mjs` writes `themes/*.json`. A golden-file test proves the dark output equals today's file.

**Tech Stack:** Node ≥ 22 (machine has v26), ES modules (`.mjs`), `node:test` and `node:assert`, pnpm scripts. No dependencies.

**Spec:** `docs/superpowers/specs/2026-11-28-palette-build-and-light-theme-design.md`

## Global Constraints

- No dependencies or devDependencies. Scripts: `pnpm build` → `node build.mjs`, `pnpm test` → `node --test`.
- Generated dark theme must deep-equal the pre-refactor `themes/aberration-color-theme.json`.
- Generated files are committed; they're written as `JSON.stringify(theme, null, 2) + "\n"`.
- Light syntax roles: ≥ 4.5:1 contrast on light `bg.editor`. Comments: 2.5–3.2:1 (deliberately dull).
- Light syntax uses the dark hues darkened. No pastels.
- Both palettes have exactly the same set of role keys.

## Review Focus

- **Light key gaps:** a role missing from the light palette would put `undefined` into the theme, and VS Code would silently fall back to its own default colour. Test: the two palettes have identical key sets, and every generated value is a valid hex (Task 2 and Task 4).
- **Double alpha:** calling `withAlpha` on a colour that already has alpha would produce `#RRGGBBAA40`. It must throw (Task 1).
- **Stale generated files:** someone edits a palette but doesn't run the build. Test: the committed `themes/*.json` deep-equal `buildTheme(...)` output (Task 3).
- **Light theme not selectable:** `package.json` points at a missing file or uses the wrong `uiTheme`. Test: every `contributes.themes[].path` exists, and light uses `"vs"` (Task 4).
- **Source shipped in the `.vsix`:** checked with `vsce ls` in Task 5.

---

### Task 1: Colour helpers

**Files:**
- Create: `src/color.mjs`
- Test: `test/color.test.mjs`

**Interfaces:**
- Produces: `withAlpha(hex: string, alpha: string) -> string` (`alpha` is two hex digits, e.g. `"40"`); `contrast(fg: string, bg: string) -> number` (WCAG 2.x ratio, 6-digit hex in); `isHex(v: unknown) -> boolean` (matches `#RRGGBB` or `#RRGGBBAA`).

- [ ] **Step 1: Write the failing tests**

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { withAlpha, contrast, isHex } from "../src/color.mjs";

test("withAlpha appends alpha", () => assert.equal(withAlpha("#D78E38", "40"), "#D78E3840"));
test("withAlpha rejects colours that already have alpha", () => assert.throws(() => withAlpha("#D78E3840", "40")));
test("withAlpha rejects bad alpha", () => assert.throws(() => withAlpha("#D78E38", "4")));
test("contrast black/white is 21", () => assert.equal(Math.round(contrast("#000000", "#FFFFFF")), 21));
test("contrast is symmetric", () => assert.equal(contrast("#EEFCDC", "#111319"), contrast("#111319", "#EEFCDC")));
test("contrast known value", () => assert.equal(contrast("#EEFCDC", "#1D1D1B").toFixed(2), "15.75"));
test("isHex", () => {
  assert.ok(isHex("#AABBCC") && isHex("#AABBCC80"));
  assert.ok(!isHex("#ABC") && !isHex(undefined) && !isHex("AABBCC"));
});
```

- [ ] **Step 2: Run `node --test test/color.test.mjs`.** Expected: FAIL, because the module isn't found.
- [ ] **Step 3: Implement `src/color.mjs`.** Use the WCAG relative luminance formula (sRGB linearise with the 0.03928 threshold).
- [ ] **Step 4: Run `node --test test/color.test.mjs`.** Expected: all pass.
- [ ] **Step 5: Commit** `feat: colour helpers`

---

### Task 2: Dark palette + template, proven by golden file

**Files:**
- Create: `test/fixtures/dark-golden.json` (a byte copy of the current `themes/aberration-color-theme.json`; copy it **before** anything regenerates that file)
- Create: `src/palettes/dark.mjs`, `src/template.mjs`
- Test: `test/template.test.mjs`

**Interfaces:**
- Consumes: `withAlpha`, `isHex` from Task 1.
- Produces: `export default` palette objects (flat, role → `#RRGGBB`). `buildTheme(palette) -> object` (default and named export `buildTheme`) returns `{ name, type, semanticHighlighting: true, colors, tokenColors, semanticTokenColors }`. The palette carries `meta.name` (`"Aberration"`) and `meta.type` (`"dark"`). These are the only non-colour keys.

**Role names and dark values.** Every hex in the current file maps to exactly one of these roles. The template must use roles, never raw hex.

| Role | Dark | Used for (current keys) |
|---|---|---|
| `bg.edge` | `#0D0F13` | activity bar, title bar, status bar, inputs, sideBar/tab/status borders |
| `bg.editor` | `#111319` | editor, active tab, panel, terminal |
| `bg.sidebar` | `#13151C` | sideBar, section header |
| `bg.raised` | `#15171F` | tabs strip, inactive tab, widgets, suggest, dropdown, inactive list selection |
| `bg.hover` | `#1C1F27` | line highlight, list hover |
| `bg.active` | `#252933` | list active selection, borders (panel, widget, input, dropdown), indent guide |
| `fg.text` | `#EEFCDC` | foreground, editor fg, variables, ANSI white |
| `fg.soft` | `#B7B8A8` | title bar fg, terminal cursor bg |
| `fg.muted` | `#80887A` | sideBar fg |
| `fg.subtle` | `#7D8FA4` | description, section header fg, status bar fg, punctuation/operators |
| `fg.faint` | `#585F6D` | inactive tab/activity fg, placeholder, scrollbar (with alpha), git ignored, ANSI black |
| `fg.lineNumber` | `#4A505D` | line numbers, active indent guide |
| `fg.whitespace` | `#23262F` | editorWhitespace |
| `fg.onAccent` | `#15171F` | text on amber buttons/badges/debug bar |
| `accent.amber` | `#D78E38` | cursor, focus, find, badges, buttons, warnings, active line number |
| `accent.amberHover` | `#E09A0F` | button hover |
| `accent.orange` | `#E76725` | debugging bar, ANSI magenta |
| `accent.red` | `#EA2D3A` | errors, deletions |
| `accent.green` | `#5AB977` | additions |
| `accent.blue` | `#4D89C4` | info, modified |
| `accent.teal` | `#44A8B6` | ANSI cyan |
| `ansi.brightBlue` | `#4C89C5` | terminal.ansiBrightBlue |
| `selection.bg` | `#3C4E38` | editor selection, (+alpha) selection highlight |
| `selection.inactive` | `#2B3529` | inactive selection |
| `syntax.comment` | `#555C6B` | |
| `syntax.keyword` | `#D4A84B` | `keyword`, `keyword.control` |
| `syntax.declaration` | `#44A8B6` | storage…, `keyword.operator.new/expression` |
| `syntax.type` | `#7CC5CF` | types/classes + semantic class/interface/type/typeParameter/enum |
| `syntax.function` | `#4D89C4` | functions + semantic function, links |
| `syntax.method` | `#7DACCB` | methods + semantic method |
| `syntax.parameter` | `#D78E38` | params (italic) |
| `syntax.property` | `#AABBBA` | properties + semantic property |
| `syntax.string` | `#5AB977` | strings, inline code, inserted |
| `syntax.constant` | `#E76725` | numbers/constants, enumMember, headings |
| `syntax.self` | `#EA2D3A` | `variable.language`, selfKeyword, tags, invalid, deleted |
| `syntax.regex` | `#99A358` | regex, escapes |
| `syntax.attribute` | `#D78E38` | attribute names, `markup.changed` |
| `bracket.1` … `bracket.6` | `#D78E38` `#EA2D3A` `#5AB977` `#4D89C4` `#44A8B6` `#E76725` | bracket highlight + guides (alpha `66`) |

Where one current value serves two roles (e.g. `#D78E38` is `accent.amber`, `syntax.parameter`, `syntax.attribute` and `bracket.1`), use the role that names the job in the "Used for" column. For the ANSI keys: black → `fg.faint`, red/green/yellow/blue/magenta/cyan → `accent.red/green/amber/blue/orange/teal`, white → `fg.text`; the bright variants match, except brightBlue → `ansi.brightBlue`. `terminal.selectionBackground` is `withAlpha(fg.text, "40")`.

- [ ] **Step 1: Copy the fixture.** Run `cp themes/aberration-color-theme.json test/fixtures/dark-golden.json`.
- [ ] **Step 2: Write the failing tests** in `test/template.test.mjs`:

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildTheme } from "../src/template.mjs";
import dark from "../src/palettes/dark.mjs";
import { isHex } from "../src/color.mjs";

const golden = JSON.parse(readFileSync(new URL("./fixtures/dark-golden.json", import.meta.url)));

test("dark output equals pre-refactor theme", () => assert.deepStrictEqual(buildTheme(dark), golden));

test("every colour value is a valid hex", () => {
  const t = buildTheme(dark);
  for (const [k, v] of Object.entries(t.colors)) assert.ok(isHex(v), `${k}=${v}`);
  for (const r of t.tokenColors) if (r.settings.foreground) assert.ok(isHex(r.settings.foreground), JSON.stringify(r.scope));
  for (const [k, v] of Object.entries(t.semanticTokenColors)) assert.ok(isHex(typeof v === "string" ? v : v.foreground), k);
});
```

- [ ] **Step 3: Run `node --test test/template.test.mjs`.** Expected: FAIL, because the modules are missing.
- [ ] **Step 4: Implement `src/palettes/dark.mjs` and `src/template.mjs`** from the table above. Keep the current file's key order and token rule order, so a diff of the regenerated file is easy to read.
- [ ] **Step 5: Run `node --test`.** Expected: all pass. If deep-equal fails, the assertion diff names the key; fix the role mapping, not the fixture.
- [ ] **Step 6: Commit** `feat: role-based dark palette and theme template`

---

### Task 3: Build script, pnpm scripts, packaging ignore

**Files:**
- Create: `build.mjs`, `.vscodeignore`
- Modify: `package.json` (add `"scripts"`)
- Regenerate: `themes/aberration-color-theme.json`
- Test: `test/build.test.mjs`

**Interfaces:**
- Consumes: `buildTheme`, both palettes (light is added in Task 4; `build.mjs` iterates over a `targets` array, so Task 4 only adds an entry).
- Produces: `export const targets = [{ palette, file }]` in `build.mjs`, with `file` relative to the repo root (e.g. `"themes/aberration-color-theme.json"`). `build.mjs` writes the files only when run directly (`import.meta.main`, or a comparison of `process.argv[1]`), so tests can import `targets` without side effects.

- [ ] **Step 1: Write the failing test** `test/build.test.mjs`:

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { targets } from "../build.mjs";
import { buildTheme } from "../src/template.mjs";

test("committed theme files are up to date with palettes", () => {
  for (const { palette, file } of targets) {
    const onDisk = JSON.parse(readFileSync(new URL(`../${file}`, import.meta.url)));
    assert.deepStrictEqual(onDisk, buildTheme(palette), `${file} is stale. Run pnpm build`);
  }
});
```

- [ ] **Step 2: Run `node --test test/build.test.mjs`.** Expected: FAIL, because `build.mjs` is missing.
- [ ] **Step 3: Implement `build.mjs`.** Write each target as `JSON.stringify(theme, null, 2) + "\n"`.
- [ ] **Step 4: Add to `package.json`:** `"scripts": { "build": "node build.mjs", "test": "node --test" }`.
- [ ] **Step 5: Create `.vscodeignore`:**

```
src/**
test/**
docs/**
build.mjs
.vscode/**
.gitignore
**/*.vsix
```

- [ ] **Step 6: Run `pnpm build && pnpm test`.** Expected: all pass. The regenerated dark file differs from before only in whitespace and layout; the Task 2 golden test proves the content is identical.
- [ ] **Step 7: Commit** `feat: build script and pnpm scripts`

---

### Task 4: Light palette and registration

**Files:**
- Create: `src/palettes/light.mjs`
- Modify: `build.mjs` (add target `themes/aberration-light-color-theme.json`), `package.json` (`contributes.themes`)
- Generate: `themes/aberration-light-color-theme.json`
- Test: `test/light.test.mjs`

**Interfaces:**
- Consumes: Tasks 1–3.
- Produces: the light palette (`meta.name: "Aberration Light"`, `meta.type: "light"`).

**Starting light values** (checked against `#EEFCDC`; the user tunes them by eye afterwards):

| Role | Light | | Role | Light |
|---|---|---|---|---|
| `bg.edge` | `#D9E8C6` | | `syntax.comment` | `#939A89` |
| `bg.editor` | `#EEFCDC` | | `syntax.keyword` | `#85691C` |
| `bg.sidebar` | `#E8F6D6` | | `syntax.declaration` | `#2E7781` |
| `bg.raised` | `#E4F2D2` | | `syntax.type` | `#1E5A63` |
| `bg.hover` | `#E5F3D3` | | `syntax.function` | `#2C5F93` |
| `bg.active` | `#D5E5C2` | | `syntax.method` | `#3F7398` |
| `fg.text` | `#1D1D1B` | | `syntax.parameter` | `#A0581A` |
| `fg.soft` | `#3A3F35` | | `syntax.property` | `#5B7170` |
| `fg.muted` | `#5E6656` | | `syntax.string` | `#347B4A` |
| `fg.subtle` | `#56677A` | | `syntax.constant` | `#B64B14` |
| `fg.faint` | `#8A9180` | | `syntax.self` | `#C81E2B` |
| `fg.lineNumber` | `#9AA090` | | `syntax.regex` | `#6A713D` |
| `fg.whitespace` | `#CBD8BC` | | `syntax.attribute` | `#97601E` |
| `fg.onAccent` | `#EEFCDC` | | `selection.bg` | `#C9DDB8` |
| `accent.amber` | `#A8661C` | | `selection.inactive` | `#DCEACB` |
| `accent.amberHover` | `#8A5518` | | `ansi.brightBlue` | `#2C5F93` |
| `accent.orange` | `#B64B14` | | `bracket.1`–`6` | `#97601E` `#C81E2B` `#347B4A` `#2C5F93` `#2E7781` `#B64B14` |
| `accent.red` | `#C81E2B` | | | |
| `accent.green` | `#347B4A` | | | |
| `accent.blue` | `#2C5F93` | | | |
| `accent.teal` | `#2E7781` | | | |

ANSI in light follows the same template mapping. Black is `fg.faint` and white is `fg.text`, which satisfies the spec ("white maps to dark text tones").

- [ ] **Step 1: Write the failing tests** `test/light.test.mjs`:

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import dark from "../src/palettes/dark.mjs";
import light from "../src/palettes/light.mjs";
import { contrast } from "../src/color.mjs";

const bg = light["bg.editor"];
const syntax = ["keyword","declaration","type","function","method","parameter","property","string","constant","self","regex","attribute"];

test("palettes have identical role keys", () =>
  assert.deepStrictEqual(Object.keys(light).sort(), Object.keys(dark).sort()));
test("light syntax ≥ 4.5:1", () => {
  for (const r of syntax) assert.ok(contrast(light[`syntax.${r}`], bg) >= 4.5, r);
});
test("light text ≥ 12:1", () => assert.ok(contrast(light["fg.text"], bg) >= 12));
test("light comments deliberately dull (2.5–3.2)", () => {
  const c = contrast(light["syntax.comment"], bg); assert.ok(c >= 2.5 && c <= 3.2, String(c));
});
test("light cursor/accent amber ≥ 3:1", () => assert.ok(contrast(light["accent.amber"], bg) >= 3));
test("text on selection ≥ 7:1", () => assert.ok(contrast(light["fg.text"], light["selection.bg"]) >= 7));
test("package.json registers both themes", () => {
  const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url)));
  const themes = pkg.contributes.themes;
  assert.deepStrictEqual(themes.map(t => [t.label, t.uiTheme]), [["Aberration","vs-dark"],["Aberration Light","vs"]]);
  for (const t of themes) assert.ok(existsSync(new URL(`../${t.path}`, import.meta.url)), t.path);
});
```

- [ ] **Step 2: Run `pnpm test`.** Expected: FAIL, because the light palette is missing.
- [ ] **Step 3: Create `src/palettes/light.mjs`** with the table values. Add the target to `build.mjs` and the theme entry to `package.json` (`"label": "Aberration Light", "uiTheme": "vs", "path": "./themes/aberration-light-color-theme.json"`).
- [ ] **Step 4: Run `pnpm build && pnpm test`.** Expected: all pass, and the dark golden test is still green.
- [ ] **Step 5: Manual check.** Press F5, select "Aberration Light", and open a TS file, the explorer and a terminal. Report anything that falls back to VS Code's defaults to the user for tuning.
- [ ] **Step 6: Commit** `feat: Aberration Light theme`

---

### Task 5: Publish-ready tidy-up

**Files:**
- Modify: `package.json`
- Create: `LICENSE`, `README.md`

- [ ] **Step 1: Ask the user** for the publisher ID, the license and the repository URL. Don't guess them.
- [ ] **Step 2: Update `package.json`.** Set `publisher`; set `description` to "Dark and light themes built on the Aberrant Engineering palette."; add `repository`, `license` and `keywords` (`["theme","dark","light","color-theme"]`); add the script `"package": "pnpm dlx @vscode/vsce package --no-dependencies"`.
- [ ] **Step 3: Add the `LICENSE` text** for the chosen license, and a short `README.md` covering what the theme is, both variants, `pnpm build`/`pnpm test`, and a placeholder for screenshots.
- [ ] **Step 4: Run `pnpm package`.** Expected: produces a `.vsix` with no warnings. Then run `pnpm dlx @vscode/vsce ls --no-dependencies`. Expected: the list contains only `package.json`, `README.md`, `LICENSE` and `themes/*.json`.
- [ ] **Step 5: Commit** `chore: publish-ready package metadata`
