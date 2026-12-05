# Stage Execution Plan: TB-101 Hebrew Phonetic Soundex Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/linguistics/phonetic-soundex/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the `phoneticSoundex` Function-as-a-Component (FaaC) quad under `geometry/src/linguistics/phonetic-soundex/`.

In the `@geometry/matrix-sdk` architecture, this component operates at Step 42 of the 50-step deciphering lifecycle. It maps Hebrew words into 4-character phonetic soundex signatures categorized according to the 5 biological speech articulation organs (Sefer Yetzirah: Gutturals, Palatals, Linguals, Dentals, Labials), enabling phonetic deduplication, scribal error tolerance, and homophonic encryption matching.

The implementation must deliver exceptional Developer Experience (DevEx):
- Deterministic 4-character string output for any Hebrew input word.
- Automatic equivalence between medial and final (sofit) letter forms.
- Consecutive organ code de-duplication and zero padding.
- Companion phonetic distance calculation function (`soundexDistance`).
- Strict compliance with The Documentation Law on every method and property.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. `geometry/RULES.md` (Phonetic classification of Hebrew consonants).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/linguistics/phonetic-soundex/phonetic-soundex.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in BDD test suite asserting the complete contract across 5 distinct scenarios:
  1. **Base Case & Empty Input:**
     - **Given** an empty string `""`, **when** `phoneticSoundex` is evaluated, **then** assert it returns `"0000"`.
     - **Given** a single character `"א"`, **when** evaluated, **then** assert it returns `"G000"`.
  2. **Anatomical Speech Organ Grouping:**
     - **Given** guttural characters ("א", "ה", "ח", "ע"), **when** encoded, **then** assert each maps to organ code `"G"`.
     - **Given** palatal characters ("ג", "י", "כ", "ק"), **when** encoded, **then** assert each maps to organ code `"P"`.
     - **Given** lingual characters ("ד", "ט", "ל", "נ", "ת"), **when** encoded, **then** assert each maps to organ code `"L"`.
     - **Given** dental characters ("ז", "ס", "צ", "ר", "ש"), **when** encoded, **then** assert each maps to organ code `"D"`.
     - **Given** labial characters ("ב", "ו", "מ", "פ"), **when** encoded, **then** assert each maps to organ code `"B"`.
  3. **Sofit Character Invariance:**
     - **Given** regular and sofit letter pairs ("כ"/"ך", "מ"/"ם", "נ"/"ן", "פ"/"ף", "צ"/"ץ"), **when** soundex codes are generated, **then** assert both variants yield identical phonetic codes.
  4. **Adjacent Duplicate Deduplication:**
     - **Given** consecutive letters sharing the same speech organ (e.g. "ד" and "ט", both lingual), **when** soundex is computed, **then** assert the consecutive duplicate organ code is collapsed.
  5. **Length Formatting & Distance:**
     - **Given** any Hebrew word input, **when** `phoneticSoundex` runs, **then** assert the output code is strictly padded or truncated to 4 characters.
     - **Given** phonetically identical words like `"שלום"` and `"שלוו"`, **when** calling `soundexDistance("שלום", "שלוו")`, **then** assert distance is `0`.
- **Verification:** Execute `bun test geometry/src/linguistics/phonetic-soundex/phonetic-soundex.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/linguistics/phonetic-soundex/phonetic-soundex.types.ts`
  - `geometry/src/linguistics/phonetic-soundex/phonetic-soundex.ts`
  - `geometry/src/linguistics/phonetic-soundex/index.ts`
- **Action Requirements:**
  1. **Types (`phonetic-soundex.types.ts`):**
     - Formalize `SpeechOrganCode`, `HebrewOrganMap`, `PhoneticSoundexFn`, and `SoundexDistanceFn`.
     - Strict `readonly` modifiers on all properties and records. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`phonetic-soundex.ts`):**
     - Scaffold functions `phoneticSoundex(word: string): string` and `soundexDistance(a: string, b: string): number`.
     - Satisfy **The Documentation Law**: Add comprehensive TSDoc comments explaining anatomical speech organs, duplicate collapse, complexity $O(L)$, and runnable `@example` blocks.
     - Stub with `Effect.die("Curry-Howard stub")` or typed throw.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` in function bodies.
  3. **Barrel Export (`index.ts`):**
     - Re-export functions and all associated types.
  4. **Compile-Time Proof Gate:**
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/linguistics/phonetic-soundex/phonetic-soundex.ts`
- **Action Requirements:**
  1. Implement constant mapping table for all 22 letters + 5 sofit forms.
  2. Implement organ mapping, duplicate collapsing, and 4-character padding.
  3. Implement Hamming / Levenshtein soundex distance calculation.
  4. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. `bun test geometry/src/linguistics/phonetic-soundex/phonetic-soundex.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/linguistics/phonetic-soundex/phonetic-soundex.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** Clean TypeScript compilation with zero errors and all 5 BDD test scenarios passing green.
