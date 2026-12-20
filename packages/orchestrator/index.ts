import type { HarnessPort, OpenTeam, Role, WakeTarget } from "@dante-harness/core"
import { listenArmed } from "@dante-harness/bus"
import { allowMail } from "@dante-harness/roster"
import { SkaziFacade } from "./service/SkaziFacade.ts"
import { wireOrchestrator } from "./wire.ts"

export { SkaziFacade, wireOrchestrator }
export * from "./commons/types.ts"
export type { HarnessPort, OpenTeam, WakeTarget, Role }

export function createOrchestrator() {
  return wireOrchestrator({ listenArmed, allowMail })
}
