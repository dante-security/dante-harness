import assert from "node:assert/strict"
import { test } from "node:test"
import { ShipRefused } from "../../commons/types.ts"
import { AllowShipBusinessObject } from "./AllowShipBusinessObject.ts"

const allowShip_bo = new AllowShipBusinessObject()

test("shipRefusedWhenHumanHasNotAllowed", () => {
  assert.throws(() => allowShip_bo.assert(false), ShipRefused)
})

test("shipPassWhenHumanAllowed", () => {
  assert.doesNotThrow(() => allowShip_bo.assert(true))
})
