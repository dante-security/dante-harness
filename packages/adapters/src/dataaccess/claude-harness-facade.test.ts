import { mkdirSync, mkdtempSync } from "node:fs"
import { tmpdir } from "node:os"
import { basename, join } from "node:path"
import { describe, expect, it } from "vitest"
import { LiveMapFacade } from "../businesslogic/live-map-facade.ts"
import type { CommandRunner } from "../command.ts"
import { ClaudeHarnessFacade } from "./claude-harness-facade.ts"
import { ClaudeSessionBusinessObject } from "./bo/claude-session-business-object.ts"

function makeClaude(run: CommandRunner): ClaudeHarnessFacade {
  return new ClaudeHarnessFacade(new LiveMapFacade(), new ClaudeSessionBusinessObject(run, 8000))
}

describe("ClaudeHarnessFacade", () => {
  it("is a HarnessPort and rejects a kind other than claude", async () => {
    const calls: string[][] = []
    const run: CommandRunner = async (argv) => {
      calls.push(argv)
      return { code: 0, stdout: "[]" }
    }
    const harness = makeClaude(run)
    expect(typeof harness.listSpaces).toBe("function")
    expect(typeof harness.openTeam).toBe("function")
    expect(typeof harness.liveStatus).toBe("function")
    expect(typeof harness.wake).toBe("function")
    await expect(
      harness.openTeam({
        missionRoot: "/tmp",
        name: "adapters",
        cwd: "/tmp",
        kind: "grok",
      }),
    ).rejects.toThrow(/claude/i)
    expect(calls).toEqual([])
  })

  it("groups spaces by cwd and maps a Live status word; space id is the mission cwd", async () => {
    const mission = mkdtempSync(join(tmpdir(), "adapters-claude-"))
    const other = mkdtempSync(join(tmpdir(), "adapters-other-"))
    const run: CommandRunner = async (argv) => {
      expect(argv).toEqual(["claude", "agents", "--json"])
      return {
        code: 0,
        stdout: JSON.stringify([
          {
            cwd: mission,
            name: "adapters-arch",
            state: "idle",
            sessionId: "s-arch",
          },
          {
            cwd: mission,
            name: "adapters-eng",
            state: "thinking",
            sessionId: "s-eng",
          },
          {
            cwd: mission,
            name: "skazi",
            state: "working",
            sessionId: "s-skazi",
          },
          {
            name: "no-cwd-tm",
            state: "idle",
            sessionId: "s-skip",
          },
          {
            cwd: other,
            name: "other-tm",
            state: "idle",
            sessionId: "s-other",
          },
        ]),
      }
    }
    const harness = makeClaude(run)
    const spaces = await harness.listSpaces()
    expect(spaces).toEqual(
      expect.arrayContaining([
        { id: mission, label: basename(mission) },
        { id: other, label: basename(other) },
      ]),
    )
    expect(spaces).toHaveLength(2)
    await expect(harness.liveStatus(mission)).resolves.toEqual({
      "adapters/arch": "idle",
      "adapters/eng": "",
      skazi: "working",
    })
  })

  it("opens five background sessions titled name-role", async () => {
    const missionRoot = mkdtempSync(join(tmpdir(), "adapters-claude-"))
    const cwd = join(missionRoot, "wt")
    mkdirSync(cwd)
    const calls: { argv: string[]; cwd?: string }[] = []
    const run: CommandRunner = async (argv, _timeout, spawnCwd) => {
      calls.push({ argv, cwd: spawnCwd })
      return { code: 0, stdout: "ok" }
    }
    await makeClaude(run).openTeam({
      missionRoot,
      name: "adapters",
      cwd,
      kind: "claude",
    })
    const titles = calls.map((c) => c.argv.join(" "))
    for (const role of ["tm", "arch", "eng", "cr", "sec"]) {
      expect(titles.some((line) => line.includes(`adapters-${role}`))).toBe(true)
    }
    expect(calls.every((c) => c.cwd === missionRoot)).toBe(true)
    expect(calls.every((c) => c.argv[0] === "claude" && c.argv.includes("--bg"))).toBe(true)
  })

  it("rejects a cwd outside the mission root", async () => {
    const missionRoot = mkdtempSync(join(tmpdir(), "adapters-claude-"))
    const cwd = mkdtempSync(join(tmpdir(), "adapters-other-"))
    const calls: string[][] = []
    const run: CommandRunner = async (argv) => {
      calls.push(argv)
      return { code: 0, stdout: "[]" }
    }
    await expect(
      makeClaude(run).openTeam({ missionRoot, name: "adapters", cwd, kind: "claude" }),
    ).rejects.toThrow(/cwd/i)
    expect(calls).toEqual([])
  })

  it("wake resumes matching sessions with no prompt and rejects a missing team", async () => {
    const mission = mkdtempSync(join(tmpdir(), "adapters-claude-"))
    const rows = [
      { cwd: mission, name: "adapters-tm", state: "idle", sessionId: "s-tm" },
      { cwd: mission, name: "adapters-eng", state: "idle", sessionId: "s-eng" },
    ]
    const calls: string[][] = []
    const run: CommandRunner = async (argv) => {
      calls.push(argv)
      if (argv.join(" ").includes("agents")) {
        return { code: 0, stdout: JSON.stringify(rows) }
      }
      return { code: 0, stdout: "" }
    }
    const harness = makeClaude(run)
    await harness.wake({ missionRoot: mission, team: "adapters", role: "eng" })
    expect(calls.some((a) => a.includes("--resume") && a.includes("s-eng"))).toBe(true)
    expect(calls.every((a) => !a.includes("WAKE"))).toBe(true)

    await expect(
      harness.wake({ missionRoot: mission, team: "missing" }),
    ).rejects.toThrow(/team/i)
  })

  it("wake resumes only sessions whose cwd is this mission", async () => {
    const mission = mkdtempSync(join(tmpdir(), "adapters-claude-"))
    const other = mkdtempSync(join(tmpdir(), "adapters-other-"))
    const calls: string[][] = []
    const run: CommandRunner = async (argv) => {
      calls.push(argv)
      if (argv.includes("agents")) {
        return {
          code: 0,
          stdout: JSON.stringify([
            { cwd: other, name: "adapters-eng", state: "idle", sessionId: "s-other" },
            { cwd: mission, name: "adapters-eng", state: "idle", sessionId: "s-here" },
          ]),
        }
      }
      return { code: 0, stdout: "" }
    }
    await makeClaude(run).wake({ missionRoot: mission, team: "adapters", role: "eng" })
    const resumes = calls.filter((a) => a.includes("--resume"))
    expect(resumes).toEqual([["claude", "--resume", "s-here"]])
  })
})
