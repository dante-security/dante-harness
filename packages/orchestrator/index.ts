import { SkaziFacade } from "./service/SkaziFacade.ts"
import { SkaziPolicyFacade } from "./businesslogic/SkaziPolicyFacade.ts"
import { EmptyReviewBot } from "./dataaccess/EmptyReviewBot.ts"
import { EmptyTracker } from "./dataaccess/EmptyTracker.ts"
import { HealthReadFacade } from "./dataaccess/HealthReadFacade.ts"
import { SpawnFacade } from "./dataaccess/SpawnFacade.ts"
import type { AllowMail, ListenArmed } from "./commons/types.ts"

export { SkaziFacade }
export * from "./commons/types.ts"

export function createOrchestrator(deps: { listenArmed: ListenArmed; allowMail: AllowMail }) {
  const skazi = new SkaziFacade(
    new SkaziPolicyFacade(),
    new SpawnFacade(),
    new HealthReadFacade(deps.listenArmed),
    EmptyReviewBot,
    EmptyTracker,
  )
  return {
    confirmIntake: skazi.confirmIntake.bind(skazi),
    lockRoster: skazi.lockRoster.bind(skazi),
    judgeGrill: skazi.judgeGrill.bind(skazi),
    maySpawn: skazi.maySpawn.bind(skazi),
    spawn: skazi.spawn.bind(skazi),
    health: skazi.health.bind(skazi),
    review: skazi.review.bind(skazi),
    ship: skazi.ship.bind(skazi),
    assertAllowed(from: string, to: string, kind: string) {
      skazi.assertAllowed(from, to, kind, deps.allowMail("mission", from, to, kind))
    },
  }
}
