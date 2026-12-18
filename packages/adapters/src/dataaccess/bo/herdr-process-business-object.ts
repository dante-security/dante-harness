import type { CommandRunner } from "../../command.ts"
import type { Limits } from "../../limits.ts"

export type HerdrWorkspace = { id: string; label: string; focused: boolean }

export type HerdrPane = {
  paneId: string
  tabId: string
  role: string
  task: string
  agentStatus: string
  focused: boolean
  label: string
}

export type HerdrTab = { id: string; label: string }

const ROLE_MARK: Record<string, string> = {
  tm: "TM ·",
  eng: "ENG ·",
  arch: "ARCH ·",
  cr: "CR ·",
  sec: "SEC ·",
}

const ROLE_ORDER = ["tm", "eng", "arch", "cr", "sec"] as const

function unwrap(payload: unknown): unknown {
  if (payload && typeof payload === "object" && "result" in payload) {
    return (payload as { result: unknown }).result
  }
  return payload
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : {}
}

function asList(value: unknown, key: string): Record<string, unknown>[] {
  if (Array.isArray(value)) return value.filter((row) => row && typeof row === "object") as Record<string, unknown>[]
  const inner = asRecord(value)[key]
  if (!Array.isArray(inner)) return []
  return inner.filter((row) => row && typeof row === "object") as Record<string, unknown>[]
}

export class HerdrProcessBusinessObject {
  private paneCache_: { id: string; at: number; panes: HerdrPane[] } | undefined

  constructor(
    private readonly run_: CommandRunner,
    private readonly limits_: Limits,
    private readonly nowMs_: () => number,
  ) {}

  async listWorkspaces(): Promise<HerdrWorkspace[]> {
    const raw = await this.json_(["workspace", "list"])
    return asList(raw, "workspaces").map((row) => ({
      id: String(row.workspace_id ?? row.id ?? "").trim(),
      label: String(row.label ?? "").trim(),
      focused: Boolean(row.focused),
    })).filter((row) => row.id)
  }

  pickWorkspace(workspaces: HerdrWorkspace[], label: string): HerdrWorkspace {
    const want = label.trim().toLowerCase()
    const matches = workspaces.filter((row) => row.label.toLowerCase() === want)
    if (matches.length === 0) throw new Error("no workspace match")
    const focused = matches.filter((row) => row.focused)
    if (focused.length === 1) return focused[0]
    if (focused.length > 1) throw new Error("workspace match is not unique")
    if (matches.length === 1) return matches[0]
    throw new Error("workspace match is not unique")
  }

  async listPanes(workspaceId: string): Promise<HerdrPane[]> {
    const now = this.nowMs_()
    const hit = this.paneCache_
    if (hit && hit.id === workspaceId && now - hit.at < this.limits_.paneCacheTtlMs) {
      return hit.panes
    }
    const raw = await this.json_(["pane", "list", "--workspace", workspaceId])
    const panes = asList(raw, "panes").map((row) => {
      const tokens = asRecord(row.tokens)
      return {
        paneId: String(row.pane_id ?? row.id ?? ""),
        tabId: String(row.tab_id ?? ""),
        role: String(tokens.role ?? ""),
        task: String(tokens.task ?? ""),
        agentStatus: String(row.agent_status ?? ""),
        focused: Boolean(row.focused),
        label: String(row.label ?? ""),
      }
    })
    this.paneCache_ = { id: workspaceId, at: now, panes }
    return panes
  }

  async listTabs(workspaceId: string): Promise<HerdrTab[]> {
    const raw = await this.json_(["tab", "list", "--workspace", workspaceId])
    return asList(raw, "tabs").map((row) => ({
      id: String(row.tab_id ?? row.id ?? ""),
      label: String(row.label ?? ""),
    })).filter((row) => row.id)
  }

  findTeamTab(tabs: HerdrTab[], name: string): HerdrTab | undefined {
    const want = new Set([name, `🧩 ${name}`])
    return tabs.find((tab) => want.has(tab.label))
  }

  async createTeamTab(
    workspaceId: string,
    name: string,
    cwd: string,
    kind: string,
  ): Promise<void> {
    const created = asRecord(
      await this.json_([
        "tab",
        "create",
        "--workspace",
        workspaceId,
        "--cwd",
        cwd,
        "--label",
        name,
      ]),
    )
    const tab = asRecord(created.tab)
    const root = asRecord(created.root_pane)
    const tabId = String(tab.tab_id ?? tab.id ?? "")
    let paneId = String(root.pane_id ?? root.id ?? "")
    if (!tabId || !paneId) throw new Error("tab create missing ids")
    const panes: Record<string, string> = { tm: paneId }
    for (const role of ROLE_ORDER.slice(1)) {
      const split = asRecord(
        await this.json_([
          "pane",
          "split",
          "--pane",
          paneId,
          "--direction",
          "right",
          "--cwd",
          cwd,
          "--no-focus",
        ]),
      )
      const pane = asRecord(split.pane)
      const nextId = String(pane.pane_id ?? pane.id ?? "")
      if (!nextId) throw new Error("pane split missing id")
      panes[role] = nextId
      paneId = nextId
    }
    for (const role of ROLE_ORDER) {
      const mark = ROLE_MARK[role]
      const id = panes[role]
      await this.json_(["pane", "rename", id, mark])
      await this.json_([
        "pane",
        "report-metadata",
        id,
        "--token",
        `role=${role}`,
        "--token",
        `task=${name}`,
      ])
      await this.json_([
        "agent",
        "start",
        `${name}-${role}`,
        "--kind",
        kind,
        "--pane",
        id,
      ])
    }
  }

  async focusTab(tabId: string): Promise<void> {
    await this.json_(["tab", "focus", tabId])
  }

  async focusPane(paneId: string): Promise<void> {
    await this.json_(["pane", "focus", paneId])
  }

  private argv_(args: string[]): string[] {
    const session = (process.env.HERDR_SESSION ?? "").trim()
    if (session) return ["herdr", "--session", session, ...args]
    return ["herdr", ...args]
  }

  private async json_(args: string[]): Promise<unknown> {
    const result = await this.run_(this.argv_(args), this.limits_.herdrCommandTimeoutMs)
    if (result.code !== 0) {
      throw new Error(`herdr failed: ${result.stdout}`)
    }
    const raw = result.stdout.trim()
    if (!raw) return {}
    try {
      return unwrap(JSON.parse(raw))
    } catch {
      throw new Error(`herdr did not return JSON: ${raw}`)
    }
  }
}
