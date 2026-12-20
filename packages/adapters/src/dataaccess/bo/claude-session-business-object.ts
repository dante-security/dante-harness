import type { CommandRunner } from "../../command.ts"

export type ClaudeSession = {
  cwd: string
  name: string
  state: string
  sessionId: string
}

export class ClaudeSessionBusinessObject {
  constructor(
    private readonly run_: CommandRunner,
    private readonly timeoutMs_: number,
  ) {}

  async listSessions(): Promise<ClaudeSession[]> {
    const result = await this.run_(["claude", "agents", "--json"], this.timeoutMs_)
    if (result.code !== 0) throw new Error(`claude failed: ${result.stdout}`)
    const parsed = parseJson(result.stdout)
    const rows = Array.isArray(parsed) ? parsed : []
    const sessions: ClaudeSession[] = []
    for (const row of rows) {
      if (!row || typeof row !== "object") continue
      const rec = row as Record<string, unknown>
      const cwd = String(rec.cwd ?? "").trim()
      if (!cwd) continue
      sessions.push({
        cwd,
        name: String(rec.name ?? ""),
        state: String(rec.state ?? rec.status ?? ""),
        sessionId: String(rec.sessionId ?? rec.id ?? ""),
      })
    }
    return sessions
  }

  async startBackground(title: string, cwd: string): Promise<void> {
    const result = await this.run_(
      ["claude", "--bg", "-n", title],
      this.timeoutMs_,
      cwd,
    )
    if (result.code !== 0) throw new Error(`claude failed: ${result.stdout}`)
  }

  async resume(sessionId: string): Promise<void> {
    const result = await this.run_(
      ["claude", "--resume", sessionId],
      this.timeoutMs_,
    )
    if (result.code !== 0) throw new Error(`claude failed: ${result.stdout}`)
  }
}

function parseJson(raw: string): unknown {
  const text = raw.trim()
  if (!text) return []
  try {
    return JSON.parse(text)
  } catch {
    throw new Error(`claude did not return JSON: ${text}`)
  }
}
