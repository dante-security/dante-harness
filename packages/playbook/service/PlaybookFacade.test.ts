import assert from "node:assert/strict"
import { test } from "node:test"
import { GrillBlocked, SkipForward, TddIncomplete } from "../commons/types.ts"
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
