export const LEGAL_ROLES = ["tm", "arch", "eng", "cr", "sec"] as const;

export function isExactTeam(roles: readonly string[]): boolean {
  if (roles.length !== LEGAL_ROLES.length) {
    return false;
  }
  return LEGAL_ROLES.every((role, index) => roles[index] === role);
}
