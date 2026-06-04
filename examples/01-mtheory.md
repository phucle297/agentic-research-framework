# Example 01 — Theoretical construction (the original run)

**Domain:** mathematical physics. **Mode:** closed-book. **Outcome:** no full solution (expected), but
a *proven conditional structure theorem* + the whole obstruction reduced to one open conjecture.

This is the run the framework was extracted from. It shows the harness on a genuinely unsolved problem.

## How the brief was filled

**Mission.** Construct a complete, background-independent, non-perturbative definition of M-theory.
Almost certainly won't fully succeed; the goal is auditable progress — a new candidate, a sharp
impossibility result, or a reformulation that shrinks the open problem.

**Ground rules.** *Closed-book*: reason only from the given foundational formulas + standard maths;
any other fact tagged `UNVERIFIED ASSUMPTION`. No circularity ("low-energy limit is 11D SUGRA" is a
**constraint**, not a definition). Honesty tags mandatory.

**Known facts.** Nambu–Goto/Polyakov actions, the Virasoro algebra, the critical-dimension mechanism,
the 11D supergravity action, the BFSS matrix model, the super-Poincaré M-algebra. (The fixed material.)

**Core difficulty.** Every string tool assumes weak coupling `g_s → 0`; M-theory lives at `g_s → ∞`,
where they diverge. Summing small corrections is provably insufficient.

**Acceptance checks (the test suite).**
- **C1/B1** low-energy limit = 11D supergravity, with D=11 *re-derivable* not assumed
- **C2/B2** circle reduction → Type IIA, `R₁₁ = g_s ℓ_s`
- **C3/B3** connects the five superstring theories (duality web)
- **C4/B4** M2, M5 branes with their tensions
- **C5/B5** relate to / improve BFSS and AdS/CFT

## Lenses used (the `LENSES` block)

- `orthodox` — complete BFSS / matrix-model routes; push till they break.
- `geometric` (a `structural` lens) — geometry/algebra as primitive (NCG, higher categories, cohomotopy).
- `naive` (a `wildcard` lens) — discreteness, unusual encodings, "silly" reframings.
- `symmetry` (an `axiomatic` lens) — start from the maximal SUSY algebra; find what object must carry it.

## Round-1 focus

> "What primitive degree of freedom + mathematical structure non-perturbatively carries the 11D
> M-algebra (M2 2-form + M5 5-form central charges), regenerates 11D SUGRA as a limit, and yields the
> IIA strong-coupling limit — *without assuming D=11*?"

## How it unfolded (4 rounds + 1 replication)

| Round | Focus | Headline result |
| ----- | ----- | --------------- |
| 1 | the primitive carrier | `Sym²(32)=528={P,M2,M5}=sp(32,ℝ)` proven; D=11 = SUSY ceiling; 3 proven no-gos |
| 1b | (accidental replication) | re-derived the bedrock from scratch in a fresh pool → corroborated |
| 2 | covariance/background wall | **Polarization Theorem** (proven): every vacuum-bearing covariant carrier is forced into a 16-dim light-cone frame |
| 3 | the "third option" + M5 | cohomotopy/S⁴ candidate **proven** to have 0 propagating dof → collapses; no conserved transverse M5 |
| 4 | close the dichotomy | bridging lemma proven **conditional**; whole obstruction reduced to the `N→∞` boost Ward identities |

**Stopped at round 4** on convergence: every remaining item was proven-hard or proven-irreducible.

## Lessons this example seeded (now in `LESSONS.md`)

- `args` via `scriptPath` silently failed → round 2 accidentally re-ran round 1 (which became the
  useful replication 1b). Fix: bake params as defaults.
- Long verifier reasoning caused StructuredOutput drops (11 in one round) → added output-discipline
  caps → dropped to 0. Lost agents were recovered from the transcript and re-injected as `seedHyps`.
- The best deliverable was a *reduction*, not a solution — and that was scored as success.

Full write-up: the `mtheory` run's `papers/` and its `bd` state under `mtheory/*` keys.
