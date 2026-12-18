import type { HarnessPort, Live } from "@dante-harness/core"
import type { HealthSnapshot } from "../commons/types.ts"

export class HealthReadFacade {
  constructor(private readonly listenArmed: typeof import("@dante-harness/bus").listenArmed) {}

  async read(input: {
    bot: string
    spaceId: string
    agentId: string
    port: HarnessPort
    heartbeatAt: string | null
    commitsMoving: boolean
  }): Promise<HealthSnapshot> {
    const status = await input.port.liveStatus(input.spaceId)
    const pane: Live | null = Object.hasOwn(status, input.agentId) ? status[input.agentId] : null
    return {
      heartbeatAt: input.heartbeatAt,
      mailArmed: this.listenArmed(input.bot),
      pane,
      commitsMoving: input.commitsMoving,
    }
  }
}
