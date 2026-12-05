# Issue 02: [Ticket 09] Red-Green Cycle: Hybrid Syllabic Codebook Quad (Diplomatic Nomenclator)

## Parent
- Ticket: `../../ticket.md`
- Tracker Task: `GEOMETRIC_MATRIX_SDK_TRACKER.md` Task 9.2
- Spine Reference: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` TB-38

---

## 1. Problem & Context (Why This Matters)
From the 15th to the 18th century, European and Near Eastern diplomatic chancelleries recognized that pure substitution ciphers were vulnerable to cryptanalysis. They developed the *Nomenclator*: a hybrid cryptosystem pairing a dictionary of common words and names (encoded as numbers) with a small homophonic alphabet for spelling out uncataloged words.

Without a hybrid syllabic codebook component in Step 32 of the deciphering lifecycle, the SDK cannot parse or model historical diplomatic correspondence that alternates between whole-word code tokens and character-level homophones.

---

## 2. Outcome & User Value (Survives-Without-You)
A standalone, pure mathematical component quad (`hybrid-syllabic-codebook.types.ts`, `hybrid-syllabic-codebook.test.ts`, `hybrid-syllabic-codebook.ts`, `index.ts`) is implemented under `geometry/src/ciphers/paradigm-2/hybrid-syllabic-codebook/`.

It delivers `DiplomaticNomenclatorCipher`, `hybridSyllabicCodebook`, and `decryptHybridCodebook`, providing:
1. **Two-Tier Codebook Engine:** Greedy longest-prefix matching for words with fallback to letter homophones.
2. **Deterministic Decryption:** Unambiguously decodes token streams into plain text.
3. **Collision Detection:** Rejects overlapping tokens between words and letter sets.
4. **DevEx & Ergonomics:** Fluent cipher queries (`.hasWord()`, `.hasChar()`), native iterability over codebook entries (`for...of`), and diagnostic formatters (`.toString()`, `.toJSON()`).
5. **The Documentation Law:** Exhaustive TSDoc annotations on all types, methods, and mathematical formulas with complexity metrics and runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `hybrid-syllabic-codebook.test.ts` covering all 8 developer scenarios: greedy word tokenization, letter fallback, roundtrip decryption, token collision rejection, seeded reproducibility, whitespace handling, native iterable ergonomics, and diagnostic formatting.
   - Verifies tests fail predictably (RED) with code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Formalizes `NomenclatorCodebook`, `HybridCodebookOptions`, `NomenclatorEntry`, and `DiplomaticNomenclatorCipherInterface` with strict `readonly` modifiers. Zero `: any`, zero `@ts-ignore`.
   - Authors compiling class skeleton and helper functions in `hybrid-syllabic-codebook.ts` with comprehensive TSDoc comments and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements collision checks, greedy prefix tokenization, letter homophone sampling, and deterministic decoding.
   - Drives all Phase 1 BDD unit tests to 100% GREEN without altering frozen signatures.
   - Authors public barrel in `index.ts`.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun test`, `bun x tsc`, and zero-defect static checks.
   - Verifies completion command: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/ciphers/paradigm-2/hybrid-syllabic-codebook/hybrid-syllabic-codebook.test.ts`.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] `DiplomaticNomenclatorCipher` enforces zero token collisions between word and letter tables.
- [ ] Roundtrip identity verified: `decrypt(encrypt(text)) === text`.
- [ ] Greedy prefix tokenization prefers longer words over individual letters.
- [ ] Unlisted characters gracefully fall back to letter homophones.
- [ ] Native iterability over codebook entries supported.
- [ ] Diagnostic formatters (`toString()`, `toJSON()`) produce accurate output.
- [ ] Every method contains comprehensive TSDoc comments with `@example` blocks.
- [ ] `bun test geometry/src/ciphers/paradigm-2/hybrid-syllabic-codebook/hybrid-syllabic-codebook.test.ts` exits with code `0`.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: TB-38 Hybrid Syllabic Codebook Quad (Diplomatic Nomenclator)
- **Directory:** `tb-01-hybrid-syllabic-codebook/`
- **Target Workspace:** `geometry/src/ciphers/paradigm-2/hybrid-syllabic-codebook/`
- **Target Files:**
  - `geometry/src/ciphers/paradigm-2/hybrid-syllabic-codebook/hybrid-syllabic-codebook.types.ts`
  - `geometry/src/ciphers/paradigm-2/hybrid-syllabic-codebook/hybrid-syllabic-codebook.test.ts`
  - `geometry/src/ciphers/paradigm-2/hybrid-syllabic-codebook/hybrid-syllabic-codebook.ts`
  - `geometry/src/ciphers/paradigm-2/hybrid-syllabic-codebook/index.ts`
