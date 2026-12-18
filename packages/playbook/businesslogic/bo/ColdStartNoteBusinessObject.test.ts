import assert from "node:assert/strict"
import { test } from "node:test"
import { ForbiddenPublicText, NoteIncomplete } from "../../commons/types.ts"
import { ColdStartNoteBusinessObject } from "./ColdStartNoteBusinessObject.ts"

const coldStartNote_bo = new ColdStartNoteBusinessObject()
const complete = {
  title: "playbook leaf gates",
  did: "wrote the align gate",
  saw: "unsigned decisions throw",
  understood: "align is signed decisions",
  next: "plan slices",
}

test("noteIncompleteWhenFieldBlank", () => {
  assert.throws(() => coldStartNote_bo.assert({ ...complete, next: "" }), NoteIncomplete)
})

test("notePassWhenFiveFieldsPresent", () => {
  assert.doesNotThrow(() => coldStartNote_bo.assert(complete))
})

test("noteRejectsTicketId", () => {
  assert.throws(
    () => coldStartNote_bo.assert({ ...complete, did: "fixed IN-99" }),
    ForbiddenPublicText,
  )
})

test("noteRejectsHomePath", () => {
  assert.throws(
    () => coldStartNote_bo.assert({ ...complete, next: "see ~/notes" }),
    ForbiddenPublicText,
  )
})
