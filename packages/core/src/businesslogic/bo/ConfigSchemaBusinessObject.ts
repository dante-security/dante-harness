import { ConfigRejected, type HarnessConfig, type RoleDefault } from "../../commons/types.ts"

const ALLOWED_KINDS = ["grok", "claude", "codex"] as const
const ALLOWED_MODELS = ["grok-4.7", "grok-4.6", "grok-4.5"] as const
const ALLOWED_EFFORTS = ["low", "default", "high", "xhigh"] as const

const LOCKED = {
  stuck_after_s: 180,
  herdrCommandTimeoutMs: 8000,
  paneCacheTtlMs: 2000,
  maxReviewRounds: 3,
  maxQuestionRounds: 2,
} as const

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function sameStrings(got: unknown, expected: readonly string[], path: string): string[] {
  if (!Array.isArray(got) || got.some((item) => typeof item !== "string")) {
    throw new ConfigRejected(`${path} must be a string list`)
  }
  const values = got as string[]
  if (values.length !== expected.length || expected.some((item, i) => values[i] !== item)) {
    throw new ConfigRejected(`${path} must be ${expected.join(", ")}`)
  }
  return values
}

function asNumber(value: unknown, expected: number, path: string): number {
  if (value !== expected) throw new ConfigRejected(`${path} must be ${expected}`)
  return expected
}

function parseRoleDefault(value: unknown, path: string): RoleDefault {
  if (!isRecord(value)) throw new ConfigRejected(`${path} must be an object`)
  const kind = value.kind
  const model = value.model
  const effort = value.effort
  if (typeof kind !== "string" || typeof model !== "string" || typeof effort !== "string") {
    throw new ConfigRejected(`${path} needs kind, model, and effort`)
  }
  if (!ALLOWED_KINDS.includes(kind as (typeof ALLOWED_KINDS)[number])) {
    throw new ConfigRejected(`${path}.kind is not in the allow list`)
  }
  if (!ALLOWED_MODELS.includes(model as (typeof ALLOWED_MODELS)[number])) {
    throw new ConfigRejected(`${path}.model is not in the allow list`)
  }
  if (!ALLOWED_EFFORTS.includes(effort as (typeof ALLOWED_EFFORTS)[number])) {
    throw new ConfigRejected(`${path}.effort is not in the allow list`)
  }
  return { kind, model, effort }
}

export class ConfigSchemaBusinessObject {
  parse(value: unknown): HarnessConfig {
    if (!isRecord(value)) throw new ConfigRejected("config must be an object")
    const roleDefaultsRaw = value.roleDefaults
    if (!isRecord(roleDefaultsRaw)) throw new ConfigRejected("roleDefaults must be an object")
    const roleDefaults = {
      tm: parseRoleDefault(roleDefaultsRaw.tm, "roleDefaults.tm"),
      arch: parseRoleDefault(roleDefaultsRaw.arch, "roleDefaults.arch"),
      eng: parseRoleDefault(roleDefaultsRaw.eng, "roleDefaults.eng"),
      cr: parseRoleDefault(roleDefaultsRaw.cr, "roleDefaults.cr"),
      sec: parseRoleDefault(roleDefaultsRaw.sec, "roleDefaults.sec"),
    }
    return {
      stuck_after_s: asNumber(value.stuck_after_s, LOCKED.stuck_after_s, "stuck_after_s"),
      herdrCommandTimeoutMs: asNumber(
        value.herdrCommandTimeoutMs,
        LOCKED.herdrCommandTimeoutMs,
        "herdrCommandTimeoutMs",
      ),
      paneCacheTtlMs: asNumber(value.paneCacheTtlMs, LOCKED.paneCacheTtlMs, "paneCacheTtlMs"),
      maxReviewRounds: asNumber(value.maxReviewRounds, LOCKED.maxReviewRounds, "maxReviewRounds"),
      maxQuestionRounds: asNumber(
        value.maxQuestionRounds,
        LOCKED.maxQuestionRounds,
        "maxQuestionRounds",
      ),
      allowedKinds: sameStrings(value.allowedKinds, ALLOWED_KINDS, "allowedKinds"),
      allowedModels: sameStrings(value.allowedModels, ALLOWED_MODELS, "allowedModels"),
      allowedEfforts: sameStrings(value.allowedEfforts, ALLOWED_EFFORTS, "allowedEfforts"),
      roleDefaults,
    }
  }
}


