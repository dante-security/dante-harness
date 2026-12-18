import { mkdirSync, mkdtempSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { LiveMapFacade } from "../businesslogic/live-map-facade.ts"
import type { CommandRunner } from "../command.ts"
import { GrokHarnessFacade } from "./grok-harness-facade.ts"
import { GrokSessionBusinessObject } from "./bo/grok-session-business-object.ts"

const TABLE = `
SESSION ID                            CREATED     UPDATED     SOURCE      SUMMARY
01aaa  2026-12-18  2026-12-18  local       adapters-arch
01bbb  2026-12-18  2026-12-18  local       adapters-eng
01ccc  2026-12-18  2026-12-18  local       skazi
`.trim()

function makeGrok(run: CommandRunner): GrokHarnessFacade {
  return new GrokHarnessFacade(new LiveMapFacade(), new GrokSessionBusinessObject(run, 8000))
}

describe("GrokHarnessFacade", () => {
  it("is a HarnessPort, listSpaces is empty, and rejects a kind other than grok", async () => {
    const calls: string[][] = []
    const run: CommandRunner = async (argv) => {
      calls.push(argv)
      return { code: 0, stdout: TABLE }
    }
    const harness = makeGrok(run)
    expect(typeof harness.listSpaces).toBe("function")
    await expect(harness.listSpaces()).resolves.toEqual([])
    expect(calls).toEqual([])
    await expect(
      harness.openTeam({
        missionRoot: "/tmp",
        name: "adapters",
        cwd: "/tmp",
        kind: "claude",
      }),
    ).rejects.toThrow(/grok/i)
  })

  it("maps a table with no status column to empty live, not working, and argv has no limit flag", async () => {
    const mission = mkdtempSync(join(tmpdir(), "adapters-grok-"))
    const calls: { argv: string[]; cwd?: string }[] = []
    const run: CommandRunner = async (argv, _timeout, cwd) => {
      calls.push({ argv, cwd })
      return { code: 0, stdout: TABLE }
    }
    const harness = makeGrok(run)
    await expect(harness.liveStatus(mission)).resolves.toEqual({
      "adapters/arch": "",
      "adapters/eng": "",
      skazi: "",
    })
    expect(calls[0]?.argv).toEqual(["grok", "sessions", "list"])
    expect(calls[0]?.cwd).toBe(mission)
    expect(calls[0]?.argv.includes("--limit")).toBe(false)
    expect(calls[0]?.argv.includes("-n")).toBe(false)
    expect(calls[0]?.argv.includes("--all")).toBe(false)
    expect(calls[0]?.argv.includes("--cwd")).toBe(false)
  })

  it("rejects two skazi titles", async () => {
    const mission = mkdtempSync(join(tmpdir(), "adapters-grok-"))
    const run: CommandRunner = async () => ({
      code: 0,
      stdout: `
SESSION ID  CREATED  UPDATED  SOURCE  SUMMARY
a1  2026-12-18  2026-12-18  local  skazi
a2  2026-12-18  2026-12-18  local  other-skazi
`.trim(),
    })
    await expect(makeGrok(run).liveStatus(mission)).rejects.toThrow(/two skazi/i)
  })

  it("returns {} when spaceId is not a directory", async () => {
    const run: CommandRunner = async () => ({ code: 0, stdout: TABLE })
    await expect(makeGrok(run).liveStatus("/no/such/adapters-space")).resolves.toEqual({})
  })

  it("starts with grok --session-id uuid only, detached, no --agent, no prompt", async () => {
    const missionRoot = mkdtempSync(join(tmpdir(), "adapters-grok-"))
    const cwd = join(missionRoot, "wt")
    mkdirSync(cwd)
    const calls: { argv: string[]; cwd?: string }[] = []
    const run: CommandRunner = async (argv, _timeout, spawnCwd) => {
      calls.push({ argv, cwd: spawnCwd })
      return { code: 0, stdout: "" }
    }
    await makeGrok(run).openTeam({
      missionRoot,
      name: "adapters",
      cwd,
      kind: "grok",
    })
    expect(calls).toHaveLength(5)
    const ids = new Set<string>()
    for (const call of calls) {
      expect(call.argv).toHaveLength(3)
      expect(call.argv[0]).toBe("grok")
      expect(call.argv[1]).toBe("--session-id")
      expect(call.argv[2]).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
      )
      ids.add(call.argv[2] ?? "")
      expect(call.argv.includes("--agent")).toBe(false)
      expect(call.argv.includes("-p")).toBe(false)
      expect(call.argv.includes("--single")).toBe(false)
      expect(call.argv.includes("--prompt-file")).toBe(false)
      expect(call.argv.includes("--prompt-json")).toBe(false)
      expect(call.cwd).toBe(missionRoot)
    }
    expect(ids.size).toBe(5)
  })

  it("does not wait for grok start", async () => {
    const missionRoot = mkdtempSync(join(tmpdir(), "adapters-grok-"))
    const cwd = join(missionRoot, "wt")
    mkdirSync(cwd)
    let started = 0
    let finished = 0
    const run: CommandRunner = async (argv) => {
      if (argv[1] === "--session-id") {
        started += 1
        await new Promise((resolve) => setTimeout(resolve, 200))
        finished += 1
      }
      return { code: 0, stdout: "" }
    }
    await makeGrok(run).openTeam({
      missionRoot,
      name: "adapters",
      cwd,
      kind: "grok",
    })
    expect(started).toBe(5)
    expect(finished).toBe(0)
    await new Promise((resolve) => setTimeout(resolve, 250))
  })

  it("starts, lists, and wakes on the mission root when cwd is a subdirectory", async () => {
    const missionRoot = mkdtempSync(join(tmpdir(), "adapters-grok-"))
    const cwd = join(missionRoot, "wt")
    mkdirSync(cwd)
    const calls: { argv: string[]; cwd?: string }[] = []
    const run: CommandRunner = async (argv, _timeout, spawnCwd) => {
      calls.push({ argv, cwd: spawnCwd })
      if (argv.includes("sessions")) return { code: 0, stdout: TABLE }
      return { code: 0, stdout: "" }
    }
    const harness = makeGrok(run)
    await harness.openTeam({ missionRoot, name: "adapters", cwd, kind: "grok" })
    await harness.liveStatus(missionRoot)
    await harness.wake({ missionRoot, team: "adapters", role: "arch" })
    expect(calls.every((c) => c.cwd === missionRoot || c.argv.includes("--resume"))).toBe(true)
    expect(calls.filter((c) => c.argv[1] === "--session-id").every((c) => c.cwd === missionRoot)).toBe(true)
    expect(calls.filter((c) => c.argv.includes("sessions")).every((c) => c.cwd === missionRoot)).toBe(true)
  })

  it("rejects a cwd outside the mission root", async () => {
    const missionRoot = mkdtempSync(join(tmpdir(), "adapters-grok-"))
    const cwd = mkdtempSync(join(tmpdir(), "adapters-other-"))
    const calls: string[][] = []
    const run: CommandRunner = async (argv) => {
      calls.push(argv)
      return { code: 0, stdout: "" }
    }
    await expect(
      makeGrok(run).openTeam({ missionRoot, name: "adapters", cwd, kind: "grok" }),
    ).rejects.toThrow(/cwd/i)
    expect(calls).toEqual([])
  })

  it("does not treat untitled grok rows as a team", async () => {
    const mission = mkdtempSync(join(tmpdir(), "adapters-grok-"))
    const run: CommandRunner = async (argv) => {
      if (argv.includes("sessions")) {
        return {
          code: 0,
          stdout: `
SESSION ID                            CREATED     UPDATED     SOURCE      SUMMARY
01aaa  2026-12-18  2026-12-18  local       Arm Robotoc Monitor
`.trim(),
        }
      }
      return { code: 0, stdout: "" }
    }
    await expect(
      makeGrok(run).wake({ missionRoot: mission, team: "adapters" }),
    ).rejects.toThrow(/team/i)
  })

  it("wake resumes with no prompt and rejects a missing team", async () => {
    const mission = mkdtempSync(join(tmpdir(), "adapters-grok-"))
    const calls: string[][] = []
    const run: CommandRunner = async (argv) => {
      calls.push(argv)
      if (argv.includes("sessions")) return { code: 0, stdout: TABLE }
      return { code: 0, stdout: "" }
    }
    const harness = makeGrok(run)
    await harness.wake({ missionRoot: mission, team: "adapters", role: "arch" })
    expect(calls.some((a) => a.includes("--resume") && a.includes("01aaa"))).toBe(true)
    expect(calls.every((a) => a[0] !== "grok" || !a.slice(1).some((p) => p.startsWith("WAKE")))).toBe(true)
    await expect(
      harness.wake({ missionRoot: mission, team: "missing" }),
    ).rejects.toThrow(/team/i)
  })
})
