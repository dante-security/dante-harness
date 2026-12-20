import {
  CauseMissing,
  DecisionsUnsigned,
  NeighboursMissing,
  NoteIncomplete,
  ReviewNotClean,
  SkipForward,
  SlicesInvalid,
  TddIncomplete,
  UnknownGate,
  type AdvanceInput,
  type ColdStartNote,
  type DiagnoseInput,
} from "../commons/types.ts"
import { BlockBuildBusinessObject } from "./bo/BlockBuildBusinessObject.ts"
import { ColdStartNoteBusinessObject } from "./bo/ColdStartNoteBusinessObject.ts"
import { DecisionsSignedBusinessObject } from "./bo/DecisionsSignedBusinessObject.ts"
import { DefectsFirstBusinessObject } from "./bo/DefectsFirstBusinessObject.ts"
import { NeighboursListedBusinessObject } from "./bo/NeighboursListedBusinessObject.ts"
import { RedThenGreenBusinessObject } from "./bo/RedThenGreenBusinessObject.ts"
import { RootCauseBusinessObject } from "./bo/RootCauseBusinessObject.ts"
import { VerticalSlicesBusinessObject } from "./bo/VerticalSlicesBusinessObject.ts"

export class PlaybookPolicyFacade {
  constructor(
    private readonly blockBuild_bo = new BlockBuildBusinessObject(),
    private readonly decisionsSigned_bo = new DecisionsSignedBusinessObject(),
    private readonly verticalSlices_bo = new VerticalSlicesBusinessObject(),
    private readonly redThenGreen_bo = new RedThenGreenBusinessObject(),
    private readonly rootCause_bo = new RootCauseBusinessObject(),
    private readonly neighboursListed_bo = new NeighboursListedBusinessObject(),
    private readonly defectsFirst_bo = new DefectsFirstBusinessObject(),
    private readonly coldStartNote_bo = new ColdStartNoteBusinessObject(),
  ) {}

  advance(input: AdvanceInput): { phase: string } {
    this.rejectSkip(input)
    this.blockBuildIfNeeded(input)
    this.passAlign(input)
    this.passPlan(input)
    this.passBuild(input)
    this.passVerify(input)
    this.passReview(input)
    this.passCheckpoint(input)
    return { phase: input.to }
  }

  diagnose(input: DiagnoseInput): void {
    this.rootCause_bo.assert(input)
  }

  gate(name: string, payload: Record<string, unknown>): void {
    if (name === "grill") return this.decisionsSigned_bo.assert(asList(payload.decisions, DecisionsUnsigned))
    if (name === "to-issues") return this.verticalSlices_bo.assert(asList(payload.slices, SlicesInvalid))
    if (name === "tdd") return this.redThenGreen_bo.assert(asList(payload.rows, TddIncomplete))
    if (name === "diagnose") return this.rootCause_bo.assert(asDiagnose(payload))
    if (name === "code-map") {
      return this.neighboursListed_bo.assert(
        asList(payload.changed, NeighboursMissing),
        asList(payload.neighbours, NeighboursMissing),
      )
    }
    if (name === "clean") {
      if (typeof payload.verdict !== "string" || !Array.isArray(payload.defects)) {
        throw new ReviewNotClean()
      }
      return this.defectsFirst_bo.assert(payload.verdict, payload.defects as string[])
    }
    if (name === "handoff") return this.coldStartNote_bo.assert(asNote(payload))
    throw new UnknownGate(name)
  }

  private rejectSkip(input: AdvanceInput): void {
    if (!input.allowed) throw new SkipForward()
  }

  private blockBuildIfNeeded(input: AdvanceInput): void {
    if (input.to === "build") this.blockBuild_bo.assert(input.grillPassed)
  }

  private passAlign(input: AdvanceInput): void {
    if (input.to !== "align") return
    if (input.gate === null || input.gate.phase !== "align") throw new DecisionsUnsigned()
    this.decisionsSigned_bo.assert(input.gate.decisions)
  }

  private passPlan(input: AdvanceInput): void {
    if (input.to !== "plan") return
    if (input.gate === null || input.gate.phase !== "plan") throw new SlicesInvalid()
    this.verticalSlices_bo.assert(input.gate.slices)
  }

  private passBuild(input: AdvanceInput): void {
    if (input.to !== "build") return
    if (input.gate === null || input.gate.phase !== "build") throw new TddIncomplete()
    this.redThenGreen_bo.assert(input.gate.rows)
  }

  private passVerify(input: AdvanceInput): void {
    if (input.to !== "verify") return
    if (input.gate === null || input.gate.phase !== "verify") throw new NeighboursMissing()
    this.neighboursListed_bo.assert(input.gate.changed, input.gate.neighbours)
  }

  private passReview(input: AdvanceInput): void {
    if (input.to !== "review") return
    if (input.gate === null || input.gate.phase !== "review") throw new ReviewNotClean()
    this.defectsFirst_bo.assert(input.gate.verdict, input.gate.defects)
  }

  private passCheckpoint(input: AdvanceInput): void {
    if (input.to !== "checkpoint") return
    if (input.gate === null || input.gate.phase !== "checkpoint") throw new NoteIncomplete()
    this.coldStartNote_bo.assert(input.gate.note)
  }
}

function asList<T>(value: unknown, ErrorType: new () => Error): T[] {
  if (!Array.isArray(value)) throw new ErrorType()
  return value as T[]
}

function asDiagnose(payload: Record<string, unknown>): DiagnoseInput {
  if (typeof payload.cause !== "string" || typeof payload.regressionTest !== "string") {
    throw new CauseMissing()
  }
  return { cause: payload.cause, regressionTest: payload.regressionTest }
}

function asNote(payload: Record<string, unknown>): ColdStartNote {
  if (
    typeof payload.title !== "string" ||
    typeof payload.did !== "string" ||
    typeof payload.saw !== "string" ||
    typeof payload.understood !== "string" ||
    typeof payload.next !== "string"
  ) {
    throw new NoteIncomplete()
  }
  return {
    title: payload.title,
    did: payload.did,
    saw: payload.saw,
    understood: payload.understood,
    next: payload.next,
  }
}
