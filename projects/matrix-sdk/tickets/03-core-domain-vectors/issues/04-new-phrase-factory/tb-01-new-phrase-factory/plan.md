# Stage Execution Plan: TB-10 `cyphersdk.newPhrase` Factory Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/core/new-phrase-factory/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Implement the canonical `newPhrase` text ingestion factory quad under `geometry/src/core/new-phrase-factory/`.

In the `@geometry/matrix-sdk` architecture, `newPhrase` serves as the primary entry point (Step 1) of the **50-step deciphering lifecycle**, converting arbitrary textual inputs into strongly-typed `Phrase` entities containing validated 2D numerical word matrices.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery contracts, types, and parsing rules).
2. `geometry/src/core/phrase/phrase.types.ts` (Target `Phrase` interface).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/core/new-phrase-factory/new-phrase-factory.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in BDD test suite asserting the parsing contract across 7 distinct scenarios:
  1. **Standard Hebrew Tokenization:**
     - Given `"בראשית ברא"`.
     - When parsed with default options.
     - Then it returns a `Phrase` with `wordCount === 2` and numerical rows matching Hebrew letter ordinals `1..22`.
  2. **Niqqud Stripping:**
     - Given pointed text `"בְּרֵאשִׁית"`.
     - When parsed with default `{ stripNiqqud: true }`.
     - Then vowels and cantillation marks `[\u0591-\u05C7]` are stripped before ordinal conversion.
  3. **Sofit Normalization:**
     - Given final letters `"מלך שלם"`.
     - When parsed with `{ normalizeSofit: true }`.
     - Then final forms (`ך`, `ם`) are mapped to canonical base ordinals (`כ`, `מ`).
  4. **Multi-Alphabet Modes (Latin & Greek):**
     - Given `"HELLO"` with `{ mode: "latin" }`, assert Latin ordinals `1..26`.
     - Given `"ΑΒΓ"` with `{ mode: "greek" }`, assert Greek ordinals.
  5. **Whitespace Handling & Empty Inputs:**
     - Consecutive spaces and leading/trailing whitespace are collapsed cleanly.
     - Empty string `""` returns a `Phrase` with `isEmpty === true`.
  6. **Safe Modulo Ring Z/22Z Verification:**
     - Assert character indices adhere to `((n % 22) + 22) % 22`.
  7. **Immutability of Result:**
     - Returned `Phrase` matrix is deeply frozen against mutation.
- **Verification:** Execute `bun test geometry/src/core/new-phrase-factory/new-phrase-factory.test.ts`. Confirm predictable RED failure exit code `1`.

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/core/new-phrase-factory/new-phrase-factory.types.ts`
  - `geometry/src/core/new-phrase-factory/new-phrase-factory.ts`
  - `geometry/src/core/new-phrase-factory/index.ts`
- **Action Requirements:**
  1. **Types (`new-phrase-factory.types.ts`):**
     - Formalize `AlphabetMode`, `NewPhraseOptions`, and `NewPhraseFn` with strict `readonly`.
     - Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`new-phrase-factory.ts`):**
     - Implement `newPhrase` function stub returning `Effect.die("Curry-Howard stub")` or throwing typed error.
     - Satisfy the **Documentation Law**: Add comprehensive TSDoc comments on `newPhrase` detailing unicode sanitization, complexity ($O(N)$), and runnable `@example` blocks.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` in the function stub.
  3. **Barrel Export (`index.ts`):**
     - Cleanly re-export `newPhrase` and all associated types.
  4. **Compile-Time Proof Gate:**
     - Execute `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (FROZEN SIGNATURES).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/core/new-phrase-factory/new-phrase-factory.ts`
- **Action Requirements:**
  1. Implement all parsing logic:
     - Regex niqqud elimination: `text.replace(/[\u0591-\u05C7]/g, "")`.
     - Sofit mapping when configured: `ך -> כ`, `ם -> מ`, `ן -> נ`, `ף -> פ`, `ץ -> צ`.
     - Whitespace tokenization: `text.trim().split(/\s+/)`.
     - Ordinal mapping for Hebrew (1..22), Latin (1..26), Greek (1..24).
     - Construct and return `new Phrase(cleanText, matrix)`.
  2. Preserve frozen type signatures without modification.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`, `/auto-loop-engineer`
- **Action Requirements:**
  1. Run `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  2. Run `bun test geometry/src/core/new-phrase-factory/new-phrase-factory.test.ts` (Assert 100% green).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:**
  ```bash
  bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/core/new-phrase-factory/new-phrase-factory.test.ts
  ```
- **Expected Exit Code:** `0`
- **Output Assertion:** All 7 BDD scenarios pass green with zero errors and clean TypeScript compilation.
