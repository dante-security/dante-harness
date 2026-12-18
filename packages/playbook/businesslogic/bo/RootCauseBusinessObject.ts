import { CauseMissing, type DiagnoseInput } from "../../commons/types.ts"

export class RootCauseBusinessObject {
  assert(input: DiagnoseInput): void {
    if (input.cause.trim() === "" || input.regressionTest.trim() === "") {
      throw new CauseMissing()
    }
  }
}
