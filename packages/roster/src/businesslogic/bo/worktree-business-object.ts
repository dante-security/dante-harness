const TRACK_NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export type WorktreeSlot = {
  track: string;
  branch: string;
  directory: string;
};

export function stripTrailingSlashes(path: string): string {
  return path.replace(/\/+$/, "");
}

export function isLegalTrack(track: string): boolean {
  return TRACK_NAME.test(track);
}

export function hasDuplicateTrack(tracks: readonly string[]): boolean {
  return new Set(tracks).size !== tracks.length;
}

export function slotFor(missionRoot: string, track: string): WorktreeSlot {
  return {
    track,
    branch: `feat/${track}`,
    directory: `${missionRoot}/${track}`,
  };
}
