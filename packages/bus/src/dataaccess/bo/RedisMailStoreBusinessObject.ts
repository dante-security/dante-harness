import { MailRejected, type RedisCommands } from "../../commons/mail.ts"

export class RedisMailStoreBusinessObject {
  private readonly url: string
  private readonly commands: RedisCommands

  constructor(url: string, commands: RedisCommands) {
    if (!url) throw new MailRejected("redis url is required")
    this.url = url
    this.commands = commands
  }

  sadd(key: string, member: string): void {
    this.commands.sadd(key, member)
  }

  smembers(key: string): string[] {
    return this.commands.smembers(key)
  }

  lpush(key: string, value: string): void {
    this.commands.lpush(key, value)
  }

  llen(key: string): number {
    return this.commands.llen(key)
  }

  lindex(key: string, index: number): string | null {
    return this.commands.lindex(key, index)
  }

  del(key: string): void {
    this.commands.del(key)
  }
}
