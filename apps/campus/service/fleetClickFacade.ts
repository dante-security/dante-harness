import type { FleetSnapshot, Selection } from "../commons/fleet.ts";
import type { Click, Picture } from "../commons/picture.ts";
import { FleetPictureFacade } from "../businesslogic/fleetPictureFacade.ts";

export class FleetClickFacade {
  private pictures: FleetPictureFacade;

  constructor(pictures = new FleetPictureFacade()) {
    this.pictures = pictures;
  }

  apply(
    snapshot: FleetSnapshot,
    selection: Selection,
    click: Click,
    stuckAfterS: number,
  ): { selection: Selection; picture: Picture } {
    const next = this.pictures.select(snapshot, selection, click);
    return { selection: next, picture: this.pictures.picture(snapshot, next, stuckAfterS) };
  }
}
