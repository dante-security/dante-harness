export type Role = "skazi" | "tm" | "arch" | "eng" | "cr" | "sec"
export type Live = "working" | "idle" | "done" | "blocked" | "with-you" | ""
export type Mail = "sending" | "waiting" | "need-you" | "quiet"

export const TEAM_ROLES: readonly Role[] = ["tm", "arch", "eng", "cr", "sec"]

export const LIVE_VALUES: readonly Live[] = [
  "working",
  "idle",
  "done",
  "blocked",
  "with-you",
  "",
]

export const MAIL_VALUES: readonly Mail[] = ["sending", "waiting", "need-you", "quiet"]

export const ROLE_VALUES: readonly Role[] = ["skazi", "tm", "arch", "eng", "cr", "sec"]

export type TaskLane = { phase: string; n: number; of: number; name: string }
export type ShipLane = { pr: string | null; tip: string | null }

export type AgentPose = {
  id: string
  role: Role
  name: string
  live: Live
  mail: Mail
  mailWith: string | null
  mailLine: string
  task: TaskLane | null
  ship: ShipLane
}

export type MailEdge = {
  from: string
  to: string
  kind: string
  line: string
  at: string
}

export type TeamPose = {
  id: string
  name: string
  task: string
  agents: AgentPose[]
  mail: MailEdge[]
}

export type SpacePose = {
  id: string
  label: string
  skazi: AgentPose
  teams: TeamPose[]
}

export type FleetSnapshot = {
  asOf: string
  session: string
  spaces: SpacePose[]
}

export type Selection =
  | { level: "island" }
  | { level: "space"; spaceId: string }
  | { level: "team"; spaceId: string; teamId: string }
  | { level: "agent"; spaceId: string; teamId: string; agentId: string }

export type OpenTeam = {
  missionRoot: string
  name: string
  cwd: string
  kind: "grok" | "claude" | "codex"
}

export type WakeTarget = { missionRoot: string; team: string; role?: Role }

export interface HarnessPort {
  listSpaces(): Promise<{ id: string; label: string }[]>
  openTeam(req: OpenTeam): Promise<void>
  liveStatus(spaceId: string): Promise<Record<string, Live>>
  wake(target: WakeTarget): Promise<void>
}

export type RoleDefault = { kind: string; model: string; effort: string }

export type HarnessConfig = {
  stuck_after_s: number
  herdrCommandTimeoutMs: number
  paneCacheTtlMs: number
  maxReviewRounds: number
  maxQuestionRounds: number
  allowedKinds: readonly string[]
  allowedModels: readonly string[]
  allowedEfforts: readonly string[]
  roleDefaults: {
    tm: RoleDefault
    arch: RoleDefault
    eng: RoleDefault
    cr: RoleDefault
    sec: RoleDefault
  }
}

export class SnapshotRejected extends Error {
  constructor(message: string) {
    super(message)
    this.name = "SnapshotRejected"
  }
}

export class ConfigRejected extends Error {
  constructor(message: string) {
    super(message)
    this.name = "ConfigRejected"
  }
}
