# Issue 07: [Positive Pattern Engine] Red-Green Cycle: Cipher Fingerprint Matcher Quad

## Parent
- Ticket: `../../ticket.md`
- Linear Cycle Issue: [TB-116]

---

## 1. Outcome & User Value (Survives-Without-You)
Evaluating whether a candidate deciphered matrix represents an authentic solution requires synthesizing all disparate invariant metrics—algebraic grand totals, number-theoretic harmonies, geometric polygon symmetries, keystone intersections, and Eulerian graph connectivity—into a unified, serializable `CipherFingerprint`. Operating at Step 45 of the 50-step deciphering lifecycle, this issue delivers `generateCipherFingerprint` and `compareFingerprints` under `geometry/src/pattern-engine/positive-engine/fingerprint-matcher/`.

---

## 2. Blocked By
- Issue 01: Algebraic Invariants Quad (`../01-algebraic-invariants/issue.md`)
- Issue 05: Keystone Junction Nodal Degree Analyzer Quad (`../05-keystone-junction-analyzer/issue.md`)
- Issue 06: Continuous Eulerian Circuit Graph Validator Quad (`../06-eulerian-circuit-validator/issue.md`)

---

## 3. The 3-Subagent Phased Handoff Architecture
Every Tracer Bullet below is executed across 3 distinct subagents in strict chronological sequence:
1. Subagent 1: BDD Test Architect (`/bdd-specification`) ──► Phase 1 RED
2. Subagent 2: Curry-Howard Type Architect (`/curry-howard`) ──► Phase 2 Skeletons (FROZEN SIGNATURES)
3. Subagent 3: Functional Logic Implementer (`/implement`) ──► Phase 3 GREEN

---

## 4. Acceptance Criteria (Decides Done)
- [ ] Synthesizes all algebraic, geometric, and graph invariants into `CipherFingerprint`.
- [ ] Compares two fingerprints returning weighted scores across algebraic (40%), geometric (30%), and topological (30%) dimensions.
- [ ] Identifies specific invariant discrepancies.
- [ ] Evaluates boolean authentication against threshold.
- [ ] Strict type safety: zero `: any`, zero `@ts-ignore`, 100% test pass via `bun test geometry/src/pattern-engine/positive-engine/fingerprint-matcher/fingerprint-matcher.test.ts`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: Cipher Fingerprint Matcher Quad
Deliver the complete Function-as-a-Component (FaaC) quad under `geometry/src/pattern-engine/positive-engine/fingerprint-matcher/`.
- **Focused Context (Agent Reads ONLY These Files)**:
  1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs)
  2. `geometry/RULES.md` (Mathematical and geometric invariants)
  3. `geometry/src/core/grid/grid.types.ts` (`GridData`)
  4. `geometry/src/pattern-engine/positive-engine/algebraic-invariants/algebraic-invariants.types.ts`
  5. `geometry/src/pattern-engine/positive-engine/keystone-junction-analyzer/keystone-junction-analyzer.types.ts`
  6. `geometry/src/pattern-engine/positive-engine/eulerian-circuit-validator/eulerian-circuit-validator.types.ts`
- **Files to Modify / Create**:
  - `geometry/src/pattern-engine/positive-engine/fingerprint-matcher/fingerprint-matcher.types.ts`
  - `geometry/src/pattern-engine/positive-engine/fingerprint-matcher/fingerprint-matcher.test.ts`
  - `geometry/src/pattern-engine/positive-engine/fingerprint-matcher/fingerprint-matcher.ts`
  - `geometry/src/pattern-engine/positive-engine/fingerprint-matcher/index.ts`

#### 🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: /bdd-specification)
- Author `fingerprint-matcher.test.ts` specifying:
  - Canonical fingerprint extraction.
  - Self-comparison score 1.0.
  - Perturbed matrix comparison and discrepancy reporting.
  - Threshold authentication.
  - Deep immutability.
- Verify `bun test geometry/src/pattern-engine/positive-engine/fingerprint-matcher/fingerprint-matcher.test.ts` fails predictably (RED).

#### 📐 Phase 2: Curry-Howard Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: /curry-howard)
- Author `fingerprint-matcher.types.ts` defining fingerprint, comparison, and function types.
- Author `fingerprint-matcher.ts` skeleton with typed function stubs satisfying The Documentation Law.
- Author `index.ts` re-exporting functions and types.
- Verify `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0 (FROZEN).

#### 🟢 Phase 3: Logic Implementation (Subagent 3: Logic Implementer ──► Skill: /implement)
- Implement composite fingerprint extractor and weighted comparison algorithm.
- Deeply freeze output structures.
- Drive all tests in `fingerprint-matcher.test.ts` to GREEN.

#### 🏁 Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/pattern-engine/positive-engine/fingerprint-matcher/fingerprint-matcher.test.ts`
- **Expected Exit Code**: `0`
