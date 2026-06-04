# Example 03 — Root-cause analysis of a stubborn incident

**Domain:** debugging / incident analysis. **Mode:** open-book (logs, code, metrics). **Goal:** find the
true root cause that explains *every* symptom, or prove a class of causes is excluded.

Shows the harness on diagnosis. Hypotheses are candidate root causes; the adversary excludes cause
classes; the verifier tests each against the evidence.

## Filled brief (sketch)

**Mission.** Identify the root cause of incident *<INC-123>* — intermittent 500s + data duplication
under load, not reproducible in staging. A sharp exclusion ("it is NOT a DB-lock issue, because…") is
as valuable as a positive identification.

**Ground rules.** *Open-book* over the provided evidence only: reason from the logs/metrics/code/diffs
below; any claim about a component not evidenced here is tagged `UNVERIFIED ASSUMPTION`. No circularity:
"it's a race condition because it's intermittent" is a restatement, not a cause.

**Known facts / data.** Timeline, error-rate graph, the 3 relevant services + versions, the deploy diff
in the 24 h window, the duplicated-record samples, connection-pool config, retry policy, a flame graph.

**Core difficulty.** It only fires under production load and never in staging — so the cause depends on
something staging lacks (concurrency, data volume, a specific upstream, real network timing).

**Acceptance checks (a true root cause must…).**
- **C1** reproduce the failure (in a test or a precise mechanism) under the stated conditions
- **C2** explain **every** symptom: the 500s, the duplication, AND the load-dependence AND staging-immunity
- **C3** be consistent with the timeline (present before first occurrence, absent before that)
- **C4** suggest a fix whose absence/presence flips the failure (predictive, not just plausible)

## Lenses (swap the defaults)

- `data-flow` — trace the bad record's path; where can a duplicate be born or a 500 thrown?
- `state-machine` — model the request/transaction states; find an illegal/unhandled transition under load.
- `timing/concurrency` — races, retries, pool exhaustion, partial failures, clock/timeout interplay.
- `recently-changed` — bisect the deploy diff; what in the 24 h window could cause exactly this?

Adversary: prove a cause class is excluded ("NOT the new cache: it is read-through and idempotent, so it
cannot duplicate writes — see code path Y"). Verifier: test each candidate against C1–C4; a candidate
that fails C2 (explains 500s but not duplication) is `refuted` or downgraded.

## Round-1 focus

> "What single mechanism produces BOTH a 500 AND a duplicated record, ONLY under concurrency, and is
> consistent with the deploy diff at T-3h?"

## What good output looks like

- a **best candidate** root cause with a per-symptom explanation table + a predicted fix (C4);
- **no-gos** excluding whole cause classes (DB locks, the cache, the LB) with the evidence each rests on;
- a **refuted archive** of plausible-but-incomplete causes (explained the 500s, not the duplication);
- a **next step**: the one experiment that would confirm/kill the leading candidate (e.g. "replay the
  two interleaved requests against the retry path with pool size 1").

Diagnosis benefits especially from the adversary: excluding cause *classes* collapses the search space
far faster than enumerating positive guesses.
