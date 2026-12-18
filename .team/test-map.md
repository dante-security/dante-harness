# Behaviour → test

| Behaviour | Named test |
|---|---|
| Team is exactly `tm`, `arch`, `eng`, `cr`, `sec`, in that order | `accepts tm, arch, eng, cr, sec in that order` |
| Any other set, order, spelling, duplicate, or the mission lead is rejected | `rejects a different order of the five roles`, `rejects a team that includes the mission lead`, `rejects a shorter team`, `rejects a misspelled role`, `rejects a duplicate role`, `rejects an empty list` |
| Mission: `tm` → `skazi` may send `question`, `escalate`, `ready`, `walk-signed` | `lets the task manager mail the mission lead question, escalate, ready, and walk-signed` |
| Mission: `skazi` → `tm` may send `answer` | `lets the mission lead answer the task manager` |
| Mission: `tm` → `tm` may send `sync`, `question`, `answer` | `lets task managers sync, question, and answer each other` |
| Mission lead may not question the task manager | `rejects the mission lead asking the task manager a question` |
| Engineer mailing the mission lead is rejected on both lanes | `rejects an engineer mailing the mission lead` (mission and team) |
| Team: any role → `tm` may send `question` or `escalate` | `lets any team role question or escalate to the task manager` |
| Team: `tm` → any role may send `answer` | `lets the task manager answer any team role` |
| Team: `arch` → `tm` may send `design` | `lets the architect deliver design to the task manager` |
| Team: `eng` → any role may send `progress` | `lets the engineer send progress to any team role` |
| Team: `eng` → `cr`, `sec`, `tm` may send `done`; not `arch` | `lets the engineer mark done to reviewer, security, and task manager`, `rejects engineer done to the architect` |
| Team: `eng` → `arch` may send `question` | `lets the engineer question the architect` |
| Team: `cr` → `eng`, `tm` may send `verdict` | `lets the reviewer send a verdict to engineer and task manager` |
| Team: `cr` ↔ `sec` may send `question` and `answer` | `lets reviewer and security question and answer each other` |
| Team: `cr` and `sec` → `tm` may send `signoff` | `lets reviewer and security sign off to the task manager` |
| `tm` → `tm` `sync` is refused on the team lane | `rejects task-manager sync on the team lane` |
| `*` on the team lane does not match `skazi` | `does not treat the mission lead as a team star` |
| No `arch` → `eng` or `arch` → `tm` `answer` mail | `has no architect answer mail` |
| Unknown lane, empty party, or unknown kind is refused | `rejects an unknown lane`, `rejects an empty party`, `rejects an unknown kind` |
| Engineer is not done on a fix until the architect answered that list | `does not let the engineer finish a fix until the architect has answered`, `lets the engineer finish a fix after the architect answered that list` |
| Review round is allowed only inside the caller-supplied cap | `allows a round inside the caller-supplied cap`, `rejects a round past the cap`, `rejects a round below 1`, `rejects a non-integer round or cap`, `rejects a cap below 1` |
| Questions escalate when completed rounds reach the caller-supplied cap, or the cap is unusable | `keeps zero and one completed rounds as questions when the cap is 2`, `escalates once completed rounds reach the cap`, `escalates when the cap is not a usable knob` |
| Prompt fill replaces every mapped placeholder and leaves none behind | `replaces every mapped placeholder and leaves none behind` |
| Missing or injected placeholders fail and do not return half-filled text | `fails with leftover names when a placeholder is missing from the map`, `fails when a replacement value still contains a placeholder`, `does not return a half-filled text on failure` |
| A replacement value that still contains a mapped placeholder fails, any key order | `fails when a value contains a mapped placeholder, regardless of key order` |
| An injected placeholder is not filled even when that name was also in the original | `leaves an injected placeholder when that name was also in the original` |
| Extra map keys that do not appear are fine | `ignores extra map keys that do not appear` |
| Worktree plan returns one `feat/<track>` branch and one directory under the mission root per track | `returns one branch and one directory per track under the mission root`, `plans every track in the list`, `strips trailing slashes on the mission root` |
| Empty track list is an empty plan | `returns an empty slot list for an empty track list` |
| Illegal or duplicate tracks refuse the whole plan | `refuses a duplicate track`, `refuses uppercase, slashes, empty, and parent-path tracks`, `refuses the whole plan when one track is illegal` |
