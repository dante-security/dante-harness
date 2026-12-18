#!/usr/bin/env node
import { HarnessCliFacade } from "./service/HarnessCliFacade.ts"

const result = new HarnessCliFacade().run(process.argv)
process.stdout.write(result.stdout)
process.stderr.write(result.stderr)
process.exitCode = result.exitCode
