# Issue 04: [Ticket 10] Red-Green Cycle: Modular Matrix Multiplication Block Cipher Quad (Hill Cipher)

## Parent
- Ticket: `../../ticket.md`
- Tracker Task: `GEOMETRIC_MATRIX_SDK_TRACKER.md` Task 10.4
- Spine Reference: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` TB-43

---

## 1. Problem & Context (Why This Matters)
The Hill cipher, invented by mathematician Lester S. Hill in 1929, was the first practical cryptographic application of linear algebra over finite modular rings. By encrypting blocks of $n$ letters via matrix multiplication $\mathbf{c} \equiv (\mathbf{p} \cdot K + \mathbf{b}) \pmod m$, it creates rapid polygraphic diffusion where every ciphertext letter depends linearly on all $n$ plaintext letters in the block.

For the cipher to be invertible, the key matrix $K$ must be non-singular modulo $m$, requiring $\gcd(\det(K), m) = 1$. The inverse key matrix is calculated via the adjugate matrix and the modular multiplicative inverse of the determinant: $K^{-1} \equiv (\det(K))^{-1} \cdot \text{adj}(K) \pmod m$. Without a modular matrix multiplication quad in Step 34 of the deciphering lifecycle operating over Ring $\mathbb{Z}/22\mathbb{Z}$ (`((n % 22) + 22) % 22`), the SDK cannot model linear polygraphic block ciphers or perform known-plaintext linear cryptanalysis.

---

## 2. Outcome & User Value (Survives-Without-You)
A standalone, pure mathematical component quad (`modular-matrix-multiplication.types.ts`, `modular-matrix-multiplication.test.ts`, `modular-matrix-multiplication.ts`, `index.ts`) is implemented under `geometry/src/ciphers/paradigm-3/modular-matrix-multiplication/`.

It delivers `HillCipher`, `modularMatrixMultiplication`, and `decryptModularMatrixMultiplication`, providing:
1. **Modular Matrix Multiplication:** Computes $\mathbf{c} \equiv (\mathbf{p} \cdot K + \mathbf{b}) \pmod m$ and inverse $\mathbf{p} \equiv ((\mathbf{c} - \mathbf{b}) \cdot K^{-1}) \pmod m$ over Ring $\mathbb{Z}/22\mathbb{Z}$.
2. **Invertibility Validation:** Calculates $\det(K) \pmod m$, verifies $\gcd(\det(K), m) = 1$, and computes modular matrix inverse using the adjugate matrix.
3. **Block Chunking & Padding:** Automatically breaks strings and vectors into $n$-element blocks with configurable padding.
4. **DevEx & Ergonomics:** Fluent cipher instantiation, native iterability over key matrix rows (`for...of`), and diagnostic formatters (`.renderMatrix()`, `.toString()`, `.toJSON()`).
5. **The Documentation Law:** Exhaustive TSDoc annotations on all types, methods, and mathematical formulas with complexity metrics and runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `modular-matrix-multiplication.test.ts` covering all 8 developer scenarios: canonical invertible 2x2 matrix, singular matrix rejection, bijective roundtrip decryption, affine bias vector support, block padding invariants, safe Ring $\mathbb{Z}/22\mathbb{Z}$ modulo, native iterable ergonomics, and ASCII matrix rendering.
   - Verifies tests fail predictably (RED) with code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Formalizes `Matrix2D`, `HillCipherOptions`, and `HillCipherInterface` with strict `readonly` modifiers. Zero `: any`, zero `@ts-ignore`.
   - Authors compiling class skeleton and helper functions in `modular-matrix-multiplication.ts` with comprehensive TSDoc comments and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements determinant calculation, coprimality check, adjugate matrix derivation, modular matrix multiplication, and block chunking.
   - Drives all Phase 1 BDD unit tests to 100% GREEN without altering frozen signatures.
   - Authors public barrel in `index.ts`.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun test`, `bun x tsc`, and zero-defect static checks.
   - Verifies completion command: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/ciphers/paradigm-3/modular-matrix-multiplication/modular-matrix-multiplication.test.ts`.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] `HillCipher` validates that $\gcd(\det(K), m) = 1$, throwing `SingularMatrixError` if singular.
- [ ] Safe Ring $\mathbb{Z}/22\mathbb{Z}$ modulo arithmetic `((n % 22) + 22) % 22` strictly enforced across all operations.
- [ ] Bijective roundtrip identity verified: $\text{decrypt}(\text{encrypt}(x)) === x$.
- [ ] Correctly derives modular inverse matrix via adjugate formulation.
- [ ] Supports affine displacement bias vector $\mathbf{b}$.
- [ ] Native iterability over key matrix rows supported.
- [ ] ASCII matrix visualizer (`renderMatrix()`) produces clean terminal formatting.
- [ ] Every method contains comprehensive TSDoc comments with `@example` blocks.
- [ ] `bun test geometry/src/ciphers/paradigm-3/modular-matrix-multiplication/modular-matrix-multiplication.test.ts` exits with code `0`.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: TB-43 Modular Matrix Multiplication Block Cipher Quad (Hill Cipher)
- **Directory:** `tb-01-modular-matrix-cipher/`
- **Target Workspace:** `geometry/src/ciphers/paradigm-3/modular-matrix-multiplication/`
- **Target Files:**
  - `geometry/src/ciphers/paradigm-3/modular-matrix-multiplication/modular-matrix-multiplication.types.ts`
  - `geometry/src/ciphers/paradigm-3/modular-matrix-multiplication/modular-matrix-multiplication.test.ts`
  - `geometry/src/ciphers/paradigm-3/modular-matrix-multiplication/modular-matrix-multiplication.ts`
  - `geometry/src/ciphers/paradigm-3/modular-matrix-multiplication/index.ts`
