# Problem Brief (template) — copy to `brief.md` and fill in

This is the **immutable, read-only** brief every agent (and the orchestrator) reads. It holds ONLY
the problem, the rules, the fixed facts, the acceptance checks, and the shape of the result. It
holds **no** agent reasoning and **no** coordination logic (that lives in `orchestrator.md`).
Because it carries no agent's thoughts, every worker can read it without anchoring on another worker.

Keep it tight but complete. The same content is pasted into the workflow script's `[2] FACTS` and
`[4] CHECKS` blocks so isolated agents see it without reading files.

---

## Mission

> One paragraph. What are we trying to construct / decide / prove? State the honest bar: you will
> probably not fully succeed — that's expected. The goal is genuine, auditable progress (a new
> candidate, a sharp impossibility result, or a reformulation that makes the open problem smaller),
> not a press-release answer. Partial honest results beat confident hand-waving.

## Ground rules (hard constraints)

- **Source discipline.** Choose one and state it:
  - *closed-book*: reason only from the Known Facts below + standard knowledge in <domain>; any
    other invoked fact must be derived here or tagged `UNVERIFIED ASSUMPTION` and carried forward; OR
  - *open-book*: external sources allowed, but every load-bearing claim is cited or tagged.
- **Embrace strange.** Actively pursue naive / unfashionable / "nobody would try" directions; a
  5%-plausible, cheaply-falsifiable idea is worth one back-check. Do not self-censor before checking.
- **Back-check mandatory.** Every hypothesis passes reverse verification before being used as a premise.
- **No circularity.** Do not justify/define X by something that itself presupposes X. A property the
  answer *must satisfy* is a **constraint**, not a definition. Track this ruthlessly.
- **Honesty.** Always distinguish (a) proven, (b) plausible/heuristic, (c) speculative, (d) refuted.
  Never upgrade a tag without a stated reason.
- **Isolation.** Workers stay in their lane: read this brief; do not query the tracker, do not read
  another agent's output, do not summarize the whole project. The orchestrator hands each a slice.

## Known facts / data (the fixed material)

> The "ground truth" the answer is built from and tested against. Formulas, datasets, constraints,
> prior partial results (tagged as partial, NOT assumed correct), the system's invariants, etc.
> This is the test suite's raw material.

- ...
- ...

## Core difficulty

> The single thing that makes this hard, and the trap to avoid. (For M-theory: every tool assumes
> weak coupling, but the target lives at strong coupling. For a system: the cheap fix breaks an
> invariant. For a bug: the obvious cause is contradicted by symptom X.)

## Reverse-verification protocol (the back-check)

Applied to every hypothesis H before use:
1. State H precisely as an object/claim; give its type {definition | structure | constraint | no-go}.
2. **Acceptance tests:** does H satisfy / reduce correctly to the Checks below? If it cannot be
   tested against a check, say why.
3. **Consistency:** units/types, logic, resource/dof counting, hidden contradictions.
4. **Non-circularity:** does H secretly presuppose its conclusion (or a key check)? If so → circular.
5. **Falsification:** build the strongest counterexample/contradiction. Spend MORE effort here than defending.
6. **Verdict:** {proven | plausible | speculative | refuted} + one-line justification. Only
   non-refuted, ≥plausible items may be promoted.

## Acceptance checks (the must-satisfy test suite)

> Concrete conditions any candidate answer must reproduce/satisfy. The verifier tests against these.
> Keep them sharp and, where possible, falsifiable.

- **C1:** ...
- **C2:** ...
- **C3:** ...

## Result shape (sections of the final report)

- **ledger** — shared premises (tagged) + open questions
- **live_hypotheses** — survivors: statement, type, back-check result, tag, what would promote it
- **refuted_archive** — killed ideas + precise reason each died
- **no_go_results** — impossibility/obstruction results, with proofs or sketches
- **best_current_object** — the single most promising candidate + which checks it does/doesn't meet
- **assumptions_audit** — every unverified assumption still in play
- **next_step** — the single highest-leverage question to attack next

## Success definition

> Do not claim "solved" unless every acceptance check is provably met with zero unverified
> assumptions — treat that as unlikely. Success = sharp, back-checked, honestly-tagged progress.
