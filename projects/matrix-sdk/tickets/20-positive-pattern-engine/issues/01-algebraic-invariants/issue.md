# Issue 01: [Positive Pattern Engine] Red-Green Cycle: Algebraic Invariants & Tri-Matrix Pole Verifier Quad

## Parent
- Ticket: `../../ticket.md`
- Linear Cycle Issue: [TB-110]

---

## 1. Outcome & User Value (Survives-Without-You)
In the Geometric Matrix Cipher, genuine solutions satisfy rigorous numerical conservation laws: Grand Total sum $3916$, four corners sum $1690$, and anti-diagonal sum $92$, alongside concentric outer wall / inner sanctuary partitions. Operating at Step 44 of the 50-step deciphering lifecycle, this issue delivers `verifyAlgebraicInvariants` under `geometry/src/pattern-engine/positive-engine/algebraic-invariants/` providing deterministic verification of these foundational algebraic laws.

---

## 2. Blocked By
None (Core algebraic foundation of Phase 20)

---

## 3. The 3-Subagent Phased Handoff Architecture
Every Tracer Bullet below is executed across 3 distinct subagents in strict chronological sequence:
1. Subagent 1: BDD Test Architect (`/bdd-specification`) ──► Phase 1 RED
2. Subagent 2: Curry-Howard Type Architect (`/curry-howard`) ──► Phase 2 Skeletons (FROZEN SIGNATURES)
3. Subagent 3: Functional Logic Implementer (`/implement`) ──► Phase 3 GREEN

---

## 4. Acceptance Criteria (Decides Done)
- [x] Computes Grand Total ($S = \mathbf{1}^T M \mathbf{1}$) and verifies against $3916$.
- [x] Computes Four Corners sum and verifies against $1690$.
- [x] Computes Anti-Diagonal trace and verifies against $92$.
- [x] Evaluates concentric shell decomposition (outer wall vs inner sanctuary).
- [x] Computes modular determinant modulo 22 using safe ring arithmetic.
- [x] Strict type safety: zero `: any`, zero `@ts-ignore`, 100% test pass via `bun test geometry/src/pattern-engine/positive-engine/algebraic-invariants/algebraic-invariants.test.ts`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: Algebraic Invariants Quad
Deliver the complete Function-as-a-Component (FaaC) quad under `geometry/src/pattern-engine/positive-engine/algebraic-invariants/`.
- **Focused Context (Agent Reads ONLY These Files)**:
  1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs)
  2. `geometry/RULES.md` (Authoritative mathematical invariants: 3916, 1690, 92)
  3. `geometry/NUMERICAL_PATTERNS_AND_SYMMETRIES.md` (Algebraic invariants analysis)
  4. `geometry/src/core/grid/grid.types.ts` (`GridData`)
- **Files to Modify / Create**:
  - `geometry/src/pattern-engine/positive-engine/algebraic-invariants/algebraic-invariants.types.ts`
  - `geometry/src/pattern-engine/positive-engine/algebraic-invariants/algebraic-invariants.test.ts`
  - `geometry/src/pattern-engine/positive-engine/algebraic-invariants/algebraic-invariants.ts`
  - `geometry/src/pattern-engine/positive-engine/algebraic-invariants/index.ts`

#### 🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: /bdd-specification)
- Author `algebraic-invariants.test.ts` specifying:
  - Canonical matrix verification (3916, 1690, 92).
  - Rejection flags on non-conserved values.
  - Outer wall vs inner sanctuary partition.
  - Pole rotation congruence.
  - Determinant modulo 22.
- Verify `bun test geometry/src/pattern-engine/positive-engine/algebraic-invariants/algebraic-invariants.test.ts` fails predictably (RED).

#### 📐 Phase 2: Curry-Howard Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: /curry-howard)
- Author `algebraic-invariants.types.ts` defining report interface and function signature.
- Author `algebraic-invariants.ts` skeleton with typed function stub satisfying The Documentation Law.
- Author `index.ts` re-exporting function and types.
- Verify `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0 (FROZEN).

#### 🟢 Phase 3: Logic Implementation (Subagent 3: Logic Implementer ──► Skill: /implement)
- Implement pure arithmetic calculators and boolean flags.
- Deeply freeze report object.
- Drive all tests in `algebraic-invariants.test.ts` to GREEN.

#### 🏁 Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/pattern-engine/positive-engine/algebraic-invariants/algebraic-invariants.test.ts`
- **Expected Exit Code**: `0`
