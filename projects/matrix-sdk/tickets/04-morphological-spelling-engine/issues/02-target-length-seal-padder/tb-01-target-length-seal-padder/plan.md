# Stage Execution Plan: TB-13 Target Length Seal Padder Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/linguistics/target-length-seal-padder/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Implement the `padWordToTargetLength` Function-as-a-Component quad under `geometry/src/linguistics/target-length-seal-padder/`.

In the `@geometry/matrix-sdk` architecture, this component executes **Step 8 (Linguistic Morphology)** of the **50-step deciphering lifecycle**, selecting natural morphological spelling variants that exactly match a requested grid dimension $n$, enabling clean seal placement in magic squares without artificial null characters.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery context, types, and mathematical formulas).
2. `geometry/src/linguistics/spelling-variant-expansion/index.ts` (Pre-existing `generateSpellingVariants` engine).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/linguistics/target-length-seal-padder/target-length-seal-padder.test.ts`
- **Action Requirements:**
  Author an outside-in BDD test suite asserting target length filtering across 6 distinct scenarios:
  1. **Exact Expansion to Larger Dimension:**
     - Given word `"דוד"` (length 3) and target length 4.
     - When `padWordToTargetLength` is called.
     - Then it returns `["דויד"]`.
  2. **Exact Contraction to Smaller Dimension:**
     - Given word `"קדוש"` (length 4) and target length 3.
     - When `padWordToTargetLength` is called.
     - Then it returns `["קדש"]`.
  3. **Identity Match:**
     - Given word `"שלום"` (length 4) and target length 4.
     - When `padWordToTargetLength` is called.
     - Then it includes `"שלום"`.
  4. **Impossible Dimension Handling:**
     - Given word `"דוד"` and target length 10 with `{ allowFallback: false }`.
     - When `padWordToTargetLength` is called.
     - Then it returns empty array `[]`.
  5. **Deduplication and Immutability:**
     - Assert returned candidates are unique and frozen (`Object.isFrozen`).
  6. **Safe Modulo Ring Z/22Z Verification:**
     - Assert character residues adhere to `((n % 22) + 22) % 22`.
- **Verification:** Execute `bun test geometry/src/linguistics/target-length-seal-padder/target-length-seal-padder.test.ts`. Confirm predictable RED failure exit code `1`.

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/linguistics/target-length-seal-padder/target-length-seal-padder.types.ts`
  - `geometry/src/linguistics/target-length-seal-padder/target-length-seal-padder.ts`
  - `geometry/src/linguistics/target-length-seal-padder/index.ts`
- **Action Requirements:**
  1. **Types (`target-length-seal-padder.types.ts`):**
     - Formalize `TargetPadderOptions` and `PadWordToTargetLengthFn` with strict `readonly`.
     - Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`target-length-seal-padder.ts`):**
     - Implement function stub returning empty array or throwing typed error.
     - Satisfy the **Documentation Law**: Add comprehensive TSDoc comments detailing mathematical seal set $C_n(w)$, complexity ($O(|V|)$), and runnable `@example` blocks.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` in the function stub.
  3. **Barrel Export (`index.ts`):**
     - Cleanly re-export `padWordToTargetLength` and associated types.
  4. **Compile-Time Proof Gate:**
     - Execute `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (FROZEN SIGNATURES).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/linguistics/target-length-seal-padder/target-length-seal-padder.ts`
- **Action Requirements:**
  1. Implement filtering logic:
     - Invoke `generateSpellingVariants(word, options)`.
     - Filter candidates strictly with `v.length === targetLength`.
     - Freeze returned array with `Object.freeze()`.
  2. Maintain strict fidelity to frozen type signatures.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`, `/auto-loop-engineer`
- **Action Requirements:**
  1. Run `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  2. Run `bun test geometry/src/linguistics/target-length-seal-padder/target-length-seal-padder.test.ts` (Assert 100% green).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:**
  ```bash
  bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/linguistics/target-length-seal-padder/target-length-seal-padder.test.ts
  ```
- **Expected Exit Code:** `0`
- **Output Assertion:** All 6 BDD scenarios pass green with zero errors and clean TypeScript compilation.
