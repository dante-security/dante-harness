import assert from "node:assert/strict"
import { test } from "node:test"
import { NeighboursMissing } from "../../commons/types.ts"
import { NeighboursListedBusinessObject } from "./NeighboursListedBusinessObject.ts"

const neighboursListed_bo = new NeighboursListedBusinessObject()

test("neighboursPassWhenChangedEmpty", () => {
  assert.doesNotThrow(() => neighboursListed_bo.assert([], []))
})

test("neighboursMissingWhenChangedWithoutNeighbours", () => {
  assert.throws(() => neighboursListed_bo.assert(["PlaybookFacade"], []), NeighboursMissing)
})

test("neighboursPassWhenBothPresent", () => {
  assert.doesNotThrow(() =>
    neighboursListed_bo.assert(["PlaybookFacade"], ["PlaybookPolicyFacade"]),
  )
})
