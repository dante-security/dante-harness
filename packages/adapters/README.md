# @dante-harness/adapters

One `HarnessPort`. Three rooms: Herdr, Claude, Grok Build. One in-memory double for tests.

`Live`, `Role`, `OpenTeam`, `WakeTarget`, and `HarnessPort` come from `@dante-harness/core`. This package implements them. It does not declare a second copy.

```ts
import { createHarness, createMemoryHarness } from "@dante-harness/adapters"

const room = createHarness("herdr")
await room.openTeam({ missionRoot, name: "adapters", cwd, kind: "grok" })
await room.liveStatus(spaceId)
await room.wake({ missionRoot, team: "adapters", role: "eng" })
```

Wake focuses or resumes. It does not send mail.

Grok `listSpaces` is always empty. Callers pass the mission directory as `spaceId`.
