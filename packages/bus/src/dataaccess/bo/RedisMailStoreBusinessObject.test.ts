import assert from "node:assert/strict"
import { test } from "node:test"
import { newKey, type MailMessage, type RedisCommands } from "../../commons/mail.ts"
import { MailStoreFacade } from "../MailStoreFacade.ts"
import { RedisMailStoreBusinessObject } from "./RedisMailStoreBusinessObject.ts"

test("redisStoreWritesRobotocKeys", () => {
  const calls: string[][] = []
  const commands: RedisCommands = {
    sadd() {},
    smembers() {
      return []
    },
    lpush(key, value) {
      calls.push(["LPUSH", key, value])
    },
    llen() {
      return 0
    },
    lindex() {
      return null
    },
    del() {},
  }
  const store = new MailStoreFacade(new RedisMailStoreBusinessObject("redis://recorder", commands))
  const message: MailMessage = {
    from: "spine-eng",
    to: "spine-tm",
    ts: "2026-12-18T11:58:00.000Z",
    session: "team-spine",
    msg: "Bus round-trip test is red.",
    broadcast: false,
    mentions: ["spine-tm"],
    for_bot: "spine-tm",
  }
  store.appendNew("team-spine", "spine-tm", message)
  assert.equal(calls.length, 1)
  assert.equal(calls[0]?.[0], "LPUSH")
  assert.equal(calls[0]?.[1], newKey("team-spine", "spine-tm"))
  assert.ok(calls[0]?.[2]?.includes("Bus round-trip test is red."))
})
