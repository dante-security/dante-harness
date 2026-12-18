import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { FleetFileFacade } from "./fleetFileFacade.ts";
import { campusStuckAfter } from "../campus.config.ts";

const fixturePath = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../../fixtures/fleet.sample.json",
);

describe("FleetFileFacade", () => {
  it("loadFleet.readsTheSample", async () => {
    const snapshot = await new FleetFileFacade().loadFleet(fixturePath);
    const ids = snapshot.spaces.map((space) => space.id);
    assert.deepEqual(ids, ["space-harness", "space-quiet"]);
  });

  it("readStuckAfter.usesTheProductDefault", async () => {
    const missing = path.join(tmpdir(), "campus-no-harness-config.json");
    const stuckAfter = await new FleetFileFacade().readStuckAfter(missing, campusStuckAfter);
    assert.equal(stuckAfter.seconds, 180);
    assert.equal(stuckAfter.source, "product default");
  });

  it("readStuckAfter.readsTheRootKey", async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "campus-harness-"));
    const file = path.join(dir, "harness.config.json");
    await writeFile(file, JSON.stringify({ stuck_after_s: 90 }));
    try {
      const stuckAfter = await new FleetFileFacade().readStuckAfter(file, campusStuckAfter);
      assert.equal(stuckAfter.seconds, 90);
      assert.equal(stuckAfter.source, "harness.config.json");
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});
