import type { GrillJudgement, GrillReport } from "../../commons/types.ts"

export class JudgeGrillBusinessObject {
  judge(report: GrillReport): GrillJudgement {
    const pass = report.understood && report.gaps.length === 0
    return { pass, reread: pass ? [] : report.gaps }
  }
}
