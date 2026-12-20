import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { countLine, countLines, stateWord } from "./panelWords.ts";

describe("panelWords", () => {
  it("stateWord.oneWord", () => {
    assert.equal(stateWord({ live: "working", mail: "quiet", stuck: null }), "working");
    assert.equal(
      stateWord({
        live: "blocked",
        mail: "need-you",
        stuck: "Stuck: live is blocked, mail is need-you.",
      }),
      "stuck",
    );
  });

  it("countLines.omitZeros", () => {
    assert.deepEqual(
      countLines({ workingTeams: 2, withYouTeams: 1, waitingTeams: 2, stuckTeams: 1 }),
      ["2 working", "1 with you", "2 waiting", "1 stuck"],
    );
    assert.deepEqual(
      countLines({ workingTeams: 0, withYouTeams: 0, waitingTeams: 0, stuckTeams: 0 }),
      [],
    );
  });

  it("countLine.oneSentence", () => {
    assert.equal(
      countLine({ teamCount: 2, workingTeams: 2, withYouTeams: 1, waitingTeams: 2, stuckTeams: 1 }),
      "2 teams, 2 working, 1 with you, 2 waiting, 1 stuck",
    );
    assert.equal(
      countLine({ teamCount: 1, workingTeams: 0, withYouTeams: 0, waitingTeams: 0, stuckTeams: 0 }),
      "1 team",
    );
  });
});
