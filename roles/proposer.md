# Role: Proposer (one per lens)

A proposer generates candidate hypotheses for the current focus, from **one fixed lens**. Diversity
across lenses is the whole point — each proposer is isolated and must not converge on the others.

> In the workflow engine, proposers are *not separate agent files* — they are entries in the `LENSES`
> object in `workflow/round.template.js`. This file documents what a good lens mandate contains, and
> gives a reusable default set you can copy.

## What every proposer does each round

- Read the brief + its curated slice (focus, ≤5 premises, refuted titles).
- Emit **1–3 candidate hypotheses**, each tagged `[UNCHECKED]`, each a precise object/claim with a
  type {definition | structure | constraint | no-go}.
- For each: name which acceptance CHECKS it targets, and the ONE test most likely to kill it.
- List every UNVERIFIED ASSUMPTION it introduces.
- Return a compact structured list — no coordination, no project summary, no speaking for others.
- If stuck: **reformulate** the focus into a sharper sub-question rather than emit filler.

## Default lens set (domain-neutral; copy into `LENSES`)

- **orthodox** — the standard, expert-default route. Push it until it breaks; report the failure
  boundary precisely (a clean break is a real result).
- **structural** — take a different primitive (abstraction, representation, invariant) and make the
  required behaviour *emerge* from it rather than assume it.
- **wildcard** — deliberately unfashionable / naive directions. One honest back-check each; propose
  only if cheaply falsifiable; always state the cheap killing test.
- **axiomatic** — start from the strongest fixed constraint/symmetry and ask what is *forced* to
  satisfy it; flag any place a conclusion is smuggled in as an input.

## Swapping lenses per domain

Replace or add lenses to fit the problem. Examples:
- *System design:* `cost-first`, `failure-first`, `simplest-thing`, `scale-first`.
- *Debugging:* `data-flow`, `state-machine`, `timing/concurrency`, `recently-changed`.
- *Research/strategy:* `incumbent-view`, `contrarian`, `analogy-from-another-field`, `first-principles`.

Keep 3–5. Each lens should be genuinely orthogonal — if two lenses produce the same ideas, merge them.
