import {
  leftoverPlaceholderNames,
  replaceMappedTokens,
} from "./bo/prompt-business-object.ts";

export function fillPrompt(
  text: string,
  tokens: Readonly<Record<string, string>>,
): { ok: true; text: string } | { ok: false; leftover: string[] } {
  const filled = replaceMappedTokens(text, tokens);
  const leftover = leftoverPlaceholderNames(filled);
  if (leftover.length > 0) {
    return { ok: false, leftover };
  }
  return { ok: true, text: filled };
}
