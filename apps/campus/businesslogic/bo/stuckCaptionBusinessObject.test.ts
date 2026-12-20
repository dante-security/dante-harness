import { describe, it } from "node:test";
import assert from "node:assert/strict";
import type { AgentPose, MailEdge } from "../../commons/fleet.ts";
import { StuckCaptionBusinessObject } from "./stuckCaptionBusinessObject.ts";

const asOf = "2026-12-18T12:00:00.000Z";

function idleWaiting(id: string): AgentPose {
  return {
    id,
    role: "eng",
    name: id,
    live: "idle",
    mail: "waiting",
    mailWith: "arch",
    mailLine: "Waiting.",
    task: null,
    ship: { pr: null, tip: null },
  };
}

describe("StuckCaptionBusinessObject", () => {
  it("stuckCaption.idleWaitsForTheKnob", () => {
    const stuckCaption_bo = new StuckCaptionBusinessObject();
    const agent = idleWaiting("campus-eng");
    const edge: MailEdge = {
      from: "campus-eng",
      to: "campus-arch",
      kind: "question",
      line: "Waiting on the scene design.",
      at: "2026-12-18T11:59:00.000Z",
    };
    assert.equal(stuckCaption_bo.caption(agent, [edge], asOf, 180), null);
    assert.equal(
      stuckCaption_bo.caption(agent, [edge], asOf, 0),
      "Stuck: live is idle, mail is waiting.",
    );
    assert.equal(stuckCaption_bo.caption(agent, [], asOf, 0), null);
  });
});
