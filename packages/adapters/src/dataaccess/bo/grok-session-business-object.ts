import { randomUUID } from "node:crypto"
import { statSync } from "node:fs"
import type { CommandRunner } from "../../command.ts"

export type GrokSession = {
  id: string
  title: string
}

export class GrokSessionBusinessObject {
  constructor(
    private readonly run_: CommandRunner,
    private readonly timeoutMs_: number,
  ) {}

  isDirectory(path: string): boolean {
    try {
      return statSync(path).isDirectory()
    } catch {
      return false
    }
  }

  async listSessions(cwd: string): Promise<GrokSession[]> {
    const result = await this.run_(["grok", "sessions", "list"], this.timeoutMs_, cwd)
    if (result.code !== 0) throw new Error(`grok failed: ${result.stdout}`)
    return parseGrokTable(result.stdout)
  }

  async startUntitled(cwd: string): Promise<void> {
    const result = await this.run_(
      ["grok", "--session-id", randomUUID()],
      this.timeoutMs_,
      cwd,
    )
    if (result.code !== 0) throw new Error(`grok failed: ${result.stdout}`)
  }

  async resume(sessionId: string): Promise<void> {
    const result = await this.run_(["grok", "--resume", sessionId], this.timeoutMs_)
    if (result.code !== 0) throw new Error(`grok failed: ${result.stdout}`)
  }
}

function parseGrokTable(stdout: string): GrokSession[] {
  const sessions: GrokSession[] = []
  for (const line of stdout.split("\n")) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith("SESSION ID") || trimmed.startsWith("(")) continue
    const cols = trimmed.split(/\s{2,}/)
    if (cols.length < 2) continue
    sessions.push({
      id: cols[0] ?? "",
      title: cols[cols.length - 1] ?? "",
    })
  }
  return sessions.filter((row) => row.id)
}
