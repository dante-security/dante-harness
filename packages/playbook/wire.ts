import type { AdvanceInput, DiagnoseInput } from "./commons/types.ts"
import { PlaybookFacade } from "./service/PlaybookFacade.ts"

export function wirePlaybook(canAdvance: typeof import("@dante-harness/flows").canAdvance) {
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
