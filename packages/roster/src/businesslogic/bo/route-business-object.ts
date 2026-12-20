import { LEGAL_ROLES } from "./team-business-object.ts";

type RouteRule = {
  from: string;
  to: readonly string[];
  kinds: readonly string[];
};

const MISSION_RULES: readonly RouteRule[] = [
  { from: "tm", to: ["skazi"], kinds: ["question", "escalate", "ready", "walk-signed"] },
  { from: "skazi", to: ["tm"], kinds: ["answer"] },
  { from: "tm", to: ["tm"], kinds: ["sync", "question", "answer"] },
];

const TEAM_RULES: readonly RouteRule[] = [
  { from: "*", to: ["tm"], kinds: ["question", "escalate"] },
  { from: "tm", to: ["*"], kinds: ["answer"] },
  { from: "arch", to: ["tm"], kinds: ["design"] },
  { from: "eng", to: ["*"], kinds: ["progress"] },
  { from: "eng", to: ["cr", "sec", "tm"], kinds: ["done"] },
  { from: "eng", to: ["arch"], kinds: ["question"] },
  { from: "cr", to: ["eng", "tm"], kinds: ["verdict"] },
  { from: "cr", to: ["sec"], kinds: ["question", "answer"] },
  { from: "sec", to: ["cr"], kinds: ["question", "answer"] },
  { from: "cr", to: ["tm"], kinds: ["signoff"] },
  { from: "sec", to: ["tm"], kinds: ["signoff"] },
];

function partyMatches(
  ruleParty: string,
  actual: string,
  starRoles: readonly string[],
): boolean {
  if (ruleParty === "*") {
    return starRoles.includes(actual);
  }
  return ruleParty === actual;
}

function destinationMatches(
  ruleTo: readonly string[],
  actual: string,
  starRoles: readonly string[],
): boolean {
  return ruleTo.some((party) => partyMatches(party, actual, starRoles));
}

function firstMatchingRule(
  rules: readonly RouteRule[],
  from: string,
  to: string,
  kind: string,
  starRoles: readonly string[],
): boolean {
  for (const rule of rules) {
    const fromOk = partyMatches(rule.from, from, starRoles);
    const toOk = destinationMatches(rule.to, to, starRoles);
    const kindOk = rule.kinds.includes(kind);
    if (fromOk && toOk && kindOk) {
      return true;
    }
  }
  return false;
}

export function firstMatchingRuleAllows(
  lane: string,
  from: string,
  to: string,
  kind: string,
): boolean {
  if (lane === "mission") {
    return firstMatchingRule(MISSION_RULES, from, to, kind, []);
  }
  if (lane === "team") {
    return firstMatchingRule(TEAM_RULES, from, to, kind, LEGAL_ROLES);
  }
  return false;
}
