import assert from "node:assert/strict"
import { test } from "node:test"
import { HealthFailed } from "../../commons/types.ts"
import { HealthBusinessObject } from "./HealthBusinessObject.ts"

const health_bo = new HealthBusinessObject()
const healthy = {
  heartbeatAt: "2026-12-18T10:00:00Z",
  mailArmed: true,
  pane: "idle",
  commitsMoving: true,
}

test("healthFailsWhenHeartbeatMissing", () => {
  assert.throws(
    () => health_bo.assert({ ...healthy, heartbeatAt: null }),
    (error: unknown) => error instanceof HealthFailed && error.fields.includes("heartbeatAt"),
  )
})

test("healthFailsWhenMailUnarmed", () => {
  assert.throws(
    () => health_bo.assert({ ...healthy, mailArmed: false }),
    (error: unknown) => error instanceof HealthFailed && error.fields.includes("mailArmed"),
  )
})

test("healthFailsWhenPaneEmpty", () => {
  assert.throws(
    () => health_bo.assert({ ...healthy, pane: "" }),
    (error: unknown) => error instanceof HealthFailed && error.fields.includes("pane"),
  )
})

test("healthFailsWhenCommitsStopped", () => {
  assert.throws(
    () => health_bo.assert({ ...healthy, commitsMoving: false }),
    (error: unknown) => error instanceof HealthFailed && error.fields.includes("commitsMoving"),
  )
})

test("healthIdlePanePasses", () => {
  assert.doesNotThrow(() => health_bo.assert(healthy))
})

test("healthPassWhenAllFourPresent", () => {
  assert.doesNotThrow(() => health_bo.assert({ ...healthy, pane: "working" }))
})
