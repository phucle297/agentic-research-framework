# Structured-output schemas (reference)

The engine forces each agent to return validated JSON via a StructuredOutput tool. The schemas live
in `round.template.js`; this is a human-readable reference. Validation happens at the tool layer, so
the agent retries on mismatch — you never parse free text.

## Proposer → `PROPOSER_SCHEMA`
```jsonc
{
  "agent": "string",                 // lens key
  "hypotheses": [                     // 1..3
    {
      "title": "string",             // <=140 chars, "H: <crisp statement>"
      "statement": "string",         // precise object/claim + derivation sketch
      "htype": "definition|structure|constraint|no-go",
      "checks": ["C1", "..."],       // which acceptance checks it targets
      "killer_test": "string",       // the single most likely-to-kill test
      "assumptions": ["string"]      // unverified assumptions introduced
    }
  ]
}
```

## Adversary → `ADVERSARY_SCHEMA`
```jsonc
{
  "agent": "adversary",
  "nogos": [                         // 1..4
    {
      "title": "string",
      "theorem": "string",           // hypotheses -> conclusion
      "proof_sketch": "string",
      "scope": "string",             // what it does and does NOT rule out
      "tag": "proven|sketch|conjectured-obstruction"
    }
  ]
}
```

## Verifier → `VERIFIER_SCHEMA`
```jsonc
{
  "restate": "string", "htype": "string",
  "acceptance_tests": "string",      // step 2
  "consistency": "string",           // step 3
  "circularity_test": "string",      // step 4
  "falsification": "string",         // step 5 (spend the most effort here)
  "verdict": "proven|plausible|speculative|refuted|circular",
  "justification": "string"          // one line
}
```

## Critic (debate) → `CRITIC_SCHEMA`
```jsonc
{
  "critique_type": "test_failure|improvement",
  "detail": "string",                // specific + checkable, never a vibe
  "verdict_impact": "kills|weakens|neutral|strengthens"
}
```

## Round return value
```jsonc
{
  "round": 1, "focus": "string",
  "lenses": ["orthodox", "..."],
  "hypotheses": [ { /* proposer fields + verdict{...} + critiques[] */ } ],
  "nogos": [ { /* adversary no-go */ } ]
}
```
The orchestrator consumes this and writes durable state (see `STATE.md`).
