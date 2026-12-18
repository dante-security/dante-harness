import type {
  BehaviourTestMap,
  GrillJudgement,
  GrillReport,
  HealthSnapshot,
  IntakeItem,
  RosterTrack,
} from "../commons/types.ts"
import { AllowMailBusinessObject } from "./bo/AllowMailBusinessObject.ts"
import { AllowShipBusinessObject } from "./bo/AllowShipBusinessObject.ts"
import { ConfirmIntakeBusinessObject } from "./bo/ConfirmIntakeBusinessObject.ts"
import { HealthBusinessObject } from "./bo/HealthBusinessObject.ts"
import { JudgeGrillBusinessObject } from "./bo/JudgeGrillBusinessObject.ts"
import { LockRosterBusinessObject } from "./bo/LockRosterBusinessObject.ts"
import { MaySpawnBusinessObject } from "./bo/MaySpawnBusinessObject.ts"
import { ReviewMapBusinessObject } from "./bo/ReviewMapBusinessObject.ts"

export class SkaziPolicyFacade {
  constructor(
    private readonly confirmIntake_bo = new ConfirmIntakeBusinessObject(),
    private readonly lockRoster_bo = new LockRosterBusinessObject(),
    private readonly judgeGrill_bo = new JudgeGrillBusinessObject(),
    private readonly maySpawn_bo = new MaySpawnBusinessObject(),
    private readonly health_bo = new HealthBusinessObject(),
    private readonly reviewMap_bo = new ReviewMapBusinessObject(),
    private readonly allowShip_bo = new AllowShipBusinessObject(),
    private readonly allowMail_bo = new AllowMailBusinessObject(),
  ) {}

  confirmIntake(items: IntakeItem[], humanConfirmed: boolean): void {
    this.confirmIntake_bo.assert(items, humanConfirmed)
  }

  lockRoster(tracks: RosterTrack[], humanConfirmed: boolean): void {
    this.lockRoster_bo.assert(tracks, humanConfirmed)
  }

  judgeGrill(report: GrillReport): GrillJudgement {
    return this.judgeGrill_bo.judge(report)
  }

  maySpawn(rosterLocked: boolean, grillPassed: boolean): void {
    this.maySpawn_bo.assert(rosterLocked, grillPassed)
  }

  health(snapshot: HealthSnapshot): void {
    this.health_bo.assert(snapshot)
  }

  review(map: BehaviourTestMap): void {
    this.reviewMap_bo.assert(map)
  }

  ship(humanAllowed: boolean): void {
    this.allowShip_bo.assert(humanAllowed)
  }

  assertAllowed(_from: string, _to: string, _kind: string, allowed: boolean): void {
    this.allowMail_bo.assert(allowed)
  }
}
