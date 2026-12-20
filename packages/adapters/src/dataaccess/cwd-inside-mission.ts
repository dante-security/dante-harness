import { realpathSync } from "node:fs"
import { isAbsolute, relative } from "node:path"

function realpath(path: string): string | undefined {
  try {
    return realpathSync(path)
  } catch {
    return undefined
  }
}

export function cwdInsideMission(missionRoot: string, cwd: string): boolean {
  const root = realpath(missionRoot)
  const target = realpath(cwd)
  if (!root || !target) return false
  const rel = relative(root, target)
  return rel === "" || (!rel.startsWith("..") && !isAbsolute(rel))
}

export function sameMissionPath(left: string, right: string): boolean {
  const a = realpath(left)
  const b = realpath(right)
  return Boolean(a && b && a === b)
}
