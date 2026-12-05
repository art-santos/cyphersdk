# Stage Execution Plan: TB-12 Spelling Variant Expansion Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/linguistics/spelling-variant-expansion/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Implement the `generateSpellingVariants` Function-as-a-Component quad under `geometry/src/linguistics/spelling-variant-expansion/`.

In the `@geometry/matrix-sdk` architecture, this engine powers **Steps 6–10 (Linguistic Morphology)** of the **50-step deciphering lifecycle**, generating legitimate historical plene (*Male*) and defective (*Kaser*) forms via matres lectionis insertion and deletion to feed seal padders and geometric matrix alignments.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery context, types, and paleographic rules).
2. `geometry/tsconfig.json` (TypeScript compilation options).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/linguistics/spelling-variant-expansion/spelling-variant-expansion.test.ts`
- **Action Requirements:**
  Author an outside-in BDD test suite asserting variant expansion across 6 distinct scenarios:
  1. **Defective to Plene Expansion (Male):**
     - Given defective word `"דוד"`.
     - When `generateSpellingVariants` is called with `{ expandMale: true }`.
     - Then output includes plene variant `"דויד"`.
  2. **Plene to Defective Reduction (Kaser):**
     - Given plene word `"קדוש"`.
     - When `generateSpellingVariants` is called with `{ reduceKaser: true }`.
     - Then output includes defective variant `"קדש"`.
  3. **Preservation of Original Word:**
     - The input word must always be included in the returned array.
  4. **Deduplication:**
     - Assert that the returned array contains no duplicate strings.
  5. **Max Variants Limit:**
     - Given `{ maxVariants: 2 }`, assert returned array length $\le 2$.
  6. **Safe Modulo Ring Z/22Z Verification:**
     - Assert character residues adhere to `((n % 22) + 22) % 22`.
- **Verification:** Execute `bun test geometry/src/linguistics/spelling-variant-expansion/spelling-variant-expansion.test.ts`. Confirm predictable RED failure exit code `1`.

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/linguistics/spelling-variant-expansion/spelling-variant-expansion.types.ts`
  - `geometry/src/linguistics/spelling-variant-expansion/spelling-variant-expansion.ts`
  - `geometry/src/linguistics/spelling-variant-expansion/index.ts`
- **Action Requirements:**
  1. **Types (`spelling-variant-expansion.types.ts`):**
     - Formalize `SpellingVariantOptions` and `GenerateSpellingVariantsFn` with strict `readonly`.
     - Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`spelling-variant-expansion.ts`):**
     - Implement function stub returning empty array or throwing typed error.
     - Satisfy the **Documentation Law**: Add comprehensive TSDoc comments detailing paleographic vowel rules, combinatorial complexity, and runnable `@example` blocks.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` in the function stub.
  3. **Barrel Export (`index.ts`):**
     - Cleanly re-export `generateSpellingVariants` and associated types.
  4. **Compile-Time Proof Gate:**
     - Execute `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (FROZEN SIGNATURES).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/linguistics/spelling-variant-expansion/spelling-variant-expansion.ts`
- **Action Requirements:**
  1. Implement combinatorial logic:
     - Plene expansion: scan candidate vowel positions and generate insertions of `ו` and `י`.
     - Defective reduction: scan existing `ו` and `י` characters and generate omissions.
     - Collect, deduplicate using `new Set()`, slice to `maxVariants`, and freeze with `Object.freeze()`.
  2. Maintain strict fidelity to frozen type signatures.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`, `/auto-loop-engineer`
- **Action Requirements:**
  1. Run `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  2. Run `bun test geometry/src/linguistics/spelling-variant-expansion/spelling-variant-expansion.test.ts` (Assert 100% green).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:**
  ```bash
  bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/linguistics/spelling-variant-expansion/spelling-variant-expansion.test.ts
  ```
- **Expected Exit Code:** `0`
- **Output Assertion:** All 6 BDD scenarios pass green with zero errors and clean TypeScript compilation.
