# Issue 14: [Ticket 25] Red-Green Cycle: Target Sequence Convergence Generator Quad

## Parent
- Ticket: `../../ticket.md`
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-151)

## 1. Problem & Context (Why This Matters)
Cryptanalysts exploring fractal matrices often work with a specific target hypothesis (such as seeking the opening words of Genesis `["ברא", "שית"]`, or prophetic clauses like `["נאם", "יהוה", "אמת"]`).
Generating and analyzing all fractal levels unconditionally is computationally wasteful when the goal is to locate the first occurrence of a sequence.
Without a goal-directed convergence quad:
- Developers must manually script nested loops across depths, avatars, and permutations.
- Early termination on first match is missing, resulting in unnecessary matrix allocations.
- Crucial convergence metadata (winning seed, avatar, Cantor address, ray coordinates) is not packaged into a reproducible certificate.

This issue delivers `generateFractalUntil` under `geometry/src/ciphers/fractal-tzeruf/generate-fractal-until/`.

## 2. Outcome & User Value (Survives-Without-You)
Delivers `generateFractalUntil` in `geometry/src/ciphers/fractal-tzeruf/generate-fractal-until/`:
1. Target-agnostic search loop accepting any sequence of target keys `targetKeys: readonly string[]`.
2. Systematically searches across depth levels ($k=1, 2, 3$), avatars (SAG, AV, MAH, BAN), and seed permutations.
3. Halts immediately on the first occurrence of the target sequence along any geodesic ray.
4. Returns a `GenerateUntilResult` containing winning ray coordinates, depth, seed avatar, assembled phrase, and frozen matrix snapshot.
5. Complete DevEx inspection formatters and Documentation Law compliance.

## 3. The 3-Subagent Phased Handoff Architecture
1. **🔴 Phase 1: BDD Tests First (`sdk-bdd-test-architect` ──► Skill: `/bdd-specification`)**
   - Authors `generate-fractal-until.test.ts` asserting single key match, multi-key sequence match, early exit upon match, max iteration cap, invalid target error, power point intersection detection, and formatters across 8 scenarios.
2. **📐 Phase 2: Curry-Howard Types & Skeletons (`sdk-curry-howard-architect` ──► Skill: `/curry-howard`)**
   - Authors `generate-fractal-until.types.ts` defining `GenerateUntilOptions`, `GenerateUntilResult`.
   - Authors function skeleton with typed throwing stubs.
3. **🟢 Phase 3: Pure Logic Implementation (`sdk-pure-logic-implementer` ──► Skill: `/implement`)**
   - Implements search loop, early halting, and coordinate packaging.
4. **🛡️ CI Gatekeeper (`diagnosing-bugs`)**
   - Runs `ci.md` automated step gates.

## 4. Acceptance Criteria
- [ ] Halts immediately on the first ray containing the target word sequence.
- [ ] Returns `found: true`, exact winning ray ID, coordinates, depth, and avatar.
- [ ] Returns `found: false` if target is not found within configured depth or iteration limits.
- [ ] 100% test pass via `bun test` and zero TypeScript errors.
