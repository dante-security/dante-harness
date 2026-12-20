import type { HarnessConfig } from "../commons/types.ts"
import { ConfigSchemaBusinessObject } from "./bo/ConfigSchemaBusinessObject.ts"

export class ConfigSchemaFacade {
  private readonly schema_bo: ConfigSchemaBusinessObject

  constructor(schema_bo = new ConfigSchemaBusinessObject()) {
    this.schema_bo = schema_bo
  }

  parse(value: unknown): HarnessConfig {
    return this.schema_bo.parse(value)
  }
}
