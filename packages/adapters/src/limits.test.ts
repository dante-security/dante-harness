import { mkdtempSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { loadLimits } from "./limits.ts"

describe("limits", () => {
  it("keeps 8000 and 2000 when the config file is missing those keys", () => {
    const dir = mkdtempSync(join(tmpdir(), "adapters-limits-"))
    const path = join(dir, "harness.config.json")
    writeFileSync(path, JSON.stringify({ other: 1 }))
    const limits = loadLimits(path)
    expect(limits.herdrCommandTimeoutMs).toBe(8000)
    expect(limits.paneCacheTtlMs).toBe(2000)
  })

  it("uses numbers from the config file when they are present", () => {
    const dir = mkdtempSync(join(tmpdir(), "adapters-limits-"))
    const path = join(dir, "harness.config.json")
    writeFileSync(
      path,
      JSON.stringify({ herdrCommandTimeoutMs: 12, paneCacheTtlMs: 34 }),
    )
    const limits = loadLimits(path)
    expect(limits.herdrCommandTimeoutMs).toBe(12)
    expect(limits.paneCacheTtlMs).toBe(34)
  })

  it("keeps 8000 and 2000 when the config file is missing", () => {
    const limits = loadLimits(join(tmpdir(), "no-such-adapters-config.json"))
    expect(limits.herdrCommandTimeoutMs).toBe(8000)
    expect(limits.paneCacheTtlMs).toBe(2000)
  })
})
