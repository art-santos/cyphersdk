# Issue 03: [Ticket 10] Red-Green Cycle: Quad Grid Digram Substitution Quad (Four-Square)

## Parent
- Ticket: `../../ticket.md`
- Tracker Task: `GEOMETRIC_MATRIX_SDK_TRACKER.md` Task 10.3
- Spine Reference: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` TB-42

---

## 1. Problem & Context (Why This Matters)
While the Playfair cipher encrypts pairs of letters, it suffers from structural degeneracies: same-row and same-column digrams must use wrap-around shift rules rather than rectangle corner swaps, and double letters must be split with pad characters. Two-Square addressed double letters but retained separate same-row rules.

Invented by Felix Delastelle in 1902, the Four-Square cipher arranges four $5 \times 5$ grids into a $2 \times 2$ super-matrix. By locating the first plaintext letter in the top-left grid and the second in the bottom-right grid, their intersection coordinates in the top-right and bottom-left grids provide the ciphertext letters. This architecture exhibits absolute geometric symmetry: there are zero degenerate cases, double letters encrypt naturally, and decryption follows the exact same intersection geometry. Without a Four-Square quad in Step 33 of the deciphering lifecycle, the SDK lacks its most symmetrical digram primitive.

---

## 2. Outcome & User Value (Survives-Without-You)
A standalone, pure mathematical component quad (`quad-grid-digram-substitution.types.ts`, `quad-grid-digram-substitution.test.ts`, `quad-grid-digram-substitution.ts`, `index.ts`) is implemented under `geometry/src/ciphers/paradigm-3/quad-grid-digram-substitution/`.

It delivers `FourSquareCipher`, `quadGridDigramSubstitution`, and `decryptQuadGridDigramSubstitution`, providing:
1. **Four-Grid Coordinate Geometry:** Decoupled $2 \times 2$ grid architecture with zero degenerate collision cases.
2. **Symmetrical Decryption:** Decryption utilizes identical intersection geometry across key grids.
3. **Double Letter Preservation:** Encrypts repeated letters directly without pad splitting.
4. **DevEx & Ergonomics:** Fluent keyword constructor (`FourSquareCipher.fromKeywords()`), native iterability over quad rows (`for...of`), and diagnostic formatters (`.renderQuad()`, `.toString()`, `.toJSON()`).
5. **The Documentation Law:** Exhaustive TSDoc annotations on all types, methods, and mathematical formulas with complexity metrics and runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `quad-grid-digram-substitution.test.ts` covering all 8 developer scenarios: dual keyword grid generation, coordinate intersection substitution, absence of degenerate cases, double letter handling, odd-length padding, symmetrical roundtrip decryption, native iterable ergonomics, and 2x2 ASCII grid rendering.
   - Verifies tests fail predictably (RED) with code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Formalizes `GridMatrix`, `FourSquareGrids`, `FourSquareOptions`, `FourSquareRowQuad`, and `FourSquareCipherInterface` with strict `readonly` modifiers. Zero `: any`, zero `@ts-ignore`.
   - Authors compiling class skeleton and helper functions in `quad-grid-digram-substitution.ts` with comprehensive TSDoc comments and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements 4-grid generator, coordinate intersection lookups, and symmetrical roundtrip decryption.
   - Drives all Phase 1 BDD unit tests to 100% GREEN without altering frozen signatures.
   - Authors public barrel in `index.ts`.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun test`, `bun x tsc`, and zero-defect static checks.
   - Verifies completion command: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/ciphers/paradigm-3/quad-grid-digram-substitution/quad-grid-digram-substitution.test.ts`.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] `FourSquareCipher` correctly coordinates intersection lookups across all 4 grids.
- [ ] Zero degenerate cases: same-row and same-column digrams encrypt cleanly without special-case shift rules.
- [ ] Double letters encrypt directly without pad character splitting.
- [ ] Roundtrip identity verified: `decrypt(encrypt(text)) === text` (except possible trailing pad).
- [ ] Native iterability over quad row tuples supported.
- [ ] ASCII 2x2 grid visualizer (`renderQuad()`) renders all 4 matrices.
- [ ] Every method contains comprehensive TSDoc comments with `@example` blocks.
- [ ] `bun test geometry/src/ciphers/paradigm-3/quad-grid-digram-substitution/quad-grid-digram-substitution.test.ts` exits with code `0`.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: TB-42 Quad Grid Digram Substitution Quad (Four-Square)
- **Directory:** `tb-01-quad-grid-digram/`
- **Target Workspace:** `geometry/src/ciphers/paradigm-3/quad-grid-digram-substitution/`
- **Target Files:**
  - `geometry/src/ciphers/paradigm-3/quad-grid-digram-substitution/quad-grid-digram-substitution.types.ts`
  - `geometry/src/ciphers/paradigm-3/quad-grid-digram-substitution/quad-grid-digram-substitution.test.ts`
  - `geometry/src/ciphers/paradigm-3/quad-grid-digram-substitution/quad-grid-digram-substitution.ts`
  - `geometry/src/ciphers/paradigm-3/quad-grid-digram-substitution/index.ts`
