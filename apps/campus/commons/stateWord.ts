export function stateWord(agent: { live: string; mail: string; stuck: string | null }): string {
  if (agent.stuck) return "stuck";
  if (agent.live) return spoken(agent.live);
  return spoken(agent.mail);
}

function spoken(word: string): string {
  if (word === "with-you") return "with you";
  if (word === "need-you") return "needs you";
  return word;
}
