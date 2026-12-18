export type MailMessage = {
  from: string
  to: string
  ts: string
  session: string
  msg: string
  broadcast: boolean
  mentions: string[]
  for_bot?: string
  data?: { kind: string; task: string; ref: string }
}

export type RedisCommands = {
  sadd(key: string, member: string): void
  smembers(key: string): string[]
  lpush(key: string, value: string): void
  llen(key: string): number
  lindex(key: string, index: number): string | null
  del(key: string): void
}

export class MailRejected extends Error {
  constructor(message: string) {
    super(message)
    this.name = "MailRejected"
  }
}

export function membersKey(session: string): string {
  return `sg:${session}:members`
}

export function newKey(session: string, bot: string): string {
  return `sg:${session}:bot:${bot}:new`
}

export function readKey(session: string, bot: string): string {
  return `sg:${session}:bot:${bot}:read`
}

export function logKey(session: string): string {
  return `sg:${session}:log`
}
