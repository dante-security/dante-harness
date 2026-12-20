import { ReviewNotClean } from "../../commons/types.ts"

export class DefectsFirstBusinessObject {
  assert(verdict: string, defects: string[]): void {
    if (verdict !== "merge-ready" || defects.length > 0) throw new ReviewNotClean()
  }
}
