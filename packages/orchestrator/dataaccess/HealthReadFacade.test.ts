import assert from "node:assert/strict"
import { test } from "node:test"
import { HealthReadFacade } from "./HealthReadFacade.ts"

test("healthReadTakesMailFromBusAndPaneFromPort", async () => {
  const healthRead = new HealthReadFacade((bot) => bot === "playbook-eng")
  const snapshot = await healthRead.read({
    bot: "playbook-eng",
    spaceId: "space-harness",
    agentId: "playbook-eng",
    port: {
      async openTeam() {},
      async liveStatus() {
        return { "playbook-eng": "working" }
      },
    },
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
    port: {
      async openTeam() {},
      async liveStatus() {
        return {}
      },
    },
    heartbeatAt: "2026-12-18T10:00:00Z",
    commitsMoving: true,
  })
  assert.equal(snapshot.pane, null)
})
