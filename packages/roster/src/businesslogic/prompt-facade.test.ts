import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { fillPrompt } from "./prompt-facade.ts";

describe("fillPrompt", () => {
  it("replaces every mapped placeholder and leaves none behind", () => {
    const result = fillPrompt("You are <ME> on <TASK>.", {
      ME: "roster-eng",
      TASK: "roster",
    });
    assert.deepEqual(result, {
      ok: true,
      text: "You are roster-eng on roster.",
    });
  });

  it("fails with leftover names when a placeholder is missing from the map", () => {
    const result = fillPrompt("You are <ME> on <TASK>.", { ME: "roster-eng" });
    assert.deepEqual(result, { ok: false, leftover: ["TASK"] });
  });

  it("ignores extra map keys that do not appear", () => {
    const result = fillPrompt("You are <ME>.", {
      ME: "roster-eng",
      TASK: "roster",
    });
    assert.deepEqual(result, { ok: true, text: "You are roster-eng." });
  });

  it("fails when a replacement value still contains a placeholder", () => {
    const result = fillPrompt("You are <ME>.", { ME: "bot <ROLE>" });
    assert.deepEqual(result, { ok: false, leftover: ["ROLE"] });
  });

  it("fails when a value contains a mapped placeholder, regardless of key order", () => {
    const text = "You are <ME>.";
    const leftover = { ok: false, leftover: ["TASK"] };
    assert.deepEqual(
      fillPrompt(text, { ME: "<TASK>", TASK: "roster" }),
      leftover,
    );
    assert.deepEqual(
      fillPrompt(text, { TASK: "roster", ME: "<TASK>" }),
      leftover,
    );
  });

  it("leaves an injected placeholder when that name was also in the original", () => {
    const result = fillPrompt("You are <ME> on <TASK>.", {
      ME: "<TASK>",
      TASK: "roster",
    });
    assert.deepEqual(result, { ok: false, leftover: ["TASK"] });
  });

  it("does not return a half-filled text on failure", () => {
    const result = fillPrompt("You are <ME> on <TASK>.", { ME: "roster-eng" });
    assert.equal(result.ok, false);
    assert.equal("text" in result, false);
  });
});
