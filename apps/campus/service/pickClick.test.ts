import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { pickRankFor, preferredClick } from "./pickClick.ts";

describe("pickClick", () => {
  it("pick.figureBeatsLand", () => {
    const click = preferredClick([
      { click: { kind: "space", spaceId: "space-harness" }, rank: pickRankFor({ kind: "space", spaceId: "space-harness" }) },
      { click: { kind: "agent", agentId: "spine-tm" }, rank: pickRankFor({ kind: "agent", agentId: "spine-tm" }) },
    ]);
    assert.deepEqual(click, { kind: "agent", agentId: "spine-tm" });
  });

  it("pick.emptyIsOut", () => {
    assert.deepEqual(preferredClick([]), { kind: "out" });
  });

  it("pick.agentRankIsHighest", () => {
    assert.ok(pickRankFor({ kind: "agent", agentId: "x" }) > pickRankFor({ kind: "space", spaceId: "s" }));
    assert.ok(pickRankFor({ kind: "space", spaceId: "s" }) > pickRankFor({ kind: "out" }));
  });
});
