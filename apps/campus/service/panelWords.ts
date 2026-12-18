import { teamCountLabel } from "./teamCountLabel.ts";
export { stateWord } from "../commons/stateWord.ts";

export function countLines(counts: {
  workingTeams: number;
  withYouTeams: number;
  waitingTeams: number;
  stuckTeams: number;
}): string[] {
  const lines: string[] = [];
  if (counts.workingTeams) lines.push(`${counts.workingTeams} working`);
  if (counts.withYouTeams) lines.push(`${counts.withYouTeams} with you`);
  if (counts.waitingTeams) lines.push(`${counts.waitingTeams} waiting`);
  if (counts.stuckTeams) lines.push(`${counts.stuckTeams} stuck`);
  return lines;
}

export function countLine(counts: {
  teamCount?: number;
  workingTeams: number;
  withYouTeams: number;
  waitingTeams: number;
  stuckTeams: number;
}): string {
  const parts: string[] = [];
  if (counts.teamCount) parts.push(teamCountLabel(counts.teamCount));
  parts.push(...countLines(counts));
  return parts.join(", ");
}
