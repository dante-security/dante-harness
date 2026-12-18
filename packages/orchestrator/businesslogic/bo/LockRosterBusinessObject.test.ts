import assert from "node:assert/strict"
import { test } from "node:test"
import { RosterNotLocked } from "../../commons/types.ts"
import { LockRosterBusinessObject } from "./LockRosterBusinessObject.ts"

const lockRoster_bo = new LockRosterBusinessObject()
const track = { name: "playbook", scope: "orchestrator, playbook, skills" }

test("rosterNotLockedWhenEmpty", () => {
  assert.throws(() => lockRoster_bo.assert([], true), RosterNotLocked)
})

test("rosterNotLockedWhenUnconfirmed", () => {
  assert.throws(() => lockRoster_bo.assert([track], false), RosterNotLocked)
})

test("rosterPassWhenTracksAndHuman", () => {
  assert.doesNotThrow(() => lockRoster_bo.assert([track], true))
})
