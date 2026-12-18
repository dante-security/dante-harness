import type { HarnessPort, Live, OpenTeam, WakeTarget } from "@dante-harness/core"
import { LiveMapFacade, parseSessionTitle, putSkazi } from "../businesslogic/live-map-facade.ts"
import type { GrokSession, GrokSessionBusinessObject } from "./bo/grok-session-business-object.ts"
import { cwdInsideMission } from "./cwd-inside-mission.ts"

const ROLES = ["tm", "arch", "eng", "cr", "sec"] as const

export class GrokHarnessFacade implements HarnessPort {
  constructor(
    private readonly liveMap_: LiveMapFacade,
    private readonly grok_bo: GrokSessionBusinessObject,
  ) {}

  async listSpaces(): Promise<{ id: string; label: string }[]> {
    return []
  }

  async openTeam(req: OpenTeam): Promise<void> {
    if (req.kind !== "grok") throw new Error("kind must be grok")
    if (!cwdInsideMission(req.missionRoot, req.cwd)) {
      throw new Error("cwd is not under this mission")
    }
    for (const _role of ROLES) {
      await this.grok_bo.startUntitled(req.missionRoot)
    }
  }

  async liveStatus(spaceId: string): Promise<Record<string, Live>> {
    if (!this.grok_bo.isDirectory(spaceId)) return {}
    const sessions = await this.grok_bo.listSessions(spaceId)
    const record: Record<string, Live> = {}
    for (const row of sessions) {
      const key = parseSessionTitle(row.title)
      if (!key) continue
      const live = this.liveMap_.toLive("")
      if (key === "skazi") putSkazi(record, live)
      else record[key] = live
    }
    return record
  }

  async wake(target: WakeTarget): Promise<void> {
    if (!this.grok_bo.isDirectory(target.missionRoot)) throw new Error("team not found")
    const sessions = await this.grok_bo.listSessions(target.missionRoot)
    const matches = matchingGrok(sessions, target.team, target.role)
    if (matches.length === 0) throw new Error("team not found")
    for (const row of matches) await this.grok_bo.resume(row.id)
  }
}

function matchingGrok(sessions: GrokSession[], team: string, role?: string): GrokSession[] {
  const want = new Set(
    role ? [`${team}-${role}`] : ROLES.map((item) => `${team}-${item}`),
  )
  return sessions.filter((row) => want.has(row.title))
}
