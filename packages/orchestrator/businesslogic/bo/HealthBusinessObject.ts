import { HealthFailed, type HealthSnapshot } from "../../commons/types.ts"

export class HealthBusinessObject {
  assert(snapshot: HealthSnapshot): void {
    const fields: string[] = []
    if (!snapshot.heartbeatAt) fields.push("heartbeatAt")
    if (!snapshot.mailArmed) fields.push("mailArmed")
    if (!snapshot.pane) fields.push("pane")
    if (!snapshot.commitsMoving) fields.push("commitsMoving")
    if (fields.length > 0) throw new HealthFailed(fields)
  }
}
