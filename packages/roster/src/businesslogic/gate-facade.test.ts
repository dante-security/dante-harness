import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  engineerMayFinishFix,
  questionMustEscalate,
  reviewRoundAllowed,
} from "./gate-facade.ts";

describe("engineerMayFinishFix", () => {
  it("does not let the engineer finish a fix until the architect has answered", () => {
    assert.equal(engineerMayFinishFix(false), false);
  });

  it("lets the engineer finish a fix after the architect answered that list", () => {
    assert.equal(engineerMayFinishFix(true), true);
  });
});

describe("reviewRoundAllowed", () => {
  it("allows a round inside the caller-supplied cap", () => {
    assert.equal(reviewRoundAllowed(1, 3), true);
    assert.equal(reviewRoundAllowed(3, 3), true);
  });

  it("rejects a round past the cap", () => {
    assert.equal(reviewRoundAllowed(4, 3), false);
  });

  it("rejects a round below 1", () => {
    assert.equal(reviewRoundAllowed(0, 3), false);
  });

  it("rejects a non-integer round or cap", () => {
    assert.equal(reviewRoundAllowed(1.5, 3), false);
    assert.equal(reviewRoundAllowed(1, 3.5), false);
  });

  it("rejects a cap below 1", () => {
    assert.equal(reviewRoundAllowed(1, 0), false);
  });
});

describe("questionMustEscalate", () => {
  it("keeps zero and one completed rounds as questions when the cap is 2", () => {
    assert.equal(questionMustEscalate(0, 2), false);
    assert.equal(questionMustEscalate(1, 2), false);
  });

  it("escalates once completed rounds reach the cap", () => {
    assert.equal(questionMustEscalate(2, 2), true);
  });

  it("escalates when the cap is not a usable knob", () => {
    assert.equal(questionMustEscalate(0, 0), true);
    assert.equal(questionMustEscalate(1, 1.5), true);
  });
});
