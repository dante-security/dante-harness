import { readFile } from "node:fs/promises";
import type { FleetSnapshot } from "../../commons/fleet.ts";

export class ReadSnapshotFileBusinessObject {
  async read(fixturePath: string): Promise<FleetSnapshot> {
    const raw = await readFile(fixturePath, "utf8");
    return JSON.parse(raw) as FleetSnapshot;
  }
}
