import assert from "node:assert/strict"
import { test } from "node:test"
import { MailRejected, logKey, newKey, readKey, type MailMessage } from "../commons/mail.ts"
import { MemoryMailStoreBusinessObject } from "../dataaccess/bo/MemoryMailStoreBusinessObject.ts"
import { MailStoreFacade } from "../dataaccess/MailStoreFacade.ts"
import { MailFacade } from "./MailFacade.ts"

function letter(over: Partial<MailMessage> = {}): MailMessage {
  return {
    from: "alice",
    to: "bob",
    ts: "2026-12-18T11:58:00.000Z",
    session: "team-spine",
    msg: "hello",
    broadcast: false,
    mentions: ["bob"],
    ...over,
  }
}

function client(store_bo = new MemoryMailStoreBusinessObject()) {
  const store = new MailStoreFacade(store_bo)
  return { store_bo, mail: new MailFacade(store) }
}

test("directedMailReachesOnlyNamedBot", () => {
  const { store_bo, mail } = client()
  mail.join("team-spine", "alice")
  mail.join("team-spine", "bob")
  mail.join("team-spine", "carol")
  mail.sendDirected("team-spine", "alice", "bob", letter())
  assert.equal(store_bo.llen(newKey("team-spine", "bob")), 1)
  assert.equal(store_bo.llen(newKey("team-spine", "alice")), 0)
  assert.equal(store_bo.llen(newKey("team-spine", "carol")), 0)
  const logged = JSON.parse(store_bo.lindex(logKey("team-spine"), 0) ?? "null") as MailMessage
  assert.equal(logged.for_bot, undefined)
  assert.equal(logged.msg, "hello")
  assert.throws(
    () => mail.sendDirected("team-spine", "alice", "dave", letter({ to: "dave" })),
    MailRejected,
  )
  assert.throws(
    () => mail.sendDirected("team-spine", "eve", "bob", letter({ from: "eve" })),
    MailRejected,
  )
})

test("broadcastDoesNotNotifySender", () => {
  const { store_bo, mail } = client()
  mail.join("team-spine", "alice")
  mail.join("team-spine", "bob")
  mail.join("team-spine", "carol")
  mail.sendBroadcast("team-spine", "alice", letter({ broadcast: true, to: "*", mentions: [] }))
  assert.equal(store_bo.llen(newKey("team-spine", "alice")), 0)
  assert.equal(store_bo.llen(newKey("team-spine", "bob")), 1)
  assert.equal(store_bo.llen(newKey("team-spine", "carol")), 1)
})

test("receiveMovesNewToRead", () => {
  const { store_bo, mail } = client()
  mail.join("team-spine", "alice")
  mail.join("team-spine", "bob")
  mail.sendDirected("team-spine", "alice", "bob", letter())
  const moved = mail.receive("team-spine", "bob")
  assert.equal(moved.length, 1)
  assert.equal(moved[0]?.msg, "hello")
  assert.equal(store_bo.llen(newKey("team-spine", "bob")), 0)
  assert.equal(store_bo.llen(readKey("team-spine", "bob")), 1)
  const kept = JSON.parse(store_bo.lindex(readKey("team-spine", "bob"), 0) ?? "null") as MailMessage
  assert.equal(kept.msg, "hello")
})

test("listenArmedIsFalseUntilArm", () => {
  const { mail } = client()
  assert.equal(mail.listenArmed("alice"), false)
  mail.arm("alice")
  assert.equal(mail.listenArmed("alice"), true)
  assert.equal(mail.listenArmed("bob"), false)
})
