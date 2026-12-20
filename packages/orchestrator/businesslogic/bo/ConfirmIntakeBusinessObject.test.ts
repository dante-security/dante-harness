import assert from "node:assert/strict"
import { test } from "node:test"
import { IntakeNotConfirmed } from "../../commons/types.ts"
import { ConfirmIntakeBusinessObject } from "./ConfirmIntakeBusinessObject.ts"

const confirmIntake_bo = new ConfirmIntakeBusinessObject()
const item = { id: "playbook", goal: "turn skazi and maestro into code" }

test("intakeNotConfirmedWhenEmpty", () => {
  assert.throws(() => confirmIntake_bo.assert([], true), IntakeNotConfirmed)
})

test("intakeNotConfirmedWhenUnconfirmed", () => {
  assert.throws(() => confirmIntake_bo.assert([item], false), IntakeNotConfirmed)
})

test("intakeNotConfirmedWhenBlankField", () => {
  assert.throws(
    () => confirmIntake_bo.assert([{ id: "playbook", goal: "" }], true),
    IntakeNotConfirmed,
  )
})

test("intakePassWhenItemsAndHuman", () => {
  assert.doesNotThrow(() => confirmIntake_bo.assert([item], true))
})
