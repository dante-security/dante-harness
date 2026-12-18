import assert from "node:assert/strict"
import { test } from "node:test"
import { SkipForward } from "./commons/types.ts"
import { createPlaybook } from "./index.ts"

test("compositionRootTranslatesCanAdvanceFalseToSkipForward", () => {
  const playbook = createPlaybook(() => false)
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
  const playbook = createPlaybook((track, from, to) => {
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
