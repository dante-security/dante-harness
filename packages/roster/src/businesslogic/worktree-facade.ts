import {
  hasDuplicateTrack,
  isLegalTrack,
  slotFor,
  stripTrailingSlashes,
  type WorktreeSlot,
} from "./bo/worktree-business-object.ts";

export type { WorktreeSlot };

export function planWorktrees(
  missionRoot: string,
  tracks: readonly string[],
): { ok: true; slots: WorktreeSlot[] } | { ok: false; reason: string } {
  const root = stripTrailingSlashes(missionRoot);
  if (root === "") {
    return { ok: false, reason: "missing mission root" };
  }
  if (hasDuplicateTrack(tracks)) {
    return { ok: false, reason: "duplicate track" };
  }
  for (const track of tracks) {
    if (!isLegalTrack(track)) {
      return { ok: false, reason: "invalid track" };
    }
  }
  return {
    ok: true,
    slots: tracks.map((track) => slotFor(root, track)),
  };
}
