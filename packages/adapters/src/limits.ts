import { readFileSync } from "node:fs"

export type Limits = {
  herdrCommandTimeoutMs: number
  paneCacheTtlMs: number
}

const LOCAL: Limits = {
  herdrCommandTimeoutMs: 8000, // floor.py:356
  paneCacheTtlMs: 2000, // floor.py:319, successful lists only
}

function asNumber(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined
}

export function loadLimits(configPath?: string): Limits {
  if (!configPath) return { ...LOCAL }
  let parsed: unknown
  try {
    parsed = JSON.parse(readFileSync(configPath, "utf8"))
  } catch {
    return { ...LOCAL }
  }
  if (typeof parsed !== "object" || parsed === null) return { ...LOCAL }
  const row = parsed as Record<string, unknown>
  return {
    herdrCommandTimeoutMs: asNumber(row.herdrCommandTimeoutMs) ?? LOCAL.herdrCommandTimeoutMs,
    paneCacheTtlMs: asNumber(row.paneCacheTtlMs) ?? LOCAL.paneCacheTtlMs,
  }
}
