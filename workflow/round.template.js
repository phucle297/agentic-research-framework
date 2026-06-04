/*
 * round.template.js — generic ONE-ROUND engine for the Mediated Adversarial Construction harness.
 *
 * Engine is problem-agnostic. You customize FOUR clearly-marked blocks:
 *   [1] ROUND STATE   — focus + curated slice for THIS round (edit every round)
 *   [2] FACTS         — the immutable problem brief every agent reads (edit once per problem)
 *   [3] LENSES        — the proposer lenses (edit once per problem; defaults are domain-neutral)
 *   [4] CHECKS        — the "must-satisfy" acceptance checks the verifier tests against (edit once per problem)
 *
 * Run it with the Workflow tool: Workflow({ scriptPath: ".../round.template.js" }).
 * IMPORTANT (hard-won): passing `args` alongside `scriptPath` is UNRELIABLE — bake round
 * parameters as the `||` defaults below and EDIT THEM EACH ROUND. Do not rely on args.
 *
 * The engine: propose (N lenses + adversary, parallel, isolated) -> back-check (verifier per
 * hypothesis, pipelined) -> debate (<=2 critics per survivor) -> return structured results.
 * The orchestrator (you, the main thread) writes durable state between rounds; this script
 * only does the parallel reasoning and hands back data.
 *
 * NOTE: this is a Workflow SCRIPT BODY, not a standalone module. The Workflow tool wraps it in an
 * async function, so top-level `await` and the final top-level `return` are valid there. Running it
 * through `node --check` / `node` directly reports "Illegal return statement" — that is EXPECTED,
 * not a bug. Only run it via the Workflow tool.
 */

export const meta = {
  name: 'mac-round',
  description: 'Mediated Adversarial Construction round: isolated proposers -> verifier back-check -> mediated debate. Returns structured hypotheses+verdicts for the orchestrator to record.',
  phases: [
    { title: 'Propose',   detail: 'each lens proposes 1-3 hypotheses; adversary builds no-gos (parallel, isolated)' },
    { title: 'BackCheck', detail: 'verifier runs the reverse-verification protocol per hypothesis' },
    { title: 'Debate',    detail: '2 relevant critics per surviving hypothesis (one adversarial, one constructive)' },
  ],
}

// ======================================================================================
// [1] ROUND STATE — EDIT EVERY ROUND. (Defaults are baked in; args are a fallback only.)
// ======================================================================================
const round   = (args && args.round)   || 1
const focus    = (args && args.focus)    || 'STATE THE SINGLE HIGHEST-LEVERAGE QUESTION FOR THIS ROUND HERE.'
const premises = (args && args.premises) || [ /* <=5 promoted, >=plausible premises agents may build on. Empty in round 1. */ ]
const refuted  = (args && args.refuted)  || [ /* [{title, reason}] dead ideas — TITLES + one-line reason ONLY, never raw reasoning. */ ]
const best     = (args && args.best)     || null   // current best candidate (string) or null
const openQs   = (args && args.openQuestions) || [ /* open questions; the adversary targets these + `best`. */ ]
const seedHyps = (args && args.seedHyps) || [ /* prior UNCHECKED candidates to force through back-check this round; same shape as a proposed hypothesis. */ ]

// ======================================================================================
// [2] FACTS — EDIT ONCE PER PROBLEM. The immutable brief every agent reads. Keep it tight
//     but complete: the rules of the game + the fixed facts/data + the acceptance checks.
//     (For a closed-book problem, say so. For an open-book one, allow sources but require tags.)
// ======================================================================================
const FACTS = `PROBLEM BRIEF (every agent reasons from THIS plus standard knowledge in the domain).

MISSION: <one paragraph: what we are trying to construct/decide/prove. Honesty over a press-release answer; partial honest results beat confident hand-waving.>

GROUND RULES:
- <e.g. closed-book: reason only from the facts below + standard <domain> knowledge; any other invoked fact must be derived here or tagged "UNVERIFIED ASSUMPTION" and carried forward. OR open-book: sources allowed but every load-bearing claim cited or tagged.>
- Pursue cheaply-falsifiable unfashionable ideas; do not self-censor before back-checking.
- No circularity: do not "define/justify X" by something that itself presupposes X.
- Honesty: tag every claim {proven | plausible | speculative | refuted}; never upgrade a tag without a stated reason.

KNOWN FACTS / DATA (the fixed material):
- <fact 1>
- <fact 2 ...>

CORE DIFFICULTY: <the one thing that makes this hard; the trap to avoid.>`

// ======================================================================================
// [4] CHECKS — EDIT ONCE PER PROBLEM. The acceptance "test suite": concrete conditions any
//     candidate answer must satisfy. The verifier tests every hypothesis against these.
//     (For M-theory these were benchmarks B1-B5. For a system design: latency/cost/failure
//     modes. For a bug: reproduces/explains-all-symptoms/no-regression.)
// ======================================================================================
const CHECKS = `MUST-SATISFY CHECKS (the acceptance test suite):
- C1: <condition the answer must reproduce/satisfy>
- C2: <...>
- C3: <...>`

// ======================================================================================
// [3] LENSES — EDIT ONCE PER PROBLEM (or keep these domain-neutral defaults). Each lens is a
//     proposer running in its OWN isolated context. Diversity of lens = diversity of ideas.
//     Pick 3-5. The keys are arbitrary labels; the text is the mandate.
// ======================================================================================
const LENSES = {
  orthodox:  'ROLE: ORTHODOX/STANDARD route. Take the most standard, expert-default approach and push it until it BREAKS; report exactly where and why it breaks (a clean failure boundary is a real result). Name which CHECKS each hypothesis is meant to satisfy and the one test most likely to kill it.',
  structural:'ROLE: STRUCTURAL/FOUNDATIONAL. Abandon the default objects; take a different mathematical/structural primitive (a different abstraction, representation, or invariant) and try to make the required behaviour EMERGE from it rather than be assumed. State the primitive precisely and the limiting/derivation procedure.',
  wildcard:  'ROLE: WILDCARD/NAIVE. Deliberately pursue directions an expert dismisses on sight (discrete/finite, information-theoretic, unusual encodings, "silly" reframings). DISCIPLINE: every odd idea gets exactly one honest back-check; only propose if CHEAPLY FALSIFIABLE — always state the single cheap test that would kill it.',
  axiomatic: 'ROLE: FIRST-PRINCIPLES/AXIOMATIC. Begin from the strongest fixed constraint or symmetry in the brief and ask what object is FORCED to satisfy it. Derive structural constraints from the axioms rather than guessing a construction; flag any place a desired conclusion is smuggled in as an input.',
}

// ======================================================================================
//  ENGINE BELOW — generally do not edit.
// ======================================================================================
const lensKeys = Object.keys(LENSES)
const premiseBlock = premises.length
  ? `\nPROMOTED PREMISES (>=plausible, you may build on these):\n${premises.map((p,i)=>`  P${i+1}. ${p}`).join('\n')}`
  : '\nPROMOTED PREMISES: none yet (round 1).'
const refutedBlock = refuted.length
  ? `\nALREADY REFUTED — do NOT re-propose (title + one-line reason):\n${refuted.map(r=>`  - ${r.title} :: ${r.reason}`).join('\n')}`
  : '\nREFUTED ARCHIVE: empty — open field.'

const PROTOCOL = `REVERSE-VERIFICATION PROTOCOL (the back-check every hypothesis must survive BEFORE use):
(1) Restate H precisely as a concrete object/claim; give its type {definition | structure | constraint | no-go}.
(2) Acceptance tests: does H satisfy / reduce correctly to the CHECKS above? If it cannot even be tested against a check, say why.
(3) Internal consistency: units/types, logical soundness, dof/resource counting, hidden contradictions.
(4) Non-circularity test: does H secretly presuppose its own conclusion (or a key CHECK)? If so tag CIRCULAR.
(5) Falsification: actively BUILD the strongest counterexample/contradiction. Spend MORE effort here than defending.
(6) Verdict: {proven | plausible | speculative | refuted} with a one-line justification. Only non-refuted, >=plausible items may be promoted.`

const sliceFor = (roleLine) => `${FACTS}

${CHECKS}

================= YOUR CURATED SLICE (round ${round}) =================
${roleLine}
FOCUS QUESTION this round: ${focus}${premiseBlock}${refutedBlock}

For each hypothesis: tag it [UNCHECKED]; give a precise statement + type; name which CHECKS it targets and the ONE test most likely to kill it; list every UNVERIFIED ASSUMPTION you introduce.

ISOLATION: you are in your own context. Do NOT assume what other agents are doing; do NOT summarize the project; do NOT coordinate. OUTPUT DISCIPLINE (MANDATORY): keep each statement tight (<= ~250 words); you MUST finish by calling the StructuredOutput tool — ending without it is a failure.`

const PROPOSER_SCHEMA = {
  type:'object', additionalProperties:false, required:['agent','hypotheses'],
  properties:{
    agent:{type:'string'},
    hypotheses:{ type:'array', minItems:1, maxItems:3, items:{
      type:'object', additionalProperties:false, required:['title','statement','htype','checks','killer_test','assumptions'],
      properties:{
        title:{type:'string', description:'<=140 chars, "H: <crisp statement>"'},
        statement:{type:'string', description:'precise object/claim with a derivation sketch'},
        htype:{type:'string', enum:['definition','structure','constraint','no-go']},
        checks:{type:'array', items:{type:'string'}, description:'which CHECKS (C1..) this targets'},
        killer_test:{type:'string', description:'the single test most likely to kill it'},
        assumptions:{type:'array', items:{type:'string'}, description:'UNVERIFIED ASSUMPTIONS introduced'},
      }
    }}
  }
}
const ADVERSARY_SCHEMA = {
  type:'object', additionalProperties:false, required:['agent','nogos'],
  properties:{
    agent:{type:'string'},
    nogos:{ type:'array', minItems:1, maxItems:4, items:{
      type:'object', additionalProperties:false, required:['title','theorem','proof_sketch','scope','tag'],
      properties:{
        title:{type:'string'}, theorem:{type:'string', description:'hypotheses -> conclusion, stated sharply'},
        proof_sketch:{type:'string'}, scope:{type:'string', description:'what it does and does NOT rule out'},
        tag:{type:'string', enum:['proven','sketch','conjectured-obstruction']},
      }
    }}
  }
}
const VERIFIER_SCHEMA = {
  type:'object', additionalProperties:false,
  required:['restate','htype','acceptance_tests','consistency','circularity_test','falsification','verdict','justification'],
  properties:{
    restate:{type:'string'}, htype:{type:'string'},
    acceptance_tests:{type:'string', description:'step2: does it satisfy the CHECKS?'},
    consistency:{type:'string', description:'step3: units/logic/resource/dof'},
    circularity_test:{type:'string', description:'step4: presupposes its conclusion?'},
    falsification:{type:'string', description:'step5: strongest counterexample attempt'},
    verdict:{type:'string', enum:['proven','plausible','speculative','refuted','circular']},
    justification:{type:'string', description:'one line'},
  }
}
const CRITIC_SCHEMA = {
  type:'object', additionalProperties:false, required:['critique_type','detail','verdict_impact'],
  properties:{
    critique_type:{type:'string', enum:['test_failure','improvement']},
    detail:{type:'string', description:'a SPECIFIC test failure or SPECIFIC improvement, never a vibe'},
    verdict_impact:{type:'string', enum:['kills','weakens','neutral','strengthens']},
  }
}

// ---------- PHASE 1: PROPOSE (parallel, isolated) ----------
phase('Propose')
const proposeThunks = lensKeys.map(k => () =>
  agent(sliceFor(LENSES[k]), {label:`propose:${k}`, phase:'Propose', schema: PROPOSER_SCHEMA}))
const advTarget = best
  ? `CURRENT BEST CANDIDATE (your primary target to destroy):\n${best}`
  : 'No best candidate yet. Target the GENERAL claim that the mission is achievable, AND the CORE DIFFICULTY.'
const advOpen = openQs.length ? `\nOPEN QUESTIONS:\n${openQs.map((q,i)=>`  Q${i+1}. ${q}`).join('\n')}` : ''
const advThunk = () => agent(`${FACTS}

${CHECKS}

================= YOUR CURATED SLICE (round ${round}) =================
ROLE: ADVERSARY. Assume everything proposed is wrong. Output = destruction that teaches: no-go theorems and sharp obstructions. For each: state it as a THEOREM (hypotheses -> conclusion), give a proof or tight proof sketch, state its SCOPE (what it does and does NOT rule out). If you cannot prove a no-go, downgrade to a sharp open obstruction and say exactly what would settle it. Be ruthless but precise — an overclaimed no-go the verifier breaks costs a round.
${advTarget}${advOpen}

ISOLATION: own context. Do NOT propose constructions of your own. OUTPUT DISCIPLINE (MANDATORY): keep each no-go tight (proof_sketch <= ~220 words); you MUST finish by calling the StructuredOutput tool.`, {label:'propose:adversary', phase:'Propose', schema: ADVERSARY_SCHEMA})

const proposeResults = await parallel([...proposeThunks, advThunk])
const proposerOut = proposeResults.slice(0, lensKeys.length).filter(Boolean)
const adversaryOut = proposeResults[lensKeys.length] || {agent:'adversary', nogos:[]}

let allHyps = []
for (const out of proposerOut) {
  const a = out.agent || 'proposer'
  ;(out.hypotheses||[]).forEach((h,i)=> allHyps.push({ id:`${a}-h${i+1}`, author:a, ...h }))
}
for (const s of seedHyps) allHyps.push(s)
log(`Proposed ${allHyps.length - seedHyps.length} fresh hypotheses across ${proposerOut.length} lenses + ${seedHyps.length} seeds; adversary returned ${(adversaryOut.nogos||[]).length} no-gos.`)

// ---------- PHASE 2+3: BACK-CHECK -> DEBATE (pipelined per hypothesis) ----------
phase('BackCheck')
const verifierPrompt = (h) => `${FACTS}

${CHECKS}

================= HYPOTHESIS UNDER TEST (nothing else) =================
TITLE: ${h.title}
TYPE (author-claimed): ${h.htype}
STATEMENT: ${h.statement}
TARGET CHECKS: ${(h.checks||[]).join(', ')}
AUTHOR'S KILLER TEST: ${h.killer_test}
AUTHOR'S UNVERIFIED ASSUMPTIONS: ${(h.assumptions||[]).join(' | ')||'none stated'}

ROLE: VERIFIER. You own the protocol below; you propose NO new ideas. Run ALL SIX steps in order. Bias toward breaking it. Tag CIRCULAR if it presupposes its conclusion. Never upgrade a tag without a stated reason.

${PROTOCOL}

OUTPUT DISCIPLINE (MANDATORY): each field <= ~120 words, falsification <= ~220 words. No long essay before the tool call. You MUST finish by calling the StructuredOutput tool.`

const criticAltFor = (author) => {
  const others = lensKeys.filter(r => !author.startsWith(r))
  return others[0] || lensKeys[0]
}
const criticPrompt = (h, v, roleKind, roleMandate) => `${FACTS}

================= ONE HYPOTHESIS + ITS VERIFIER VERDICT (nothing else) =================
TITLE: ${h.title}
STATEMENT: ${h.statement}
VERIFIER VERDICT: ${v.verdict} — ${v.justification}
VERIFIER FALSIFICATION NOTES: ${v.falsification}

${roleKind === 'adversary'
  ? 'ROLE: ADVERSARY CRITIC. Give exactly ONE concrete critique: a SPECIFIC test this hypothesis fails, sharp enough to check. If you cannot find a failure, give the single most important hardening it needs via critique_type=improvement. Never a vibe.'
  : `${roleMandate}\nROLE NOW: CONSTRUCTIVE CRITIC from the above specialty. Give exactly ONE concrete improvement OR one specific test failure, from your lens. Specific and checkable, never a vibe.`}

ISOLATION: own context. Judge ONLY this hypothesis. OUTPUT DISCIPLINE (MANDATORY): detail <= ~150 words; you MUST finish by calling the StructuredOutput tool.`

const pipelined = await pipeline(
  allHyps,
  (h) => agent(verifierPrompt(h), {label:`verify:${h.id}`, phase:'BackCheck', schema: VERIFIER_SCHEMA}).then(v => ({...h, verdict:v})),
  (vh) => {
    const v = vh.verdict
    if (!v || v.verdict === 'refuted' || v.verdict === 'circular') return {...vh, critiques: []}
    const alt = criticAltFor(vh.author)
    const critics = [ {kind:'adversary', mandate:null}, {kind:alt, mandate:LENSES[alt]} ]
    return parallel(critics.map(c => () =>
      agent(criticPrompt(vh, v, c.kind, c.mandate), {label:`debate:${c.kind}:${vh.id}`, phase:'Debate', schema: CRITIC_SCHEMA})
        .then(cr => ({critic:c.kind, ...cr}))
    )).then(crs => ({...vh, critiques: crs.filter(Boolean)}))
  }
)
const verified = pipelined.filter(Boolean)
const survivors = verified.filter(h => h.verdict && h.verdict.verdict !== 'refuted' && h.verdict.verdict !== 'circular')
log(`Back-check complete: ${survivors.length}/${verified.length} survived (non-refuted, non-circular).`)

return {
  round, focus,
  lenses: proposerOut.map(p => p.agent),
  hypotheses: verified,   // each: id, author, title, statement, htype, checks, killer_test, assumptions, verdict{...}, critiques[]
  nogos: adversaryOut.nogos || [],
}
