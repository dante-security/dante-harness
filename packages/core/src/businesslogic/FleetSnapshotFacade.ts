import type { FleetSnapshot } from "../commons/types.ts"
import { FleetSnapshotBusinessObject } from "./bo/FleetSnapshotBusinessObject.ts"

export class FleetSnapshotFacade {
  private readonly snapshot_bo: FleetSnapshotBusinessObject

  constructor(snapshot_bo = new FleetSnapshotBusinessObject()) {
    this.snapshot_bo = snapshot_bo
  }

  parse(value: unknown): FleetSnapshot {
    return this.snapshot_bo.parse(value)
  }
}
