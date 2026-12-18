import { firstMatchingRuleAllows } from "./bo/route-business-object.ts";

export function allowMail(
  lane: "mission" | "team",
  from: string,
  to: string,
  kind: string,
): boolean {
  if (from === "" || to === "" || kind === "") {
    return false;
  }
  return firstMatchingRuleAllows(lane, from, to, kind);
}
