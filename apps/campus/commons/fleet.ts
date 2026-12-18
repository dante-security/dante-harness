export type Role = "skazi" | "tm" | "arch" | "eng" | "cr" | "sec";
export type Live = "working" | "idle" | "done" | "blocked" | "with-you" | "";
export type Mail = "sending" | "waiting" | "need-you" | "quiet";

export type TaskLane = { phase: string; n: number; of: number; name: string };
export type ShipLane = { pr: string | null; tip: string | null };

export type AgentPose = {
  id: string;
  role: Role;
  name: string;
  live: Live;
  mail: Mail;
  mailWith: string | null;
  mailLine: string;
  task: TaskLane | null;
  ship: ShipLane;
};

export type MailEdge = {
  from: string;
  to: string;
  kind: string;
  line: string;
  at: string;
};

export type TeamPose = {
  id: string;
  name: string;
  task: string;
  agents: AgentPose[];
  mail: MailEdge[];
};

export type SpacePose = {
  id: string;
  label: string;
  skazi: AgentPose;
  teams: TeamPose[];
};

export type FleetSnapshot = {
  asOf: string;
  session: string;
  spaces: SpacePose[];
};

export type Selection =
  | { level: "island" }
  | { level: "space"; spaceId: string }
  | { level: "team"; spaceId: string; teamId: string }
  | { level: "agent"; spaceId: string; teamId: string; agentId: string };
