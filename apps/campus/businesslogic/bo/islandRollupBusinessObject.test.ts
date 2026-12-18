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

  it("island.shipStampKeepsTheFirst", () => {
    const space: SpacePose = {
      id: "space-two-prs",
      label: "Two prs",
      skazi: agent({ id: "skazi-x", role: "skazi" }),
      teams: [
        {
          id: "first",
          name: "first",
          task: "One",
          mail: [],
          agents: [
            agent({ id: "first-tm", role: "tm" }),
            agent({
              id: "first-arch",
              role: "arch",
              ship: { pr: "https://example.com/pull/1", tip: null },
            }),
            agent({ id: "first-eng", role: "eng" }),
            agent({ id: "first-cr", role: "cr" }),
            agent({ id: "first-sec", role: "sec" }),
          ],
        },
        {
          id: "second",
          name: "second",
          task: "Two",
          mail: [],
          agents: [
            agent({
              id: "second-tm",
              role: "tm",
              ship: { pr: "https://example.com/pull/2", tip: null },
            }),
            agent({ id: "second-arch", role: "arch" }),
            agent({ id: "second-eng", role: "eng" }),
            agent({ id: "second-cr", role: "cr" }),
            agent({ id: "second-sec", role: "sec" }),
          ],
        },
      ],
    };
    const rolled = new IslandRollupBusinessObject(
      new StuckCaptionBusinessObject(),
      "2026-12-18T12:00:00.000Z",
    ).roll(space, 180);
    assert.equal(rolled.shipStamp, "https://example.com/pull/1");
  });
});
