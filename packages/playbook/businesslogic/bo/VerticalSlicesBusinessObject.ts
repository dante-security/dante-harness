import { SlicesInvalid, type Slice } from "../../commons/types.ts"

export class VerticalSlicesBusinessObject {
  assert(slices: Slice[]): void {
    if (slices.length === 0) throw new SlicesInvalid()
    this.assertContiguousOrder(slices)
    this.assertNamed(slices)
  }

  private assertContiguousOrder(slices: Slice[]): void {
    const orders = slices.map((slice) => slice.order).sort((a, b) => a - b)
    for (let index = 0; index < orders.length; index += 1) {
      if (orders[index] !== index + 1) throw new SlicesInvalid()
    }
  }

  private assertNamed(slices: Slice[]): void {
    for (const slice of slices) {
      if (slice.behaviour.trim() === "" || slice.testName.trim() === "") {
        throw new SlicesInvalid()
      }
    }
  }
}
