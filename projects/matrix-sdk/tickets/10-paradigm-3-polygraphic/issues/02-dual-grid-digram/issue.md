# Issue 02: [Ticket 10] Red-Green Cycle: Dual Grid Digram Substitution Quad (Two-Square)

## Parent
- Ticket: `../../ticket.md`
- Tracker Task: `GEOMETRIC_MATRIX_SDK_TRACKER.md` Task 10.2
- Spine Reference: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` TB-41

---

## 1. Problem & Context (Why This Matters)
While the Playfair cipher improved upon monoalphabetic substitution by encrypting pairs of letters, it introduced significant vulnerabilities: double letters (e.g. "EE") cannot be encrypted without awkwardly inserting pad letters ("EXE"), and same-row or same-column collisions reveal directional structure.

The Two-Square (Double Playfair) cipher eliminates these weaknesses by employing two distinct coordinate grids $G_1$ and $G_2$. The first letter of a digram is located in $G_1$ and the second in $G_2$. Because identical letters reside in separate grids, double letters can be encrypted directly without pad insertion. Without a Two-Square cipher quad in Step 32 of the deciphering lifecycle, the SDK cannot model dual-grid polygraphic ciphers.

---

## 2. Outcome & User Value (Survives-Without-You)
A standalone, pure mathematical component quad (`dual-grid-digram-substitution.types.ts`, `dual-grid-digram-substitution.test.ts`, `dual-grid-digram-substitution.ts`, `index.ts`) is implemented under `geometry/src/ciphers/paradigm-3/dual-grid-digram-substitution/`.

It delivers `TwoSquareCipher`, `dualGridDigramSubstitution`, and `decryptDualGridDigramSubstitution`, providing:
1. **Dual Grid Geometric Mapping:** Maps digrams across two $5 \times 5$ grids in horizontal or vertical orientation.
2. **Double Letter Tolerance:** Naturally handles consecutive duplicate letters without pad splitting.
3. **Symmetrical Roundtrip:** Decryption uses identical rectangle column swapping.
4. **DevEx & Ergonomics:** Fluent keyword constructor (`TwoSquareCipher.fromKeywords()`), native iterability over row pairs (`for...of`), and diagnostic formatters (`.renderGrids()`, `.toString()`, `.toJSON()`).
5. **The Documentation Law:** Exhaustive TSDoc annotations on all types, methods, and mathematical formulas with complexity metrics and runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `dual-grid-digram-substitution.test.ts` covering all 8 developer scenarios: dual keyword generation, rectangle corner substitution, same row identity rule, double letter preservation, horizontal/vertical layouts, symmetrical roundtrip decryption, native iterable ergonomics, and ASCII grid rendering.
   - Verifies tests fail predictably (RED) with code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Formalizes `GridMatrix`, `TwoSquareOrientation`, `TwoSquareOptions`, and `TwoSquareCipherInterface` with strict `readonly` modifiers. Zero `: any`, zero `@ts-ignore`.
   - Authors compiling class skeleton and helper functions in `dual-grid-digram-substitution.ts` with comprehensive TSDoc comments and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements dual grid generator, digram coordinate locator, rectangle corner swap, and roundtrip decryption.
   - Drives all Phase 1 BDD unit tests to 100% GREEN without altering frozen signatures.
   - Authors public barrel in `index.ts`.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun test`, `bun x tsc`, and zero-defect static checks.
   - Verifies completion command: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/ciphers/paradigm-3/dual-grid-digram-substitution/dual-grid-digram-substitution.test.ts`.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] `TwoSquareCipher` correctly maps digrams across two $5 \times 5$ matrices.
- [ ] Preserves double letters without inserting pad characters between them.
- [ ] Symmetrical decryption roundtrip verified: `decrypt(encrypt(text)) === text`.
- [ ] Both horizontal and vertical grid orientations supported.
- [ ] Native iterability over row pairs supported.
- [ ] Side-by-side ASCII grid visualizer (`renderGrids()`) renders both matrices.
- [ ] Every method contains comprehensive TSDoc comments with `@example` blocks.
- [ ] `bun test geometry/src/ciphers/paradigm-3/dual-grid-digram-substitution/dual-grid-digram-substitution.test.ts` exits with code `0`.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: TB-41 Dual Grid Digram Substitution Quad (Two-Square)
- **Directory:** `tb-01-dual-grid-digram/`
- **Target Workspace:** `geometry/src/ciphers/paradigm-3/dual-grid-digram-substitution/`
- **Target Files:**
  - `geometry/src/ciphers/paradigm-3/dual-grid-digram-substitution/dual-grid-digram-substitution.types.ts`
  - `geometry/src/ciphers/paradigm-3/dual-grid-digram-substitution/dual-grid-digram-substitution.test.ts`
  - `geometry/src/ciphers/paradigm-3/dual-grid-digram-substitution/dual-grid-digram-substitution.ts`
  - `geometry/src/ciphers/paradigm-3/dual-grid-digram-substitution/index.ts`
