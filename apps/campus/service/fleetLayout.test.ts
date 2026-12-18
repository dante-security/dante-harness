import { describe, it } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { FleetFileFacade } from "../dataaccess/fleetFileFacade.ts";
import { FleetPictureFacade } from "../businesslogic/fleetPictureFacade.ts";
import { apparentHeight, cameraFor, distanceTo, FIGURE_HEIGHT, FOOT_SPAN, layoutFleet } from "./fleetLayout.ts";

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

  it("layout.neighborsClear", async () => {
    const snapshot = await new FleetFileFacade().loadFleet(fixturePath);
    const picture = new FleetPictureFacade().picture(snapshot, { level: "island" }, 180);
    const layout = layoutFleet(picture.spaces);
    for (const space of picture.spaces) {
      for (const team of space.teams) {
        const members = team.agents
          .map((agent) => layout.figures.find((item) => item.id === agent.id))
          .filter((item): item is NonNullable<typeof item> => item != null);
        for (let i = 0; i < members.length; i++) {
          for (let j = i + 1; j < members.length; j++) {
            const gap = Math.hypot(members[i].x - members[j].x, members[i].z - members[j].z);
            assert.ok(gap >= FOOT_SPAN, `${members[i].id} ${members[j].id} ${gap}`);
          }
        }
      }
    }
  });

  it("layout.padsDoNotOverlap", async () => {
    const snapshot = await new FleetFileFacade().loadFleet(fixturePath);
    const picture = new FleetPictureFacade().picture(snapshot, { level: "island" }, 180);
    const layout = layoutFleet(picture.spaces);
    const pads = [...layout.spaces, ...layout.teams];
    for (let i = 0; i < pads.length; i++) {
      for (let j = i + 1; j < pads.length; j++) {
        const gap = Math.hypot(pads[i].x - pads[j].x, pads[i].z - pads[j].z);
        assert.ok(gap >= pads[i].radius + pads[j].radius, `${pads[i].id} ${pads[j].id} ${gap}`);
      }
    }
  });
});
