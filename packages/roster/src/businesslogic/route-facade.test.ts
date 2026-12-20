import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { allowMail } from "./route-facade.ts";

describe("allowMail mission lane", () => {
  it("lets the task manager mail the mission lead question, escalate, ready, and walk-signed", () => {
    for (const kind of ["question", "escalate", "ready", "walk-signed"]) {
      assert.equal(allowMail("mission", "tm", "skazi", kind), true, kind);
    }
  });

  it("lets the mission lead answer the task manager", () => {
    assert.equal(allowMail("mission", "skazi", "tm", "answer"), true);
  });

  it("lets task managers sync, question, and answer each other", () => {
    for (const kind of ["sync", "question", "answer"]) {
      assert.equal(allowMail("mission", "tm", "tm", kind), true, kind);
    }
  });

  it("rejects the mission lead asking the task manager a question", () => {
    assert.equal(allowMail("mission", "skazi", "tm", "question"), false);
  });

  it("rejects an engineer mailing the mission lead", () => {
    assert.equal(allowMail("mission", "eng", "skazi", "question"), false);
  });
});

describe("allowMail team lane", () => {
  it("lets any team role question or escalate to the task manager", () => {
    for (const from of ["tm", "arch", "eng", "cr", "sec"]) {
      assert.equal(allowMail("team", from, "tm", "question"), true, from);
      assert.equal(allowMail("team", from, "tm", "escalate"), true, from);
    }
  });

  it("lets the task manager answer any team role", () => {
    for (const to of ["tm", "arch", "eng", "cr", "sec"]) {
      assert.equal(allowMail("team", "tm", to, "answer"), true, to);
    }
  });

  it("lets the architect deliver design to the task manager", () => {
    assert.equal(allowMail("team", "arch", "tm", "design"), true);
  });

  it("lets the engineer send progress to any team role", () => {
    for (const to of ["tm", "arch", "eng", "cr", "sec"]) {
      assert.equal(allowMail("team", "eng", to, "progress"), true, to);
    }
  });

  it("lets the engineer mark done to reviewer, security, and task manager", () => {
    for (const to of ["cr", "sec", "tm"]) {
      assert.equal(allowMail("team", "eng", to, "done"), true, to);
    }
  });

  it("rejects engineer done to the architect", () => {
    assert.equal(allowMail("team", "eng", "arch", "done"), false);
  });

  it("lets the engineer question the architect", () => {
    assert.equal(allowMail("team", "eng", "arch", "question"), true);
  });

  it("lets the reviewer send a verdict to engineer and task manager", () => {
    assert.equal(allowMail("team", "cr", "eng", "verdict"), true);
    assert.equal(allowMail("team", "cr", "tm", "verdict"), true);
  });

  it("lets reviewer and security question and answer each other", () => {
    assert.equal(allowMail("team", "cr", "sec", "question"), true);
    assert.equal(allowMail("team", "cr", "sec", "answer"), true);
    assert.equal(allowMail("team", "sec", "cr", "question"), true);
    assert.equal(allowMail("team", "sec", "cr", "answer"), true);
  });

  it("lets reviewer and security sign off to the task manager", () => {
    assert.equal(allowMail("team", "cr", "tm", "signoff"), true);
    assert.equal(allowMail("team", "sec", "tm", "signoff"), true);
  });

  it("rejects task-manager sync on the team lane", () => {
    assert.equal(allowMail("team", "tm", "tm", "sync"), false);
  });

  it("rejects an engineer mailing the mission lead", () => {
    assert.equal(allowMail("team", "eng", "skazi", "progress"), false);
    assert.equal(allowMail("team", "eng", "skazi", "done"), false);
  });

  it("does not treat the mission lead as a team star", () => {
    assert.equal(allowMail("team", "skazi", "tm", "question"), false);
    assert.equal(allowMail("team", "tm", "skazi", "answer"), false);
  });

  it("has no architect answer mail", () => {
    assert.equal(allowMail("team", "arch", "eng", "answer"), false);
    assert.equal(allowMail("team", "arch", "tm", "answer"), false);
  });
});

describe("allowMail refusals", () => {
  it("rejects an unknown lane", () => {
    assert.equal(
      allowMail("fleet" as "mission", "tm", "skazi", "question"),
      false,
    );
  });

  it("rejects an empty party", () => {
    assert.equal(allowMail("team", "", "tm", "question"), false);
    assert.equal(allowMail("team", "eng", "", "progress"), false);
  });

  it("rejects an unknown kind", () => {
    assert.equal(allowMail("team", "eng", "tm", "whisper"), false);
    assert.equal(allowMail("mission", "tm", "skazi", ""), false);
  });
});
