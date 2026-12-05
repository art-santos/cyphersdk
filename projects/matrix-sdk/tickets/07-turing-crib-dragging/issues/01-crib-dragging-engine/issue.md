# Issue 01: [Ticket 07] Red-Green Cycle: Sliding Window Differential Key Extractor

## Parent
- Ticket: `../../ticket.md`
- Tracker Task: `GEOMETRIC_MATRIX_SDK_TRACKER.md` Task 7.1
- Spine Reference: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` TB-26

---

## 1. Problem & Context (Why This Matters)
When breaking historical polyalphabetic or modular ciphers, an analyst often possesses suspected words (cribs)—such as canonical salutations, biblical toponyms (*Mamre, Etham, Aram*), or covenant formulas. 

Alan Turing's crib-dragging method slides this candidate word across every possible alignment in the ciphertext, mathematically extracting the implied keystream values at each offset. By eliminating offsets that create cryptographic contradictions (such as non-encrypting identity crashes in Enigma or out-of-alphabet ordinals), the search space for the encryption key is drastically reduced. Without a sliding window differential key extractor in Step 26 of the deciphering lifecycle, known-plaintext cryptanalysis cannot be automated.

---

## 2. Outcome & User Value (Survives-Without-You)
A standalone, pure mathematical component quad (`crib-dragging-engine.types.ts`, `crib-dragging-engine.test.ts`, `crib-dragging-engine.ts`, `index.ts`) is implemented under `geometry/src/ciphers/crib-dragging/crib-dragging-engine/`.

It delivers `CribDraggingEngine` and `dragCrib`, providing:
1. **Sliding Window Key Inversion:** Computes implied key vectors across offsets $[0, L - k]$ under additive, Beaufort, and variant Beaufort models.
2. **Contradiction Filtering:** Flags impossible alignments violating Banburismus non-self-encryption or alphabet boundaries.
3. **Multi-Alphabet Modulus:** Supports Hebrew Ring $\mathbb{Z}/22\mathbb{Z}$ (`((n % 22) + 22) % 22`) and Latin $\mathbb{Z}/26\mathbb{Z}$.
4. **DevEx & Ergonomics:** Fluent offset queries (`.atOffset()`), native iterability over window placements (`engine.iterate()`), and diagnostic formatters (`.toString()`, `.toDebugTable()`, `.toJSON()`).
5. **The Documentation Law:** Exhaustive TSDoc annotations on all types, methods, and mathematical formulas with complexity metrics and runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `crib-dragging-engine.test.ts` covering all 8 developer scenarios: input overloads, cipher models (additive/Beaufort), contradiction crash detection, fluent offset lookups, native iterable ergonomics, safe Ring $\mathbb{Z}/22\mathbb{Z}$ modulo, deep immutability, and diagnostic formatting.
   - Verifies tests fail predictably (RED) with code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Formalizes `CipherModel`, `CribDragOptions`, `CribDragWindowResult`, and `CribDraggingEngineInterface` with strict `readonly` modifiers. Zero `: any`, zero `@ts-ignore`.
   - Authors compiling class skeleton and factory function in `crib-dragging-engine.ts` with comprehensive TSDoc comments and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements sliding window offsets, modular keystream extraction, and Banburismus contradiction checking.
   - Drives all Phase 1 BDD unit tests to 100% GREEN without altering frozen signatures.
   - Authors public barrel in `index.ts`.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun test`, `bun x tsc`, and zero-defect static checks.
   - Verifies completion command: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/ciphers/crib-dragging/crib-dragging-engine/crib-dragging-engine.test.ts`.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] `dragCrib` accepts `readonly number[]` or `string` alongside optional options.
- [ ] Safe Ring $\mathbb{Z}/22\mathbb{Z}$ modulo arithmetic `((n % 22) + 22) % 22` enforced for numerical vectors.
- [ ] Inversion models (additive, Beaufort, variant-Beaufort) produce mathematically exact keystreams.
- [ ] Detects self-encryption contradictions when `allowSelfEncryption === false`.
- [ ] Cribs longer than ciphertext return empty results safely.
- [ ] Native iterability (`engine.iterate()`) and fluent offset lookup supported.
- [ ] Diagnostic table formatter (`toDebugTable()`) renders aligned ciphertext and implied key.
- [ ] Every method contains comprehensive TSDoc comments with `@example` blocks.
- [ ] `bun test geometry/src/ciphers/crib-dragging/crib-dragging-engine/crib-dragging-engine.test.ts` exits with code `0`.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: TB-26 Sliding Window Differential Key Extractor
- **Directory:** `tb-01-crib-dragging-engine/`
- **Target Workspace:** `geometry/src/ciphers/crib-dragging/crib-dragging-engine/`
- **Target Files:**
  - `geometry/src/ciphers/crib-dragging/crib-dragging-engine/crib-dragging-engine.types.ts`
  - `geometry/src/ciphers/crib-dragging/crib-dragging-engine/crib-dragging-engine.test.ts`
  - `geometry/src/ciphers/crib-dragging/crib-dragging-engine/crib-dragging-engine.ts`
  - `geometry/src/ciphers/crib-dragging/crib-dragging-engine/index.ts`
