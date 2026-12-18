import type { AgentPose, FleetSnapshot, MailEdge, Role, Selection, SpacePose, TeamPose } from "../commons/fleet.ts";
import type { AgentPicture, Picture, TeamPicture, WorldSpace } from "../commons/picture.ts";
import { stateWord } from "../commons/stateWord.ts";
import { DrillBusinessObject } from "./bo/drillBusinessObject.ts";
import { IslandRollupBusinessObject } from "./bo/islandRollupBusinessObject.ts";
import { StuckCaptionBusinessObject } from "./bo/stuckCaptionBusinessObject.ts";

const ROLE_ORDER: Role[] = ["tm", "arch", "eng", "cr", "sec"];

export class FleetPictureFacade {
  private stuckCaption_bo = new StuckCaptionBusinessObject();
  private drill_bo = new DrillBusinessObject();

  picture(snapshot: FleetSnapshot, selection: Selection, stuckAfterS: number): Picture {
    const islandRollup_bo = new IslandRollupBusinessObject(this.stuckCaption_bo, snapshot.asOf);
    const spaces: WorldSpace[] = snapshot.spaces.map((space) => ({
      ...islandRollup_bo.roll(space, stuckAfterS),
      skazi: this.skaziPicture(space, snapshot.asOf, stuckAfterS),
      teams: space.teams.map((team) => this.teamPicture(team, snapshot.asOf, stuckAfterS)),
    }));
    if (selection.level === "island") return { level: "island", spaces };
    const space = spaces.find((item) => item.id === selection.spaceId);
    if (!space) return { level: "island", spaces };
    if (selection.level === "space") {
      return {
        level: "space",
        spaceId: space.id,
        label: space.label,
        skazi: space.skazi,
        teams: space.teams,
        spaces,
      };
    }
    const team = space.teams.find((item) => item.id === selection.teamId);
    if (!team) {
      return {
        level: "space",
        spaceId: space.id,
        label: space.label,
        skazi: space.skazi,
        teams: space.teams,
        spaces,
      };
    }
    if (selection.level === "team") {
      return {
        level: "team",
        spaceId: space.id,
        spaceLabel: space.label,
        skazi: space.skazi,
        team,
        spaces,
      };
    }
    const member = team.agents.find((item) => item.id === selection.agentId) ?? team.agents[0];
    return {
      level: "agent",
      spaceId: space.id,
      spaceLabel: space.label,
      teamId: team.id,
      teamName: team.name,
      agent: member,
      spaces,
    };
  }

  select(snapshot: FleetSnapshot, selection: Selection, click: import("../commons/picture.ts").Click): Selection {
    return this.drill_bo.move(selection, click, snapshot);
  }

  private skaziPicture(space: SpacePose, asOf: string, stuckAfterS: number): AgentPicture {
    const edges = space.teams.flatMap((team) => team.mail);
    return this.agentPicture(space.skazi, edges, asOf, stuckAfterS);
  }

  private teamPicture(team: TeamPose, asOf: string, stuckAfterS: number): TeamPicture {
    const ordered = ROLE_ORDER.map((role) => team.agents.find((member) => member.role === role)).filter(
      (member): member is AgentPose => member != null,
    );
    const counts = new IslandRollupBusinessObject(this.stuckCaption_bo, asOf).teamCounts(
      team,
      stuckAfterS,
    );
    return {
      id: team.id,
      name: team.name,
      task: team.task,
      agents: ordered.map((member) => this.agentPicture(member, team.mail, asOf, stuckAfterS)),
      arrows: team.mail.map((edge) => ({ from: edge.from, to: edge.to, line: edge.line })),
      ...counts,
    };
  }

  private agentPicture(
    agent: AgentPose,
    edges: MailEdge[],
    asOf: string,
    stuckAfterS: number,
  ): AgentPicture {
    const stuck = this.stuckCaption_bo.caption(agent, edges, asOf, stuckAfterS);
    return {
      id: agent.id,
      role: agent.role,
      name: agent.name,
      live: agent.live,
      mail: agent.mail,
      mailWith: agent.mailWith,
      mailLine: agent.mailLine,
      stuck,
      state: stateWord({ live: agent.live, mail: agent.mail, stuck }),
      lanes: [
        { label: "Live", value: agent.live },
        { label: "Mail", value: agent.mail },
        { label: "Task", value: taskValue(agent) },
        { label: "Ship", value: shipValue(agent) },
      ],
    };
  }
}

function taskValue(agent: AgentPose): string {
  if (!agent.task) return "";
  return `${agent.task.name} · ${agent.task.n} of ${agent.task.of}`;
}

function shipValue(agent: AgentPose): string {
  const parts = [agent.ship.pr, agent.ship.tip].filter((part): part is string => part != null);
  return parts.join(" · ");
}
