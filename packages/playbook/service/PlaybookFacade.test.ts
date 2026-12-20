import assert from "node:assert/strict"
import { test } from "node:test"
import {
  CauseMissing,
  DecisionsUnsigned,
  GrillBlocked,
  NeighboursMissing,
  NoteIncomplete,
  ReviewNotClean,
  SkipForward,
  SlicesInvalid,
  TddIncomplete,
} from "../commons/types.ts"
import { PlaybookFacade } from "./PlaybookFacade.ts"

const playbook = new PlaybookFacade()

test("skipForwardWhenNotAllowed", () => {
  assert.throws(
    () =>
      playbook.advance({
        from: "align",
        to: "build",
        allowed: false,
        grillPassed: true,
        gate: null,
      }),
    SkipForward,
  )
})

test("grillFailBlocksBuild", () => {
  assert.throws(
    () =>
      playbook.advance({
        from: "tests",
        to: "build",
        allowed: true,
        grillPassed: false,
        gate: {
          phase: "build",
          rows: [
            {
              behaviour: "ship refuses",
              testName: "shipRefusedWhenHumanHasNotAllowed",
              red: true,
              green: true,
            },
          ],
        },
      }),
    GrillBlocked,
  )
})

test("advanceToBuildWhenGrillPassedAndTddGreen", () => {
  const result = playbook.advance({
    from: "recap",
    to: "build",
    allowed: true,
    grillPassed: true,
    gate: {
      phase: "build",
      rows: [
        {
          behaviour: "ship refuses",
          testName: "shipRefusedWhenHumanHasNotAllowed",
          red: true,
          green: true,
        },
      ],
    },
  })
  assert.equal(result.phase, "build")
})

test("advanceLeaflessPhaseOnOrderAlone", () => {
  const result = playbook.advance({
    from: "land",
    to: "eyes",
    allowed: true,
    grillPassed: false,
    gate: null,
  })
  assert.equal(result.phase, "eyes")
})

test("buildWithoutTddRowsFails", () => {
  assert.throws(
    () =>
      playbook.advance({
        from: "recap",
        to: "build",
        allowed: true,
        grillPassed: true,
        gate: null,
      }),
    TddIncomplete,
  )
})

test("gateGrillPassesSignedDecisions", () => {
  playbook.gate("grill", { decisions: [{ text: "lock roster", signed: true }] })
})

test("gateGrillMissingFields", () => {
  assert.throws(() => playbook.gate("grill", {}), DecisionsUnsigned)
})

test("gateToIssuesPassesOrderedSlices", () => {
  playbook.gate("to-issues", {
    slices: [{ order: 1, behaviour: "ship refuses", testName: "shipRefusedWhenHumanHasNotAllowed" }],
  })
})

test("gateToIssuesMissingFields", () => {
  assert.throws(() => playbook.gate("to-issues", {}), SlicesInvalid)
})

test("gateTddPassesRedThenGreen", () => {
  playbook.gate("tdd", {
    rows: [
      {
        behaviour: "ship refuses",
        testName: "shipRefusedWhenHumanHasNotAllowed",
        red: true,
        green: true,
      },
    ],
  })
})

test("gateTddMissingFields", () => {
  assert.throws(() => playbook.gate("tdd", {}), TddIncomplete)
})

test("gateDiagnosePassesCauseAndTest", () => {
  playbook.gate("diagnose", { cause: "stale lock", regressionTest: "healthFailsWhenHeartbeatMissing" })
})

test("gateDiagnoseMissingFields", () => {
  assert.throws(() => playbook.gate("diagnose", {}), CauseMissing)
})

test("gateCodeMapPassesNeighbours", () => {
  playbook.gate("code-map", { changed: ["PlaybookFacade"], neighbours: ["PlaybookPolicyFacade"] })
})

test("gateCodeMapMissingFields", () => {
  assert.throws(() => playbook.gate("code-map", {}), NeighboursMissing)
})

test("gateCleanPassesMergeReady", () => {
  playbook.gate("clean", { verdict: "merge-ready", defects: [] })
})

test("gateCleanMissingFields", () => {
  assert.throws(() => playbook.gate("clean", {}), ReviewNotClean)
})

test("gateHandoffPassesNote", () => {
  playbook.gate("handoff", {
    title: "playbook",
    did: "wrote gates",
    saw: "tests fail without them",
    understood: "leaves are modules",
    next: "review",
  })
})

test("gateHandoffMissingFields", () => {
  assert.throws(() => playbook.gate("handoff", {}), NoteIncomplete)
})
