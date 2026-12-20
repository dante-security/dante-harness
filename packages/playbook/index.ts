import { canAdvance } from "@dante-harness/flows"
import { PlaybookFacade } from "./service/PlaybookFacade.ts"
import { wirePlaybook } from "./wire.ts"
import type { AdvanceInput, DiagnoseInput, GateResult } from "./commons/types.ts"

export { PlaybookFacade, wirePlaybook }
export * from "./commons/types.ts"
export type { AdvanceInput, DiagnoseInput, GateResult }

export function createPlaybook() {
  return wirePlaybook(canAdvance)
}
