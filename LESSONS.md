# Operational lessons (hard-won — read before your first run)

These come from a real multi-round run. They are not theory; each one cost something to learn.

## Workflow mechanics

1. **`args` via `scriptPath` is unreliable.** Passing `args` alongside a `scriptPath` invocation did
   not reach the script — it silently ran with defaults, wasting a whole round (which then doubled as
   an accidental replication). **Fix:** bake every round parameter as the `|| default` in block `[1]`
   and EDIT it each round. Treat `args` as a nicety, never a dependency.

2. **Structured-output failures scale with reasoning length.** When agents reason for very long, they
   sometimes end without calling the StructuredOutput tool; the engine drops them. One round lost 5 of
   14 agents this way. **Fix (already in the template):** every prompt ends with an OUTPUT DISCIPLINE
   line — concise field caps + "you MUST finish by calling StructuredOutput." That cut failures from
   11 → 2 → 0 across rounds.

3. **Recover dropped agents from the transcript.** A dropped agent's output still exists in the run's
   `agent-*.jsonl` files under the transcript dir. If you lose a good hypothesis to a schema failure,
   grep those for the proposed text and re-inject it as a `seedHyps` entry next round (the template
   supports this) instead of losing it.

4. **Iterate the script in place.** Every Workflow run persists its script and returns the path. Edit
   that file and re-invoke with `{ scriptPath }` — don't resend the whole script. To re-run a round
   after edits, you can also resume from a prior `runId` (completed agents return cached).

5. **Background + notify.** Each round runs in the background and notifies on completion. Don't poll;
   do other state work, then read the result file when it lands. Round of ~30-40 agents ≈ 10-12 min.

## Reasoning-quality

6. **Independent replication is free confidence.** Re-running round 1's propose phase with no shared
   premises, in a fresh pool, corroborates anything it re-derives. Do it deliberately once early.

7. **Curate hard.** Pass ≤5 premises, refuted as *title + one-line reason* only, never another agent's
   raw trace. Over-dumping causes anchoring (everyone converges) and bloats context.

8. **Separate build from break.** The dedicated adversary (no constructions to defend) and the
   dedicated verifier (no ideas to propose) attack far harder than a proposer asked to self-critique.

9. **Tag ruthlessly; never inflate.** `proven` only with its auxiliary assumptions named; otherwise
   `plausible`. A "constraint the answer must satisfy" is **not** a "definition/derivation" — conflating
   them is the most common self-deception. The verifier's circularity step exists for this.

10. **"Make the problem smaller" is a win.** The best outcome of the real run was not a solution but a
    *reduction*: the whole obstruction collapsed to one precisely-stated open conjecture. Reward that.

## Stopping

11. **Stop on convergence, not just on the cap.** When every remaining open item is proven-hard or
    proven-irreducible within the rules, further rounds pad. Stop and synthesize — and say *why* you
    stopped. The round cap (~7) is a safety ceiling, not a target.

## Cost

12. **Know the spend.** A round is tens of isolated agents and ~1M tokens. Scale lens count and round
    count to the question's importance. For a quick check, 3 lenses / 1-2 rounds; for a deep audit,
    5 lenses / single-or-multi-vote verify / many rounds.
