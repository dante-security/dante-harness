import { readFileSync } from "node:fs"

export class FixtureFileFacade {
  read(path: string): string {
    return readFileSync(path, "utf8")
  }
}
