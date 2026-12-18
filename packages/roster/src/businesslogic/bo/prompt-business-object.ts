const PLACEHOLDER = /<[A-Z][A-Z0-9_]*>/g;

export function replaceMappedTokens(
  text: string,
  tokens: Readonly<Record<string, string>>,
): string {
  return text.replace(PLACEHOLDER, (match) => {
    const name = match.slice(1, -1);
    return Object.hasOwn(tokens, name) ? tokens[name] : match;
  });
}

export function leftoverPlaceholderNames(text: string): string[] {
  const leftover: string[] = [];
  const seen = new Set<string>();
  for (const match of text.matchAll(PLACEHOLDER)) {
    const name = match[0].slice(1, -1);
    if (!seen.has(name)) {
      seen.add(name);
      leftover.push(name);
    }
  }
  return leftover;
}
