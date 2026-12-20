import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { test } from "node:test"
import { fileURLToPath } from "node:url"
import { ForbiddenPublicText } from "../../commons/types.ts"
import { PublicTextBusinessObject } from "./PublicTextBusinessObject.ts"

const publicText_bo = new PublicTextBusinessObject()
const skillsRoot = join(dirname(fileURLToPath(import.meta.url)), "../../../../skills")
const skillNames = ["grill", "to-issues", "tdd", "diagnose", "code-map", "clean", "handoff"]

test("publicTextRejectsTicketId", () => {
  assert.throws(() => publicText_bo.assert("see IN-12"), ForbiddenPublicText)
})

test("publicTextRejectsHomePath", () => {
  assert.throws(() => publicText_bo.assert("notes in /Users/me/work"), ForbiddenPublicText)
  assert.throws(() => publicText_bo.assert("notes in /home/me/work"), ForbiddenPublicText)
  assert.throws(() => publicText_bo.assert("notes in ~/work"), ForbiddenPublicText)
})

test("publicTextAllowsCleanString", () => {
  assert.doesNotThrow(() => publicText_bo.assert("ship throws if the human has not allowed it"))
  assert.doesNotThrow(() => publicText_bo.assert("WIN-1 and MAIN-1 stay"))
})

test("skillFilesHaveNoTicketOrHomePath", () => {
  for (const name of skillNames) {
    const body = readFileSync(join(skillsRoot, name, "SKILL.md"), "utf8")
    publicText_bo.assert(body)
  }
})

test("skillFilesCallPlaybookGate", () => {
  const expected: Record<string, string> = {
    grill: "dante-harness playbook gate grill",
    "to-issues": "dante-harness playbook gate to-issues",
    tdd: "dante-harness playbook gate tdd",
    diagnose: "dante-harness playbook gate diagnose",
    "code-map": "dante-harness playbook gate code-map",
    clean: "dante-harness playbook gate clean",
    handoff: "dante-harness playbook gate handoff",
  }
  for (const name of skillNames) {
    const body = readFileSync(join(skillsRoot, name, "SKILL.md"), "utf8")
    assert.ok(body.includes(expected[name]), `${name} skill calls the CLI gate`)
  }
})
