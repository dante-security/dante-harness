import { MailRejected } from "../../commons/mail.ts"

export class RouteMailBusinessObject {
  directed(from: string, to: string, members: string[]): string[] {
    this.assertJoined(from, members, "sender")
    if (from === to) throw new MailRejected("a sender never receives its own message")
    this.assertJoined(to, members, "recipient")
    return [to]
  }

  broadcast(from: string, members: string[]): string[] {
    this.assertJoined(from, members, "sender")
    const recipients = members.filter((bot) => bot !== from)
    if (recipients.length === 0) throw new MailRejected("no recipients")
    return recipients
  }

  private assertJoined(bot: string, members: string[], role: string): void {
    if (!members.includes(bot)) {
      throw new MailRejected(`${role} is not a session member: ${bot}`)
    }
  }
}
