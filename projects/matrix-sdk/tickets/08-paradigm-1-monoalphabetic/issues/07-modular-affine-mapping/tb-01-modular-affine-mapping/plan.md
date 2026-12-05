# Stage Execution Plan: TB-36 Modular Affine Mapping Quad (General Affine Cipher)

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/ciphers/paradigm-1/modular-affine-mapping/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Implement the `modularAffineMapping`, `decryptModularAffineMapping`, and `ModularAffineCipher` domain entity quad under `geometry/src/ciphers/paradigm-1/modular-affine-mapping/`.

In the `@geometry/matrix-sdk` 50-step deciphering lifecycle (Step 37 of Paradigm 1: Monoalphabetic & Modular Involutions), this component generalizes all monoalphabetic linear transformations via the affine equation $c_j \equiv (a \cdot w_j + b) \pmod m$. It computes the modular multiplicative inverse $a^{-1} \pmod m$ via the Extended Euclidean Algorithm, rejects non-coprime multipliers ($\gcd(a, m) \ne 1$), and guarantees bijectivity over Ring $\mathbb{Z}/22\mathbb{Z}$ (`((n % 22) + 22) % 22`).

The implementation must deliver an exceptional Developer Experience (DevEx):
- Flexible constructor overloads accepting $(a, b)$ keys and modulus.
- Automatic calculation of modular inverse $a^{-1} \pmod m$.
- Verified bijective roundtrip guarantee: $\text{decrypt}(\text{encrypt}(x)) === x$.
- Exhaustive 220-key brute-force iterator (`ModularAffineCipher.exhaustiveCrack()`).
- Inspection and diagnostic formatters (`.toString()`, `.toJSON()`).
- Strict adherence to the Documentation Law with exhaustive TSDoc on every method and type.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `projects/matrix-sdk/tickets/08-paradigm-1-monoalphabetic/issues/07-modular-affine-mapping/tb-01-modular-affine-mapping/context.md` (Pre-compiled zero-discovery context, contracts, and formulas).
2. `geometry/src/core/cipher-word/cipher-word.types.ts` (Vector representation reference).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/ciphers/paradigm-1/modular-affine-mapping/modular-affine-mapping.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in test suite asserting the complete DevEx contract across 8 distinct BDD scenarios:
  1. **Coprime Encryption and Decryption:**
     - **Given** affine key $(a=3, b=7)$, **When** computing modular inverse, **Then** $a^{-1} \equiv 15 \pmod{22}$ and encryption/decryption roundtrip succeeds without distortion.
  2. **Non-Coprime Error Rejection:**
     - **Given** a multiplier $a$ where $\gcd(a, 22) \ne 1$ (e.g. $a=2, 4, 11$), **When** attempting cipher construction, **Then** it throws a typed non-coprime error.
  3. **Bijective Inversion Invariant:**
     - **Given** any text string or numerical vector, **When** decrypting ciphertext, **Then** $\text{decrypt}(\text{encrypt}(x)) === x$ holds identically.
  4. **String and Numerical Vector Overloads:**
     - **Given** string inputs or numerical vectors, **When** invoking `encrypt`/`decrypt` or `encryptVector`/`decryptVector`, **Then** both representation formats transform isomorphically.
  5. **All 10 Invertible Hebrew Multipliers:**
     - **Given** the 10 coprimes to 22 ($\{1, 3, 5, 7, 9, 13, 15, 17, 19, 21\}$), **When** computing inverses, **Then** $(a \cdot a^{-1}) \pmod{22} = 1$ is verified for all 10 values.
  6. **Safe Ring Modulo Invariant:**
     - **Given** affine arithmetic $f(x) = (ax + b) \pmod{22}$, **When** negative or out-of-range inputs occur, **Then** values map safely into Ring $\mathbb{Z}/22\mathbb{Z}$ via $\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$.
  7. **Exhaustive Key Space Crack:**
     - **Given** ciphertext, **When** `crackAffine` is executed, **Then** it exhaustively explores all $10 \times 22 = 220$ affine key hypotheses.
  8. **Diagnostic Inspection:**
     - **Given** an `AffineCipher`, **When** calling `.toString()`, **Then** it returns formatted summary string.
- **Verification:** Execute `bun test geometry/src/ciphers/paradigm-1/modular-affine-mapping/modular-affine-mapping.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/ciphers/paradigm-1/modular-affine-mapping/modular-affine-mapping.types.ts`
  - `geometry/src/ciphers/paradigm-1/modular-affine-mapping/modular-affine-mapping.ts`
  - `geometry/src/ciphers/paradigm-1/modular-affine-mapping/index.ts`
- **Action Requirements:**
  1. **Types (`modular-affine-mapping.types.ts`):**
     - Formalize `AffineKey`, `AffineOptions`, `AffineCandidateResult`, and `ModularAffineCipherInterface`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`modular-affine-mapping.ts`):**
     - Implement `ModularAffineCipher` class shell, `modularAffineMapping`, and `decryptModularAffineMapping`.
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
- **Target File:** `geometry/src/ciphers/paradigm-1/modular-affine-mapping/modular-affine-mapping.ts`
- **Action Requirements:**
  1. Ingest frozen type signatures and implement all method bodies:
     - Extended Euclidean algorithm computing $\gcd(a, m)$ and modular inverse $a^{-1} \pmod m$.
     - Encryption $(a \cdot x + b) \pmod m$ and decryption $a^{-1} \cdot (y - b) \pmod m$.
     - Bi-directional character mapping.
     - Exhaustive 220-key crack generator.
     - Safe modulo arithmetic for Ring $\mathbb{Z}/22\mathbb{Z}$.
     - Deep freezing with `Object.freeze()`.
     - Diagnostic formatting (`toString()`, `toJSON()`).
  2. Strict preservation of frozen signatures established by the Curry-Howard architect.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. Run `bun test geometry/src/ciphers/paradigm-1/modular-affine-mapping/modular-affine-mapping.test.ts` (Assert 100% green).
  2. Run `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun test geometry/src/ciphers/paradigm-1/modular-affine-mapping/modular-affine-mapping.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** All 8 BDD test scenarios pass green with zero failures and clean TypeScript compilation.
