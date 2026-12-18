import {
  logKey,
  membersKey,
  newKey,
  readKey,
  type MailMessage,
} from "../commons/mail.ts"
import type { MemoryMailStoreBusinessObject } from "./bo/MemoryMailStoreBusinessObject.ts"
import type { RedisMailStoreBusinessObject } from "./bo/RedisMailStoreBusinessObject.ts"

export class MailStoreFacade {
  private readonly store_bo: MemoryMailStoreBusinessObject | RedisMailStoreBusinessObject

  constructor(store_bo: MemoryMailStoreBusinessObject | RedisMailStoreBusinessObject) {
    this.store_bo = store_bo
  }

  join(session: string, bot: string): void {
    this.store_bo.sadd(membersKey(session), bot)
  }

  members(session: string): string[] {
    return this.store_bo.smembers(membersKey(session))
  }

  appendNew(session: string, bot: string, message: MailMessage): void {
    this.store_bo.lpush(newKey(session, bot), JSON.stringify(message))
  }

  appendLog(session: string, message: MailMessage): void {
    this.store_bo.lpush(logKey(session), JSON.stringify(message))
  }

  moveNewToRead(session: string, bot: string): MailMessage[] {
    const fresh = newKey(session, bot)
    const kept = readKey(session, bot)
    const count = this.store_bo.llen(fresh)
    const moved: MailMessage[] = []
    for (let i = count - 1; i >= 0; i -= 1) {
      const raw = this.store_bo.lindex(fresh, i)
      if (!raw) continue
      this.store_bo.lpush(kept, raw)
      moved.push(JSON.parse(raw) as MailMessage)
    }
    this.store_bo.del(fresh)
    return moved
  }
}
