import { NoteIncomplete, type ColdStartNote } from "../../commons/types.ts"
import { PublicTextBusinessObject } from "./PublicTextBusinessObject.ts"

const FIELDS = ["title", "did", "saw", "understood", "next"] as const

export class ColdStartNoteBusinessObject {
  constructor(private readonly publicText_bo = new PublicTextBusinessObject()) {}

  assert(note: ColdStartNote): void {
    for (const field of FIELDS) {
      const value = note[field]
      if (value.trim() === "") throw new NoteIncomplete()
      this.publicText_bo.assert(value)
    }
  }
}
