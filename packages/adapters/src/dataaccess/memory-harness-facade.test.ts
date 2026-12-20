import { mkdtempSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { createMemoryHarness } from "../index.ts"

describe("memory harness", () => {
  it("records openTeam, liveStatus, wake, and listSpaces and never spawns", async () => {
    const harness = createMemoryHarness()
    const missionRoot = mkdtempSync(join(tmpdir(), "adapters-mission-"))
    const cwd = missionRoot
    const req = { missionRoot, name: "adapters", cwd, kind: "grok" as const }

    await harness.openTeam(req)
    const live = await harness.liveStatus("space-1")
    await harness.wake({ missionRoot, team: "adapters", role: "eng" })
    const spaces = await harness.listSpaces()

    expect(harness.opened).toEqual([req])
    expect(harness.statusReads).toEqual(["space-1"])
    expect(harness.woken).toEqual([{ missionRoot, team: "adapters", role: "eng" }])
    expect(harness.spaceReads).toHaveLength(1)
    expect(live).toEqual({})
    expect(spaces).toEqual([])
  })
})
