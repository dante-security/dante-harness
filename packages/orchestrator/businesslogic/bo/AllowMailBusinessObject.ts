import { RouteDenied } from "../../commons/types.ts"

export class AllowMailBusinessObject {
  assert(allowed: boolean): void {
    if (!allowed) throw new RouteDenied()
  }
}
