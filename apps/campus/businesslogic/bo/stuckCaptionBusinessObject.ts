import type { AgentPose, MailEdge } from "../../commons/fleet.ts";

export class StuckCaptionBusinessObject {
  caption(agent: AgentPose, edges: MailEdge[], asOf: string, stuckAfterS: number): string | null {
    if (agent.live === "blocked" && agent.mail === "need-you") {
      return "Stuck: live is blocked, mail is need-you.";
    }
    if (agent.live === "idle" && agent.mail === "waiting") {
      const newestAt = newestEdgeAt(agent.id, edges);
      if (newestAt == null) return null;
      const waitedS = (Date.parse(asOf) - Date.parse(newestAt)) / 1000;
      if (waitedS >= stuckAfterS) {
        return "Stuck: live is idle, mail is waiting.";
      }
    }
    return null;
  }
}

function newestEdgeAt(agentId: string, edges: MailEdge[]): string | null {
  let newest: string | null = null;
  for (const edge of edges) {
    if (edge.from !== agentId && edge.to !== agentId) continue;
    if (newest == null || edge.at > newest) newest = edge.at;
  }
  return newest;
}
