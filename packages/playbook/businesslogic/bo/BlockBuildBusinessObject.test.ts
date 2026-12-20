import assert from "node:assert/strict"
import { test } from "node:test"
import { GrillBlocked } from "../../commons/types.ts"
import { BlockBuildBusinessObject } from "./BlockBuildBusinessObject.ts"

test("grillFailBlocksBuild", () => {
  const blockBuild_bo = new BlockBuildBusinessObject()
  assert.throws(() => blockBuild_bo.assert(false), GrillBlocked)
})

test("grillPassAllowsBuild", () => {
  const blockBuild_bo = new BlockBuildBusinessObject()
  assert.doesNotThrow(() => blockBuild_bo.assert(true))
})
