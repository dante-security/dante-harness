import { describe, it } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { AgentPose, SpacePose } from "../../commons/fleet.ts";
import { FleetFileFacade } from "../../dataaccess/fleetFileFacade.ts";
import { StuckCaptionBusinessObject } from "./stuckCaptionBusinessObject.ts";
import { IslandRollupBusinessObject } from "./islandRollupBusinessObject.ts";

const fixturePath = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../../../fixtures/fleet.sample.json",
);

function agent(partial: Partial<AgentPose> & { id: string; role: AgentPose["role"] }): AgentPose {
  return {
    name: partial.id,
    live: "idle",
    mail: "quiet",
    mailWith: null,
    mailLine: "",
    task: null,
    ship: { pr: null, tip: null },
    ...partial,
  };
}

describe("IslandRollupBusinessObject", () => {
  it("island.showsBothSpaces", async () => {
    const snapshot = await new FleetFileFacade().loadFleet(fixturePath);
    const islandRollup_bo = new IslandRollupBusinessObject(
      new StuckCaptionBusinessObject(),
      snapshot.asOf,
    );
    const harness = islandRollup_bo.roll(snapshot.spaces[0], 180);
    const quiet = islandRollup_bo.roll(snapshot.spaces[1], 180);
    assert.equal(harness.skaziLive, "working");
    assert.equal(harness.teamCount, 2);
    assert.equal(harness.workingTeams, 2);
    assert.equal(harness.withYouTeams, 1);
    assert.equal(harness.waitingTeams, 2);
    assert.equal(harness.stuckTeams, 1);
    assert.deepEqual(quiet.doneTeamNames, ["docs"]);
    assert.equal(quiet.shipStamp, "https://example.com/pull/12");
    assert.equal(quiet.workingTeams, 0);
    assert.equal(quiet.withYouTeams, 0);
    assert.equal(quiet.waitingTeams, 0);
    assert.equal(quiet.stuckTeams, 0);
  });

  it("island.withYouIsNotWorking", () => {
    const space: SpacePose = {
      id: "space-only-you",
      label: "Only you",
      skazi: agent({ id: "skazi-x", role: "skazi", live: "idle" }),
      teams: [
        {
          id: "solo",
          name: "solo",
          task: "Wait",
          mail: [],
          agents: [
            agent({ id: "solo-tm", role: "tm", live: "with-you" }),
            agent({ id: "solo-arch", role: "arch" }),
            agent({ id: "solo-eng", role: "eng" }),
            agent({ id: "solo-cr", role: "cr" }),
            agent({ id: "solo-sec", role: "sec" }),
          ],
        },
      ],
    };
    const rolled = new IslandRollupBusinessObject(
      new StuckCaptionBusinessObject(),
      "2026-12-18T12:00:00.000Z",
    ).roll(space, 180);
    assert.equal(rolled.withYouTeams, 1);
    assert.equal(rolled.workingTeams, 0);
  });
});
