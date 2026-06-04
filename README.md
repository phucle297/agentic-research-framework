# Mediated Adversarial Construction (MAC)

A **problem-agnostic, model-agnostic** harness for attacking hard open-ended questions with a panel
of isolated AI agents whose every claim must survive adversarial reverse-verification before it
counts. One orchestrator coordinates; diverse proposers generate; an adversary destroys; a verifier
vetoes. Refutations and "the problem is now smaller" are first-class results.

It generalizes a real multi-round research run (see `examples/01-mtheory.md`) into a reusable shell
you can point at almost any well-posed hard problem — design decisions, debugging, proofs,
strategy, research questions — by editing a brief and a few parameter blocks. **No code changes to
the engine.**

```
agentic-research-framework/
├── README.md              ← you are here (what / when / how / examples)
├── orchestrator.md        ← the coordinator's standing instructions (same for every problem)
├── brief.template.md      ← copy to brief.md, fill in your problem
├── roles/                 ← proposer / adversary / verifier role docs (+ lens menu)
├── workflow/
│   ├── round.template.js ← the ONE-round engine (Workflow tool). Edit 4 marked blocks; run.
│   └── schemas.md         ← structured-output reference
├── examples/              ← worked instantiations in 3 different domains
├── STATE.md               ← tracker-agnostic state mapping (bd OR plain files)
└── LESSONS.md             ← hard-won operational lessons — read before first run
```

## When to use it

Use it when **all** of these hold:
- the question is **hard and open-ended** (no lookup answer; experts disagree or it's unsolved);
- **diverse independent attempts** plus **adversarial checking** would beat a single chain of thought;
- you can write down **acceptance checks** — concrete conditions any answer must satisfy;
- the payoff justifies the spend (a round = tens of agents, ~1M tokens).

Do **not** use it for lookups, single-file edits, or anything one good pass solves. It is a
heavyweight instrument for genuinely hard problems.

## The shape of the method

```
                 ┌─────────────── ORCHESTRATOR (you, main thread) ───────────────┐
                 │  owns state · curates each agent's slice · runs the loop       │
                 └───────────────────────────────────────────────────────────────┘
   per round (one Workflow run, all agents ISOLATED in their own contexts):
     PROPOSE   lens₁ … lensₙ  +  adversary        → 1-3 hypotheses each / no-gos
     BACKCHECK verifier runs the 6-step protocol  → verdict per hypothesis
     DEBATE    ≤2 critics per survivor            → concrete improve/break
   then YOU:   merge → promote premises → archive refuted → set next focus → stop?
```

Isolation is the trick: no agent sees another's reasoning, so the panel stays diverse instead of
anchoring. They talk only through you, via the compact premises and critiques you relay.

## Quickstart (5 steps)

1. **Copy the framework** next to your problem (or work in place):
   `cp -rf agentic-research-framework my-problem && cd my-problem`
2. **Write the brief.** `cp brief.template.md brief.md` and fill in: mission, ground rules, known
   facts, core difficulty, and the **acceptance checks** (the most important part).
3. **Customize the engine once.** In `workflow/round.template.js` edit the marked blocks:
   - `[2] FACTS` — paste your brief's facts + rules.
   - `[4] CHECKS` — paste your acceptance checks.
   - `[3] LENSES` — keep the neutral defaults or swap for domain lenses (see `roles/proposer.md`).
4. **Set round 1.** In block `[1] ROUND STATE`, set `round = 1` and a single sharp `focus`. Leave
   premises/refuted/best empty.
5. **Run rounds.** `Workflow({ scriptPath: "workflow/round.template.js" })`. When it finishes, read
   the returned JSON, record state (`STATE.md`), edit `[1]` for the next round's focus + curated
   slice, and run again. Stop on early-stop / convergence, then synthesize using the brief's
   `result_shape`.

> **Read `LESSONS.md` first.** Most importantly: bake round params as defaults and edit them each
> round — do **not** rely on passing `args`.

## Worked examples

Each shows a filled brief + the lenses + a round-1 focus, in a different domain:

- **`examples/01-mtheory.md`** — the original: a theoretical-physics construction. Closed-book,
  benchmarks as checks. Outcome: a proven conditional structure theorem + a single reduced conjecture.
- **`examples/02-system-design.md`** — choosing an architecture under hard constraints. Checks =
  latency/cost/failure-mode budgets. Lenses = cost-first / failure-first / simplest / scale-first.
- **`examples/03-root-cause.md`** — debugging a stubborn production incident. Checks = reproduces +
  explains every symptom + no regression. Lenses = data-flow / state-machine / timing / recently-changed.

These are the fastest way to see how to fill the template for *your* problem — pick the closest and
adapt.

## What you get out

A final report in the brief's `result_shape`: a tagged ledger, surviving hypotheses, a refuted
archive, no-go results with proofs/sketches, the single best candidate with its check coverage, an
assumptions audit, and the one highest-leverage next step. Every claim tagged
`proven | plausible | speculative | refuted`, with provenance in your tracker.

## Design principles (why it's built this way)

- **Isolation > shared context** — diversity beats anchoring on hard problems.
- **Verification is a role, not a step** — a vetoing verifier with no ideas of its own is harder to fool.
- **Destruction teaches** — a clean no-go permanently shrinks the search space.
- **Honesty is enforced structurally** — typed verdicts, a circularity test, an assumptions audit.
- **The orchestrator holds state; agents hold none** — reproducible, resumable, auditable.
