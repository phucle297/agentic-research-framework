# Example 02 — System / architecture decision

**Domain:** software architecture. **Mode:** open-book (with tagging). **Goal:** pick an architecture
that provably meets hard budgets, or prove the budgets are mutually unsatisfiable.

Shows the harness on an engineering decision instead of a proof. Same shell, different brief + lenses.

## Filled brief (sketch)

**Mission.** Choose a design for *<system X>* (e.g. a multi-region event-ingestion pipeline) that meets
the budgets below, or demonstrate which budgets conflict and by how much. Honest partial result
(a Pareto frontier + the binding constraint) beats a confident single pick.

**Ground rules.** *Open-book*: known patterns/tech allowed, but every load-bearing performance or cost
claim is either derived from the numbers below or tagged `UNVERIFIED ASSUMPTION` (e.g. a vendor SLA).
No circularity: "it scales because it's microservices" is a slogan, not a derivation.

**Known facts / data.** Traffic profile (peak 50k req/s, p99 spikes), data sizes, consistency needs,
team size & skills, current stack, cost ceiling, the existing invariants that must not break.

**Core difficulty.** The cheap option (single-region, synchronous) breaks the availability budget; the
robust option (multi-region, async) threatens the consistency invariant and the cost ceiling.

**Acceptance checks (budgets = the test suite).**
- **C1** p99 end-to-end latency ≤ 200 ms at peak
- **C2** ≥ 99.95% monthly availability, survives one region loss
- **C3** monthly cost ≤ $X at peak; degrades gracefully, not cliff-edge
- **C4** preserves the ordering/consistency invariant `I`
- **C5** operable by the current team (no exotic ops burden)

## Lenses (swap the defaults)

- `cost-first` — minimize spend; push until a budget other than cost breaks; report which.
- `failure-first` — design from the failure modes backward (region loss, poison message, backpressure).
- `simplest-thing` — the least-moving-parts design that could possibly meet the checks; find its first break.
- `scale-first` — design for 10× peak; report what that costs against C3/C5.

Adversary: prove a budget set is unsatisfiable (e.g. "C1 ∧ C4 ∧ C3 cannot co-hold given the WAN RTT").
Verifier: back-check each design against C1–C5 with the actual numbers; tag circular hand-waves.

## Round-1 focus

> "What is the simplest topology that meets C1, C2, C4 simultaneously at peak — and which single
> budget does each candidate sacrifice first?"

## What good output looks like

- a **best candidate** design with a per-check table (meets C1,C2,C4; C3 at 1.3× ceiling → the tension);
- a **no-go**: "synchronous cross-region commit cannot meet C1 given 60 ms inter-region RTT" (proven from the numbers);
- a **refuted archive**: designs killed + the exact budget each violated;
- a **next step**: the one decision that unblocks the most (e.g. "relax C4 to causal consistency? quantify the C1/C3 gain").

The value is the same as the physics run: not just a pick, but a *map of which constraints actually
bind*, with the unsatisfiable combinations proven.
