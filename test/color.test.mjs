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
