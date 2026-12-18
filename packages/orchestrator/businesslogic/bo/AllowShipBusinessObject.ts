import { ShipRefused } from "../../commons/types.ts"

export class AllowShipBusinessObject {
  assert(humanAllowed: boolean): void {
    if (!humanAllowed) throw new ShipRefused()
  }
}
