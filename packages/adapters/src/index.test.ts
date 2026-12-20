import { describe, expect, it } from "vitest"
import { createHarness, createMemoryHarness } from "./index.ts"

describe("createHarness", () => {
  it("returns a Grok port whose listSpaces is empty", async () => {
    const harness = createHarness("grok")
    await expect(harness.listSpaces()).resolves.toEqual([])
  })

  it("returns a memory double from createMemoryHarness", () => {
    expect(createMemoryHarness().opened).toEqual([])
  })
})
