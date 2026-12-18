import { basename, isAbsolute, relative, resolve } from "node:path"
import type { HarnessPort, Live, OpenTeam, WakeTarget } from "@dante-harness/core"
import { LiveMapFacade, putSkazi } from "../businesslogic/live-map-facade.ts"
import type { HerdrProcessBusinessObject } from "./bo/herdr-process-business-object.ts"

const TEAM_ROLES = new Set(["tm", "arch", "eng", "cr", "sec"])

function cwdInsideMission(missionRoot: string, cwd: string): boolean {
  const root = resolve(missionRoot)
  const target = resolve(cwd)
  const rel = relative(root, target)
  return rel === "" || (!rel.startsWith("..") && !isAbsolute(rel))
}

export class HerdrHarnessFacade implements HarnessPort {
  constructor(
    private readonly liveMap_: LiveMapFacade,
    private readonly herdr_bo: HerdrProcessBusinessObject,
  ) {}

  async listSpaces(): Promise<{ id: string; label: string }[]> {
    const workspaces = await this.herdr_bo.listWorkspaces()
    return workspaces.map((row) => ({ id: row.id, label: row.label }))
  }

  async openTeam(req: OpenTeam): Promise<void> {
    if (!cwdInsideMission(req.missionRoot, req.cwd)) {
      throw new Error("cwd is not under this mission")
    }
    const workspaces = await this.herdr_bo.listWorkspaces()
    const space = this.herdr_bo.pickWorkspace(workspaces, basename(req.missionRoot))
    await this.herdr_bo.createTeamTab(space.id, req.name, resolve(req.cwd), req.kind)
  }

  async liveStatus(spaceId: string): Promise<Record<string, Live>> {
    const workspaces = await this.herdr_bo.listWorkspaces()
    if (!workspaces.some((row) => row.id === spaceId)) return {}
    const panes = await this.herdr_bo.listPanes(spaceId)
    const record: Record<string, Live> = {}
    for (const pane of panes) {
      if (pane.role === "skazi") {
        putSkazi(
          record,
          this.liveMap_.toOrchestratorLive(pane.agentStatus, pane.focused),
        )
        continue
      }
      if (TEAM_ROLES.has(pane.role) && pane.task) {
        record[`${pane.task}/${pane.role}`] = this.liveMap_.toLive(pane.agentStatus)
      }
    }
    return record
  }

  async wake(target: WakeTarget): Promise<void> {
    const workspaces = await this.herdr_bo.listWorkspaces()
    const space = this.herdr_bo.pickWorkspace(
      workspaces,
      basename(target.missionRoot),
    )
    const tabs = await this.herdr_bo.listTabs(space.id)
    const tab = this.herdr_bo.findTeamTab(tabs, target.team)
    if (!tab) throw new Error("team not found")
    await this.herdr_bo.focusTab(tab.id)
    if (!target.role) return
    const panes = await this.herdr_bo.listPanes(space.id)
    const pane = panes.find((row) => row.tabId === tab.id && row.role === target.role)
    if (!pane) throw new Error("team not found")
    await this.herdr_bo.focusPane(pane.paneId)
  }
}
