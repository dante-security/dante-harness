import { RosterNotLocked, type RosterTrack } from "../../commons/types.ts"

export class LockRosterBusinessObject {
  assert(tracks: RosterTrack[], humanConfirmed: boolean): void {
    if (!humanConfirmed || tracks.length === 0) throw new RosterNotLocked()
    for (const track of tracks) {
      if (track.name.trim() === "" || track.scope.trim() === "") throw new RosterNotLocked()
    }
  }
}
