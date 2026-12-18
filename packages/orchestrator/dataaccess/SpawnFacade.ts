import type { HarnessPort, OpenTeam } from "@dante-harness/core"

export class SpawnFacade {
  async openTeam(request: OpenTeam, port: HarnessPort): Promise<void> {
    await port.openTeam(request)
  }
}
