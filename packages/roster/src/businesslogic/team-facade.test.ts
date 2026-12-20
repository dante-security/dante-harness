import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { acceptTeam } from "./team-facade.ts";

describe("acceptTeam", () => {
  it("accepts tm, arch, eng, cr, sec in that order", () => {
    assert.equal(acceptTeam(["tm", "arch", "eng", "cr", "sec"]), true);
  });

  it("rejects a different order of the five roles", () => {
    assert.equal(acceptTeam(["arch", "tm", "eng", "cr", "sec"]), false);
  });

  it("rejects a team that includes the mission lead", () => {
    assert.equal(
      acceptTeam(["tm", "arch", "eng", "cr", "sec", "skazi"]),
      false,
    );
    assert.equal(acceptTeam(["skazi", "tm", "arch", "eng", "cr"]), false);
  });

  it("rejects a shorter team", () => {
    assert.equal(acceptTeam(["tm", "arch", "eng", "cr"]), false);
  });

  it("rejects a misspelled role", () => {
    assert.equal(acceptTeam(["tm", "arch", "engineer", "cr", "sec"]), false);
  });

  it("rejects a duplicate role", () => {
    assert.equal(acceptTeam(["tm", "arch", "eng", "eng", "sec"]), false);
  });

  it("rejects an empty list", () => {
    assert.equal(acceptTeam([]), false);
  });
});
