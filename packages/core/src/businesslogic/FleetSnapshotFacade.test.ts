import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { test } from "node:test"
import { fileURLToPath } from "node:url"
import { SnapshotRejected } from "../commons/types.ts"
import { FleetSnapshotFacade } from "./FleetSnapshotFacade.ts"

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "../../../..")
const samplePath = join(repoRoot, "fixtures/fleet.sample.json")

function sampleJson(): unknown {
  return JSON.parse(readFileSync(samplePath, "utf8"))
}

test("fleetSnapshotParsesSample", () => {
  const snapshot = new FleetSnapshotFacade().parse(sampleJson())
  assert.equal(snapshot.session, "coding")
  assert.equal(snapshot.spaces.length, 2)
  const spine = snapshot.spaces[0]?.teams[0]
  assert.equal(spine?.id, "spine")
  assert.equal(spine?.agents.length, 5)
  assert.equal(spine?.agents[0]?.ship.pr, null)
  assert.equal(spine?.agents[2]?.task?.phase, "build")
})

test("fleetSnapshotRejectsMissingLane", () => {
  const raw = sampleJson() as {
    spaces: { teams: { agents: Record<string, unknown>[] }[] }[]
  }
  delete raw.spaces[0].teams[0].agents[0].ship
  assert.throws(() => new FleetSnapshotFacade().parse(raw), SnapshotRejected)
})
