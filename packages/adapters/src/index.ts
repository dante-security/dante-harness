import type { HarnessPort } from "@dante-harness/core"
import { LiveMapFacade } from "./businesslogic/live-map-facade.ts"
import { ClaudeSessionBusinessObject } from "./dataaccess/bo/claude-session-business-object.ts"
import { GrokSessionBusinessObject } from "./dataaccess/bo/grok-session-business-object.ts"
import { HerdrProcessBusinessObject } from "./dataaccess/bo/herdr-process-business-object.ts"
import type { CommandRunner } from "./command.ts"
import { spawnCommand, spawnDetached } from "./dataaccess/bo/spawn-command.ts"
import { ClaudeHarnessFacade } from "./dataaccess/claude-harness-facade.ts"
import { GrokHarnessFacade } from "./dataaccess/grok-harness-facade.ts"
import { HerdrHarnessFacade } from "./dataaccess/herdr-harness-facade.ts"
import { MemoryHarness } from "./dataaccess/memory-harness-facade.ts"
import { loadLimits } from "./limits.ts"

export { MemoryHarness } from "./dataaccess/memory-harness-facade.ts"

export function createMemoryHarness(): MemoryHarness {
  return new MemoryHarness()
}

export function createHarness(
  tool: "herdr" | "claude" | "grok",
  configPath?: string,
): HarnessPort {
  const limits = loadLimits(configPath)
  const liveMap = new LiveMapFacade()
  const timeoutMs = limits.herdrCommandTimeoutMs
  if (tool === "herdr") {
    return new HerdrHarnessFacade(
      liveMap,
      new HerdrProcessBusinessObject(spawnCommand, limits, Date.now),
    )
  }
  if (tool === "claude") {
    return new ClaudeHarnessFacade(
      liveMap,
      new ClaudeSessionBusinessObject(spawnCommand, timeoutMs),
    )
  }
  return new GrokHarnessFacade(
    liveMap,
    new GrokSessionBusinessObject(grokCommand, timeoutMs),
  )
}

const grokCommand: CommandRunner = async (argv, timeoutMs, cwd) => {
  if (argv[0] === "grok" && argv[1] === "--session-id") {
    return spawnDetached(argv, cwd)
  }
  return spawnCommand(argv, timeoutMs, cwd)
}
