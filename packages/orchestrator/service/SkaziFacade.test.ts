import assert from "node:assert/strict"
import { test } from "node:test"
import {
  HealthFailed,
  PortNotEmpty,
  SpawnBlocked,
  type OpenTeamRequest,
  type TeamPort,
} from "../commons/types.ts"
import { HealthReadFacade } from "../dataaccess/HealthReadFacade.ts"
import { SkaziFacade } from "./SkaziFacade.ts"

const request: OpenTeamRequest = {
  missionRoot: "/tmp/mission",
  name: "playbook",
  cwd: "/tmp/mission/playbook",
  kind: "grok",
}

function recordingPort(opened: OpenTeamRequest[], panes: Record<string, string> = {}): TeamPort {
  return {
    async openTeam(next) {
      opened.push(next)
    },
    async liveStatus() {
      return panes
    },
  }
}

test("spawnDoesNotOpenTeamWhenBlocked", async () => {
  const opened: OpenTeamRequest[] = []
  const skazi = new SkaziFacade()
  await assert.rejects(
    () => skazi.spawn(true, false, request, recordingPort(opened)),
    SpawnBlocked,
  )
  assert.equal(opened.length, 0)
})

test("spawnOpensTeamOnceWhenAllowed", async () => {
  const opened: OpenTeamRequest[] = []
  const skazi = new SkaziFacade()
  await skazi.spawn(true, true, request, recordingPort(opened))
  assert.deepEqual(opened, [request])
})

test("healthFailsWhenMailUnarmedThroughBus", async () => {
  const skazi = new SkaziFacade(
    undefined,
    undefined,
    new HealthReadFacade(() => false),
  )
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
  const skazi = new SkaziFacade(
    undefined,
    undefined,
    new HealthReadFacade(() => true),
  )
  await skazi.health({
    bot: "playbook-eng",
    spaceId: "space-harness",
    agentId: "playbook-eng",
    port: recordingPort([], { "playbook-eng": "idle" }),
    heartbeatAt: "2026-12-18T10:00:00Z",
    commitsMoving: true,
  })
})

test("nonEmptyPortsRefuseFacade", () => {
  assert.throws(
    () => new SkaziFacade(undefined, undefined, undefined, { kind: "full" as "empty" }, undefined),
    PortNotEmpty,
  )
})

test("emptyPortsConstruct", () => {
  assert.doesNotThrow(() => new SkaziFacade())
})
