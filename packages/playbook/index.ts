import { PlaybookFacade } from "./service/PlaybookFacade.ts"
import type { AdvanceInput, DiagnoseInput, GateResult } from "./commons/types.ts"

export { PlaybookFacade }
export * from "./commons/types.ts"
export type { AdvanceInput, DiagnoseInput, GateResult }

export type CanAdvance = (track: string, from: string, to: string) => boolean

export function createPlaybook(canAdvance: CanAdvance) {
  const playbook = new PlaybookFacade()
  return {
    advance(input: Omit<AdvanceInput, "allowed">) {
      return playbook.advance({
        from: input.from,
        to: input.to,
        allowed: canAdvance("maestro", input.from, input.to),
        grillPassed: input.grillPassed,
        gate: input.gate,
      })
    },
    gate(name: string, payload: Record<string, unknown>) {
      playbook.gate(name, payload)
    },
    diagnose(input: DiagnoseInput) {
      playbook.diagnose(input)
    },
  }
}
