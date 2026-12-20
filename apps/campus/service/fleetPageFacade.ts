import { campusStuckAfter, type StuckAfter } from "../campus.config.ts";
import type { FleetSnapshot } from "../commons/fleet.ts";
import type { Picture } from "../commons/picture.ts";
import { FleetPictureFacade } from "../businesslogic/fleetPictureFacade.ts";
import { FleetFileFacade } from "../dataaccess/fleetFileFacade.ts";

export class FleetPageFacade {
  private files: FleetFileFacade;
  private pictures: FleetPictureFacade;

  constructor(files = new FleetFileFacade(), pictures = new FleetPictureFacade()) {
    this.files = files;
    this.pictures = pictures;
  }

  async open(paths: { fixture: string; rootConfig: string }): Promise<{
    snapshot: FleetSnapshot;
    stuckAfter: StuckAfter;
    picture: Picture;
  }> {
    const stuckAfter = await this.files.readStuckAfter(paths.rootConfig, campusStuckAfter);
    const snapshot = await this.files.loadFleet(paths.fixture);
    const picture = this.pictures.picture(snapshot, { level: "island" }, stuckAfter.seconds);
    return { snapshot, stuckAfter, picture };
  }
}
