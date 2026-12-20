import { DecisionsUnsigned, type Decision } from "../../commons/types.ts"

export class DecisionsSignedBusinessObject {
  assert(decisions: Decision[]): void {
    if (decisions.length === 0) throw new DecisionsUnsigned()
    for (const decision of decisions) {
      if (!decision.signed || decision.text.trim() === "") throw new DecisionsUnsigned()
    }
  }
}
