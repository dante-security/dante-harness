import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { CLOUD_CUTOUTS, SPACE_LAND, TEAM_LAND, makeLandPlane } from "./gardenLand.ts";

describe("gardenLand", () => {
  it("garden.usesTheHillAndTheHedges", () => {
    assert.equal(SPACE_LAND["space-harness"].url, "/brand/scenes/garden-hill-tree.webp");
    assert.equal(TEAM_LAND.campus.url, "/brand/scenes/garden-tree-right.webp");
    assert.equal(SPACE_LAND["space-quiet"].url, "/brand/scenes/garden-hedges-desk.webp");
  });

  it("garden.landStandsUpright", () => {
    const land = makeLandPlane(10, 4);
    assert.equal(land.rotation.x, 0);
    assert.equal(land.position.y, 2);
    assert.equal(land.material.transparent, true);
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
