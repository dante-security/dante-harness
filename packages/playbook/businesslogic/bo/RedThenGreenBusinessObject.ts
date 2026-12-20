import { TddIncomplete, type RedGreenRow } from "../../commons/types.ts"

export class RedThenGreenBusinessObject {
  assert(rows: RedGreenRow[]): void {
    if (rows.length === 0) throw new TddIncomplete()
    for (const row of rows) {
      if (row.behaviour.trim() === "" || row.testName.trim() === "") throw new TddIncomplete()
      if (!row.red || !row.green) throw new TddIncomplete()
    }
  }
}
