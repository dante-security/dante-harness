import type { MailMessage } from "../commons/mail.ts"
import type { MailStoreFacade } from "../dataaccess/MailStoreFacade.ts"
import { RouteMailBusinessObject } from "./bo/RouteMailBusinessObject.ts"

export class MailFacade {
  private readonly store: MailStoreFacade
  private readonly route_bo: RouteMailBusinessObject
  private readonly armed = new Set<string>()

  constructor(store: MailStoreFacade, route_bo = new RouteMailBusinessObject()) {
    this.store = store
    this.route_bo = route_bo
  }

  join(session: string, bot: string): void {
    this.store.join(session, bot)
  }

  sendDirected(session: string, from: string, to: string, message: MailMessage): void {
    const recipients = this.route_bo.directed(from, to, this.store.members(session))
    this.fanOut(session, from, to, false, recipients, message)
  }

  sendBroadcast(session: string, from: string, message: MailMessage): void {
    const recipients = this.route_bo.broadcast(from, this.store.members(session))
    this.fanOut(session, from, "*", true, recipients, message)
  }

  receive(session: string, bot: string): MailMessage[] {
    return this.store.moveNewToRead(session, bot)
  }

  arm(bot: string): void {
    this.armed.add(bot)
  }

  listenArmed(bot: string): boolean {
    return this.armed.has(bot)
  }

  private fanOut(
    session: string,
    from: string,
    to: string,
    broadcast: boolean,
    recipients: string[],
    message: MailMessage,
  ): void {
    const base: MailMessage = {
      ...message,
      from,
      to,
      session,
      broadcast,
      mentions: recipients,
    }
    for (const bot of recipients) {
      this.store.appendNew(session, bot, { ...base, for_bot: bot })
    }
    const logRow: MailMessage = { ...base }
    delete logRow.for_bot
    this.store.appendLog(session, logRow)
  }
}
