# Stage Execution Plan: TB-110 Algebraic Invariants & Tri-Matrix Pole Verifier Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/pattern-engine/positive-engine/algebraic-invariants/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the `verifyAlgebraicInvariants` Function-as-a-Component (FaaC) quad under `geometry/src/pattern-engine/positive-engine/algebraic-invariants/`.

In the `@geometry/matrix-sdk` architecture, this component operates at Step 44 of the 50-step deciphering lifecycle. It verifies core numerical conservation laws on candidate deciphered matrices: the invariant grand total sum ($3916$), four corners sum ($1690$), anti-diagonal trace ($92$), the Tri-Matrix Pole Rotation Theorem under Dihedral $D_4$ actions, concentric temple shell partitions, and modular determinant reduction modulo 22.

The implementation must deliver exceptional Developer Experience (DevEx):
- Comprehensive inspection report detailing all algebraic metrics.
- Exact boolean flags for invariant conservation (`isGrandTotalConserved`, `isFourCornersConserved`, etc.).
- Concentric partition calculation (outer perimeter vs inner sanctuary).
- Deep immutability of returned report (`Object.freeze`).
- Strict compliance with The Documentation Law on every method and property.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. `geometry/RULES.md` (Authoritative mathematical invariants: 3916, 1690, 92).
3. `geometry/NUMERICAL_PATTERNS_AND_SYMMETRIES.md` (Algebraic patterns and pole rotations).
4. `geometry/src/core/grid/grid.types.ts` (`GridData`).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/pattern-engine/positive-engine/algebraic-invariants/algebraic-invariants.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in BDD test suite asserting the complete contract across 6 distinct scenarios:
  1. **Canonical Matrix Invariant Verification:**
     - **Given** a canonical $4 \times 4$ decrypted matrix with grand total $3916$, four corners $1690$, and anti-diagonal $92$, **when** `verifyAlgebraicInvariants` executes, **then** assert `isGrandTotalConserved === true`, `isFourCornersConserved === true`, and `isAntiDiagonalConserved === true`.
  2. **Failed Conservation Flags:**
     - **Given** a perturbed matrix with grand total $3915$, **when** verified, **then** assert `isGrandTotalConserved === false`.
  3. **Concentric Temple Shell Partition:**
     - **Given** a $4 \times 4$ matrix, **when** shell partitions are calculated, **then** assert `outerWallSum` correctly sums the 12 perimeter cells and `innerSanctuarySum` sums the central 4 cells with $S = \text{outer} + \text{inner}$.
  4. **Tri-Matrix Pole Rotation Theorem:**
     - **Given** a matrix undergoing successive 90° planar rotations, **when** evaluated, **then** assert pole values cycle consistently along invariant orbits.
  5. **Modular Determinant:**
     - **Given** an integer matrix, **when** computing its determinant mod 22 using safe modular reduction, **then** assert the determinant is in the valid residue class $[0 \dots 21]$.
  6. **Report Immutability:**
     - **Given** the generated algebraic invariants report, **when** inspected, **then** assert the returned report object is deep-frozen via `Object.isFrozen`.
- **Verification:** Execute `bun test geometry/src/pattern-engine/positive-engine/algebraic-invariants/algebraic-invariants.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/pattern-engine/positive-engine/algebraic-invariants/algebraic-invariants.types.ts`
  - `geometry/src/pattern-engine/positive-engine/algebraic-invariants/algebraic-invariants.ts`
  - `geometry/src/pattern-engine/positive-engine/algebraic-invariants/index.ts`
- **Action Requirements:**
  1. **Types (`algebraic-invariants.types.ts`):**
     - Formalize `AlgebraicInvariantsReport` and `VerifyAlgebraicInvariantsFn`.
     - Strict `readonly` modifiers on all properties. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`algebraic-invariants.ts`):**
     - Scaffold function `verifyAlgebraicInvariants(matrix: GridData): AlgebraicInvariantsReport`.
     - Satisfy **The Documentation Law**: Add comprehensive TSDoc comments explaining the 3916 invariant, 1690 corners, 92 anti-diagonal, concentric shell formulas, complexity $O(N^2)$, and runnable `@example` blocks.
     - Stub with `Effect.die("Curry-Howard stub")` or throwing errors.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` in function body.
  3. **Barrel Export (`index.ts`):**
     - Re-export function and all associated types.
  4. **Compile-Time Proof Gate:**
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/pattern-engine/positive-engine/algebraic-invariants/algebraic-invariants.ts`
- **Action Requirements:**
  1. Calculate grand total, main diagonal trace, anti-diagonal trace, and four corners sum.
  2. Evaluate boolean conservation flags against 3916, 1690, 92.
  3. Partition outer perimeter (12 cells) and inner sanctuary (4 cells for $4 \times 4$).
  4. Compute determinant mod 22.
  5. Deeply freeze the report object.
  6. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. `bun test geometry/src/pattern-engine/positive-engine/algebraic-invariants/algebraic-invariants.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/pattern-engine/positive-engine/algebraic-invariants/algebraic-invariants.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** Clean TypeScript compilation with zero errors and all 6 BDD test scenarios passing green.
