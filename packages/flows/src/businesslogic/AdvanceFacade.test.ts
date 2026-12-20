import assert from "node:assert/strict"
import { test } from "node:test"
import { AdvanceFacade } from "./AdvanceFacade.ts"

test("maestroCannotJumpBuildToShip", () => {
  const flows = new AdvanceFacade()
  assert.equal(flows.canAdvance("maestro", "build", "ship"), false)
  assert.equal(flows.canAdvance("maestro", "build", "ship-local"), false)
})

test("failedReviewReturnsToBuild", () => {
  assert.equal(new AdvanceFacade().canAdvance("maestro", "review", "build"), true)
})

test("unknownPhaseIdIsFalse", () => {
  assert.equal(new AdvanceFacade().canAdvance("maestro", "build", "nope"), false)
})

test("nextMaestroPhaseIsAllowed", () => {
  assert.equal(new AdvanceFacade().canAdvance("maestro", "build", "verify"), true)
})
