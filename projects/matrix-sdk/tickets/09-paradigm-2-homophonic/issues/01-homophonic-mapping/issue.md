# Issue 01: [Ticket 09] Red-Green Cycle: Homophonic Stochastic Mapping Quad (Ibn Durayhim)

## Parent
- Ticket: `../../ticket.md`
- Tracker Task: `GEOMETRIC_MATRIX_SDK_TRACKER.md` Task 9.1
- Spine Reference: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` TB-37

---

## 1. Problem & Context (Why This Matters)
Monoalphabetic substitution ciphers preserve the relative frequency distribution of the plaintext, making them vulnerable to frequency analysis and $\chi^2$ goodness-of-fit profiling (as implemented in Ticket 06). 

In the 14th century, Ibn Durayhim invented homophonic substitution: assigning multiple distinct ciphertext tokens to each plaintext character proportional to its frequency (e.g. assigning 10 tokens to high-frequency letters and 1 token to rare letters). When encrypting, a token is selected stochastically from the character's pool, flattening the ciphertext frequency distribution toward uniformity. Without a dedicated homophonic component in Step 31 of the deciphering lifecycle, the SDK cannot model or decipher homophonic ciphertexts.

---

## 2. Outcome & User Value (Survives-Without-You)
A standalone, pure mathematical component quad (`homophonic-stochastic-mapping.types.ts`, `homophonic-stochastic-mapping.test.ts`, `homophonic-stochastic-mapping.ts`, `index.ts`) is implemented under `geometry/src/ciphers/paradigm-2/homophonic-stochastic-mapping/`.

It delivers `HomophonicCipher`, `homophonicStochasticMapping`, and `decryptHomophonicMapping`, providing:
1. **Frequency-Weighted Homophone Generation:** Generates token pools proportional to letter frequency baselines.
2. **Stochastic Encryption with Seeded PRNG:** Selects tokens stochastically while allowing deterministic reproducibility for testing.
3. **Deterministic Decryption:** Reverse maps disjoint token pools back to unique plaintext symbols.
4. **DevEx & Ergonomics:** Fluent cipher instantiation, native iterability over character pools (`for...of`), and diagnostic formatters (`.toString()`, `.toJSON()`).
5. **The Documentation Law:** Exhaustive TSDoc annotations on all types, methods, and mathematical formulas with complexity metrics and runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `homophonic-stochastic-mapping.test.ts` covering all 8 developer scenarios: deterministic roundtrip, frequency flattening verification, disjoint token validation, seeded reproducibility, frequency table factory, unknown token handling, native iterable ergonomics, and diagnostic formatting.
   - Verifies tests fail predictably (RED) with code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Formalizes `HomophoneToken`, `HomophoneTable`, `HomophonicOptions`, and `HomophonicCipherInterface` with strict `readonly` modifiers. Zero `: any`, zero `@ts-ignore`.
   - Authors compiling class skeleton and helper functions in `homophonic-stochastic-mapping.ts` with comprehensive TSDoc comments and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements disjoint pool validation, seeded PRNG sampling, deterministic reverse lookup, and frequency-based pool generation.
   - Drives all Phase 1 BDD unit tests to 100% GREEN without altering frozen signatures.
   - Authors public barrel in `index.ts`.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun test`, `bun x tsc`, and zero-defect static checks.
   - Verifies completion command: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/ciphers/paradigm-2/homophonic-stochastic-mapping/homophonic-stochastic-mapping.test.ts`.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] `HomophonicCipher` validates that all tokens across pools are mutually disjoint, throwing `OverlappingTokenError` on duplicates.
- [ ] Decryption is 100% deterministic: `decrypt(encrypt(text)) === text`.
- [ ] Output token distribution exhibits flattened frequency characteristics.
- [ ] Seeded encryption produces identical output across calls.
- [ ] Native iterability over character pools supported.
- [ ] Diagnostic formatters (`toString()`, `toJSON()`) produce accurate output.
- [ ] Every method contains comprehensive TSDoc comments with `@example` blocks.
- [ ] `bun test geometry/src/ciphers/paradigm-2/homophonic-stochastic-mapping/homophonic-stochastic-mapping.test.ts` exits with code `0`.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: TB-37 Homophonic Stochastic Mapping Quad (Ibn Durayhim)
- **Directory:** `tb-01-homophonic-mapping/`
- **Target Workspace:** `geometry/src/ciphers/paradigm-2/homophonic-stochastic-mapping/`
- **Target Files:**
  - `geometry/src/ciphers/paradigm-2/homophonic-stochastic-mapping/homophonic-stochastic-mapping.types.ts`
  - `geometry/src/ciphers/paradigm-2/homophonic-stochastic-mapping/homophonic-stochastic-mapping.test.ts`
  - `geometry/src/ciphers/paradigm-2/homophonic-stochastic-mapping/homophonic-stochastic-mapping.ts`
  - `geometry/src/ciphers/paradigm-2/homophonic-stochastic-mapping/index.ts`
