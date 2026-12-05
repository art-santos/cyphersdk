# Stage Execution Plan: TB-14 Qeri-Ketiv Branching Evaluator Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/linguistics/qeri-ketiv-branching/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Implement the `evaluateQeriKetiv` Function-as-a-Component quad under `geometry/src/linguistics/qeri-ketiv-branching/`.

In the `@geometry/matrix-sdk` architecture, this component powers **Step 9 (Linguistic Morphology)** of the **50-step deciphering lifecycle**, generating alternative textual reading branches from Masoretic scribal written (Ketiv) and spoken (Qeri) variants to feed the branching hypothesis tree and Turing crib dragging engine.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery context, types, and canonical scribal pairs).
2. `geometry/tsconfig.json` (TypeScript compilation settings).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/linguistics/qeri-ketiv-branching/qeri-ketiv-branching.test.ts`
- **Action Requirements:**
  Author an outside-in BDD test suite asserting branching behavior across 6 distinct scenarios:
  1. **Canonical Scribal Pair Substitution:**
     - Given words `["את", "הנער"]` where `"נער"` is a known Ketiv form for `"נערה"`.
     - When `evaluateQeriKetiv` is called.
     - Then it returns two hypotheses: one retaining `"הנער"` and one applying `"הנערה"`.
  2. **Multiple Scribal Variants in Single Verse:**
     - Given words containing two Qeri-Ketiv candidates (e.g. `"הוא"` and `"נער"`).
     - When `evaluateQeriKetiv` is called.
     - Then it generates $2^2 = 4$ distinct branching hypotheses.
  3. **Phrase With Zero Scribal Variants:**
     - Given a phrase with standard vocabulary with no scribal annotations.
     - When `evaluateQeriKetiv` is called.
     - Then it returns exactly 1 hypothesis (the baseline Ketiv branch).
  4. **Max Branches Truncation:**
     - Given `{ maxBranches: 2 }`, assert output length does not exceed 2.
  5. **Custom Dictionary Override:**
     - Given custom mapping `Map([["סוד", "רז"]])`, assert substitution applies.
  6. **Safe Modulo Ring Z/22Z Verification:**
     - Assert character residues adhere to `((n % 22) + 22) % 22`.
- **Verification:** Execute `bun test geometry/src/linguistics/qeri-ketiv-branching/qeri-ketiv-branching.test.ts`. Confirm predictable RED failure exit code `1`.

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/linguistics/qeri-ketiv-branching/qeri-ketiv-branching.types.ts`
  - `geometry/src/linguistics/qeri-ketiv-branching/qeri-ketiv-branching.ts`
  - `geometry/src/linguistics/qeri-ketiv-branching/index.ts`
- **Action Requirements:**
  1. **Types (`qeri-ketiv-branching.types.ts`):**
     - Formalize `QeriKetivSubstitution`, `BranchingHypothesis`, `QeriKetivOptions`, and `EvaluateQeriKetivFn` with strict `readonly`.
     - Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`qeri-ketiv-branching.ts`):**
     - Implement function stub returning empty array or throwing typed error.
     - Satisfy the **Documentation Law**: Add comprehensive TSDoc comments detailing scribal variance algorithms, branching complexity ($O(2^K)$), and runnable `@example` blocks.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` in the function stub.
  3. **Barrel Export (`index.ts`):**
     - Cleanly re-export `evaluateQeriKetiv` and associated types.
  4. **Compile-Time Proof Gate:**
     - Execute `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (FROZEN SIGNATURES).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/linguistics/qeri-ketiv-branching/qeri-ketiv-branching.ts`
- **Action Requirements:**
  1. Implement branching evaluation:
     - Combine built-in Masoretic canonical dictionary with optional `customDictionary`.
     - Identify all word indices matching Ketiv keys.
     - Perform combinatorial expansion across match indices.
     - Construct `BranchingHypothesis` instances with unique `branchId`, substituted word lists, and substitution records.
     - Apply `maxBranches` truncation and freeze all arrays with `Object.freeze()`.
  2. Maintain strict fidelity to frozen type signatures.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`, `/auto-loop-engineer`
- **Action Requirements:**
  1. Run `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  2. Run `bun test geometry/src/linguistics/qeri-ketiv-branching/qeri-ketiv-branching.test.ts` (Assert 100% green).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:**
  ```bash
  bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/linguistics/qeri-ketiv-branching/qeri-ketiv-branching.test.ts
  ```
- **Expected Exit Code:** `0`
- **Output Assertion:** All 6 BDD scenarios pass green with zero errors and clean TypeScript compilation.
