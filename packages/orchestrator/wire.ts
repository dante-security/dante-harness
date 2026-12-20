import type { Role } from "@dante-harness/core"
import { PortNotEmpty, type EmptyPort } from "./commons/types.ts"
import { SkaziPolicyFacade } from "./businesslogic/SkaziPolicyFacade.ts"
import { EmptyReviewBot } from "./dataaccess/EmptyReviewBot.ts"
import { EmptyTracker } from "./dataaccess/EmptyTracker.ts"
import { HealthReadFacade } from "./dataaccess/HealthReadFacade.ts"
import { SpawnFacade } from "./dataaccess/SpawnFacade.ts"
import { SkaziFacade } from "./service/SkaziFacade.ts"

export function wireOrchestrator(deps: {
  listenArmed: typeof import("@dante-harness/bus").listenArmed
  allowMail: typeof import("@dante-harness/roster").allowMail
  reviewBot?: EmptyPort
  tracker?: EmptyPort
}) {
  const reviewBot = deps.reviewBot ?? EmptyReviewBot
  const tracker = deps.tracker ?? EmptyTracker
  if (reviewBot.kind !== "empty" || tracker.kind !== "empty") throw new PortNotEmpty()
  const skazi = new SkaziFacade({
    policy: new SkaziPolicyFacade({
      spawnIo: new SpawnFacade(),
      healthRead: new HealthReadFacade(deps.listenArmed),
    }),
  })
  return {
    confirmIntake: skazi.confirmIntake.bind(skazi),
    lockRoster: skazi.lockRoster.bind(skazi),
    judgeGrill: skazi.judgeGrill.bind(skazi),
    maySpawn: skazi.maySpawn.bind(skazi),
    spawn: skazi.spawn.bind(skazi),
    health: skazi.health.bind(skazi),
    review: skazi.review.bind(skazi),
    ship: skazi.ship.bind(skazi),
    assertAllowed(from: Role, to: Role, kind: string) {
      skazi.assertAllowed(from, to, kind, deps.allowMail("mission", from, to, kind))
    },
  }
}
