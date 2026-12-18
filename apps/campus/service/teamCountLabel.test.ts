import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { teamCountLabel } from "./teamCountLabel.ts";

describe("teamCountLabel", () => {
  it("island.quietSaysOneTeam", () => {
    assert.equal(teamCountLabel(1), "1 team");
    assert.equal(teamCountLabel(2), "2 teams");
  });
});
