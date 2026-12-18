const PLACEHOLDER = /<[A-Z][A-Z0-9_]*>/g;

export function replaceMappedTokens(
  text: string,
  tokens: Readonly<Record<string, string>>,
): string {
  let filled = text;
  for (const name of leftoverPlaceholderNames(text)) {
    if (Object.hasOwn(tokens, name)) {
      filled = filled.replaceAll(`<${name}>`, tokens[name]);
    }
  }
  return filled;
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
