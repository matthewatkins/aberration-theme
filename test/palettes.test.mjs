import { test } from "node:test";
import assert from "node:assert/strict";
import { buildTheme } from "../src/template.mjs";
import { contrast, isHex } from "../src/color.mjs";
import dark from "../src/palettes/dark.mjs";
import light from "../src/palettes/light.mjs";

for (const palette of [dark, light]) {
  const name = palette["meta.name"];

  test(`${name}: every generated colour is a valid hex`, () => {
    const t = buildTheme(palette);
    for (const [k, v] of Object.entries(t.colors)) assert.ok(isHex(v), `${k}=${v}`);
    for (const r of t.tokenColors) if ("foreground" in r.settings) assert.ok(isHex(r.settings.foreground), JSON.stringify(r.scope));
    for (const [k, v] of Object.entries(t.semanticTokenColors)) assert.ok(isHex(typeof v === "string" ? v : v.foreground), k);
  });

  test(`${name}: list hover is visibly distinct from the surfaces it sits on`, () => {
    assert.ok(contrast(palette["bg.hover"], palette["bg.raised"]) >= 1.05, "hover vs raised");
    assert.ok(contrast(palette["bg.hover"], palette["bg.sidebar"]) >= 1.08, "hover vs sidebar");
  });
}
