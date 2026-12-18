import assert from "node:assert/strict"
import { test } from "node:test"
import { JudgeGrillBusinessObject } from "./JudgeGrillBusinessObject.ts"

const judgeGrill_bo = new JudgeGrillBusinessObject()

test("grillPassWhenUnderstoodAndNoGaps", () => {
  assert.deepEqual(judgeGrill_bo.judge({ understood: true, gaps: [] }), {
    pass: true,
    reread: [],
  })
})

test("grillFailWhenGaps", () => {
  assert.deepEqual(judgeGrill_bo.judge({ understood: true, gaps: ["who owns mail"] }), {
    pass: false,
    reread: ["who owns mail"],
  })
})

test("grillFailWhenNotUnderstood", () => {
  assert.deepEqual(judgeGrill_bo.judge({ understood: false, gaps: [] }), {
    pass: false,
    reread: [],
  })
})
