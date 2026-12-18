import assert from "node:assert/strict"
import { test } from "node:test"
import type { HarnessPort } from "@dante-harness/core"
import { HealthReadFacade } from "./HealthReadFacade.ts"

function portWith(panes: Record<string, string>): HarnessPort {
  return {
    async listSpaces() {
      return []
    },
    async openTeam() {},
    async liveStatus() {
      return panes
    },
    async wake() {},
  }
}

test("healthReadTakesMailFromBusAndPaneFromPort", async () => {
  const healthRead = new HealthReadFacade((bot) => bot === "playbook-eng")
  const snapshot = await healthRead.read({
    bot: "playbook-eng",
    spaceId: "space-harness",
    agentId: "playbook-eng",
    port: portWith({ "playbook-eng": "working" }),
    heartbeatAt: "2026-12-18T10:00:00Z",
    commitsMoving: true,
  })
  assert.equal(snapshot.mailArmed, true)
  assert.equal(snapshot.pane, "working")
})

test("healthReadMissingPaneIsNull", async () => {
  const healthRead = new HealthReadFacade(() => true)
  const snapshot = await healthRead.read({
    bot: "playbook-eng",
    spaceId: "space-harness",
    agentId: "playbook-eng",
    port: portWith({}),
    heartbeatAt: "2026-12-18T10:00:00Z",
    commitsMoving: true,
  })
  assert.equal(snapshot.pane, null)
})
