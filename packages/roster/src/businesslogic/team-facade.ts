import { isExactTeam } from "./bo/team-business-object.ts";

export function acceptTeam(roles: readonly string[]): boolean {
  return isExactTeam(roles);
}
