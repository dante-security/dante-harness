import type { Phase, Track } from "../commons/phases.ts"
import { PhaseListBusinessObject } from "./bo/PhaseListBusinessObject.ts"

export class AdvanceFacade {
  private readonly phases_bo: PhaseListBusinessObject

  constructor(phases_bo = new PhaseListBusinessObject()) {
    this.phases_bo = phases_bo
  }

  canAdvance(track: Track | string, from: string, to: string): boolean {
    const phases = this.phases_bo.list(track)
    if (!phases) return false
    return this.phases_bo.mayMove(phases, from, to)
  }

  phase(track: Track | string, id: string): Phase | null {
    const phases = this.phases_bo.list(track)
    if (!phases) return null
    return phases.find((phase) => phase.id === id) ?? null
  }
}
