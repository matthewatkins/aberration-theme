import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildTheme } from "../src/template.mjs";
import dark from "../src/palettes/dark.mjs";

const golden = JSON.parse(readFileSync(new URL("./fixtures/dark-golden.json", import.meta.url)));

test("dark output equals pre-refactor theme", () => assert.deepStrictEqual(buildTheme(dark), golden));

