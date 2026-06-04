# State management (tracker-agnostic)

The orchestrator owns all durable state. The harness does not care *which* tracker you use — pick one
and keep the same field shape. Below: the canonical fields, then two concrete backends.

## Canonical state fields

| Field | What | Lifecycle |
| ----- | ---- | --------- |
| **hypotheses** | every proposed candidate, with its verifier verdict + critiques | one record each; never deleted |
| **refuted_archive** | killed ideas = title + one-line reason | append-only; never re-explored |
| **premises** | promoted (≥plausible) results others may build on | overwrite/extend each round; cap ~5 passed per slice |
| **no_gos** | impossibility/obstruction results + proof/sketch + scope | append-only |
| **best** | the single most promising candidate + which checks it meets | overwritten each round |
| **assumptions** | every unverified assumption still in play | updated as introduced/discharged |
| **open_questions** | live sub-questions | open/close as resolved |
| **focus** | the single highest-leverage question for the NEXT round | one active at a time |
| **roundlog/N** | a one-paragraph note per round (what happened, what promoted) | append-only |

## Backend A — beads (`bd`), if available

```
hypotheses     -> issues, labels `<tag>,hypothesis,<verdict>`; refuted -> close with --reason
premises       -> bd remember, key  <tag>/premise/<slug>
no_gos         -> bd remember, key  <tag>/nogo/<slug>
best           -> bd remember, key  <tag>/best          (overwrite each round)
assumptions    -> bd remember, key  <tag>/assumptions
open_questions -> issues, label `<tag>,open-question`
focus          -> one issue, label `<tag>,focus`
roundlog/N     -> bd remember, key  <tag>/roundlog/<n>
```
Use a single project label (e.g. the problem name) so it never mixes with other work. The refuted
archive = the set of closed labelled issues: queryable, never re-explored.

> Quoting note: write issues/memories from a small script (Python `subprocess`), not by hand — long
> physics/maths text breaks shell quoting. Avoid the `^` character in `bd create` *titles* on `fish`
> (it is a redirection operator there); put rich text in the description.

## Backend B — plain files (no bd)

```
state/
  hypotheses.jsonl      # one record per line: {id, round, author, title, statement, type, verdict, critiques}
  refuted.md            # - title :: reason
  premises.md           # P1.. (the <=5 you'll pass next round at top)
  nogos.md              # theorem / proof-sketch / scope / tag
  best.md               # overwritten each round
  assumptions.md
  open-questions.md
  focus.md              # the single next-round focus
  roundlog/NN.md
```
Equivalent and fully portable. The workflow script reads none of these — YOU read them and paste the
relevant slice into the script's `[1] ROUND STATE` block each round.

## The loop, mechanically

1. Workflow returns `{ hypotheses, nogos }` for the round.
2. Record every hypothesis; close/append the refuted ones.
3. Promote ≥plausible → premises; append no-gos; overwrite best; update assumptions; write roundlog/N.
4. Resolve answered open-questions; set the next `focus`.
5. Edit the workflow `[1] ROUND STATE` for round N+1 and run again — or stop (early-stop / convergence).
