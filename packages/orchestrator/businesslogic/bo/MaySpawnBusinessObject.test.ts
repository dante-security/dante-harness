import assert from "node:assert/strict"
import { test } from "node:test"
import { SpawnBlocked } from "../../commons/types.ts"
import { MaySpawnBusinessObject } from "./MaySpawnBusinessObject.ts"

const maySpawn_bo = new MaySpawnBusinessObject()

test("spawnBlockedUnlessRosterAndGrill", () => {
  assert.throws(() => maySpawn_bo.assert(true, false), SpawnBlocked)
  assert.throws(() => maySpawn_bo.assert(false, true), SpawnBlocked)
  assert.doesNotThrow(() => maySpawn_bo.assert(true, true))
})
