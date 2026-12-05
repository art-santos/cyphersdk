# Stage Execution Plan: TB-113 Inversion Pair Central Symmetry Detector Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/pattern-engine/positive-engine/inversion-pair-detector/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the `detectInversionPairs` Function-as-a-Component (FaaC) quad under `geometry/src/pattern-engine/positive-engine/inversion-pair-detector/`.

In the `@geometry/matrix-sdk` architecture, this component operates at Step 45 of the 50-step deciphering lifecycle. It identifies reciprocal geometric paths related by 180° central rotational inversion across a matrix grid and evaluates whether their numerical values or gematria sums balance, computing a global symmetry balance score.

The implementation must deliver exceptional Developer Experience (DevEx):
- Identification of centrally symmetric path pairs on arbitrary rectangular grids.
- Evaluation of numerical sum equivalence and calculation of value delta.
- Symmetry balance score computation ($[0.0, 1.0]$).
- Deep immutability of returned structures (`Object.freeze`).
- Strict compliance with The Documentation Law on every method and property.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. `geometry/RULES.md` (Central rotational inversion rules).
3. `geometry/src/core/grid/grid.types.ts` (`Coordinate`).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/pattern-engine/positive-engine/inversion-pair-detector/inversion-pair-detector.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in BDD test suite asserting the complete contract across 5 distinct scenarios:
  1. **Perfect Inversion Pair:**
     - **Given** two paths mapped symmetrically across the center of a $4 \times 4$ grid with equal values, **when** `detectInversionPairs` is called, **then** assert `pairs.length === 1`, `isValueConserved === true`, and `balanceScore === 1.0`.
  2. **Reversed Direction Matching:**
     - **Given** paths tracing opposite coordinate sequences and option `allowReversedOrder: true`, **when** evaluated, **then** assert reversed direction paths are recognized as valid inversion pairs.
  3. **Unpaired Paths & Partial Score:**
     - **Given** 2 paired paths and 2 unpaired paths, **when** detected, **then** assert `pairs.length === 1`, `unpairedPaths.length === 2`, and `balanceScore === 0.5`.
  4. **Value Difference Calculation:**
     - **Given** paired paths with values $v_1$ and $v_2$, **when** calculating divergence, **then** assert `valueDifference` correctly computes $|v_1 - v_2|$.
  5. **Deep Immutability:**
     - **Given** a detection result, **when** inspected, **then** assert the returned result object, pairs array, and unpaired array are deep-frozen via `Object.isFrozen`.
- **Verification:** Execute `bun test geometry/src/pattern-engine/positive-engine/inversion-pair-detector/inversion-pair-detector.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/pattern-engine/positive-engine/inversion-pair-detector/inversion-pair-detector.types.ts`
  - `geometry/src/pattern-engine/positive-engine/inversion-pair-detector/inversion-pair-detector.ts`
  - `geometry/src/pattern-engine/positive-engine/inversion-pair-detector/index.ts`
- **Action Requirements:**
  1. **Types (`inversion-pair-detector.types.ts`):**
     - Formalize `GeometricPath`, `InversionPairRecord`, `InversionDetectionResult`, and `DetectInversionPairsFn`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`inversion-pair-detector.ts`):**
     - Scaffold function `detectInversionPairs(paths: readonly GeometricPath[], options: InversionDetectorOptions): InversionDetectionResult`.
     - Satisfy **The Documentation Law**: Add comprehensive TSDoc comments explaining central 180° inversion formula, balance score calculation, complexity $O(N^2 \cdot L)$, and runnable `@example` blocks.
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
- **Target File:** `geometry/src/pattern-engine/positive-engine/inversion-pair-detector/inversion-pair-detector.ts`
- **Action Requirements:**
  1. Implement central coordinate inversion check $(R - 1 - r, C - 1 - c)$.
  2. Implement bidirectional path coordinate matching.
  3. Track matched and unmatched paths; compute balance score.
  4. Deeply freeze all output structures.
  5. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. `bun test geometry/src/pattern-engine/positive-engine/inversion-pair-detector/inversion-pair-detector.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/pattern-engine/positive-engine/inversion-pair-detector/inversion-pair-detector.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** Clean TypeScript compilation with zero errors and all 5 BDD test scenarios passing green.
