import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { dirname, join } from "node:path"
import { test } from "node:test"
import { fileURLToPath } from "node:url"
import { HarnessCliFacade } from "./HarnessCliFacade.ts"

const here = dirname(fileURLToPath(import.meta.url))
const repoRoot = join(here, "../../../..")
const samplePath = join(repoRoot, "fixtures/fleet.sample.json")
const mainPath = join(here, "../main.ts")

test("cliPrintsSampleSnapshot", () => {
  const result = new HarnessCliFacade().run(["snapshot", samplePath])
  assert.equal(result.exitCode, 0)
  const printed = JSON.parse(result.stdout) as { session: string; spaces: { teams: { id: string }[] }[] }
  assert.equal(printed.session, "coding")
  assert.equal(printed.spaces[0]?.teams[0]?.id, "spine")
  assert.ok(result.stdout.endsWith("\n"))

  const bin = spawnSync(process.execPath, [mainPath, "snapshot", samplePath], { encoding: "utf8" })
  assert.equal(bin.status, 0, bin.stderr)
  const fromBin = JSON.parse(bin.stdout) as { session: string }
  assert.equal(fromBin.session, "coding")
})

test("cliPrintsPhase", () => {
  const result = new HarnessCliFacade().run(["phase", "maestro", "review"])
  assert.equal(result.exitCode, 0)
  assert.deepEqual(JSON.parse(result.stdout), { id: "review", name: "Clean", n: 9, of: 13 })
  const unknown = new HarnessCliFacade().run(["phase", "maestro", "ship"])
  assert.equal(unknown.exitCode, 1)
  assert.equal(unknown.stdout, "")
})
