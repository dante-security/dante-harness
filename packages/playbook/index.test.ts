import assert from "node:assert/strict"
import { test } from "node:test"
import { SkipForward } from "./commons/types.ts"
import { wirePlaybook } from "./wire.ts"

test("compositionRootTranslatesCanAdvanceFalseToSkipForward", () => {
  const playbook = wirePlaybook(() => false)
  assert.throws(
    () =>
      playbook.advance({
        from: "align",
        to: "plan",
        grillPassed: true,
        gate: null,
      }),
    SkipForward,
  )
})

test("compositionRootCallsCanAdvanceWithMaestroTrack", () => {
  const calls: unknown[] = []
  const playbook = wirePlaybook((track, from, to) => {
    calls.push([track, from, to])
    return true
  })
  playbook.advance({
    from: "land",
    to: "eyes",
    grillPassed: false,
    gate: null,
  })
  assert.deepEqual(calls, [["maestro", "land", "eyes"]])
})
