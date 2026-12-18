import type { FleetSnapshot, Selection } from "../../commons/fleet.ts";
import type { Click } from "../../commons/picture.ts";

export class DrillBusinessObject {
  move(selection: Selection, click: Click, snapshot: FleetSnapshot): Selection {
    if (click.kind === "out") return this.stepOut(selection);
    if (click.kind === "island") return { level: "island" };
    if (click.kind === "space") return this.intoSpace(selection, click.spaceId, snapshot);
    if (click.kind === "team") return this.intoTeam(selection, click.teamId, snapshot);
    return this.intoAgent(selection, click.agentId, snapshot);
  }

  private stepOut(selection: Selection): Selection {
    if (selection.level === "agent") {
      return { level: "team", spaceId: selection.spaceId, teamId: selection.teamId };
    }
    if (selection.level === "team") {
      return { level: "space", spaceId: selection.spaceId };
    }
    if (selection.level === "space") {
      return { level: "island" };
    }
    return selection;
  }

  private intoSpace(selection: Selection, spaceId: string, snapshot: FleetSnapshot): Selection {
    if (!snapshot.spaces.some((space) => space.id === spaceId)) return selection;
    return { level: "space", spaceId };
  }

  private intoTeam(selection: Selection, teamId: string, snapshot: FleetSnapshot): Selection {
    if (selection.level === "island") return selection;
    const space = snapshot.spaces.find((item) => item.id === selection.spaceId);
    if (!space?.teams.some((team) => team.id === teamId)) return selection;
    return { level: "team", spaceId: selection.spaceId, teamId };
  }

  private intoAgent(selection: Selection, agentId: string, snapshot: FleetSnapshot): Selection {
    if (selection.level !== "team") return selection;
    const space = snapshot.spaces.find((item) => item.id === selection.spaceId);
    const team = space?.teams.find((item) => item.id === selection.teamId);
    if (!team?.agents.some((member) => member.id === agentId)) return selection;
    return {
      level: "agent",
      spaceId: selection.spaceId,
      teamId: selection.teamId,
      agentId,
    };
  }
}
