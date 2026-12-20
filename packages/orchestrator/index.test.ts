import assert from "node:assert/strict"
import { test } from "node:test"
import { PortNotEmpty, RouteDenied } from "./commons/types.ts"
import { wireOrchestrator } from "./wire.ts"

test("compositionRootCallsAllowMailOnMissionLane", () => {
  const calls: unknown[] = []
  const skazi = wireOrchestrator({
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
  const skazi = wireOrchestrator({
    listenArmed: () => true,
    allowMail: () => false,
  })
  assert.throws(() => skazi.assertAllowed("eng", "skazi", "progress"), RouteDenied)
})

test("nonEmptyPortsRefuseFacade", () => {
  assert.throws(
    () =>
      wireOrchestrator({
        listenArmed: () => true,
        allowMail: () => true,
        reviewBot: { kind: "github" } as { kind: "empty" },
      }),
    PortNotEmpty,
  )
})

test("emptyPortsConstruct", () => {
  assert.doesNotThrow(() =>
    wireOrchestrator({
      listenArmed: () => true,
      allowMail: () => true,
    }),
  )
})
