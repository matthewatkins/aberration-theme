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
