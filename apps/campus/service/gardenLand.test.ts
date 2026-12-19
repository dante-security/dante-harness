import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { CLOUD_CUTOUTS, SPACE_LAND, makeLandPlane } from "./gardenLand.ts";

describe("gardenLand", () => {
  it("garden.usesTheHillAndTheHedges", () => {
    assert.equal(SPACE_LAND["space-harness"].url, "/brand/scenes/garden-hill-tree.webp");
    assert.equal(SPACE_LAND["space-quiet"].url, "/brand/scenes/garden-hedges-desk.webp");
    assert.equal(SPACE_LAND.campus, undefined);
    assert.ok(!Object.values(SPACE_LAND).some((land) => land.url.includes("garden-tree-right")));
  });

  it("garden.landLiesDown", () => {
    const land = makeLandPlane(10, 4);
    assert.ok(Math.abs(land.rotation.x + Math.PI / 2) < 1e-6, `tilt ${land.rotation.x}`);
    assert.equal(land.position.y, 0);
    assert.equal(land.material.transparent, true);
  });

  it("garden.grassFillsThePlane", () => {
    const hill = makeLandPlane(16, 8, null, SPACE_LAND["space-harness"].grassV);
    const uv = hill.geometry.getAttribute("uv");
    const vs = Array.from({ length: uv.count }, (_, i) => uv.getY(i));
    assert.ok(Math.min(...vs) >= 0.24, `v min ${Math.min(...vs)}`);
    assert.ok(Math.max(...vs) <= 0.43, `v max ${Math.max(...vs)}`);
  });

  it("garden.fourCloudCutouts", () => {
    assert.equal(CLOUD_CUTOUTS.length, 4);
    const files = CLOUD_CUTOUTS.map((cloud) => cloud.url).sort();
    assert.deepEqual(files, [
      "/brand/scenes/cloud-bank.webp",
      "/brand/scenes/cloud-low.webp",
      "/brand/scenes/cloud-round.webp",
      "/brand/scenes/cloud-wide.webp",
    ]);
  });
});
