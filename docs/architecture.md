# Dante Harness

One product. The brain is code. A skill is a thin prompt that calls the CLI. An adapter is the only place that knows Herdr, Claude, or Grok Build.

Campus draws the fleet. It does not steer it.

## What this is

A mission is one piece of work. Skazi runs the mission. Each track is a team of five: task manager, architect, engineer, code reviewer, security. Maestro is the gated playbook one team runs. Robotoc is the mail. The room is a harness. Herdr is the reference room. Claude and Grok Build are the other two, behind the same port.

## What is in

| Piece | Becomes | Job |
|---|---|---|
| Core | `packages/core`, published as `@dante-harness/core` | Names, the four lanes, the fleet snapshot, config schema. No I/O. |
| Bus | `packages/bus` | Robotoc wire: sessions, directed mail, broadcast, new→read. Tested. |
| Flows | `packages/flows` | Skazi phases and the Maestro playbook as data. No skip forward. |
| CLI | `packages/cli` | `dante-harness`. Skills call this. |
| Roster | `packages/roster` | Five roles, routes, gates, prompts, worktree plan. |
| Orchestrator | `packages/orchestrator` | Skazi: intake, spawn, grill, health, review, ship gate. |
| Playbook | `packages/playbook` | Maestro for one track, plus the leaf skills as gates. |
| Adapters | `packages/adapters` | `HarnessPort` for Herdr, Claude, Grok Build. |
| Campus | `apps/campus` | The picture. Reads a fleet snapshot. Nothing else. |
| Skills | `skills/` | Short `SKILL.md` files for Claude and Grok. They call the CLI. |

## What is out

Dante product skills stay out: tickets, the data lake, detection, billing, customer mail, the brand studio.

Also out of Campus: token-usage meters, scheduled routines, approval buttons, the demo simulator, the garden page, any second 2D control room.

Jira, GitHub review bots, and environment promote are optional ports. The harness runs with those ports empty. The human merges. Nobody force-merges.

## Dependency direction

```
apps/campus  →  packages/core
skills/      →  packages/cli
packages/cli →  orchestrator, playbook, roster, bus, adapters
packages/adapters → packages/core
packages/orchestrator → core, bus, flows, roster
packages/playbook → core, flows
packages/roster → core
packages/bus → core
packages/flows → core
packages/core → nothing
```

A package that needs a neighbour talks to it through a type in `core`. No package reaches into another package's files.

## The four lanes

Every agent has four facts. They come from four owners. Nobody infers one from another.

| Lane | Owner | Means | Values |
|---|---|---|---|
| Live | The harness | The pane right now | `working` `idle` `done` `blocked` `with-you` or empty |
| Mail | The bus | Who they are talking to | `sending` `waiting` `need-you` `quiet` |
| Task | The playbook | Where the work is | phase name, step `n` of `of` |
| Ship | The mission stamp | What landed | pull request URL, commit tip |

Mail is not proof they are working. A busy pane is not the playbook step. A pull request is not "done thinking".

`stuck` is a caption, not a fifth lane, and not a field on the snapshot. `blocked` plus `need-you` shows it immediately, because a person is already blocking that agent. `idle` plus `waiting` shows it only when the snapshot time minus that agent's newest mail-edge time is at least `stuck_after_s` (product default 180, source: product default). No mail edge means the wait is unknown, so no caption. The caption names the two lanes that produced it. The scene reads the number from config. It does not inline it.

## Fleet snapshot

Campus and the CLI share this shape. One type, in `packages/core`. The sample is `fixtures/fleet.sample.json`.

```ts
type Role = "skazi" | "tm" | "arch" | "eng" | "cr" | "sec"

type Live = "working" | "idle" | "done" | "blocked" | "with-you" | ""
type Mail = "sending" | "waiting" | "need-you" | "quiet"

type TaskLane = { phase: string; n: number; of: number; name: string }
type ShipLane = { pr: string | null; tip: string | null }

type AgentPose = {
  id: string
  role: Role
  name: string
  live: Live
  mail: Mail
  mailWith: string | null
  mailLine: string
  task: TaskLane | null
  ship: ShipLane
}

type MailEdge = {
  from: string
  to: string
  kind: string
  line: string
  at: string
}

type TeamPose = {
  id: string
  name: string
  task: string
  agents: AgentPose[]
  mail: MailEdge[]
}

type SpacePose = {
  id: string
  label: string
  skazi: AgentPose
  teams: TeamPose[]
}

type FleetSnapshot = {
  asOf: string
  session: string
  spaces: SpacePose[]
}

type Selection =
  | { level: "island" }
  | { level: "space"; spaceId: string }
  | { level: "team"; spaceId: string; teamId: string }
  | { level: "agent"; spaceId: string; teamId: string; agentId: string }
```

A team has exactly five agents, roles `tm` `arch` `eng` `cr` `sec`, in that order. Skazi stands on the space, not inside a team.

## Click depth

One scene. Zoom, don't open a second app.

| Click | You see |
|---|---|
| Island | Every space in the session. Each space shows its Skazi and how many teams are working, waiting, or stuck. |
| Space | That Skazi, who they are mailing, and each team's yard. |
| Team yard | The five agents, mail arrows between them and Skazi, each agent's live and task step. |
| Agent | The four lanes in full, the last mail line, who they are waiting on, the task step, the ship stamp. |

Empty, blocked, and stuck must be visible without opening a drawer first. The drawer is the extra detail.

## How a mission runs

Skazi phases, in order. A fail goes back. Nothing jumps ahead.

1. Identity. Unique orchestrator name `skazi-<salt>`.
2. Intake. The human confirms the list.
3. Understand. One item at a time until the human knows what it is.
4. Plan. Split tracks. Human locks the roster.
5. Spawn. Worktree, task file, mail file, roster row, one room per team.
6. Grill. No code before pass.
7. Work. Each team runs the playbook. Health: heartbeat, mail armed, pane alive, commits moving.
8. Review. Every new behaviour has a named test. Suite-green is not enough.
9. Walk. The human signs the strategic diffs.
10. Ship. The human allows the pull request. The team does not merge.
11. Retire. Ask before closing a finished team.

Maestro phases, in order, inside one team:

1. `land` Land. 2. `align` Align. 3. `plan` Plan. 4. `eyes` Eyes. 5. `tests` Tests red. 6. `recap` Recap. 7. `build` Build. 8. `verify` Verify. 9. `review` Clean. 10. `walk` Walk. 11. `ship-local` Ship local. 12. `ship-remote` Ship remote. 13. `checkpoint` Checkpoint.

`packages/flows` exports those ordered ids, the Skazi ids, and the only skip check. A caller cannot keep a second checker. Step 9's id is `review`. Its display name is Clean. The skill id is `clean`.

Leaf skills are the instruments. The playbook only conducts them. Each skill is a module with an input, an output, and the gate that must be true to leave. The `SKILL.md` is the prompt, not the behaviour.

| Skill | Phase | Gate |
|---|---|---|
| grill | Align | Human signed the decisions |
| to-issues | Plan | Slices are vertical and ordered |
| tdd | Build | Each behaviour has a red test that went green |
| diagnose | Build, break-glass | Root cause plus a regression test |
| code-map | Verify | The change and its one-hop neighbours are listed |
| clean | Review | Reviewer verdict, defects first |
| handoff | Checkpoint | A cold-start note exists |

`prototype` is optional, during align, and the spike is deleted.

Numbers and model names live in `harness.config.json`, validated by the schema in core. Defaults today: task manager and architect `grok-4.7` at `xhigh`; engineer, reviewer, and security `grok-4.6` at `high`. Allowed kinds: `grok`, `claude`, `codex`. Review rounds cap at 3. Questions escalate after 2 rounds.

Mail routes, from today's config:

- Mission: team manager ↔ Skazi for questions, answers, escalate, ready, walk-signed. Managers may sync with each other.
- Team: everyone asks the manager. Architect delivers the design to the manager. Engineer reports progress and done. Reviewer and security sign off to the manager. Engineer does not take a fix alone. Architect sees the fix first.

## Adapters

`OpenTeam`, `WakeTarget`, and `HarnessPort` live in `@dante-harness/core`. They have no I/O. Adapters implement them and do not declare a second copy.

```ts
type OpenTeam = { missionRoot: string; name: string; cwd: string; kind: "grok" | "claude" | "codex" }
type WakeTarget = { missionRoot: string; team: string; role?: Role }

interface HarnessPort {
  listSpaces(): Promise<{ id: string; label: string }[]>
  openTeam(req: OpenTeam): Promise<void>
  liveStatus(spaceId: string): Promise<Record<string, Live>>
  wake(target: WakeTarget): Promise<void>
}
```

Herdr is the reference: one space per mission, one tab per team, five panes, live status from the pane. Claude and Grok Build implement the same four methods with their own sessions. Adding a fourth tool is a new folder under `packages/adapters` plus a skill file. No new concepts.

The bus speaks today's Redis keys (`sg:{id}:…`, new and read lists) so a mission already on robotoc still shows up. An in-memory bus is the test double. Tests never need Redis.

## Campus bar

It has to look like the Dante site made it: dark ground, one accent, Apoc for titles, Supreme for text, the cut-paper cast, a painted sky. The five roles and Skazi are 3D figures. Meshy is allowed for those figures. Keep the ones that already read clearly. Replace the ones that don't.

The page must run on `fixtures/fleet.sample.json` with no Redis and no Herdr. Live mode swaps in a snapshot from the CLI. Same scene either way.

Done means a person can answer, from the picture alone: who is working, who is waiting, who is stuck, who is mailing whom, and what step the team is on. Then click one level deeper and the answer gets more specific. Verified in a browser, on the fixture, for every lane value.

## Who owns which files

| Team | May write | May not write |
|---|---|---|
| spine | `packages/core` `packages/bus` `packages/flows` `packages/cli` repo root workspace files `fixtures/` | roster, playbook, adapters, campus |
| roster | `packages/roster` | root, other packages, campus |
| playbook | `packages/orchestrator` `packages/playbook` `skills/` | root, other packages, campus |
| adapters | `packages/adapters` | root, other packages, campus |
| campus | `apps/campus` | root, packages |

Only spine edits the repo root (`package.json`, workspace file, base `tsconfig`). Others add a `package.json` inside their own directory. Spine wires the workspace when those directories exist.

Language is TypeScript. Tests sit next to the code. A public behaviour with no named test is not done.

## Merge order

1. spine (the types and the fixture must typecheck)
2. roster, playbook, adapters, campus, in any order, against those types

No second snapshot type. No second mail client. No control buttons on Campus.

## Source to read, not to paste

The private tree is the behaviour to keep. Rewrite it. Do not copy Dante paths, ticket ids, or product skills into this repo.

| Behaviour | Read |
|---|---|
| Skazi phases | `~/.grok/installed-plugins/dev-flow-c596625c/skills/skazi/SKILL.md` |
| Maestro phases | `~/.grok/installed-plugins/dev-flow-c596625c/skills/maestro/SKILL.md` |
| Skill catalog | `~/.grok/installed-plugins/dev-flow-c596625c/SKILLS.md` |
| Mail wire | `~/.grok/installed-plugins/dev-flow-c596625c/skills/robotoc/SKILL.md` |
| Five roles | `~/myland/herdr-plugins/dante.mission/team/harness.config.json` and `team/team.py` |
| Room | `~/myland/herdr-plugins/dante.mission/room.py` (the port, not a vendored copy) |
| Lanes | `~/.grok/installed-plugins/dev-flow-c596625c/skills/cockpit-campus/references/status-rnr.md` |
| Current campus | `~/.grok/installed-plugins/dev-flow-c596625c/skills/cockpit-campus/control-center/` |
| Brand | `~/.grok/skills/dante-brand/SKILL.md` and the assets under the campus `public/brand/` |
