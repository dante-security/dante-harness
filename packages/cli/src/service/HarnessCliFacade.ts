import { FleetSnapshotFacade } from "@dante-harness/core"
import { AdvanceFacade } from "@dante-harness/flows"
import { FixtureFileFacade } from "../dataaccess/FixtureFileFacade.ts"

export class HarnessCliFacade {
  private readonly files: FixtureFileFacade
  private readonly snapshots: FleetSnapshotFacade
  private readonly flows: AdvanceFacade

  constructor(
    files = new FixtureFileFacade(),
    snapshots = new FleetSnapshotFacade(),
    flows = new AdvanceFacade(),
  ) {
    this.files = files
    this.snapshots = snapshots
    this.flows = flows
  }

  run(argv: string[]): { exitCode: number; stdout: string; stderr: string } {
    const args = this.commandArgs(argv)
    const command = args[0]
    if (command === "snapshot") return this.printSnapshot(args[1])
    if (command === "phase") return this.printPhase(args[1], args[2])
    return { exitCode: 1, stdout: "", stderr: "unknown command\n" }
  }

  private printSnapshot(path: string | undefined): { exitCode: number; stdout: string; stderr: string } {
    if (!path) return { exitCode: 1, stdout: "", stderr: "snapshot needs a file\n" }
    try {
      const snapshot = this.snapshots.parse(JSON.parse(this.files.read(path)))
      return { exitCode: 0, stdout: `${JSON.stringify(snapshot, null, 2)}\n`, stderr: "" }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err)
      return { exitCode: 1, stdout: "", stderr: `${message}\n` }
    }
  }

  private printPhase(
    track: string | undefined,
    id: string | undefined,
  ): { exitCode: number; stdout: string; stderr: string } {
    if (!track || !id) return { exitCode: 1, stdout: "", stderr: "phase needs a track and an id\n" }
    const found = this.flows.phase(track, id)
    if (!found) return { exitCode: 1, stdout: "", stderr: "" }
    return { exitCode: 0, stdout: `${JSON.stringify(found)}\n`, stderr: "" }
  }

  private commandArgs(argv: string[]): string[] {
    if (argv[0] === "snapshot" || argv[0] === "phase") return argv
    const start = argv.findIndex((arg) => arg === "snapshot" || arg === "phase")
    return start >= 0 ? argv.slice(start) : argv
  }
}
