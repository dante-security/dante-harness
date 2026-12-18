import assert from "node:assert/strict"
import { test } from "node:test"
import { RouteDenied } from "../../commons/types.ts"
import { AllowMailBusinessObject } from "./AllowMailBusinessObject.ts"

const allowMail_bo = new AllowMailBusinessObject()

test("routeDeniedWhenNotAllowed", () => {
  assert.throws(() => allowMail_bo.assert(false), RouteDenied)
  assert.doesNotThrow(() => allowMail_bo.assert(true))
})
