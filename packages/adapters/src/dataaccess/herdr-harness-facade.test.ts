import { mkdirSync, mkdtempSync, symlinkSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { afterEach, describe, expect, it } from "vitest"
import { LiveMapFacade } from "../businesslogic/live-map-facade.ts"
import type { CommandResult, CommandRunner } from "../command.ts"
import { loadLimits } from "../limits.ts"
import { HerdrHarnessFacade } from "./herdr-harness-facade.ts"
import { HerdrProcessBusinessObject } from "./bo/herdr-process-business-object.ts"

function jsonResult(body: unknown): CommandResult {
  return { code: 0, stdout: JSON.stringify({ result: body }) }
}

function makeHerdr(opts: {
  run: CommandRunner
  nowMs?: () => number
}): HerdrHarnessFacade {
  const liveMap = new LiveMapFacade()
  const herdr_bo = new HerdrProcessBusinessObject(
    opts.run,
    loadLimits(),
    opts.nowMs ?? (() => 0),
  )
  return new HerdrHarnessFacade(liveMap, herdr_bo)
}

describe("HerdrHarnessFacade", () => {
  const previousSession = process.env.HERDR_SESSION
  afterEach(() => {
    if (previousSession === undefined) delete process.env.HERDR_SESSION
    else process.env.HERDR_SESSION = previousSession
  })

  it("maps a pane fixture to team/role and omits unlabeled panes", async () => {
    const run: CommandRunner = async (argv) => {
      const line = argv.join(" ")
      if (line.includes("workspace list")) {
        return jsonResult({ workspaces: [{ workspace_id: "w1", label: "mission" }] })
      }
      if (line.includes("pane list")) {
        return jsonResult({
          panes: [
            { tokens: { role: "arch", task: "adapters" }, agent_status: "idle" },
            { tokens: { role: "eng", task: "adapters" }, agent_status: "thinking" },
            { tokens: {}, agent_status: "working" },
            {
              tokens: { role: "skazi" },
              agent_status: "idle",
              focused: true,
            },
          ],
        })
      }
      return { code: 1, stdout: line }
    }
    const harness = makeHerdr({ run })
    await expect(harness.liveStatus("w1")).resolves.toEqual({
      "adapters/arch": "idle",
      "adapters/eng": "",
      skazi: "with-you",
    })
  })

  it("returns {} for an unknown workspace id", async () => {
    const run: CommandRunner = async (argv) => {
      if (argv.join(" ").includes("workspace list")) {
        return jsonResult({ workspaces: [{ workspace_id: "w1", label: "mission" }] })
      }
      return { code: 1, stdout: "should not list panes" }
    }
    const harness = makeHerdr({ run })
    await expect(harness.liveStatus("missing")).resolves.toEqual({})
  })

  it("rejects a failed Herdr process and does not replay a previous map", async () => {
    let now = 0
    let paneLists = 0
    const run: CommandRunner = async (argv) => {
      const line = argv.join(" ")
      if (line.includes("workspace list")) {
        return jsonResult({ workspaces: [{ workspace_id: "w1", label: "mission" }] })
      }
      if (line.includes("pane list")) {
        paneLists += 1
        if (paneLists === 1) {
          return jsonResult({
            panes: [
              { tokens: { role: "arch", task: "adapters" }, agent_status: "idle" },
            ],
          })
        }
        return { code: 1, stdout: "herdr down" }
      }
      return { code: 1, stdout: line }
    }
    const harness = makeHerdr({ run, nowMs: () => now })
    await expect(harness.liveStatus("w1")).resolves.toEqual({
      "adapters/arch": "idle",
    })
    now = 3000
    await expect(harness.liveStatus("w1")).rejects.toThrow(/herdr/i)
  })

  it("rejects openTeam when cwd is outside the mission root", async () => {
    const calls: string[][] = []
    const run: CommandRunner = async (argv) => {
      calls.push(argv)
      return { code: 0, stdout: "{}" }
    }
    const harness = makeHerdr({ run })
    const missionRoot = mkdtempSync(join(tmpdir(), "adapters-mission-"))
    const cwd = mkdtempSync(join(tmpdir(), "adapters-other-"))
    await expect(
      harness.openTeam({ missionRoot, name: "adapters", cwd, kind: "grok" }),
    ).rejects.toThrow(/cwd/i)
    expect(calls).toEqual([])
  })

  it("rejects a cwd that realpath-escapes the mission root", async () => {
    const missionRoot = mkdtempSync(join(tmpdir(), "adapters-mission-"))
    const outside = mkdtempSync(join(tmpdir(), "adapters-outside-"))
    const escape = join(missionRoot, "escape")
    symlinkSync(outside, escape)
    const calls: string[][] = []
    const run: CommandRunner = async (argv) => {
      calls.push(argv)
      return { code: 0, stdout: "{}" }
    }
    await expect(
      makeHerdr({ run }).openTeam({
        missionRoot,
        name: "adapters",
        cwd: escape,
        kind: "grok",
      }),
    ).rejects.toThrow(/cwd/i)
    expect(calls).toEqual([])
  })

  it("rejects zero workspace matches and two unfocused matches; one focused match wins", async () => {
    const missionRoot = mkdtempSync(join(tmpdir(), "dante-harness-adapters-"))
    const cwd = join(missionRoot, "wt")
    mkdirSync(cwd)
    const label = missionRoot.split("/").pop() ?? ""

    const zero: CommandRunner = async (argv) => {
      if (argv.join(" ").includes("workspace list")) {
        return jsonResult({ workspaces: [{ workspace_id: "w1", label: "other" }] })
      }
      return { code: 1, stdout: argv.join(" ") }
    }
    await expect(
      makeHerdr({ run: zero }).openTeam({
        missionRoot,
        name: "adapters",
        cwd,
        kind: "grok",
      }),
    ).rejects.toThrow(/match/i)

    const two: CommandRunner = async (argv) => {
      if (argv.join(" ").includes("workspace list")) {
        return jsonResult({
          workspaces: [
            { workspace_id: "w1", label, focused: false },
            { workspace_id: "w2", label, focused: false },
          ],
        })
      }
      return { code: 1, stdout: argv.join(" ") }
    }
    await expect(
      makeHerdr({ run: two }).openTeam({
        missionRoot,
        name: "adapters",
        cwd,
        kind: "grok",
      }),
    ).rejects.toThrow(/match/i)

    const focusedCalls: string[][] = []
    let paneSeq = 0
    const oneFocused: CommandRunner = async (argv) => {
      focusedCalls.push(argv)
      const line = argv.join(" ")
      if (line.includes("workspace list")) {
        return jsonResult({
          workspaces: [
            { workspace_id: "w1", label, focused: false },
            { workspace_id: "w-win", label, focused: true },
          ],
        })
      }
      if (line.includes("tab create")) {
        expect(line).toContain("w-win")
        return jsonResult({
          tab: { tab_id: "w-win:t2" },
          root_pane: { pane_id: "w-win:p1" },
        })
      }
      if (line.includes("pane split")) {
        paneSeq += 1
        return jsonResult({ pane: { pane_id: `w-win:p${paneSeq + 1}` } })
      }
      return jsonResult({})
    }
    await makeHerdr({ run: oneFocused }).openTeam({
      missionRoot,
      name: "adapters",
      cwd,
      kind: "codex",
    })
    const flat = focusedCalls.map((a) => a.join(" ")).join("\n")
    expect(flat).toContain("w-win")
    expect(flat).toContain("TM ·")
    expect(flat).toContain("ENG ·")
    expect(flat).toContain("ARCH ·")
    expect(flat).toContain("CR ·")
    expect(flat).toContain("SEC ·")
    expect(flat).toContain("--kind")
    expect(flat).toContain("codex")
    expect(flat).not.toContain("ROBOTOC")
  })

  it("omits --session when HERDR_SESSION is unset and never passes default", async () => {
    delete process.env.HERDR_SESSION
    const calls: string[][] = []
    const run: CommandRunner = async (argv) => {
      calls.push(argv)
      return jsonResult({ workspaces: [] })
    }
    await makeHerdr({ run }).listSpaces()
    expect(calls[0]).toEqual(["herdr", "workspace", "list"])
    expect(calls[0].includes("default")).toBe(false)

    process.env.HERDR_SESSION = "coding"
    calls.length = 0
    await makeHerdr({ run }).listSpaces()
    expect(calls[0]).toEqual(["herdr", "--session", "coding", "workspace", "list"])
  })

  it("wake focuses the team tab and does not spawn a mail command", async () => {
    const missionRoot = mkdtempSync(join(tmpdir(), "dante-harness-adapters-"))
    const label = missionRoot.split("/").pop() ?? ""
    const calls: string[][] = []
    const run: CommandRunner = async (argv) => {
      calls.push(argv)
      const line = argv.join(" ")
      if (line.includes("workspace list")) {
        return jsonResult({
          workspaces: [{ workspace_id: "w1", label, focused: true }],
        })
      }
      if (line.includes("tab list")) {
        return jsonResult({
          tabs: [{ tab_id: "w1:t2", label: "adapters" }],
        })
      }
      if (line.includes("pane list")) {
        return jsonResult({
          panes: [
            {
              pane_id: "w1:p5",
              tab_id: "w1:t2",
              tokens: { role: "eng", task: "adapters" },
            },
          ],
        })
      }
      return jsonResult({})
    }
    await makeHerdr({ run }).wake({
      missionRoot,
      team: "adapters",
      role: "eng",
    })
    const flat = calls.map((a) => a.join(" ")).join("\n")
    expect(flat).toMatch(/tab focus/)
    expect(flat).toMatch(/pane focus/)
    expect(flat).not.toMatch(/agent prompt/)
    expect(flat).not.toMatch(/robotoc/)
  })

  it("wake rejects a missing team", async () => {
    const missionRoot = mkdtempSync(join(tmpdir(), "dante-harness-adapters-"))
    const label = missionRoot.split("/").pop() ?? ""
    const run: CommandRunner = async (argv) => {
      const line = argv.join(" ")
      if (line.includes("workspace list")) {
        return jsonResult({
          workspaces: [{ workspace_id: "w1", label, focused: true }],
        })
      }
      if (line.includes("tab list")) return jsonResult({ tabs: [] })
      return jsonResult({})
    }
    await expect(
      makeHerdr({ run }).wake({ missionRoot, team: "adapters" }),
    ).rejects.toThrow(/team/i)
  })
})
