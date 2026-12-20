import type { Role, SpacePose, TeamPose } from "../../commons/fleet.ts";
import type { IslandSpace } from "../../commons/picture.ts";
import { StuckCaptionBusinessObject } from "./stuckCaptionBusinessObject.ts";

const ROLE_ORDER: Role[] = ["tm", "arch", "eng", "cr", "sec"];

export class IslandRollupBusinessObject {
  private stuckCaption_bo: StuckCaptionBusinessObject;
  private asOf: string;

  constructor(stuckCaption_bo: StuckCaptionBusinessObject, asOf: string) {
    this.stuckCaption_bo = stuckCaption_bo;
    this.asOf = asOf;
  }

  roll(space: SpacePose, stuckAfterS: number): IslandSpace {
    let workingTeams = 0;
    let withYouTeams = 0;
    let waitingTeams = 0;
    let stuckTeams = 0;
    const doneTeamNames: string[] = [];
    for (const team of space.teams) {
      const counts = this.teamBuckets(team, stuckAfterS);
      if (counts.working) workingTeams += 1;
      if (counts.withYou) withYouTeams += 1;
      if (counts.waiting) waitingTeams += 1;
      if (counts.stuck) stuckTeams += 1;
      if (counts.done) doneTeamNames.push(team.name);
    }
    return {
      id: space.id,
      label: space.label,
      skaziName: space.skazi.name,
      skaziLive: space.skazi.live,
      teamCount: space.teams.length,
      workingTeams,
      withYouTeams,
      waitingTeams,
      stuckTeams,
      doneTeamNames,
      shipStamp: this.shipStamp(space),
    };
  }

  teamCounts(team: TeamPose, stuckAfterS: number) {
    const buckets = this.teamBuckets(team, stuckAfterS);
    return {
      workingTeams: buckets.working ? 1 : 0,
      withYouTeams: buckets.withYou ? 1 : 0,
      waitingTeams: buckets.waiting ? 1 : 0,
      stuckTeams: buckets.stuck ? 1 : 0,
    };
  }

  private teamBuckets(team: TeamPose, stuckAfterS: number) {
    let working = false;
    let withYou = false;
    let waiting = false;
    let stuck = false;
    let done = team.agents.length === 5;
    for (const member of team.agents) {
      if (member.live === "working") working = true;
      if (member.live === "with-you") withYou = true;
      if (member.live !== "done") done = false;
      const caption = this.stuckCaption_bo.caption(member, team.mail, this.asOf, stuckAfterS);
      if (caption) stuck = true;
      if ((member.mail === "waiting" || member.mail === "need-you") && !caption) {
        waiting = true;
      }
    }
    return { working, withYou, waiting, stuck, done };
  }

  private shipStamp(space: SpacePose): string | null {
    if (space.skazi.ship.pr) return space.skazi.ship.pr;
    for (const team of space.teams) {
      for (const role of ROLE_ORDER) {
        const pr = team.agents.find((member) => member.role === role)?.ship.pr;
        if (pr) return pr;
      }
    }
    return null;
  }
}
