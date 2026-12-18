import { GrillBlocked } from "../../commons/types.ts"

export class BlockBuildBusinessObject {
  assert(grillPassed: boolean): void {
    if (!grillPassed) throw new GrillBlocked()
  }
}
