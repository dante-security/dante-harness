import { describe, it } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { FleetFileFacade } from "../dataaccess/fleetFileFacade.ts";
import { FleetPictureFacade } from "./fleetPictureFacade.ts";

const fixturePath = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../../fixtures/fleet.sample.json",
);

function collectKeys(value: unknown, keys: Set<string>): void {
  if (Array.isArray(value)) {
    for (const item of value) collectKeys(item, keys);
    return;
  }
  if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) {
      keys.add(key);
      collectKeys(child, keys);
    }
  }
}

describe("FleetPictureFacade", () => {
  it("picture.hasNoSend", async () => {
    const snapshot = await new FleetFileFacade().loadFleet(fixturePath);
    const picture = new FleetPictureFacade().picture(snapshot, { level: "island" }, 180);
    const keys = new Set<string>();
    collectKeys(picture, keys);
    assert.equal(keys.has("send"), false);
    assert.equal(keys.has("approve"), false);
    assert.equal(keys.has("mail-post"), false);
  });

  it("picture.worldHoldsEveryone", async () => {
    const snapshot = await new FleetFileFacade().loadFleet(fixturePath);
    const picture = new FleetPictureFacade().picture(snapshot, { level: "island" }, 180);
    assert.equal(picture.spaces.length, 2);
    const harness = picture.spaces[0];
    assert.equal(harness.skazi.id, "skazi-harness");
    assert.deepEqual(
      harness.teams.map((team) => team.id),
      ["spine", "campus"],
    );
    assert.equal(harness.teams[0].agents.length, 5);
    assert.equal(harness.teams[0].agents.find((agent) => agent.role === "sec")?.state, "stuck");
    assert.equal(picture.spaces[1].teams[0].id, "docs");
  });

  it("shipLane.openNotTheUrl", async () => {
    const snapshot = await new FleetFileFacade().loadFleet(fixturePath);
    const pictures = new FleetPictureFacade();
    const open = pictures.picture(
      snapshot,
      { level: "agent", spaceId: "space-quiet", teamId: "docs", agentId: "docs-tm" },
      180,
    );
    assert.equal(open.level, "agent");
    if (open.level !== "agent") return;
    assert.equal(open.agent.lanes.find((lane) => lane.label === "Ship")?.value, "open");
    const closed = pictures.picture(
      snapshot,
      { level: "agent", spaceId: "space-harness", teamId: "spine", agentId: "spine-sec" },
      180,
    );
    assert.equal(closed.level, "agent");
    if (closed.level !== "agent") return;
    assert.equal(closed.agent.lanes.find((lane) => lane.label === "Ship")?.value, "—");
  });
});
