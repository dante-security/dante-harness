import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { DISC_RGB, PAGE_RGB, SKY_SCALE, darkenSky, gradeSkyWithDisc } from "./skyGrade.ts";

describe("skyGrade", () => {
  it("darkenSky.scalesNotMixes", () => {
    const pixels = new Uint8ClampedArray([255, 200, 100, 255, 80, 80, 80, 255]);
    darkenSky(pixels);
    assert.equal(pixels[0], Math.round(255 * SKY_SCALE));
    assert.equal(pixels[4], Math.round(80 * SKY_SCALE));
    assert.ok(pixels[0] < 255);
    assert.ok(Math.abs(pixels[0] - PAGE_RGB[0]) > 20);
    assert.ok(pixels[0] - pixels[4] >= Math.round((255 - 80) * SKY_SCALE) - 1);
  });

  it("gradeSky.tintsWithDisc", () => {
    const pixels = new Uint8ClampedArray([255, 255, 255, 255]);
    gradeSkyWithDisc(pixels);
    assert.equal(pixels[0], DISC_RGB[0]);
    assert.equal(pixels[1], DISC_RGB[1]);
    assert.equal(pixels[2], DISC_RGB[2]);
  });
});
