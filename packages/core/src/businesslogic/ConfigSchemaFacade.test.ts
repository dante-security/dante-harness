import assert from "node:assert/strict"
import { test } from "node:test"
import { ConfigRejected } from "../commons/types.ts"
import { ConfigSchemaFacade } from "./ConfigSchemaFacade.ts"

function validConfig() {
  return {
    stuck_after_s: 180,
    herdrCommandTimeoutMs: 8000,
    paneCacheTtlMs: 2000,
    maxReviewRounds: 3,
    maxQuestionRounds: 2,
    allowedKinds: ["grok", "claude", "codex"],
    allowedModels: ["grok-4.7", "grok-4.6", "grok-4.5"],
    allowedEfforts: ["low", "default", "high", "xhigh"],
    roleDefaults: {
      tm: { kind: "grok", model: "grok-4.7", effort: "xhigh" },
      arch: { kind: "grok", model: "grok-4.7", effort: "xhigh" },
      eng: { kind: "grok", model: "grok-4.6", effort: "high" },
      cr: { kind: "grok", model: "grok-4.6", effort: "high" },
      sec: { kind: "grok", model: "grok-4.6", effort: "high" },
    },
  }
}

test("configRejectsModelOutsideAllowList", () => {
  const facade = new ConfigSchemaFacade()
  const accepted = facade.parse(validConfig())
  assert.equal(accepted.roleDefaults.tm.model, "grok-4.7")
  const rejected = validConfig()
  rejected.roleDefaults.tm.model = "grok-4.9"
  assert.throws(() => facade.parse(rejected), ConfigRejected)
})
