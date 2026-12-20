import assert from "node:assert/strict"
import { test } from "node:test"
import { ReviewNotClean } from "../../commons/types.ts"
import { DefectsFirstBusinessObject } from "./DefectsFirstBusinessObject.ts"

const defectsFirst_bo = new DefectsFirstBusinessObject()

test("reviewNotCleanWhenDefects", () => {
  assert.throws(() => defectsFirst_bo.assert("merge-ready", ["untested ship"]), ReviewNotClean)
})

test("reviewNotCleanWhenVerdictNotMergeReady", () => {
  assert.throws(() => defectsFirst_bo.assert("request changes", []), ReviewNotClean)
})

test("reviewPassWhenMergeReadyAndNoDefects", () => {
  assert.doesNotThrow(() => defectsFirst_bo.assert("merge-ready", []))
})
