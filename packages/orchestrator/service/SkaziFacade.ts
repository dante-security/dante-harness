import {
  PortNotEmpty,
  type BehaviourTestMap,
  type EmptyPort,
  type GrillJudgement,
  type GrillReport,
  type IntakeItem,
  type OpenTeamRequest,
  type RosterTrack,
  type TeamPort,
} from "../commons/types.ts"
import { SkaziPolicyFacade } from "../businesslogic/SkaziPolicyFacade.ts"
import { EmptyReviewBot } from "../dataaccess/EmptyReviewBot.ts"
import { EmptyTracker } from "../dataaccess/EmptyTracker.ts"
import { HealthReadFacade } from "../dataaccess/HealthReadFacade.ts"
import { SpawnFacade } from "../dataaccess/SpawnFacade.ts"

export class SkaziFacade {
  constructor(
    private readonly policy = new SkaziPolicyFacade(),
    private readonly spawnIo = new SpawnFacade(),
    private readonly healthRead = new HealthReadFacade(() => false),
    reviewBot: EmptyPort = EmptyReviewBot,
    tracker: EmptyPort = EmptyTracker,
  ) {
    if (reviewBot.kind !== "empty" || tracker.kind !== "empty") throw new PortNotEmpty()
  }

  confirmIntake(items: IntakeItem[], humanConfirmed: boolean): void {
    this.policy.confirmIntake(items, humanConfirmed)
  }

  lockRoster(tracks: RosterTrack[], humanConfirmed: boolean): void {
    this.policy.lockRoster(tracks, humanConfirmed)
  }

  judgeGrill(report: GrillReport): GrillJudgement {
    return this.policy.judgeGrill(report)
  }

  maySpawn(rosterLocked: boolean, grillPassed: boolean): void {
    this.policy.maySpawn(rosterLocked, grillPassed)
  }

  async spawn(
    rosterLocked: boolean,
    grillPassed: boolean,
    request: OpenTeamRequest,
    port: TeamPort,
  ): Promise<void> {
    this.policy.maySpawn(rosterLocked, grillPassed)
    await this.spawnIo.openTeam(request, port)
  }

  async health(input: {
    bot: string
    spaceId: string
    agentId: string
    port: TeamPort
    heartbeatAt: string | null
    commitsMoving: boolean
  }): Promise<void> {
    const snapshot = await this.healthRead.read(input)
    this.policy.health(snapshot)
  }

  review(map: BehaviourTestMap): void {
    this.policy.review(map)
  }

  ship(humanAllowed: boolean): void {
    this.policy.ship(humanAllowed)
  }

  assertAllowed(from: string, to: string, kind: string, allowed: boolean): void {
    this.policy.assertAllowed(from, to, kind, allowed)
  }
}
