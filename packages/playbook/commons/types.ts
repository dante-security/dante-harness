export class SkipForward extends Error {
  constructor() {
    super("SkipForward")
    this.name = "SkipForward"
  }
}

export class GrillBlocked extends Error {
  constructor() {
    super("GrillBlocked")
    this.name = "GrillBlocked"
  }
}

export class DecisionsUnsigned extends Error {
  constructor() {
    super("DecisionsUnsigned")
    this.name = "DecisionsUnsigned"
  }
}

export class SlicesInvalid extends Error {
  constructor() {
    super("SlicesInvalid")
    this.name = "SlicesInvalid"
  }
}

export class TddIncomplete extends Error {
  constructor() {
    super("TddIncomplete")
    this.name = "TddIncomplete"
  }
}

export class NeighboursMissing extends Error {
  constructor() {
    super("NeighboursMissing")
    this.name = "NeighboursMissing"
  }
}

export class ReviewNotClean extends Error {
  constructor() {
    super("ReviewNotClean")
    this.name = "ReviewNotClean"
  }
}

export class NoteIncomplete extends Error {
  constructor() {
    super("NoteIncomplete")
    this.name = "NoteIncomplete"
  }
}

export class CauseMissing extends Error {
  constructor() {
    super("CauseMissing")
    this.name = "CauseMissing"
  }
}

export class ForbiddenPublicText extends Error {
  constructor() {
    super("ForbiddenPublicText")
    this.name = "ForbiddenPublicText"
  }
}

export class UnknownGate extends Error {
  constructor(readonly gate: string) {
    super(`UnknownGate:${gate}`)
    this.name = "UnknownGate"
  }
}

export type Decision = { text: string; signed: boolean }

export type Slice = { order: number; behaviour: string; testName: string }

export type RedGreenRow = {
  behaviour: string
  testName: string
  red: boolean
  green: boolean
}

export type ColdStartNote = {
  title: string
  did: string
  saw: string
  understood: string
  next: string
}

export type DiagnoseInput = { cause: string; regressionTest: string }

export type GateResult =
  | { phase: "align"; decisions: Decision[] }
  | { phase: "plan"; slices: Slice[] }
  | { phase: "build"; rows: RedGreenRow[] }
  | { phase: "verify"; changed: string[]; neighbours: string[] }
  | { phase: "review"; verdict: string; defects: string[] }
  | { phase: "checkpoint"; note: ColdStartNote }

export type AdvanceInput = {
  from: string
  to: string
  allowed: boolean
  grillPassed: boolean
  gate: GateResult | null
}
