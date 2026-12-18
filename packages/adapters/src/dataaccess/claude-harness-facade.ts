import { basename } from "node:path"
import type { HarnessPort, Live, OpenTeam, WakeTarget } from "@dante-harness/core"
import {
  LiveMapFacade,
  parseSessionTitle,
  putSkazi,
} from "../businesslogic/live-map-facade.ts"
import type { ClaudeSession, ClaudeSessionBusinessObject } from "./bo/claude-session-business-object.ts"
import { cwdInsideMission, sameMissionPath } from "./cwd-inside-mission.ts"

const ROLES = ["tm", "arch", "eng", "cr", "sec"] as const

export class ClaudeHarnessFacade implements HarnessPort {
  constructor(
    private readonly liveMap_: LiveMapFacade,
    private readonly claude_bo: ClaudeSessionBusinessObject,
  ) {}

  async listSpaces(): Promise<{ id: string; label: string }[]> {
    const sessions = await this.claude_bo.listSessions()
    const seen = new Map<string, string>()
    for (const row of sessions) {
      if (!seen.has(row.cwd)) seen.set(row.cwd, basename(row.cwd))
    }
    return [...seen.entries()].map(([id, label]) => ({ id, label }))
  }

  async openTeam(req: OpenTeam): Promise<void> {
    if (req.kind !== "claude") throw new Error("kind must be claude")
    if (!cwdInsideMission(req.missionRoot, req.cwd)) {
      throw new Error("cwd is not under this mission")
    }
    for (const role of ROLES) {
      await this.claude_bo.startBackground(`${req.name}-${role}`, req.missionRoot)
    }
  }

  async liveStatus(spaceId: string): Promise<Record<string, Live>> {
    const sessions = await this.claude_bo.listSessions()
    return foldSessions(
      sessions.filter((row) => row.cwd === spaceId),
      (row) => this.liveMap_.toLive(row.state),
    )
  }

  async wake(target: WakeTarget): Promise<void> {
    const sessions = await this.claude_bo.listSessions()
    const matches = matchingSessions(sessions, target.team, target.role).filter(
      (row) => sameMissionPath(row.cwd, target.missionRoot),
    )
    if (matches.length === 0) throw new Error("team not found")
    for (const row of matches) {
      if (row.sessionId) await this.claude_bo.resume(row.sessionId)
    }
  }
}

function foldSessions(
  sessions: ClaudeSession[],
  toLive: (row: ClaudeSession) => Live,
): Record<string, Live> {
  const record: Record<string, Live> = {}
  for (const row of sessions) {
    const key = parseSessionTitle(row.name)
    if (!key) continue
    const live = toLive(row)
    if (key === "skazi") putSkazi(record, live)
    else record[key] = live
  }
  return record
}

function matchingSessions(
  sessions: ClaudeSession[],
  team: string,
  role?: string,
): ClaudeSession[] {
  const want = role ? [`${team}-${role}`] : ROLES.map((item) => `${team}-${item}`)
  const found = sessions.filter((row) => want.includes(row.name))
  return found
}
