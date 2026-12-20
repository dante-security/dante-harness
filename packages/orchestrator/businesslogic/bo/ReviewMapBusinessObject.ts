import { ReviewFailed, type BehaviourTestMap } from "../../commons/types.ts"

export class ReviewMapBusinessObject {
  assert(map: BehaviourTestMap): void {
    const missing: string[] = []
    for (const behaviour of map.behaviours) {
      const row = map.rows.find((candidate) => candidate.behaviour === behaviour)
      if (!row || row.testName.trim() === "" || row.green !== true) missing.push(behaviour)
    }
    if (missing.length > 0) throw new ReviewFailed(missing)
  }
}
