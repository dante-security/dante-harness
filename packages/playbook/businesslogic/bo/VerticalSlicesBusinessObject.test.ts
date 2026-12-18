import assert from "node:assert/strict"
import { test } from "node:test"
import { SlicesInvalid } from "../../commons/types.ts"
import { VerticalSlicesBusinessObject } from "./VerticalSlicesBusinessObject.ts"

const verticalSlices_bo = new VerticalSlicesBusinessObject()

test("slicesInvalidWhenOrderHasGap", () => {
  assert.throws(
    () =>
      verticalSlices_bo.assert([
        { order: 1, behaviour: "a", testName: "aTest" },
        { order: 3, behaviour: "b", testName: "bTest" },
      ]),
    SlicesInvalid,
  )
})

test("slicesInvalidWhenDuplicateOrder", () => {
  assert.throws(
    () =>
      verticalSlices_bo.assert([
        { order: 1, behaviour: "a", testName: "aTest" },
        { order: 1, behaviour: "b", testName: "bTest" },
      ]),
    SlicesInvalid,
  )
})

test("slicesInvalidWhenBehaviourOrTestBlank", () => {
  assert.throws(
    () => verticalSlices_bo.assert([{ order: 1, behaviour: "", testName: "aTest" }]),
    SlicesInvalid,
  )
})

test("slicesPassWhenOrderedOneToN", () => {
  assert.doesNotThrow(() =>
    verticalSlices_bo.assert([
      { order: 2, behaviour: "b", testName: "bTest" },
      { order: 1, behaviour: "a", testName: "aTest" },
    ]),
  )
})
