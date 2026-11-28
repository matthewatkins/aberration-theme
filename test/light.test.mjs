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
  assert.deepStrictEqual(themes.map(t => [t.label, t.uiTheme]), [["Aberration Dark","vs-dark"],["Aberration Light","vs"]]);
  for (const t of themes) assert.ok(existsSync(new URL(`../${t.path}`, import.meta.url)), t.path);
});
