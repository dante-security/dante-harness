import assert from "node:assert/strict"
import { test } from "node:test"
import { TddIncomplete } from "../../commons/types.ts"
import { RedThenGreenBusinessObject } from "./RedThenGreenBusinessObject.ts"

const redThenGreen_bo = new RedThenGreenBusinessObject()

test("tddIncompleteWhenRedOrGreenMissing", () => {
  assert.throws(
    () =>
      redThenGreen_bo.assert([
        { behaviour: "ship refuses", testName: "shipRefusedWhenHumanHasNotAllowed", red: true, green: false },
      ]),
    TddIncomplete,
  )
})

test("tddIncompleteWhenNamesBlank", () => {
  assert.throws(
    () => redThenGreen_bo.assert([{ behaviour: "", testName: "x", red: true, green: true }]),
    TddIncomplete,
  )
})

test("tddPassWhenEveryRowRedThenGreen", () => {
  assert.doesNotThrow(() =>
    redThenGreen_bo.assert([
      { behaviour: "ship refuses", testName: "shipRefusedWhenHumanHasNotAllowed", red: true, green: true },
    ]),
  )
})
