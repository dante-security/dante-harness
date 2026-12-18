import assert from "node:assert/strict"
import { test } from "node:test"
import * as bus from "./index.ts"

test("busPackageDoesNotExportRedisKeys", () => {
  assert.equal("newKey" in bus, false)
  assert.equal("membersKey" in bus, false)
  assert.equal("readKey" in bus, false)
  assert.equal("logKey" in bus, false)
  assert.equal("MailFacade" in bus, true)
  assert.equal("MailStoreFacade" in bus, true)
  assert.equal("MemoryMailStoreBusinessObject" in bus, true)
  assert.equal("RedisMailStoreBusinessObject" in bus, true)
})
