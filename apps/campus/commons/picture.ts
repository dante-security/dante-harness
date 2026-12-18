import type { Live, Role } from "./fleet.ts";

export type Click =
  | { kind: "island" }
  | { kind: "space"; spaceId: string }
  | { kind: "team"; teamId: string }
  | { kind: "agent"; agentId: string }
  | { kind: "out" };

export type LaneRow = { label: "Live" | "Mail" | "Task" | "Ship"; value: string };

export type AgentPicture = {
  id: string;
  role: Role;
  name: string;
  live: Live;
  mail: import("./fleet.ts").Mail;
  mailWith: string | null;
  mailLine: string;
  stuck: string | null;
  state: string;
  lanes: [LaneRow, LaneRow, LaneRow, LaneRow];
};

export type MailArrow = { from: string; to: string; line: string };

export type TeamPicture = {
  id: string;
  name: string;
  task: string;
  agents: AgentPicture[];
  arrows: MailArrow[];
  workingTeams: number;
  withYouTeams: number;
  waitingTeams: number;
  stuckTeams: number;
};

export type IslandSpace = {
  id: string;
  label: string;
  skaziName: string;
  skaziLive: Live;
  teamCount: number;
  workingTeams: number;
  withYouTeams: number;
  waitingTeams: number;
  stuckTeams: number;
  doneTeamNames: string[];
  shipStamp: string | null;
};

export type WorldSpace = IslandSpace & {
  skazi: AgentPicture;
  teams: TeamPicture[];
};

export type Picture =
  | { level: "island"; spaces: WorldSpace[] }
  | { level: "space"; spaceId: string; label: string; skazi: AgentPicture; teams: TeamPicture[]; spaces: WorldSpace[] }
  | { level: "team"; spaceId: string; spaceLabel: string; skazi: AgentPicture; team: TeamPicture; spaces: WorldSpace[] }
  | {
      level: "agent";
      spaceId: string;
      spaceLabel: string;
      teamId: string;
      teamName: string;
      agent: AgentPicture;
      spaces: WorldSpace[];
    };

export function worldOf(picture: Picture): WorldSpace[] {
  return picture.spaces;
}
