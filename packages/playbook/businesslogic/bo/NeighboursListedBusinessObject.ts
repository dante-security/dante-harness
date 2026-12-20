import { NeighboursMissing } from "../../commons/types.ts"

export class NeighboursListedBusinessObject {
  assert(changed: string[], neighbours: string[]): void {
    if (changed.length > 0 && neighbours.length === 0) throw new NeighboursMissing()
  }
}
