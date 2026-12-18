import { spawn } from "node:child_process"
import type { CommandResult } from "../../command.ts"

export function spawnDetached(argv: string[], cwd?: string): Promise<CommandResult> {
  const [file, ...args] = argv
  if (!file) return Promise.resolve({ code: 1, stdout: "missing command" })
  const child = spawn(file, args, {
    cwd,
    detached: true,
    stdio: "ignore",
  })
  child.unref()
  return Promise.resolve({ code: 0, stdout: "" })
}

export function spawnCommand(
  argv: string[],
  timeoutMs: number,
  cwd?: string,
): Promise<CommandResult> {
  const [file, ...args] = argv
  if (!file) return Promise.resolve({ code: 1, stdout: "missing command" })
  return new Promise((resolve) => {
    const child = spawn(file, args, {
      cwd,
      signal: AbortSignal.timeout(timeoutMs),
    })
    let stdout = ""
    let stderr = ""
    let settled = false
    const finish = (code: number, text: string) => {
      if (settled) return
      settled = true
      resolve({ code, stdout: text })
    }
    child.stdout?.on("data", (chunk: Buffer) => {
      stdout += chunk.toString()
    })
    child.stderr?.on("data", (chunk: Buffer) => {
      stderr += chunk.toString()
    })
    child.on("error", (err: Error) => finish(1, err.message))
    child.on("close", (code) => finish(code ?? 1, stdout || stderr))
  })
}
