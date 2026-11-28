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
