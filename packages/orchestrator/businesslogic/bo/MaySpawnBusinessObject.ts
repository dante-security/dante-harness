import { SpawnBlocked } from "../../commons/types.ts"

export class MaySpawnBusinessObject {
  assert(rosterLocked: boolean, grillPassed: boolean): void {
    if (!rosterLocked || !grillPassed) throw new SpawnBlocked()
  }
}
