import assert from "node:assert/strict"
import { test } from "node:test"
import type { HarnessPort, OpenTeam } from "@dante-harness/core"
import { HealthFailed, SpawnBlocked } from "../commons/types.ts"
import { SkaziPolicyFacade } from "../businesslogic/SkaziPolicyFacade.ts"
import { HealthReadFacade } from "../dataaccess/HealthReadFacade.ts"
import { SpawnFacade } from "../dataaccess/SpawnFacade.ts"
import { SkaziFacade } from "./SkaziFacade.ts"

const request: OpenTeam = {
  missionRoot: "/tmp/mission",
  name: "playbook",
  cwd: "/tmp/mission/playbook",
  kind: "grok",
}

function recordingPort(opened: OpenTeam[], panes: Record<string, string> = {}): HarnessPort {
  return {
    async listSpaces() {
      return []
    },
    async openTeam(next) {
      opened.push(next)
    },
    async liveStatus() {
      return panes
    },
    async wake() {},
  }
}

test("spawnDoesNotOpenTeamWhenBlocked", async () => {
  const opened: OpenTeam[] = []
  const skazi = new SkaziFacade({ policy: new SkaziPolicyFacade() })
  await assert.rejects(
    () => skazi.spawn(true, false, request, recordingPort(opened)),
    SpawnBlocked,
  )
  assert.equal(opened.length, 0)
})

test("spawnOpensTeamOnceWhenAllowed", async () => {
  const opened: OpenTeam[] = []
  const skazi = new SkaziFacade({ policy: new SkaziPolicyFacade() })
  await skazi.spawn(true, true, request, recordingPort(opened))
  assert.deepEqual(opened, [request])
})

test("healthFailsWhenMailUnarmedThroughBus", async () => {
  const skazi = new SkaziFacade({
    policy: new SkaziPolicyFacade({
      spawnIo: new SpawnFacade(),
      healthRead: new HealthReadFacade(() => false),
    }),
  })
  await assert.rejects(
    () =>
      skazi.health({
        bot: "playbook-eng",
        spaceId: "space-harness",
        agentId: "playbook-eng",
        port: recordingPort([], { "playbook-eng": "idle" }),
        heartbeatAt: "2026-12-18T10:00:00Z",
        commitsMoving: true,
      }),
    HealthFailed,
  )
})

test("healthPassWhenBusAndPanePresent", async () => {
  const skazi = new SkaziFacade({
    policy: new SkaziPolicyFacade({
      spawnIo: new SpawnFacade(),
      healthRead: new HealthReadFacade(() => true),
    }),
  })
  await skazi.health({
    bot: "playbook-eng",
    spaceId: "space-harness",
    agentId: "playbook-eng",
    port: recordingPort([], { "playbook-eng": "idle" }),
    heartbeatAt: "2026-12-18T10:00:00Z",
    commitsMoving: true,
  })
})
