import { describe, it } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { FleetFileFacade } from "../dataaccess/fleetFileFacade.ts";
import { FleetClickFacade } from "./fleetClickFacade.ts";

const fixturePath = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../../fixtures/fleet.sample.json",
);

describe("FleetClickFacade", () => {
  it("drill.spaceHarness", async () => {
    const snapshot = await new FleetFileFacade().loadFleet(fixturePath);
    const { picture } = new FleetClickFacade().apply(
      snapshot,
      { level: "island" },
      { kind: "space", spaceId: "space-harness" },
      180,
    );
    assert.equal(picture.level, "space");
    if (picture.level !== "space") return;
    assert.equal(picture.skazi.mailWith, "campus-tm");
    assert.deepEqual(
      picture.teams.map((team) => team.id),
      ["spine", "campus"],
    );
  });

  it("drill.spineYard", async () => {
    const snapshot = await new FleetFileFacade().loadFleet(fixturePath);
    const clicks = new FleetClickFacade();
    const atSpace = clicks.apply(
      snapshot,
      { level: "island" },
      { kind: "space", spaceId: "space-harness" },
      180,
    );
    const { picture } = clicks.apply(
      snapshot,
      atSpace.selection,
      { kind: "team", teamId: "spine" },
      180,
    );
    assert.equal(picture.level, "team");
    if (picture.level !== "team") return;
    assert.deepEqual(
      picture.team.agents.map((agent) => agent.role),
      ["tm", "arch", "eng", "cr", "sec"],
    );
    const engineer = picture.team.agents.find((agent) => agent.role === "eng");
    const reviewer = picture.team.agents.find((agent) => agent.role === "cr");
    const security = picture.team.agents.find((agent) => agent.role === "sec");
    assert.equal(engineer?.live, "working");
    assert.equal(engineer?.mail, "sending");
    assert.equal(reviewer?.mail, "waiting");
    assert.equal(security?.live, "blocked");
    assert.equal(security?.mail, "need-you");
    assert.deepEqual(picture.team.arrows, [
      { from: "spine-eng", to: "spine-tm", line: "Bus round-trip test is red." },
      { from: "spine-sec", to: "spine-tm", line: "Redis URL must come from config, not the code." },
    ]);
  });

  it("drill.spineSec", async () => {
    const snapshot = await new FleetFileFacade().loadFleet(fixturePath);
    const clicks = new FleetClickFacade();
    const atYard = clicks.apply(
      snapshot,
      clicks.apply(snapshot, { level: "island" }, { kind: "space", spaceId: "space-harness" }, 180)
        .selection,
      { kind: "team", teamId: "spine" },
      180,
    );
    const { picture } = clicks.apply(
      snapshot,
      atYard.selection,
      { kind: "agent", agentId: "spine-sec" },
      180,
    );
    assert.equal(picture.level, "agent");
    if (picture.level !== "agent") return;
    assert.deepEqual(
      picture.agent.lanes.map((lane) => lane.label),
      ["Live", "Mail", "Task", "Ship"],
    );
    assert.equal(picture.agent.stuck, "Stuck: live is blocked, mail is need-you.");
  });

  it("drill.trailJumps", async () => {
    const snapshot = await new FleetFileFacade().loadFleet(fixturePath);
    const clicks = new FleetClickFacade();
    const person = {
      level: "agent" as const,
      spaceId: "space-harness",
      teamId: "campus",
      agentId: "campus-eng",
    };
    assert.equal(clicks.apply(snapshot, person, { kind: "island" }, 180).selection.level, "island");
    assert.deepEqual(
      clicks.apply(snapshot, person, { kind: "space", spaceId: "space-harness" }, 180).selection,
      { level: "space", spaceId: "space-harness" },
    );
    assert.equal(clicks.apply(snapshot, person, { kind: "out" }, 180).selection.level, "island");
  });

  it("drill.personFromWide", async () => {
    const snapshot = await new FleetFileFacade().loadFleet(fixturePath);
    const { selection, picture } = new FleetClickFacade().apply(
      snapshot,
      { level: "island" },
      { kind: "agent", agentId: "spine-sec" },
      180,
    );
    assert.equal(selection.level, "agent");
    assert.equal(picture.level, "agent");
    if (picture.level !== "agent") return;
    assert.equal(picture.agent.id, "spine-sec");
    assert.equal(picture.spaces.length, 2);
  });

  it("drill.campusEng", async () => {
    const snapshot = await new FleetFileFacade().loadFleet(fixturePath);
    const clicks = new FleetClickFacade();
    const atYard = clicks.apply(
      snapshot,
      clicks.apply(snapshot, { level: "island" }, { kind: "space", spaceId: "space-harness" }, 180)
        .selection,
      { kind: "team", teamId: "campus" },
      180,
    );
    const { picture } = clicks.apply(
      snapshot,
      atYard.selection,
      { kind: "agent", agentId: "campus-eng" },
      180,
    );
    assert.equal(picture.level, "agent");
    if (picture.level !== "agent") return;
    assert.equal(picture.agent.live, "idle");
    assert.equal(picture.agent.mailWith, "campus-arch");
    assert.equal(picture.agent.stuck, null);
  });
});
