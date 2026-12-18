# Campus behaviour → test

| Behaviour | Test |
|---|---|
| Sample fixture returns both spaces | `loadFleet.readsTheSample` |
| Missing root config uses 180, source product default | `readStuckAfter.usesTheProductDefault` |
| Root `stuck_after_s: 90` is used | `readStuckAfter.readsTheRootKey` |
| Island: harness buckets 2/1/2/1, quiet done `docs` + ship stamp | `island.showsBothSpaces` |
| `with-you` is not `working` | `island.withYouIsNotWorking` |
| Ship stamp: Skazi pr, else first pr walking teams then roles | `island.shipStampKeepsTheFirst` |
| Click space-harness: Skazi waiting on campus-tm, yards spine and campus | `drill.spaceHarness` |
| Click spine: five roles, eng working/sending, cr waiting, sec blocked/need-you, two arrows | `drill.spineYard` |
| Click spine-sec: Live/Mail/Task/Ship, stuck blocked/need-you sentence | `drill.spineSec` |
| Click campus-eng: idle, waiting on campus-arch, no stuck | `drill.campusEng` |
| Idle+waiting captions only after the knob; no edge stays quiet | `stuckCaption.idleWaitsForTheKnob` |
| Picture has no send, approve, or mail-post field | `picture.hasNoSend` |
| Quiet space says "1 team" | `island.quietSaysOneTeam` |
| Offset mesh lands on the pad, feet on the pad | `standOnPad.centersTheMesh` |
| From a person, Fleet and space crumb jump; Back returns to the wide shot | `drill.trailJumps` |
| One state word: working, or stuck | `stateWord.oneWord` |
| Count lines omit zeros | `countLines.omitZeros` |
| Counts become one sentence, zeros omitted | `countLine.oneSentence` |
| Sky is scaled, not mixed toward `#0b0b0d` | `darkenSky.scalesNotMixes` |
| Disc top is the sky graded with `#2a221c` | `gradeSky.tintsWithDisc` |
| Disc has a circle surface, no 0.02 cap | `discPad.hasNoFlatCap` |
| Disc rim eases in, side is not a CAD wall | `discPad.easesTheRim` |
| Island picture holds every space, team, and person | `picture.worldHoldsEveryone` |
| From the wide shot, a person click opens that card | `drill.personFromWide` |
| Wide camera keeps a person as a body | `layout.wideShotKeepsABody` |
| Neighbors stand at least a foot-label apart | `layout.neighborsClear` |
| Bodies on a team do not overlap | `layout.bodiesDoNotOverlap` |
| Team and space pads do not overlap | `layout.padsDoNotOverlap` |
| Foot labels are sized to read on the wide shot | `layout.labelsReadAtWide` |
| Wide camera fits every name and spine-sec's stuck mark | `layout.wideFitsNamesAndStuck` |
| A space click keeps both teams in the frame | `layout.spaceClickKeepsBothTeams` |
| A team click keeps all five bodies in the frame | `layout.teamClickKeepsFive` |
| A person click puts that body in the middle | `layout.personClickCentersTheBody` |
| Ship lane is the word open, or a dash, never the URL | `shipLane.openNotTheUrl` |

Browser, desktop 1440×900, fixture page: island both spaces → space-harness → spine → spine-sec (stuck + four lanes) → back → campus → campus-eng (no stuck). No send or approve control.
