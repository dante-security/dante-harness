# Behaviour → test

| Behaviour | Test |
|---|---|
| `fixtures/fleet.sample.json` parses as `FleetSnapshot` | `fleetSnapshotParsesSample` |
| Deleting `ship` from an agent is a missing lane | `fleetSnapshotRejectsMissingLane` |
| Model `grok-4.9` is rejected; `grok-4.7` is accepted | `configRejectsModelOutsideAllowList` |
| Maestro cannot jump `build` → `ship` or `build` → `ship-local` | `maestroCannotJumpBuildToShip` |
| A failed review may return to `build` | `failedReviewReturnsToBuild` |
| An unknown phase id is false and does not throw | `unknownPhaseIdIsFalse` |
| The next Maestro id after `build` is allowed | `nextMaestroPhaseIsAllowed` |
| Directed mail arrives only for the named bot; log has no `for_bot`; a bot who never joined is refused | `directedMailReachesOnlyNamedBot` |
| Broadcast does not notify the sender | `broadcastDoesNotNotifySender` |
| Receive moves `:new` to `:read` | `receiveMovesNewToRead` |
| `listenArmed` is false until `arm` | `listenArmedIsFalseUntilArm` |
| Redis store records `LPUSH` on `sg:{id}:bot:{name}:new` with no server | `redisStoreWritesRobotocKeys` |
| `@dante-harness/bus` does not export Redis key builders | `busPackageDoesNotExportRedisKeys` |
| `dante-harness snapshot` prints the parsed sample | `cliPrintsSampleSnapshot` |
| `dante-harness phase maestro review` prints Clean as step 9; unknown id exits 1 | `cliPrintsPhase` |
