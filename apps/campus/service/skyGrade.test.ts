import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { DISC_RGB, PAGE_RGB, SKY_TOWARD_PAGE, darkenSkyTowardPage, gradeSkyWithDisc } from "./skyGrade.ts";

describe("skyGrade", () => {
  it("darkenSky.movesTowardPage", () => {
    const pixels = new Uint8ClampedArray([255, 255, 255, 255]);
    darkenSkyTowardPage(pixels, SKY_TOWARD_PAGE);
    const expected = Math.round(255 * (1 - SKY_TOWARD_PAGE) + PAGE_RGB[0] * SKY_TOWARD_PAGE);
    assert.equal(pixels[0], expected);
    assert.ok(pixels[0] < 255);
    assert.ok(pixels[0] > PAGE_RGB[0]);
  });

  it("gradeSky.tintsWithDisc", () => {
    const pixels = new Uint8ClampedArray([255, 255, 255, 255]);
    gradeSkyWithDisc(pixels);
    assert.equal(pixels[0], DISC_RGB[0]);
    assert.equal(pixels[1], DISC_RGB[1]);
    assert.equal(pixels[2], DISC_RGB[2]);
  });
});
