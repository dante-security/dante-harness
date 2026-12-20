import { IntakeNotConfirmed, type IntakeItem } from "../../commons/types.ts"

export class ConfirmIntakeBusinessObject {
  assert(items: IntakeItem[], humanConfirmed: boolean): void {
    if (!humanConfirmed || items.length === 0) throw new IntakeNotConfirmed()
    for (const item of items) {
      if (item.id.trim() === "" || item.goal.trim() === "") throw new IntakeNotConfirmed()
    }
  }
}
