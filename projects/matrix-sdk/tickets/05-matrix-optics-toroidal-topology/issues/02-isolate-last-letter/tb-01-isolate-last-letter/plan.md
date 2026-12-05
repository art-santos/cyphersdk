# Stage Execution Plan: TB-17 `isolateLastLetter` Optics Quad (Sofei Tevot)

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/core/optics/isolate-last-letter/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Implement the `isolateLastLetter` Function-as-a-Component quad under `geometry/src/core/optics/isolate-last-letter/`.

In the `@geometry/matrix-sdk` architecture, `isolateLastLetter` performs telestic projections (*Sofei Tevot*) corresponding to **Step 12 (Matrix Optics & Topology)** of the **50-step deciphering lifecycle**, extracting the terminal element ($L_i - 1$) across variable-length word rows to decode concealed final acrostics and boundary symmetries.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery context, types, and mathematical formulas).
2. `geometry/tsconfig.json` (TypeScript compilation settings).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/core/optics/isolate-last-letter/isolate-last-letter.test.ts`
- **Action Requirements:**
  Author an outside-in BDD test suite asserting telestic isolation across 6 distinct scenarios:
  1. **Ragged Numerical Matrix:**
     - Given `[[2, 20, 1], [1, 12, 5, 10, 13]]`.
     - When `isolateLastLetter` is called.
     - Then it returns `[1, 13]`.
  2. **Ragged String Matrix:**
     - Given `[["ב", "ר", "א"], ["א", "ל", "ה", "י", "ם"]]`.
     - When `isolateLastLetter` is called.
     - Then it returns `["א", "ם"]`.
  3. **Empty Rows with `skipEmptyRows: true`:**
     - Given `[[1, 2], [], [3, 4, 5]]`.
     - When called with `{ skipEmptyRows: true }`.
     - Then empty rows are skipped, yielding `[2, 5]`.
  4. **Empty Matrix Input:**
     - Given `[]`, returns `[]`.
  5. **Deep Immutability & Defensive Copying:**
     - Modifying input arrays post-call does not affect the returned result, and the output is frozen (`Object.isFrozen`).
  6. **Safe Modulo Ring Z/22Z Verification:**
     - Assert character residues adhere to `((n % 22) + 22) % 22`.
- **Verification:** Execute `bun test geometry/src/core/optics/isolate-last-letter/isolate-last-letter.test.ts`. Confirm predictable RED failure exit code `1`.

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/core/optics/isolate-last-letter/isolate-last-letter.types.ts`
  - `geometry/src/core/optics/isolate-last-letter/isolate-last-letter.ts`
  - `geometry/src/core/optics/isolate-last-letter/index.ts`
- **Action Requirements:**
  1. **Types (`isolate-last-letter.types.ts`):**
     - Formalize `IsolateLetterOptions` and generic `IsolateLastLetterFn` with strict `readonly`.
     - Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`isolate-last-letter.ts`):**
     - Implement generic function stub returning empty array or throwing typed error.
     - Satisfy the **Documentation Law**: Add comprehensive TSDoc comments detailing telestic projection formulas, complexity ($O(m)$), and runnable `@example` blocks.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` in the function stub.
  3. **Barrel Export (`index.ts`):**
     - Cleanly re-export `isolateLastLetter` and associated types.
  4. **Compile-Time Proof Gate:**
     - Execute `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (FROZEN SIGNATURES).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/core/optics/isolate-last-letter/isolate-last-letter.ts`
- **Action Requirements:**
  1. Implement pure projection logic:
     - Iterate through rows and extract `row[row.length - 1]`.
     - Filter empty rows when `skipEmptyRows: true`.
     - Freeze returned array with `Object.freeze()`.
  2. Maintain strict fidelity to frozen type signatures.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`, `/auto-loop-engineer`
- **Action Requirements:**
  1. Run `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  2. Run `bun test geometry/src/core/optics/isolate-last-letter/isolate-last-letter.test.ts` (Assert 100% green).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:**
  ```bash
  bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/core/optics/isolate-last-letter/isolate-last-letter.test.ts
  ```
- **Expected Exit Code:** `0`
- **Output Assertion:** All 6 BDD scenarios pass green with zero errors and clean TypeScript compilation.
