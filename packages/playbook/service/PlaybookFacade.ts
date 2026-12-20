import type { AdvanceInput, DiagnoseInput } from "../commons/types.ts"
import { PlaybookPolicyFacade } from "../businesslogic/PlaybookPolicyFacade.ts"

export class PlaybookFacade {
  constructor(private readonly policy = new PlaybookPolicyFacade()) {}

  advance(input: AdvanceInput): { phase: string } {
    return this.policy.advance(input)
  }

  gate(name: string, payload: Record<string, unknown>): void {
    this.policy.gate(name, payload)
  }

  diagnose(input: DiagnoseInput): void {
    this.policy.diagnose(input)
  }
}
