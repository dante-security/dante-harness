import type { HealthSnapshot, ListenArmed, TeamPort } from "../commons/types.ts"

export class HealthReadFacade {
  constructor(private readonly listenArmed: ListenArmed) {}

  async read(input: {
    bot: string
    spaceId: string
    agentId: string
    port: TeamPort
    heartbeatAt: string | null
    commitsMoving: boolean
  }): Promise<HealthSnapshot> {
    const status = await input.port.liveStatus(input.spaceId)
    const pane = Object.hasOwn(status, input.agentId) ? status[input.agentId] : null
    return {
      heartbeatAt: input.heartbeatAt,
      mailArmed: this.listenArmed(input.bot),
      pane,
      commitsMoving: input.commitsMoving,
    }
  }
}
