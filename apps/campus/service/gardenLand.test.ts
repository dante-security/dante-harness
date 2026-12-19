import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { CLOUD_CUTOUTS, SPACE_LAND, TEAM_PAD, makeLandPlane } from "./gardenLand.ts";

describe("gardenLand", () => {
  it("garden.usesSoftPadsNotMurals", () => {
    assert.equal(SPACE_LAND["space-harness"].url, "/brand/scenes/cloud-logo-bed.webp");
    assert.equal(SPACE_LAND["space-quiet"].url, "/brand/scenes/cloud-logo-bed.webp");
    assert.equal(TEAM_PAD.url, "/brand/scenes/cloud-logo-bed.webp");
    assert.ok(SPACE_LAND["space-harness"].width <= 5);
    assert.ok(TEAM_PAD.width <= 4);
    assert.ok(!Object.values(SPACE_LAND).some((land) => land.url.includes("garden-hill")));
  });

  it("garden.landLiesDown", () => {
    const land = makeLandPlane(10, 4);
    assert.ok(Math.abs(land.rotation.x + Math.PI / 2) < 1e-6, `tilt ${land.rotation.x}`);
    assert.ok(land.position.y < 0);
    assert.equal(land.material.transparent, true);
    assert.ok(land.renderOrder < 0);
    assert.ok((land.material as { alphaTest: number }).alphaTest >= 0.4);
  });

  it("garden.padIsACircle", () => {
    const land = makeLandPlane(4, 4);
    assert.ok(land.geometry.type === "CircleGeometry" || land.geometry.type.includes("Circle"));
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
