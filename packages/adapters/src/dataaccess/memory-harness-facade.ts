import type { HarnessPort, Live, OpenTeam, WakeTarget } from "@dante-harness/core"

export class MemoryHarness implements HarnessPort {
  private readonly opened_: OpenTeam[] = []
  private readonly woken_: WakeTarget[] = []
  private readonly statusReads_: string[] = []
  private readonly spaceReads_: Record<string, never>[] = []

  get opened(): readonly OpenTeam[] {
    return this.opened_
  }

  get woken(): readonly WakeTarget[] {
    return this.woken_
  }

  get statusReads(): readonly string[] {
    return this.statusReads_
  }

  get spaceReads(): readonly Record<string, never>[] {
    return this.spaceReads_
  }

  async listSpaces(): Promise<{ id: string; label: string }[]> {
    this.spaceReads_.push({})
    return []
  }

  async openTeam(req: OpenTeam): Promise<void> {
    this.opened_.push(req)
  }

  async liveStatus(spaceId: string): Promise<Record<string, Live>> {
    this.statusReads_.push(spaceId)
    return {}
  }

  async wake(target: WakeTarget): Promise<void> {
    this.woken_.push(target)
  }
}
