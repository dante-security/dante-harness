import { describe, it } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { FleetFileFacade } from "../dataaccess/fleetFileFacade.ts";
import { FleetPictureFacade } from "../businesslogic/fleetPictureFacade.ts";
import { apparentHeight, cameraFor, distanceTo, FIGURE_HEIGHT, layoutFleet } from "./fleetLayout.ts";

const fixturePath = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../../fixtures/fleet.sample.json",
);

describe("fleetLayout", () => {
  it("layout.wideShotKeepsABody", async () => {
    const snapshot = await new FleetFileFacade().loadFleet(fixturePath);
    const picture = new FleetPictureFacade().picture(snapshot, { level: "island" }, 180);
    const layout = layoutFleet(picture.spaces);
    const cam = cameraFor(picture, layout);
    const person = layout.figures.find((item) => item.id === "spine-eng");
    assert.ok(person);
    const dist = distanceTo(cam, person.x, FIGURE_HEIGHT / 2, person.z);
    assert.ok(apparentHeight(dist, FIGURE_HEIGHT) >= 0.22, `apparent ${apparentHeight(dist, FIGURE_HEIGHT)}`);
  });
});
