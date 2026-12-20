import assert from "node:assert/strict"
import { test } from "node:test"
import { CauseMissing } from "../../commons/types.ts"
import { RootCauseBusinessObject } from "./RootCauseBusinessObject.ts"

const rootCause_bo = new RootCauseBusinessObject()

test("diagnoseFailsWithoutCauseOrRegressionTest", () => {
  assert.throws(
    () => rootCause_bo.assert({ cause: "stale lock", regressionTest: "" }),
    CauseMissing,
  )
})

test("diagnosePassWhenBothPresent", () => {
  assert.doesNotThrow(() =>
    rootCause_bo.assert({ cause: "stale lock", regressionTest: "healthFailsWhenHeartbeatMissing" }),
  )
})
