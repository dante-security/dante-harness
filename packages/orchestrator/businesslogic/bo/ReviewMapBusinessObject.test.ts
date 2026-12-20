import assert from "node:assert/strict"
import { test } from "node:test"
import { ReviewFailed } from "../../commons/types.ts"
import { ReviewMapBusinessObject } from "./ReviewMapBusinessObject.ts"

const reviewMap_bo = new ReviewMapBusinessObject()
const behaviour = "ship throws if the human has not allowed it"
const row = { behaviour, testName: "shipRefusedWhenHumanHasNotAllowed", green: true }

test("reviewFailsWhenBehaviourHasNoGreenNamedTest", () => {
  assert.throws(
    () =>
      reviewMap_bo.assert({
        suiteGreen: true,
        behaviours: [behaviour],
        rows: [{ ...row, green: false }],
      }),
    (error: unknown) => error instanceof ReviewFailed && error.missing.includes(behaviour),
  )
})

test("reviewIgnoresSuiteGreen", () => {
  assert.throws(
    () =>
      reviewMap_bo.assert({
        suiteGreen: true,
        behaviours: [behaviour],
        rows: [],
      }),
    ReviewFailed,
  )
})

test("reviewPassWhenEveryBehaviourHasGreenTest", () => {
  assert.doesNotThrow(() =>
    reviewMap_bo.assert({
      suiteGreen: false,
      behaviours: [behaviour],
      rows: [row],
    }),
  )
})
