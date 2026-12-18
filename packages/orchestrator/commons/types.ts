import type { Live } from "@dante-harness/core"

export class IntakeNotConfirmed extends Error {
  constructor() {
    super("IntakeNotConfirmed")
    this.name = "IntakeNotConfirmed"
  }
}

export class RosterNotLocked extends Error {
  constructor() {
    super("RosterNotLocked")
    this.name = "RosterNotLocked"
  }
}

export class SpawnBlocked extends Error {
  constructor() {
    super("SpawnBlocked")
    this.name = "SpawnBlocked"
  }
}

export class HealthFailed extends Error {
  constructor(readonly fields: string[]) {
    super(`HealthFailed:${fields.join(",")}`)
    this.name = "HealthFailed"
  }
}

export class ReviewFailed extends Error {
  constructor(readonly missing: string[]) {
    super(`ReviewFailed:${missing.join(",")}`)
    this.name = "ReviewFailed"
  }
}

export class ShipRefused extends Error {
  constructor() {
    super("ShipRefused")
    this.name = "ShipRefused"
  }
}

export class RouteDenied extends Error {
  constructor() {
    super("RouteDenied")
    this.name = "RouteDenied"
  }
}

export class PortNotEmpty extends Error {
  constructor() {
    super("PortNotEmpty")
    this.name = "PortNotEmpty"
  }
}

export type EmptyPort = { readonly kind: "empty" }

export type IntakeItem = { id: string; goal: string }

export type RosterTrack = { name: string; scope: string }

export type GrillReport = { understood: boolean; gaps: string[] }

export type GrillJudgement = { pass: boolean; reread: string[] }

export type HealthSnapshot = {
  heartbeatAt: string | null
  mailArmed: boolean
  pane: Live | null
  commitsMoving: boolean
}

export type BehaviourTestRow = {
  behaviour: string
  testName: string
  green: boolean
}

export type BehaviourTestMap = {
  suiteGreen: boolean
  behaviours: string[]
  rows: BehaviourTestRow[]
}
