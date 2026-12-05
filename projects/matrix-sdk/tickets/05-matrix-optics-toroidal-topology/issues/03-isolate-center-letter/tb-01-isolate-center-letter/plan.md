# Stage Execution Plan: TB-18 `isolateCenterLetter` Optics Quad (Toch Tevot)

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/core/optics/isolate-center-letter/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Implement the `isolateCenterLetter` Function-as-a-Component quad under `geometry/src/core/optics/isolate-center-letter/`.

In the `@geometry/matrix-sdk` architecture, `isolateCenterLetter` performs medial projections (*Toch Tevot*) corresponding to **Step 13 (Matrix Optics & Topology)** of the **50-step deciphering lifecycle**, extracting the central element ($\lfloor L_i / 2 \rfloor$ or $\lfloor (L_i - 1) / 2 \rfloor$) across variable-length rows to decode internal kernels and concentric symmetries.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery context, types, and mathematical formulas).
2. `geometry/tsconfig.json` (TypeScript compilation settings).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/core/optics/isolate-center-letter/isolate-center-letter.test.ts`
- **Action Requirements:**
  Author an outside-in BDD test suite asserting medial kernel isolation across 6 distinct scenarios:
  1. **Odd Length Rows:**
     - Given row of length 3 `[1, 13, 20]`, assert center is index 1 (`13`).
     - Given row of length 5 `[1, 2, 3, 4, 5]`, assert center is index 2 (`3`).
  2. **Even Length Rows (Upper vs Lower Median):**
     - Given row of length 4 `[10, 20, 30, 40]`.
     - With default options (upper median), assert center is index 2 (`30`).
     - With `{ lowerMedian: true }`, assert center is index 1 (`20`).
  3. **Single Element Rows:**
     - Given row of length 1 `[42]`, assert center is `42`.
  4. **Empty Rows & Matrices:**
     - Given `[]`, returns `[]`.
     - Given `[[1, 2], [], [3, 4]]` with `{ skipEmptyRows: true }`, returns `[2, 4]`.
  5. **Deep Immutability & Defensive Copying:**
     - Output is deeply frozen (`Object.isFrozen`) and isolated from input array modifications.
  6. **Safe Modulo Ring Z/22Z Verification:**
     - Assert character residues adhere to `((n % 22) + 22) % 22`.
- **Verification:** Execute `bun test geometry/src/core/optics/isolate-center-letter/isolate-center-letter.test.ts`. Confirm predictable RED failure exit code `1`.

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/core/optics/isolate-center-letter/isolate-center-letter.types.ts`
  - `geometry/src/core/optics/isolate-center-letter/isolate-center-letter.ts`
  - `geometry/src/core/optics/isolate-center-letter/index.ts`
- **Action Requirements:**
  1. **Types (`isolate-center-letter.types.ts`):**
     - Formalize `CenterLetterOptions` and generic `IsolateCenterLetterFn` with strict `readonly`.
     - Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`isolate-center-letter.ts`):**
     - Implement generic function stub returning empty array or throwing typed error.
     - Satisfy the **Documentation Law**: Add comprehensive TSDoc comments detailing medial kernel projection formulas, complexity ($O(m)$), and runnable `@example` blocks.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` in the function stub.
  3. **Barrel Export (`index.ts`):**
     - Cleanly re-export `isolateCenterLetter` and associated types.
  4. **Compile-Time Proof Gate:**
     - Execute `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (FROZEN SIGNATURES).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/core/optics/isolate-center-letter/isolate-center-letter.ts`
- **Action Requirements:**
  1. Implement pure medial projection logic:
     - For each row, calculate $c_i = \text{lowerMedian} \ ? \ \lfloor (L_i - 1) / 2 \rfloor : \lfloor L_i / 2 \rfloor$.
     - Extract `row[c_i]`, skipping empty rows when `skipEmptyRows: true`.
     - Freeze returned array with `Object.freeze()`.
  2. Maintain strict fidelity to frozen type signatures.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`, `/auto-loop-engineer`
- **Action Requirements:**
  1. Run `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  2. Run `bun test geometry/src/core/optics/isolate-center-letter/isolate-center-letter.test.ts` (Assert 100% green).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:**
  ```bash
  bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/core/optics/isolate-center-letter/isolate-center-letter.test.ts
  ```
- **Expected Exit Code:** `0`
- **Output Assertion:** All 6 BDD scenarios pass green with zero errors and clean TypeScript compilation.
