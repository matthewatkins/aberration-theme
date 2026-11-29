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
