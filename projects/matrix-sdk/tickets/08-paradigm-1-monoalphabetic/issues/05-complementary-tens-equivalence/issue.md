# Issue 05: [Ticket 08] Red-Green Cycle: Complementary Tens Equivalence Quad (Atbah)

## Parent
- Ticket: `../../ticket.md`
- Tracker Task: `GEOMETRIC_MATRIX_SDK_TRACKER.md` Task 8.5
- Spine Reference: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` TB-34

---

## 1. Problem & Context (Why This Matters)
The Atbah cipher (אטב״ח) is a base-10 decimal complement substitution recorded in rabbinic cryptanalysis and the Babylonian Talmud (Sukkah 52b). It groups letters according to their decimal gematria values and pairs letters whose values sum to 10 (units: א $\leftrightarrow$ ט, ב $\leftrightarrow$ ח, ג $\leftrightarrow$ ז, ד $\leftrightarrow$ ו, leaving ה fixed), 100 (tens: י $\leftrightarrow$ צ, כ $\leftrightarrow$ פ, ל $\leftrightarrow$ ע, מ $\leftrightarrow$ ס, leaving נ fixed), and 500 (hundreds: ק $\leftrightarrow$ ת, ר $\leftrightarrow$ ש).

Because each pair sums to a constant decimal target, Atbah is a true mathematical involution ($f(f(x)) = x$). Without a dedicated Atbah quad in Step 35 of the deciphering lifecycle, the SDK cannot evaluate decimal-complementary historical encryptions.

---

## 2. Outcome & User Value (Survives-Without-You)
A standalone, pure mathematical component quad (`complementary-tens-equivalence.types.ts`, `complementary-tens-equivalence.test.ts`, `complementary-tens-equivalence.ts`, `index.ts`) is implemented under `geometry/src/ciphers/paradigm-1/complementary-tens-equivalence/`.

It delivers `ComplementaryTensEquivalenceCipher` and `complementaryTensEquivalence`, providing:
1. **Mathematical Involution:** Guarantees $f(f(x)) = x$ for all inputs across Ring $\mathbb{Z}/22\mathbb{Z}$ (`((n % 22) + 22) % 22`).
2. **Canonical Atbah Decimal Pairing:** Units summing to 10, tens to 100, hundreds to 500, with fixed points 5 (ה) and 50 (נ).
3. **DevEx & Ergonomics:** Fluent pair queries, native iterability over decimal pairs (`for...of`), and diagnostic formatters (`.toString()`, `.toJSON()`).
4. **The Documentation Law:** Exhaustive TSDoc annotations on all types, methods, and mathematical formulas with complexity metrics and runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `complementary-tens-equivalence.test.ts` covering all 8 developer scenarios: canonical Atbah pairs, fixed point preservation, mathematical involution invariant, sum tiers, string/vector overloads, safe Ring $\mathbb{Z}/22\mathbb{Z}$ modulo, native iterable ergonomics, and diagnostic formatting.
   - Verifies tests fail predictably (RED) with code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Formalizes `DecimalComplementPair`, `AtbahOptions`, and `ComplementaryTensEquivalenceCipherInterface` with strict `readonly` modifiers. Zero `: any`, zero `@ts-ignore`.
   - Authors compiling class skeleton and factory function in `complementary-tens-equivalence.ts` with comprehensive TSDoc comments and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements decimal gematria lookup table, fixed point identity routing, and bi-directional character replacement.
   - Drives all Phase 1 BDD unit tests to 100% GREEN without altering frozen signatures.
   - Authors public barrel in `index.ts`.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun test`, `bun x tsc`, and zero-defect static checks.
   - Verifies completion command: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/ciphers/paradigm-1/complementary-tens-equivalence/complementary-tens-equivalence.test.ts`.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] `ComplementaryTensEquivalenceCipher` operates over Ring $\mathbb{Z}/22\mathbb{Z}$ with safe modulo: `((n % 22) + 22) % 22`.
- [ ] Strictly satisfies the mathematical involution theorem: $\text{transform}(\text{transform}(x)) === x$.
- [ ] Correctly verifies canonical Atbah transformations ("אטבח" -> "טאחב").
- [ ] Preserves fixed points 5 (ה) and 50 (נ).
- [ ] Native iterability over all 10 decimal pairs supported.
- [ ] Both string and numerical vector inputs supported.
- [ ] Diagnostic formatters (`toString()`, `toJSON()`) produce accurate output.
- [ ] Every method contains comprehensive TSDoc comments with `@example` blocks.
- [ ] `bun test geometry/src/ciphers/paradigm-1/complementary-tens-equivalence/complementary-tens-equivalence.test.ts` exits with code `0`.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: TB-34 Complementary Tens Equivalence Quad (Atbah)
- **Directory:** `tb-01-complementary-tens-equivalence/`
- **Target Workspace:** `geometry/src/ciphers/paradigm-1/complementary-tens-equivalence/`
- **Target Files:**
  - `geometry/src/ciphers/paradigm-1/complementary-tens-equivalence/complementary-tens-equivalence.types.ts`
  - `geometry/src/ciphers/paradigm-1/complementary-tens-equivalence/complementary-tens-equivalence.test.ts`
  - `geometry/src/ciphers/paradigm-1/complementary-tens-equivalence/complementary-tens-equivalence.ts`
  - `geometry/src/ciphers/paradigm-1/complementary-tens-equivalence/index.ts`
