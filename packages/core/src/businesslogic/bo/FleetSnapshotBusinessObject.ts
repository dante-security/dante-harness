import {
  LIVE_VALUES,
  MAIL_VALUES,
  ROLE_VALUES,
  TEAM_ROLES,
  SnapshotRejected,
  type AgentPose,
  type FleetSnapshot,
  type Live,
  type Mail,
  type MailEdge,
  type Role,
  type ShipLane,
  type SpacePose,
  type TaskLane,
  type TeamPose,
} from "../../commons/types.ts"

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function asString(value: unknown, path: string): string {
  if (typeof value !== "string") throw new SnapshotRejected(`${path} must be a string`)
  return value
}

function asNumber(value: unknown, path: string): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new SnapshotRejected(`${path} must be a number`)
  }
  return value
}

function asArray(value: unknown, path: string): unknown[] {
  if (!Array.isArray(value)) throw new SnapshotRejected(`${path} must be an array`)
  return value
}

function hasKey(record: Record<string, unknown>, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(record, key)
}

export class FleetSnapshotBusinessObject {
  parse(value: unknown): FleetSnapshot {
    if (!isRecord(value)) throw new SnapshotRejected("snapshot must be an object")
    return {
      asOf: asString(value.asOf, "asOf"),
      session: asString(value.session, "session"),
      spaces: asArray(value.spaces, "spaces").map((space, i) => this.parseSpace(space, `spaces[${i}]`)),
    }
  }

  private parseSpace(value: unknown, path: string): SpacePose {
    if (!isRecord(value)) throw new SnapshotRejected(`${path} must be an object`)
    return {
      id: asString(value.id, `${path}.id`),
      label: asString(value.label, `${path}.label`),
      skazi: this.parseAgent(value.skazi, `${path}.skazi`, "skazi"),
      teams: asArray(value.teams, `${path}.teams`).map((team, i) =>
        this.parseTeam(team, `${path}.teams[${i}]`),
      ),
    }
  }

  private parseTeam(value: unknown, path: string): TeamPose {
    if (!isRecord(value)) throw new SnapshotRejected(`${path} must be an object`)
    const agents = asArray(value.agents, `${path}.agents`).map((agent, i) =>
      this.parseAgent(agent, `${path}.agents[${i}]`),
    )
    if (agents.length !== TEAM_ROLES.length) {
      throw new SnapshotRejected(`${path}.agents must have ${TEAM_ROLES.length} agents`)
    }
    for (let i = 0; i < TEAM_ROLES.length; i += 1) {
      if (agents[i].role !== TEAM_ROLES[i]) {
        throw new SnapshotRejected(`${path}.agents[${i}].role must be ${TEAM_ROLES[i]}`)
      }
    }
    return {
      id: asString(value.id, `${path}.id`),
      name: asString(value.name, `${path}.name`),
      task: asString(value.task, `${path}.task`),
      agents,
      mail: asArray(value.mail, `${path}.mail`).map((edge, i) =>
        this.parseMailEdge(edge, `${path}.mail[${i}]`),
      ),
    }
  }

  private parseAgent(value: unknown, path: string, expectedRole?: Role): AgentPose {
    if (!isRecord(value)) throw new SnapshotRejected(`${path} must be an object`)
    for (const lane of ["live", "mail", "task", "ship"] as const) {
      if (!hasKey(value, lane)) throw new SnapshotRejected(`${path} missing lane ${lane}`)
    }
    const role = this.parseRole(value.role, `${path}.role`)
    if (expectedRole && role !== expectedRole) {
      throw new SnapshotRejected(`${path}.role must be ${expectedRole}`)
    }
    return {
      id: asString(value.id, `${path}.id`),
      role,
      name: asString(value.name, `${path}.name`),
      live: this.parseLive(value.live, `${path}.live`),
      mail: this.parseMail(value.mail, `${path}.mail`),
      mailWith: this.parseNullableString(value.mailWith, `${path}.mailWith`),
      mailLine: asString(value.mailLine, `${path}.mailLine`),
      task: this.parseTask(value.task, `${path}.task`),
      ship: this.parseShip(value.ship, `${path}.ship`),
    }
  }

  private parseTask(value: unknown, path: string): TaskLane | null {
    if (value === null) return null
    if (!isRecord(value)) throw new SnapshotRejected(`${path} must be an object or null`)
    return {
      phase: asString(value.phase, `${path}.phase`),
      n: asNumber(value.n, `${path}.n`),
      of: asNumber(value.of, `${path}.of`),
      name: asString(value.name, `${path}.name`),
    }
  }

  private parseShip(value: unknown, path: string): ShipLane {
    if (!isRecord(value)) throw new SnapshotRejected(`${path} must be an object`)
    return {
      pr: this.parseNullableString(value.pr, `${path}.pr`),
      tip: this.parseNullableString(value.tip, `${path}.tip`),
    }
  }

  private parseMailEdge(value: unknown, path: string): MailEdge {
    if (!isRecord(value)) throw new SnapshotRejected(`${path} must be an object`)
    return {
      from: asString(value.from, `${path}.from`),
      to: asString(value.to, `${path}.to`),
      kind: asString(value.kind, `${path}.kind`),
      line: asString(value.line, `${path}.line`),
      at: asString(value.at, `${path}.at`),
    }
  }

  private parseRole(value: unknown, path: string): Role {
    const role = asString(value, path)
    if (!ROLE_VALUES.includes(role as Role)) throw new SnapshotRejected(`${path} is not a Role`)
    return role as Role
  }

  private parseLive(value: unknown, path: string): Live {
    if (typeof value !== "string") throw new SnapshotRejected(`${path} must be a string`)
    if (!LIVE_VALUES.includes(value as Live)) throw new SnapshotRejected(`${path} is not a Live`)
    return value as Live
  }

  private parseMail(value: unknown, path: string): Mail {
    const mail = asString(value, path)
    if (!MAIL_VALUES.includes(mail as Mail)) throw new SnapshotRejected(`${path} is not a Mail`)
    return mail as Mail
  }

  private parseNullableString(value: unknown, path: string): string | null {
    if (value === null) return null
    return asString(value, path)
  }
}
