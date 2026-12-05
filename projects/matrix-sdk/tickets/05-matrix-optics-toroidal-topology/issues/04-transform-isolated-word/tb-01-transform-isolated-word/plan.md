# Stage Execution Plan: TB-19 `transformIsolatedWord` Optics Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/core/optics/transform-isolated-word/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Implement the `transformIsolatedWord` Function-as-a-Component quad under `geometry/src/core/optics/transform-isolated-word/`.

In the `@geometry/matrix-sdk` architecture, `transformIsolatedWord` acts as a pure functional optic lens corresponding to **Step 14 (Matrix Optics & Topology)** of the **50-step deciphering lifecycle**, updating a targeted row vector without mutating adjacent rows or the original matrix.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery context, types, and mathematical lens formulas).
2. `geometry/tsconfig.json` (TypeScript compilation settings).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/core/optics/transform-isolated-word/transform-isolated-word.test.ts`
- **Action Requirements:**
  Author an outside-in BDD test suite asserting lens behavior across 6 distinct scenarios:
  1. **Single Row Transformation:**
     - Given a 3-row matrix.
     - When `transformIsolatedWord` updates row 1 with a shift function.
     - Then row 1 is transformed, while row 0 and row 2 remain strictly identical.
  2. **Negative Index Resolution:**
     - Given a 2-row matrix and `rowIndex: -1`.
     - When `transformIsolatedWord` is called.
     - Then the terminal row (row 1) is updated.
  3. **Out-of-Bounds Index Handling:**
     - Given `rowIndex: 99`, returns an identical copy without throwing.
  4. **Deep Immutability & Structural Sharing:**
     - The input matrix is never mutated. The output matrix is deeply frozen (`Object.isFrozen`).
  5. **String and Numeric Generics:**
     - Assert function works uniformly over `number[][]` and `string[][]`.
  6. **Safe Modulo Ring Z/22Z Verification:**
     - Assert character residues adhere to `((n % 22) + 22) % 22`.
- **Verification:** Execute `bun test geometry/src/core/optics/transform-isolated-word/transform-isolated-word.test.ts`. Confirm predictable RED failure exit code `1`.

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/core/optics/transform-isolated-word/transform-isolated-word.types.ts`
  - `geometry/src/core/optics/transform-isolated-word/transform-isolated-word.ts`
  - `geometry/src/core/optics/transform-isolated-word/index.ts`
- **Action Requirements:**
  1. **Types (`transform-isolated-word.types.ts`):**
     - Formalize `WordTransformFn` and generic `TransformIsolatedWordFn` with strict `readonly`.
     - Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`transform-isolated-word.ts`):**
     - Implement generic function stub returning empty array or throwing typed error.
     - Satisfy the **Documentation Law**: Add comprehensive TSDoc comments detailing functional lens mathematics, complexity ($O(m + L_k)$), and runnable `@example` blocks.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` in the function stub.
  3. **Barrel Export (`index.ts`):**
     - Cleanly re-export `transformIsolatedWord` and associated types.
  4. **Compile-Time Proof Gate:**
     - Execute `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (FROZEN SIGNATURES).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/core/optics/transform-isolated-word/transform-isolated-word.ts`
- **Action Requirements:**
  1. Implement lens transformation:
     - Normalize negative index: `const target = rowIndex < 0 ? matrix.length + rowIndex : rowIndex`.
     - Map over rows: if index matches target, return `Object.freeze(transformFn(row))`; else return existing `row`.
     - Freeze outer matrix with `Object.freeze()`.
  2. Maintain strict fidelity to frozen type signatures.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`, `/auto-loop-engineer`
- **Action Requirements:**
  1. Run `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  2. Run `bun test geometry/src/core/optics/transform-isolated-word/transform-isolated-word.test.ts` (Assert 100% green).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:**
  ```bash
  bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/core/optics/transform-isolated-word/transform-isolated-word.test.ts
  ```
- **Expected Exit Code:** `0`
- **Output Assertion:** All 6 BDD scenarios pass green with zero errors and clean TypeScript compilation.
