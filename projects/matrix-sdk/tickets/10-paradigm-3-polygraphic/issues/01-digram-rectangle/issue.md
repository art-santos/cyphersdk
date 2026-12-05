# Issue 01: [Ticket 10] Red-Green Cycle: Digram Rectangle Substitution Quad (Playfair)

## Parent
- Ticket: `../../ticket.md`
- Tracker Task: `GEOMETRIC_MATRIX_SDK_TRACKER.md` Task 10.1
- Spine Reference: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` TB-40

---

## 1. Problem & Context (Why This Matters)
All monoalphabetic substitution ciphers (Caesar, Atbash, Albam, Affine) map each single character to another single character, preserving unigram frequency distributions and leaving them vulnerable to frequency analysis. 

Invented by Charles Wheatstone and promoted by Lord Playfair in 1854, the Playfair cipher was the first practical polygraphic cipher used in military telecommunications. By encrypting pairs of letters (digrams) across a $5 \times 5$ geometric coordinate grid using rectangle corner swapping and cyclic row/column shifts, it flattens unigram frequencies and vastly expands the effective key alphabet ($25^2 = 625$ digrams). Without a Playfair quad in Step 31 of the deciphering lifecycle, the SDK cannot model classical polygraphic block substitutions.

---

## 2. Outcome & User Value (Survives-Without-You)
A standalone, pure mathematical component quad (`digram-rectangle-substitution.types.ts`, `digram-rectangle-substitution.test.ts`, `digram-rectangle-substitution.ts`, `index.ts`) is implemented under `geometry/src/ciphers/paradigm-3/digram-rectangle-substitution/`.

It delivers `PlayfairCipher`, `digramRectangleSubstitution`, and `decryptDigramRectangleSubstitution`, providing:
1. **Geometric Grid Transformation:** Executes rectangle corner swap, same-row right shift, and same-column down shift.
2. **Robust Digram Preprocessing:** Handles consecutive duplicate letters with padding and ensures even string length.
3. **Exact Decryption Inversion:** Decrypts ciphertext back to the padded plaintext digram representation.
4. **DevEx & Ergonomics:** Fluent keyword grid generator (`PlayfairCipher.fromKeyword()`), native iterability over grid rows (`for...of`), and diagnostic formatters (`.renderGrid()`, `.toString()`, `.toJSON()`).
5. **The Documentation Law:** Exhaustive TSDoc annotations on all types, methods, and mathematical formulas with complexity metrics and runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `digram-rectangle-substitution.test.ts` covering all 8 developer scenarios: canonical textbook test case ("MONARCHY" / "INSTRUMENTS"), rectangle corner swap, same row shift, same column shift, duplicate letter splitting, roundtrip decryption, native iterable ergonomics, and ASCII grid rendering.
   - Verifies tests fail predictably (RED) with code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Formalizes `PlayfairGrid`, `PlayfairOptions`, and `PlayfairCipherInterface` with strict `readonly` modifiers. Zero `: any`, zero `@ts-ignore`.
   - Authors compiling class skeleton and helper functions in `digram-rectangle-substitution.ts` with comprehensive TSDoc comments and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements grid construction, digram tokenizer, geometric rule transformations, and inverse decryption rules.
   - Drives all Phase 1 BDD unit tests to 100% GREEN without altering frozen signatures.
   - Authors public barrel in `index.ts`.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun test`, `bun x tsc`, and zero-defect static checks.
   - Verifies completion command: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/ciphers/paradigm-3/digram-rectangle-substitution/digram-rectangle-substitution.test.ts`.

---

## 4. Acceptance Criteria (Decides Done)
- [x] `PlayfairCipher` correctly implements rectangle, row, and column rules.
- [x] Canonical test vector ("MONARCHY" + "INSTRUMENTS" -> "GATLMZCLRQTY") passes exactly.
- [x] Digram preprocessing inserts pad characters between double letters and pads odd length strings.
- [x] Decryption perfectly restores padded digram plaintext.
- [x] Native iterability over key grid rows supported.
- [x] ASCII visualizer (`renderGrid()`) formats aligned $5 \times 5$ matrix.
- [x] Every method contains comprehensive TSDoc comments with `@example` blocks.
- [x] `bun test geometry/src/ciphers/paradigm-3/digram-rectangle-substitution/digram-rectangle-substitution.test.ts` exits with code `0`.
- [x] `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with code `0`.
- [x] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: TB-40 Digram Rectangle Substitution Quad (Playfair)
- **Directory:** `tb-01-digram-rectangle/`
- **Target Workspace:** `geometry/src/ciphers/paradigm-3/digram-rectangle-substitution/`
- **Target Files:**
  - `geometry/src/ciphers/paradigm-3/digram-rectangle-substitution/digram-rectangle-substitution.types.ts`
  - `geometry/src/ciphers/paradigm-3/digram-rectangle-substitution/digram-rectangle-substitution.test.ts`
  - `geometry/src/ciphers/paradigm-3/digram-rectangle-substitution/digram-rectangle-substitution.ts`
  - `geometry/src/ciphers/paradigm-3/digram-rectangle-substitution/index.ts`
