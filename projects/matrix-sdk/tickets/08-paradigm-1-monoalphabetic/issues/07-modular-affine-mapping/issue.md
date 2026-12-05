# Issue 07: [Ticket 08] Red-Green Cycle: Modular Affine Mapping Quad (General Affine Cipher)

## Parent
- Ticket: `../../ticket.md`
- Tracker Task: `GEOMETRIC_MATRIX_SDK_TRACKER.md` Task 8.7
- Spine Reference: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` TB-36

---

## 1. Problem & Context (Why This Matters)
The general Affine cipher represents the complete mathematical envelope of all linear monoalphabetic substitution systems: $c_j \equiv (a \cdot w_j + b) \pmod m$. All previous monoalphabetic systems are special cases of the affine transformation (Caesar is $a = 1$, Atbash is $a = -1, b = m - 1$, Albam is $a = 1, b = m / 2$).

For the cipher to be invertible (bijective), the multiplier $a$ must be coprime to the alphabet modulus $m$ ($\gcd(a, m) = 1$), allowing decryption via the modular multiplicative inverse $a^{-1} \pmod m$. Over the Hebrew 22-letter alphabet ($\phi(22) = 10$), exactly 10 multipliers are invertible, creating a total key space of $10 \times 22 = 220$ keys. Without a modular affine mapping quad in Step 37 of the deciphering lifecycle, the SDK cannot model general linear substitutions or perform exhaustive affine key recovery.

---

## 2. Outcome & User Value (Survives-Without-You)
A standalone, pure mathematical component quad (`modular-affine-mapping.types.ts`, `modular-affine-mapping.test.ts`, `modular-affine-mapping.ts`, `index.ts`) is implemented under `geometry/src/ciphers/paradigm-1/modular-affine-mapping/`.

It delivers `ModularAffineCipher`, `modularAffineMapping`, and `decryptModularAffineMapping`, providing:
1. **Linear Modular Transformation:** Computes $c \equiv (a \cdot w + b) \pmod m$ and inverse $w \equiv a^{-1} \cdot (c - b) \pmod m$ in Ring $\mathbb{Z}/22\mathbb{Z}$ (`((n % 22) + 22) % 22`).
2. **Extended Euclidean Inverse:** Calculates $a^{-1} \pmod m$ and strictly verifies $\gcd(a, m) = 1$.
3. **Exhaustive Key Space Solver:** Generates all 220 candidate affine decryptions for brute-force hypothesis testing.
4. **DevEx & Ergonomics:** Fluent cipher instantiation, native vector helpers (`.encryptVector()`, `.decryptVector()`), and diagnostic formatters (`.toString()`, `.toJSON()`).
5. **The Documentation Law:** Exhaustive TSDoc annotations on all types, methods, and mathematical formulas with complexity metrics and runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `modular-affine-mapping.test.ts` covering all 8 developer scenarios: coprime encryption/decryption, non-coprime error rejection, bijective roundtrip invariant, string/vector overloads, all 10 Hebrew coprime multipliers, safe Ring $\mathbb{Z}/22\mathbb{Z}$ modulo, exhaustive 220-key crack generator, and diagnostic formatting.
   - Verifies tests fail predictably (RED) with code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Formalizes `AffineKey`, `AffineOptions`, `AffineCandidateResult`, and `ModularAffineCipherInterface` with strict `readonly` modifiers. Zero `: any`, zero `@ts-ignore`.
   - Authors compiling class skeleton and helper functions in `modular-affine-mapping.ts` with comprehensive TSDoc comments and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements Extended Euclidean algorithm, affine transformation formulas, and exhaustive crack iterator.
   - Drives all Phase 1 BDD unit tests to 100% GREEN without altering frozen signatures.
   - Authors public barrel in `index.ts`.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun test`, `bun x tsc`, and zero-defect static checks.
   - Verifies completion command: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/ciphers/paradigm-1/modular-affine-mapping/modular-affine-mapping.test.ts`.

---

## 4. Acceptance Criteria (Decides Done)
- [x] `ModularAffineCipher` validates that $\gcd(a, m) = 1$, throwing a typed domain error when non-coprime.
- [x] Safe Ring $\mathbb{Z}/22\mathbb{Z}$ modulo arithmetic `((n % 22) + 22) % 22` strictly enforced.
- [x] Bijective roundtrip identity verified: $\text{decrypt}(\text{encrypt}(x)) === x$.
- [x] All 10 coprime multipliers in $\mathbb{Z}/22\mathbb{Z}$ correctly invert.
- [x] Exhaustive crack generates all $10 \times 22 = 220$ key hypotheses.
- [x] Both string and numerical vector inputs supported.
- [x] Diagnostic formatters (`toString()`, `toJSON()`) produce accurate output.
- [x] Every method contains comprehensive TSDoc comments with `@example` blocks.
- [x] `bun test geometry/src/ciphers/paradigm-1/modular-affine-mapping/modular-affine-mapping.test.ts` exits with code `0`.
- [x] `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with code `0`.
- [x] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: TB-36 Modular Affine Mapping Quad (General Affine Cipher)
- **Directory:** `tb-01-modular-affine-mapping/`
- **Target Workspace:** `geometry/src/ciphers/paradigm-1/modular-affine-mapping/`
- **Target Files:**
  - `geometry/src/ciphers/paradigm-1/modular-affine-mapping/modular-affine-mapping.types.ts`
  - `geometry/src/ciphers/paradigm-1/modular-affine-mapping/modular-affine-mapping.test.ts`
  - `geometry/src/ciphers/paradigm-1/modular-affine-mapping/modular-affine-mapping.ts`
  - `geometry/src/ciphers/paradigm-1/modular-affine-mapping/index.ts`
