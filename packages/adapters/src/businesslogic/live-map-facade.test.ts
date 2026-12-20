import type { Live } from "@dante-harness/core"
import { describe, expect, it } from "vitest"
import { LiveMapFacade, putSkazi } from "./live-map-facade.ts"

describe("LiveMapFacade", () => {
  const map = new LiveMapFacade()

  it("passes known pane statuses through and empties unknown and any other word", () => {
    expect(map.toLive("working")).toBe("working")
    expect(map.toLive("idle")).toBe("idle")
    expect(map.toLive("done")).toBe("done")
    expect(map.toLive("blocked")).toBe("blocked")
    expect(map.toLive("with-you")).toBe("with-you")
    expect(map.toLive("unknown")).toBe("")
    expect(map.toLive("exited")).toBe("")
    expect(map.toLive("thinking")).toBe("")
    expect(map.toLive("")).toBe("")
  })

  it("maps focused orchestrator idle or done to with-you; a team pane does not", () => {
    expect(map.toOrchestratorLive("idle", true)).toBe("with-you")
    expect(map.toOrchestratorLive("done", true)).toBe("with-you")
    expect(map.toOrchestratorLive("idle", false)).toBe("idle")
    expect(map.toOrchestratorLive("working", true)).toBe("working")
    expect(map.toLive("idle")).toBe("idle")
  })

  it("rejects a second skazi pane", () => {
    const record: Record<string, Live> = {}
    putSkazi(record, "idle")
    expect(record.skazi).toBe("idle")
    expect(() => putSkazi(record, "working")).toThrow(/two skazi/i)
  })
})
