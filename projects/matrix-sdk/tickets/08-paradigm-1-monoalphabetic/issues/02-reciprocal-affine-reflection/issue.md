# Issue 02: [Ticket 08] Red-Green Cycle: Reciprocal Affine Reflection Quad (Atbash)

## Parent
- Ticket: `../../ticket.md`
- Tracker Task: `GEOMETRIC_MATRIX_SDK_TRACKER.md` Task 8.2
- Spine Reference: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` TB-31

---

## 1. Problem & Context (Why This Matters)
The Atbash cipher (אתבש) is the most prominent biblical reciprocal cipher, famously appearing in Jeremiah 25:26 (*Sheshach* for *Babel*) and Jeremiah 51:1 (*Lev Kamai* for *Kasdim*). It pairs the first letter with the last, the second with the penultimate, and so forth.

Mathematically, Atbash is an involutory affine reflection: $f(x) \equiv (21 - x) \pmod{22}$ (for 0-indexed Hebrew letters). Being an involution ($f(f(x)) = x$), applying the cipher twice restores the original text without requiring separate encryption and decryption algorithms. Without a formal Atbash quad in Step 32 of the deciphering lifecycle, the SDK lacks its primary biblical cryptanalytic primitive.

---

## 2. Outcome & User Value (Survives-Without-You)
A standalone, pure mathematical component quad (`reciprocal-affine-reflection.types.ts`, `reciprocal-affine-reflection.test.ts`, `reciprocal-affine-reflection.ts`, `index.ts`) is implemented under `geometry/src/ciphers/paradigm-1/reciprocal-affine-reflection/`.

It delivers `ReciprocalAffineReflectionCipher` and `reciprocalAffineReflection`, providing:
1. **Mathematical Involution:** Guarantees $f(f(x)) = x$ for all inputs across Ring $\mathbb{Z}/22\mathbb{Z}$ (`((n % 22) + 22) % 22`).
2. **Canonical Biblical Proofs:** Validates *Sheshach* $\leftrightarrow$ *Babel* and *Lev Kamai* $\leftrightarrow$ *Kasdim*.
3. **Multi-Alphabet Modulus:** Defaults to Hebrew ($m=22$) while supporting arbitrary even moduli (e.g. Latin $m=26$).
4. **DevEx & Ergonomics:** Fluent pair queries, native iterability over reflection pairs (`for...of`), and diagnostic formatters (`.toString()`, `.toJSON()`).
5. **The Documentation Law:** Exhaustive TSDoc annotations on all types, methods, and mathematical formulas with complexity metrics and runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `reciprocal-affine-reflection.test.ts` covering all 8 developer scenarios: biblical proofs, mathematical involution invariant, 11 disjoint pair exhaustion, string/vector overloads, safe Ring $\mathbb{Z}/22\mathbb{Z}$ modulo, native iterable ergonomics, empty safety, and diagnostic formatting.
   - Verifies tests fail predictably (RED) with code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Formalizes `AtbashPair`, `AtbashOptions`, and `ReciprocalAffineReflectionCipherInterface` with strict `readonly` modifiers. Zero `: any`, zero `@ts-ignore`.
   - Authors compiling class skeleton and factory function in `reciprocal-affine-reflection.ts` with comprehensive TSDoc comments and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements affine reflection formula, pair index generator, and bi-directional character replacement.
   - Drives all Phase 1 BDD unit tests to 100% GREEN without altering frozen signatures.
   - Authors public barrel in `index.ts`.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun test`, `bun x tsc`, and zero-defect static checks.
   - Verifies completion command: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/ciphers/paradigm-1/reciprocal-affine-reflection/reciprocal-affine-reflection.test.ts`.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] `ReciprocalAffineReflectionCipher` operates over Ring $\mathbb{Z}/22\mathbb{Z}$ with safe negative modulo: `((21 - n) % 22 + 22) % 22`.
- [ ] Strictly satisfies the mathematical involution theorem: $\text{transform}(\text{transform}(x)) === x$.
- [ ] Passes canonical biblical verification cases (*Sheshach* -> *Babel*, *Lev Kamai* -> *Kasdim*).
- [ ] Native iterability over all 11 disjoint reflection pairs supported.
- [ ] Both string and numerical vector inputs supported.
- [ ] Diagnostic formatters (`toString()`, `toJSON()`) produce accurate output.
- [ ] Every method contains comprehensive TSDoc comments with `@example` blocks.
- [ ] `bun test geometry/src/ciphers/paradigm-1/reciprocal-affine-reflection/reciprocal-affine-reflection.test.ts` exits with code `0`.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: TB-31 Reciprocal Affine Reflection Quad (Atbash)
- **Directory:** `tb-01-reciprocal-affine-reflection/`
- **Target Workspace:** `geometry/src/ciphers/paradigm-1/reciprocal-affine-reflection/`
- **Target Files:**
  - `geometry/src/ciphers/paradigm-1/reciprocal-affine-reflection/reciprocal-affine-reflection.types.ts`
  - `geometry/src/ciphers/paradigm-1/reciprocal-affine-reflection/reciprocal-affine-reflection.test.ts`
  - `geometry/src/ciphers/paradigm-1/reciprocal-affine-reflection/reciprocal-affine-reflection.ts`
  - `geometry/src/ciphers/paradigm-1/reciprocal-affine-reflection/index.ts`
