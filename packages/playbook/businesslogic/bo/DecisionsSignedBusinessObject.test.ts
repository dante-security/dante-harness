import assert from "node:assert/strict"
import { test } from "node:test"
import { DecisionsUnsigned } from "../../commons/types.ts"
import { DecisionsSignedBusinessObject } from "./DecisionsSignedBusinessObject.ts"

const decisionsSigned_bo = new DecisionsSignedBusinessObject()

test("decisionsUnsignedWhenListEmpty", () => {
  assert.throws(() => decisionsSigned_bo.assert([]), DecisionsUnsigned)
})

test("decisionsUnsignedWhenAnyUnsigned", () => {
  assert.throws(
    () => decisionsSigned_bo.assert([{ text: "lock roster", signed: false }]),
    DecisionsUnsigned,
  )
})

test("decisionsUnsignedWhenTextBlank", () => {
  assert.throws(
    () => decisionsSigned_bo.assert([{ text: "  ", signed: true }]),
    DecisionsUnsigned,
  )
})

test("decisionsSignedWhenEveryItemSigned", () => {
  assert.doesNotThrow(() =>
    decisionsSigned_bo.assert([{ text: "lock roster", signed: true }]),
  )
})
