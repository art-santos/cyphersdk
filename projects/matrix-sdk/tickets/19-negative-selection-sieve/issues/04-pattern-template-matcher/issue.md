# Issue 04: [Negative Selection Sieve] Red-Green Cycle: Working Pattern Template Matcher Quad

## Parent
- Ticket: `../../ticket.md`
- Linear Cycle Issue: [TB-109]

---

## 1. Outcome & User Value (Survives-Without-You)
Once negative selection eliminates spurious word rays, the surviving paths constitute a geometric deciphering circuit. Cryptanalysts need to export this topology as a reusable, JSON-serializable `WorkingPatternTemplate` and test its structural congruence against alternative candidate matrices or rotations. Operating at Step 43 of the 50-step deciphering lifecycle, this issue delivers `exportPatternTemplate` and `matchPatternTemplate` under `geometry/src/pattern-engine/negative-sieve/pattern-template-matcher/`.

---

## 2. Blocked By
- Issue 02: Keystone Junction Intersection Detector Quad (`../02-keystone-junction-detector/issue.md`)
- Issue 03: Circuit Inversion Pair Matcher Quad (`../03-circuit-inversion-matcher/issue.md`)

---

## 3. The 3-Subagent Phased Handoff Architecture
Every Tracer Bullet below is executed across 3 distinct subagents in strict chronological sequence:
1. Subagent 1: BDD Test Architect (`/bdd-specification`) ──► Phase 1 RED
2. Subagent 2: Curry-Howard Type Architect (`/curry-howard`) ──► Phase 2 Skeletons (FROZEN SIGNATURES)
3. Subagent 3: Functional Logic Implementer (`/implement`) ──► Phase 3 GREEN

---

## 4. Acceptance Criteria (Decides Done)
- [x] Exports surviving paths, keystone hubs, and dimensions into a clean JSON-serializable template.
- [x] Measures candidate matrix congruence against expected path sums returning score $[0.0, 1.0]$.
- [x] Throws `MatrixDimensionError` if candidate matrix dimensions do not match template dimensions.
- [x] Returns deep-frozen `TemplateMatchResult` and `WorkingPatternTemplate`.
- [x] Strict type safety: zero `: any`, zero `@ts-ignore`, 100% test pass via `bun test geometry/src/pattern-engine/negative-sieve/pattern-template-matcher/pattern-template-matcher.test.ts`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: Working Pattern Template Matcher Quad
Deliver the complete Function-as-a-Component (FaaC) quad under `geometry/src/pattern-engine/negative-sieve/pattern-template-matcher/`.
- **Focused Context (Agent Reads ONLY These Files)**:
  1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs)
  2. `geometry/RULES.md` (Coordinate rules and geometric template definitions)
  3. `geometry/src/core/grid/grid.types.ts` (`Coordinate`)
  4. `geometry/src/pattern-engine/negative-sieve/elimination-sieve/elimination-sieve.types.ts` (`LemmaCard`)
  5. `geometry/src/pattern-engine/negative-sieve/keystone-junction-detector/keystone-junction-detector.types.ts` (`KeystoneJunction`)
- **Files to Modify / Create**:
  - `geometry/src/pattern-engine/negative-sieve/pattern-template-matcher/pattern-template-matcher.types.ts`
  - `geometry/src/pattern-engine/negative-sieve/pattern-template-matcher/pattern-template-matcher.test.ts`
  - `geometry/src/pattern-engine/negative-sieve/pattern-template-matcher/pattern-template-matcher.ts`
  - `geometry/src/pattern-engine/negative-sieve/pattern-template-matcher/index.ts`

#### 🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: /bdd-specification)
- Author `pattern-template-matcher.test.ts` specifying:
  - Template export structure.
  - JSON serialization round-trip.
  - Perfect congruence score (1.0).
  - Partial congruence score.
  - Dimension mismatch error.
- Verify `bun test geometry/src/pattern-engine/negative-sieve/pattern-template-matcher/pattern-template-matcher.test.ts` fails predictably (RED).

#### 📐 Phase 2: Curry-Howard Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: /curry-howard)
- Author `pattern-template-matcher.types.ts` defining template and match result types.
- Author `pattern-template-matcher.ts` skeleton with typed function stubs satisfying The Documentation Law.
- Author `index.ts` re-exporting functions and types.
- Verify `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0 (FROZEN).

#### 🟢 Phase 3: Logic Implementation (Subagent 3: Logic Implementer ──► Skill: /implement)
- Implement template serialization and matrix congruence validation.
- Drive all tests in `pattern-template-matcher.test.ts` to GREEN.

#### 🏁 Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/pattern-engine/negative-sieve/pattern-template-matcher/pattern-template-matcher.test.ts`
- **Expected Exit Code**: `0`
