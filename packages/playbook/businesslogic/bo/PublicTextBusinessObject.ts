import { ForbiddenPublicText } from "../../commons/types.ts"

export class PublicTextBusinessObject {
  assert(text: string): void {
    if (/(^|\W)IN-\d/.test(text)) throw new ForbiddenPublicText()
    if (text.includes("/Users/") || text.includes("/home/") || text.includes("~/")) {
      throw new ForbiddenPublicText()
    }
  }
}
