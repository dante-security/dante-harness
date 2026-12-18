import type { Phase, Track } from "../../commons/phases.ts"

const SKAZI_NAMES = [
  "Identity",
  "Intake",
  "Understand",
  "Plan",
  "Spawn",
  "Grill",
  "Work",
  "Review",
  "Walk",
  "Ship",
  "Retire",
] as const

const SKAZI_IDS = [
  "identity",
  "intake",
  "understand",
  "plan",
  "spawn",
  "grill",
  "work",
  "review",
  "walk",
  "ship",
  "retire",
] as const

const MAESTRO_IDS = [
  "land",
  "align",
  "plan",
  "eyes",
  "tests-red",
  "recap",
  "build",
  "verify",
  "review",
  "walk",
  "ship-local",
  "ship-remote",
  "checkpoint",
] as const

const MAESTRO_NAMES = [
  "Land",
  "Align",
  "Plan",
  "Eyes",
  "Tests red",
  "Recap",
  "Build",
  "Verify",
  "Clean",
  "Walk",
  "Ship local",
  "Ship remote",
  "Checkpoint",
] as const

function numbered(ids: readonly string[], names: readonly string[]): Phase[] {
  return ids.map((id, i) => ({ id, name: names[i], n: i + 1, of: ids.length }))
}

export class PhaseListBusinessObject {
  list(track: string): Phase[] | null {
    if (track === "skazi") return numbered(SKAZI_IDS, SKAZI_NAMES)
    if (track === "maestro") return numbered(MAESTRO_IDS, MAESTRO_NAMES)
    return null
  }

  indexOf(phases: Phase[], id: string): number {
    return phases.findIndex((phase) => phase.id === id)
  }

  mayMove(phases: Phase[], from: string, to: string): boolean {
    const fromIndex = this.indexOf(phases, from)
    const toIndex = this.indexOf(phases, to)
    if (fromIndex < 0 || toIndex < 0) return false
    if (toIndex === fromIndex) return false
    if (toIndex === fromIndex + 1) return true
    return toIndex < fromIndex
  }
}

export type { Track }
