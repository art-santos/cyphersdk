# Issue 03: [Ticket 08] Red-Green Cycle: Bipartite Block Shift Quad (Albam / ROT11)

## Parent
- Ticket: `../../ticket.md`
- Tracker Task: `GEOMETRIC_MATRIX_SDK_TRACKER.md` Task 8.3
- Spine Reference: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` TB-32

---

## 1. Problem & Context (Why This Matters)
Alongside Atbash, the Albam cipher (אלבם) is the second major historical Hebrew substitution system documented in medieval and Talmudic commentaries. Albam bisects the 22-letter alphabet into two 11-letter blocks: letters 1 to 11 (א to כ) and letters 12 to 22 (ל to ת). Each letter in the first block maps to the corresponding letter in the second block, and vice-versa.

Mathematically, Albam is a modular block shift by half the alphabet: $f(x) \equiv (x + 11) \pmod{22}$, which forms an involution ($f(f(x)) \equiv x + 22 \equiv x$). Without an Albam quad in Step 33 of the deciphering lifecycle, the SDK cannot model or test bipartite involutions.

---

## 2. Outcome & User Value (Survives-Without-You)
A standalone, pure mathematical component quad (`bipartite-block-shift.types.ts`, `bipartite-block-shift.test.ts`, `bipartite-block-shift.ts`, `index.ts`) is implemented under `geometry/src/ciphers/paradigm-1/bipartite-block-shift/`.

It delivers `BipartiteBlockShiftCipher` and `bipartiteBlockShift`, providing:
1. **Mathematical Involution:** Guarantees $f(f(x)) = x$ for all inputs across Ring $\mathbb{Z}/22\mathbb{Z}$ (`((n % 22) + 22) % 22`).
2. **Canonical Albam Pairs:** Maps א $\leftrightarrow$ ל, ב $\leftrightarrow$ מ, etc.
3. **Multi-Alphabet Support:** Supports even moduli (Hebrew $m=22$ / ROT11, Latin $m=26$ / ROT13).
4. **DevEx & Ergonomics:** Fluent pair queries, native iterability over bipartite pairs (`for...of`), and diagnostic formatters (`.toString()`, `.toJSON()`).
5. **The Documentation Law:** Exhaustive TSDoc annotations on all types, methods, and mathematical formulas with complexity metrics and runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `bipartite-block-shift.test.ts` covering all 8 developer scenarios: canonical Albam pairs, mathematical involution invariant, 11 disjoint pair exhaustion, odd modulus rejection, string/vector overloads, safe Ring $\mathbb{Z}/22\mathbb{Z}$ modulo, native iterable ergonomics, and diagnostic formatting.
   - Verifies tests fail predictably (RED) with code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Formalizes `AlbamPair`, `AlbamOptions`, and `BipartiteBlockShiftCipherInterface` with strict `readonly` modifiers. Zero `: any`, zero `@ts-ignore`.
   - Authors compiling class skeleton and factory function in `bipartite-block-shift.ts` with comprehensive TSDoc comments and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements block shift arithmetic $(x + m/2) \pmod m$, pair index generator, and bi-directional character mapping.
   - Drives all Phase 1 BDD unit tests to 100% GREEN without altering frozen signatures.
   - Authors public barrel in `index.ts`.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun test`, `bun x tsc`, and zero-defect static checks.
   - Verifies completion command: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/ciphers/paradigm-1/bipartite-block-shift/bipartite-block-shift.test.ts`.

---

## 4. Acceptance Criteria (Decides Done)
- [x] `BipartiteBlockShiftCipher` operates over Ring $\mathbb{Z}/22\mathbb{Z}$ with safe modulo: `((n + 11) % 22 + 22) % 22`.
- [x] Strictly satisfies the mathematical involution theorem: $\text{transform}(\text{transform}(x)) === x$.
- [x] Correctly verifies canonical Albam transformations ("אלבם" -> "לאמב" / "אלבם").
- [x] Throws typed error if initialized with odd modulus.
- [x] Native iterability over all 11 bipartite pairs supported.
- [x] Both string and numerical vector inputs supported.
- [x] Diagnostic formatters (`toString()`, `toJSON()`) produce accurate output.
- [x] Every method contains comprehensive TSDoc comments with `@example` blocks.
- [x] `bun test geometry/src/ciphers/paradigm-1/bipartite-block-shift/bipartite-block-shift.test.ts` exits with code `0`.
- [x] `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with code `0`.
- [x] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: TB-32 Bipartite Block Shift Quad (Albam / ROT11)
- **Directory:** `tb-01-bipartite-block-shift/`
- **Target Workspace:** `geometry/src/ciphers/paradigm-1/bipartite-block-shift/`
- **Target Files:**
  - `geometry/src/ciphers/paradigm-1/bipartite-block-shift/bipartite-block-shift.types.ts`
  - `geometry/src/ciphers/paradigm-1/bipartite-block-shift/bipartite-block-shift.test.ts`
  - `geometry/src/ciphers/paradigm-1/bipartite-block-shift/bipartite-block-shift.ts`
  - `geometry/src/ciphers/paradigm-1/bipartite-block-shift/index.ts`
