import assert from "node:assert/strict"
import { test } from "node:test"
import { RouteDenied } from "./commons/types.ts"
import { createOrchestrator } from "./index.ts"

test("compositionRootCallsAllowMailOnMissionLane", () => {
  const calls: unknown[] = []
  const skazi = createOrchestrator({
    listenArmed: () => true,
    allowMail: (lane, from, to, kind) => {
      calls.push([lane, from, to, kind])
      return true
    },
  })
  skazi.assertAllowed("eng", "tm", "progress")
  assert.deepEqual(calls, [["mission", "eng", "tm", "progress"]])
})

test("compositionRootDeniesWhenRosterSaysNo", () => {
  const skazi = createOrchestrator({
    listenArmed: () => true,
    allowMail: () => false,
  })
  assert.throws(() => skazi.assertAllowed("eng", "skazi", "progress"), RouteDenied)
})
