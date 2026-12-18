export function stateWord(agent: { live: string; mail: string; stuck: string | null }): string {
  if (agent.stuck) return "stuck";
  if (agent.live) return spoken(agent.live);
  return spoken(agent.mail);
}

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

function spoken(word: string): string {
  if (word === "with-you") return "with you";
  if (word === "need-you") return "needs you";
  return word;
}
