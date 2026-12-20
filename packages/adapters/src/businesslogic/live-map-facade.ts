import type { Live } from "@dante-harness/core"

const KNOWN: ReadonlySet<string> = new Set([
  "working",
  "idle",
  "done",
  "blocked",
  "with-you",
])

export class LiveMapFacade {
  toLive(raw: string): Live {
    return KNOWN.has(raw) ? (raw as Live) : ""
  }

  toOrchestratorLive(raw: string, focused: boolean): Live {
    if (focused && (raw === "idle" || raw === "done")) return "with-you"
    return this.toLive(raw)
  }
}

export function putSkazi(record: Record<string, Live>, live: Live): void {
  if ("skazi" in record) throw new Error("two skazi panes")
  record.skazi = live
}

export function parseSessionTitle(title: string): string | undefined {
  const trimmed = title.trim()
  if (trimmed === "skazi" || trimmed.endsWith("-skazi")) return "skazi"
  const match = /^(.*)-(tm|arch|eng|cr|sec)$/.exec(trimmed)
  if (!match || !match[1]) return undefined
  return `${match[1]}/${match[2]}`
}
