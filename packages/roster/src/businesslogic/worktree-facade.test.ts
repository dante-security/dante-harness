import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { planWorktrees } from "./worktree-facade.ts";

describe("planWorktrees", () => {
  it("returns one branch and one directory per track under the mission root", () => {
    const result = planWorktrees("/missions/demo", ["roster"]);
    assert.deepEqual(result, {
      ok: true,
      slots: [
        {
          track: "roster",
          branch: "feat/roster",
          directory: "/missions/demo/roster",
        },
      ],
    });
  });

  it("plans every track in the list", () => {
    const result = planWorktrees("/missions/demo", ["roster", "spine"]);
    assert.equal(result.ok, true);
    if (result.ok) {
      assert.deepEqual(
        result.slots.map((slot) => slot.branch),
        ["feat/roster", "feat/spine"],
      );
      assert.deepEqual(
        result.slots.map((slot) => slot.directory),
        ["/missions/demo/roster", "/missions/demo/spine"],
      );
    }
  });

  it("strips trailing slashes on the mission root", () => {
    const result = planWorktrees("/missions/demo/", ["roster"]);
    assert.equal(result.ok, true);
    if (result.ok) {
      assert.equal(result.slots[0]?.directory, "/missions/demo/roster");
    }
  });

  it("returns an empty slot list for an empty track list", () => {
    assert.deepEqual(planWorktrees("/missions/demo", []), {
      ok: true,
      slots: [],
    });
  });

  it("refuses a duplicate track", () => {
    const result = planWorktrees("/missions/demo", ["roster", "roster"]);
    assert.equal(result.ok, false);
  });

  it("refuses uppercase, slashes, empty, and parent-path tracks", () => {
    assert.equal(planWorktrees("/missions/demo", ["Roster"]).ok, false);
    assert.equal(planWorktrees("/missions/demo", ["a/b"]).ok, false);
    assert.equal(planWorktrees("/missions/demo", [""]).ok, false);
    assert.equal(planWorktrees("/missions/demo", [".."]).ok, false);
  });

  it("refuses the whole plan when one track is illegal", () => {
    const result = planWorktrees("/missions/demo", ["roster", "bad/track"]);
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.equal("slots" in result, false);
    }
  });
});
