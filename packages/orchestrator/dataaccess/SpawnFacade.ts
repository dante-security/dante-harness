import type { OpenTeamRequest, TeamPort } from "../commons/types.ts"

export class SpawnFacade {
  async openTeam(request: OpenTeamRequest, port: TeamPort): Promise<void> {
    await port.openTeam(request)
  }
}
