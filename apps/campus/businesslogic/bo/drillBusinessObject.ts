import type { FleetSnapshot, Selection } from "../../commons/fleet.ts";
import type { Click } from "../../commons/picture.ts";

export class DrillBusinessObject {
  move(selection: Selection, click: Click, snapshot: FleetSnapshot): Selection {
    if (click.kind === "out" || click.kind === "island") return { level: "island" };
    if (click.kind === "space") return this.intoSpace(selection, click.spaceId, snapshot);
    if (click.kind === "team") return this.intoTeam(selection, click.teamId, snapshot);
    return this.intoAgent(selection, click.agentId, snapshot);
  }

  private intoSpace(selection: Selection, spaceId: string, snapshot: FleetSnapshot): Selection {
    if (!snapshot.spaces.some((space) => space.id === spaceId)) return selection;
    return { level: "space", spaceId };
  }

  private intoTeam(selection: Selection, teamId: string, snapshot: FleetSnapshot): Selection {
    for (const space of snapshot.spaces) {
      if (space.teams.some((team) => team.id === teamId)) {
        return { level: "team", spaceId: space.id, teamId };
      }
    }
    return selection;
  }

  private intoAgent(selection: Selection, agentId: string, snapshot: FleetSnapshot): Selection {
    for (const space of snapshot.spaces) {
      if (space.skazi.id === agentId) return { level: "space", spaceId: space.id };
      for (const team of space.teams) {
        if (team.agents.some((member) => member.id === agentId)) {
          return { level: "agent", spaceId: space.id, teamId: team.id, agentId };
        }
      }
    }
    return selection;
  }
}
