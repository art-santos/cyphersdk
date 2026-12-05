# Issue 02: [Positive Pattern Engine] Red-Green Cycle: Number Theoretic Harmonies Quad

## Parent
- Ticket: `../../ticket.md`
- Linear Cycle Issue: [TB-111]

---

## 1. Outcome & User Value (Survives-Without-You)
Deciphered matrix sums and constants exhibit profound number-theoretic harmonies including triangular numbers ($T_{88} = 3916$), Fibonacci factorizations ($44 \times F_{11} = 3916$), and Sophie Germain prime pairings ($2459 \to 4919$). Operating at Step 44 of the 50-step deciphering lifecycle, this issue delivers `analyzeNumberTheoreticHarmonies` under `geometry/src/pattern-engine/positive-engine/number-theoretic-harmonies/` to automatically verify these arithmetic symmetries.

---

## 2. Blocked By
- Issue 01: Algebraic Invariants Quad (`../01-algebraic-invariants/issue.md`)

---

## 3. The 3-Subagent Phased Handoff Architecture
Every Tracer Bullet below is executed across 3 distinct subagents in strict chronological sequence:
1. Subagent 1: BDD Test Architect (`/bdd-specification`) ──► Phase 1 RED
2. Subagent 2: Curry-Howard Type Architect (`/curry-howard`) ──► Phase 2 Skeletons (FROZEN SIGNATURES)
3. Subagent 3: Functional Logic Implementer (`/implement`) ──► Phase 3 GREEN

---

## 4. Acceptance Criteria (Decides Done)
- [x] Verifies $T_{88} = 3916$ as an exact triangular number.
- [x] Decomposes $3916 = 44 \times 89$ where $89 = F_{11}$.
- [x] Calculates digital root modulo 9 correctly.
- [x] Detects Sophie Germain primes and pairs.
- [x] Strict type safety: zero `: any`, zero `@ts-ignore`, 100% test pass via `bun test geometry/src/pattern-engine/positive-engine/number-theoretic-harmonies/number-theoretic-harmonies.test.ts`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: Number Theoretic Harmonies Quad
Deliver the complete Function-as-a-Component (FaaC) quad under `geometry/src/pattern-engine/positive-engine/number-theoretic-harmonies/`.
- **Focused Context (Agent Reads ONLY These Files)**:
  1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs)
  2. `geometry/RULES.md` (Mathematical and number-theoretic invariants)
  3. `geometry/NUMERICAL_PATTERNS_AND_SYMMETRIES.md` (Harmonic proofs)
- **Files to Modify / Create**:
  - `geometry/src/pattern-engine/positive-engine/number-theoretic-harmonies/number-theoretic-harmonies.types.ts`
  - `geometry/src/pattern-engine/positive-engine/number-theoretic-harmonies/number-theoretic-harmonies.test.ts`
  - `geometry/src/pattern-engine/positive-engine/number-theoretic-harmonies/number-theoretic-harmonies.ts`
  - `geometry/src/pattern-engine/positive-engine/number-theoretic-harmonies/index.ts`

#### 🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: /bdd-specification)
- Author `number-theoretic-harmonies.test.ts` specifying:
  - 3916 triangular number verification ($T_{88}$).
  - Non-triangular number rejection.
  - Fibonacci $F_{11} \times 44$ factor detection.
  - Digital root calculation.
  - Sophie Germain prime detection.
- Verify `bun test geometry/src/pattern-engine/positive-engine/number-theoretic-harmonies/number-theoretic-harmonies.test.ts` fails predictably (RED).

#### 📐 Phase 2: Curry-Howard Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: /curry-howard)
- Author `number-theoretic-harmonies.types.ts` defining report interface and function signature.
- Author `number-theoretic-harmonies.ts` skeleton with typed function stub satisfying The Documentation Law.
- Author `index.ts` re-exporting function and types.
- Verify `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0 (FROZEN).

#### 🟢 Phase 3: Logic Implementation (Subagent 3: Logic Implementer ──► Skill: /implement)
- Implement quadratic triangular root check, Fibonacci decomposition, and primality tester.
- Drive all tests in `number-theoretic-harmonies.test.ts` to GREEN.

#### 🏁 Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/pattern-engine/positive-engine/number-theoretic-harmonies/number-theoretic-harmonies.test.ts`
- **Expected Exit Code**: `0`
