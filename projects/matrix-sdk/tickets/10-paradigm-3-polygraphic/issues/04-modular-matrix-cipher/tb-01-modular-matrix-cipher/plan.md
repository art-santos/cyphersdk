# Stage Execution Plan: TB-43 Modular Matrix Multiplication Block Cipher Quad (Hill Cipher)

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/ciphers/paradigm-3/modular-matrix-multiplication/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Implement the `modularMatrixMultiplication`, `decryptModularMatrixMultiplication`, and `HillCipher` domain entity quad under `geometry/src/ciphers/paradigm-3/modular-matrix-multiplication/`.

In the `@geometry/matrix-sdk` 50-step deciphering lifecycle (Step 34 of Paradigm 3: Polygraphic & Linear Matrix Block Ciphers), this component implements Lester Hill's linear matrix multiplication block cipher ($\mathbf{c} \equiv (\mathbf{p} \cdot K + \mathbf{b}) \pmod m$). Operating over modular rings like $\mathbb{Z}/22\mathbb{Z}$ (`((n % 22) + 22) % 22`), it computes determinants, verifies coprimality ($\gcd(\det(K), m) = 1$), derives the adjugate modular inverse $K^{-1} \pmod m$, and performs linear block encryption and decryption.

The implementation must deliver an exceptional Developer Experience (DevEx):
- Flexible constructor overloads accepting 2D matrix arrays or affine configurations with bias vectors.
- Automated determinant calculation and modular matrix inversion.
- Verified roundtrip decryption: `decrypt(encrypt(x)) === x`.
- Native iterable ergonomics (`for (const row of cipher)` yielding matrix rows).
- Formatted ASCII matrix visualizer (`.renderMatrix()`, `.toString()`, `.toJSON()`).
- Strict adherence to the Documentation Law with exhaustive TSDoc on every method and type.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `projects/matrix-sdk/tickets/10-paradigm-3-polygraphic/issues/04-modular-matrix-cipher/tb-01-modular-matrix-cipher/context.md` (Pre-compiled zero-discovery context, contracts, and formulas).
2. `geometry/src/core/cipher-word/cipher-word.types.ts` (Vector representation reference).
3. `geometry/src/core/word-group/word-group.types.ts` (2D batch collection reference).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/ciphers/paradigm-3/modular-matrix-multiplication/modular-matrix-multiplication.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in test suite asserting the complete DevEx contract across 8 distinct BDD scenarios:
  1. **Canonical Invertible Matrix (2x2):**
     - **Given** matrix $K = \begin{pmatrix} 3 & 2 \\ 7 & 5 \end{pmatrix} \pmod{22}$ with $\det(K) = 1$, **When** encrypting and decrypting blocks, **Then** exact modular roundtrip is verified.
  2. **Singular Matrix Rejection:**
     - **Given** a matrix where $\gcd(\det(K), 22) \ne 1$ (e.g. $\det(K) = 2$ or $11$), **When** attempting cipher instantiation, **Then** it throws `SingularMatrixError`.
  3. **Bijective Invertibility Roundtrip:**
     - **Given** any plaintext string or numerical vector, **When** decrypting the ciphertext, **Then** `decrypt(encrypt(x)) === x` is asserted identically.
  4. **Affine Bias Vector Support:**
     - **Given** an affine Hill cipher with bias vector $\mathbf{b} \ne \mathbf{0}$, **When** transformed, **Then** encryption $\mathbf{c} = (K\mathbf{p} + \mathbf{b}) \pmod{22}$ and decryption $\mathbf{p} = K^{-1}(\mathbf{c} - \mathbf{b}) \pmod{22}$ succeed.
  5. **Block Padding Invariant:**
     - **Given** vectors whose length is not divisible by matrix dimension $n$, **When** partitioned into blocks, **Then** trailing elements are padded with `padValue`.
  6. **Safe Ring Modulo Invariant:**
     - **Given** matrix products and subtractions, **When** negative or out-of-range elements occur, **Then** values adhere strictly to Ring $\mathbb{Z}/22\mathbb{Z}$ via $\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$.
  7. **Native Iterable Ergonomics:**
     - **Given** a `HillCipher`, **When** iterated via `for...of` or spread `[...cipher]`, **Then** it yields rows of the key matrix and unpacks into a 2D matrix array.
  8. **Diagnostic Inspection & ASCII Matrix:**
     - **Given** a `HillCipher`, **When** calling `.toString()` or `.renderMatrix()`, **Then** it produces formatted summary and aligned text matrix representation.
- **Verification:** Execute `bun test geometry/src/ciphers/paradigm-3/modular-matrix-multiplication/modular-matrix-multiplication.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/ciphers/paradigm-3/modular-matrix-multiplication/modular-matrix-multiplication.types.ts`
  - `geometry/src/ciphers/paradigm-3/modular-matrix-multiplication/modular-matrix-multiplication.ts`
  - `geometry/src/ciphers/paradigm-3/modular-matrix-multiplication/index.ts`
- **Action Requirements:**
  1. **Types (`modular-matrix-multiplication.types.ts`):**
     - Formalize `Matrix2D`, `HillCipherOptions`, and `HillCipherInterface`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`modular-matrix-multiplication.ts`):**
     - Implement `HillCipher` class shell, `modularMatrixMultiplication`, and `decryptModularMatrixMultiplication`.
     - Satisfy the **Documentation Law**: Add comprehensive TSDoc comments on EVERY method and property explaining the mathematical algorithm, complexity, parameter/return guarantees, and runnable `@example` blocks.
     - Stub methods with throwing typed errors or stubs containing `// IMPLEMENTER INSTRUCTIONS:`.
  3. **Barrel Export (`index.ts`):**
     - Re-export all types, cipher class, and helper functions.
  4. **Compile-Time Proof Gate:**
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/ciphers/paradigm-3/modular-matrix-multiplication/modular-matrix-multiplication.ts`
- **Action Requirements:**
  1. Ingest frozen type signatures and implement all method bodies:
     - Determinant computation and Extended Euclidean coprime check $\gcd(\det(K), m) = 1$.
     - Adjugate matrix computation and modular inverse $K^{-1} \equiv (\det(K))^{-1} \cdot \text{adj}(K) \pmod m$.
     - Vector-matrix multiplication $(\mathbf{p} \cdot K + \mathbf{b}) \pmod m$ and inverse $((\mathbf{c} - \mathbf{b}) \cdot K^{-1}) \pmod m$.
     - Block chunking and padding.
     - Deep freezing with `Object.freeze()`.
     - Diagnostic formatting (`renderMatrix()`, `toString()`, `toJSON()`).
  2. Strict preservation of frozen signatures established by the Curry-Howard architect.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. Run `bun test geometry/src/ciphers/paradigm-3/modular-matrix-multiplication/modular-matrix-multiplication.test.ts` (Assert 100% green).
  2. Run `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun test geometry/src/ciphers/paradigm-3/modular-matrix-multiplication/modular-matrix-multiplication.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** All 8 BDD test scenarios pass green with zero failures and clean TypeScript compilation.
