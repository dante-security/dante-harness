import type { HarnessPort, OpenTeam, Role } from "@dante-harness/core"
import type {
  BehaviourTestMap,
  GrillJudgement,
  GrillReport,
  IntakeItem,
  RosterTrack,
} from "../commons/types.ts"
import { SkaziPolicyFacade } from "../businesslogic/SkaziPolicyFacade.ts"

export class SkaziFacade {
  constructor(private readonly deps: { policy: SkaziPolicyFacade }) {}

  confirmIntake(items: IntakeItem[], humanConfirmed: boolean): void {
    this.deps.policy.confirmIntake(items, humanConfirmed)
  }

  lockRoster(tracks: RosterTrack[], humanConfirmed: boolean): void {
    this.deps.policy.lockRoster(tracks, humanConfirmed)
  }

  judgeGrill(report: GrillReport): GrillJudgement {
    return this.deps.policy.judgeGrill(report)
  }

  maySpawn(rosterLocked: boolean, grillPassed: boolean): void {
    this.deps.policy.maySpawn(rosterLocked, grillPassed)
  }

  async spawn(
    rosterLocked: boolean,
    grillPassed: boolean,
    request: OpenTeam,
    port: HarnessPort,
  ): Promise<void> {
    await this.deps.policy.spawn(rosterLocked, grillPassed, request, port)
  }

  async health(input: {
    bot: string
    spaceId: string
    agentId: string
    port: HarnessPort
    heartbeatAt: string | null
    commitsMoving: boolean
  }): Promise<void> {
    await this.deps.policy.health(input)
  }

  review(map: BehaviourTestMap): void {
    this.deps.policy.review(map)
  }

  ship(humanAllowed: boolean): void {
    this.deps.policy.ship(humanAllowed)
  }

  assertAllowed(from: Role, to: Role, kind: string, allowed: boolean): void {
    this.deps.policy.assertAllowed(from, to, kind, allowed)
  }
}
