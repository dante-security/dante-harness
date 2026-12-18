import type { StuckAfter } from "../campus.config.ts";
import type { FleetSnapshot } from "../commons/fleet.ts";
import { ReadSnapshotFileBusinessObject } from "./bo/readSnapshotFileBusinessObject.ts";
import { ReadStuckAfterBusinessObject } from "./bo/readStuckAfterBusinessObject.ts";

export class FleetFileFacade {
  private readSnapshot_bo = new ReadSnapshotFileBusinessObject();
  private readStuckAfter_bo = new ReadStuckAfterBusinessObject();

  loadFleet(fixturePath: string): Promise<FleetSnapshot> {
    return this.readSnapshot_bo.read(fixturePath);
  }

  readStuckAfter(rootConfigPath: string, fallback: StuckAfter): Promise<StuckAfter> {
    return this.readStuckAfter_bo.read(rootConfigPath, fallback);
  }
}
