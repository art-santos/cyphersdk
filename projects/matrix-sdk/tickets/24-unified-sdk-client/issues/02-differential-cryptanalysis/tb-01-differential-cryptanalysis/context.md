# Pre-Compiled Zero-Discovery Context: TB-134 Strict Hebrew Differential Cryptanalysis Quad

- **Target Workspace**: `@geometry/matrix-sdk` (`src/ciphers/differential/hebrew-differential-key/`)
- **Target Package**: `@geometry/matrix-sdk`
- **Parent Issue**: `../issue.md`
- **Companion Plan**: `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using local SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, Differential Cryptanalysis operates across **Steps 26–30 (Key Recovery: Implied Key Regularity & Rotor Stepping Extraction)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE DifferentialCryptanalysis SITS                │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Steps 1–5:   Ingestion & Normalization (Phrase, WordGroup, CipherWord)                 │
│ Steps 6–10:  Linguistic Morphology (Ktiv Male/Kaser, Qeri/Ketiv)                       │
│ Steps 11–18: Matrix Optics & Topology (Rashei/Sofei, Toroidal wrap, D4 Dihedral)      │
│ Steps 19–25: Cryptanalytic Profiling (Frequency Chi-Sq, IoC, Kasiski, Autocorrelation) │
│                                                                                        │
│ Steps 26–30: Key Recovery & Implied Regularity ◄── [THIS COMPONENT]                    │
│   ├── Step 26: Turing Crib Dragging across Ciphertext Vectors                          │
│   ├── Step 27: Strict Hebrew Differential Key Extraction (Ring Z/22Z)                  │
│   ├── Step 28: First-Order Delta Stepping Regularity Check                             │
│   ├── Step 29: Caesar Constant Shift Extraction                                        │
│   └── Step 30: Multi-Wheel Stepping Hypothesis Construction                            │
│                                                                                        │
│ Steps 31–40: Historical Cipher Paradigms 1–8 (Monoalphabetic through Hermetic Grids)   │
│ Steps 41–45: Filtration & Discovery (Soundex, Negative Sieve, Positive Patterns)       │
│ Steps 46–50: Persistence, Export & Unified SDK Client                                  │
│                                                                                        │
│ Upstream Producers:                                                                    │
│   └── CipherWord (ciphertext numerical vectors) & Plaintext Candidate Cribs            │
│ Downstream Consumers:                                                                  │
│   ├── Turing Crib Dragging Solver (implied key validation)                             │
│   ├── Rotor Cipher Solvers (Enigma, M-209, Lorenz pin stepping recovery)               │
│   └── Unified CipherSDK (`CipherWord.diskCypherTo(crib)`)                             │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

Differential cryptanalysis in Ring $\mathbb{Z}/22\mathbb{Z}$ evaluates the vector difference between candidate plaintext cribs and ciphertext vectors. By analyzing the derived key vector and its first-order discrete derivatives ($\Delta_i = \mathbf{k}_{i+1} - \mathbf{k}_i \pmod{22}$), the engine instantly identifies Caesar shifts (constant keys) and mechanical rotor stepping (linear delta keys).

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import {
  extractDifferentialKey,
  CipherWord,
  type DifferentialKeyResult,
} from "@geometry/matrix-sdk";

// 1. Numerical Vectors in Ring Z/22Z
// Ciphertext: [4, 5, 6, 7] (shifted by constant 3 from [1, 2, 3, 4])
const ciphertext = new CipherWord([4, 5, 6, 7]);
const plaintextCrib = new CipherWord([1, 2, 3, 4]);

// 2. Direct Differential Key Extraction
const result: DifferentialKeyResult = extractDifferentialKey(ciphertext, plaintextCrib);

console.log(result.keyVector); // [3, 3, 3, 3]
console.log(result.isConstant); // true (Caesar shift)
console.log(result.constantShift); // 3
console.log(result.isLinearProgression); // true (delta = 0)

// 3. Dynamic Rotor Stepping Detection (e.g. progressive shift: key = [1, 3, 5, 7])
const rotorCiphertext = new CipherWord([2, 5, 8, 11]);
const rotorCrib = new CipherWord([1, 2, 3, 4]);
const rotorResult = extractDifferentialKey(rotorCiphertext, rotorCrib);

console.log(rotorResult.keyVector); // [1, 3, 5, 7]
console.log(rotorResult.isConstant); // false
console.log(rotorResult.isLinearProgression); // true
console.log(rotorResult.stepDelta); // 2 (stepping increment)

// 4. Fluent Word Method Integration
const diffKey = ciphertext.diskCypherTo(plaintextCrib);
console.log(diffKey.keyVector); // [3, 3, 3, 3]
console.log(diffKey.toString()); // "DifferentialKeyResult(key: [3, 3, 3, 3], constant: 3)"
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Specification:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property and function in `hebrew-differential-key.types.ts` and `hebrew-differential-key.ts` must be decorated with comprehensive TSDoc comments containing:
- Mathematical differential formula in Ring $\mathbb{Z}/22\mathbb{Z}$:
  $$\mathbf{k}_i = ((\mathbf{w}_i - \mathbf{p}_i) \pmod{22} + 22) \pmod{22}$$
  $$\Delta_i = ((\mathbf{k}_{i+1} - \mathbf{k}_i) \pmod{22} + 22) \pmod{22}$$
- Safe Hebrew modulo Ring $\mathbb{Z}/22\mathbb{Z}$ preservation:
  $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
- Algorithmic complexity ($O(L)$ where $L$ is vector length).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`hebrew-differential-key.types.ts`)

```typescript
import { Schema } from "effect";

/**
 * Thrown when comparing vectors of unequal length.
 */
export class VectorDimensionMismatchError extends Schema.TaggedError<VectorDimensionMismatchError>()(
  "VectorDimensionMismatchError",
  {
    expectedLength: Schema.Number,
    actualLength: Schema.Number,
    message: Schema.String,
  }
) {}

/**
 * Quantitative results of differential cryptanalysis between ciphertext and plaintext crib.
 */
export interface DifferentialKeyResult {
  /** Extracted key vector in Ring Z/22Z: k_i = (w_i - p_i) mod 22. */
  readonly keyVector: readonly number[];
  /** Sequence of first-order discrete derivatives: Delta_i = (k_{i+1} - k_i) mod 22. */
  readonly deltaVector: readonly number[];
  /** True if delta_0 = delta_1 = ... = delta_{L-2} (linear progression). */
  readonly isLinearProgression: boolean;
  /** Step increment if key is linear progression, otherwise undefined. */
  readonly stepDelta?: number;
  /** True if all key elements are identical (Caesar shift). */
  readonly isConstant: boolean;
  /** Constant shift value if isConstant is true, otherwise undefined. */
  readonly constantShift?: number;

  /** Diagnostic string summary. */
  toString(): string;
  /** JSON-serializable snapshot. */
  toJSON(): Record<string, unknown>;
}

/**
 * Standalone pure function extracting differential key in Ring Z/mZ.
 */
export type ExtractDifferentialKeyFn = (
  ciphertext: readonly number[] | { readonly values: readonly number[] },
  plaintextCrib: readonly number[] | { readonly values: readonly number[] },
  modulus?: number
) => DifferentialKeyResult;
```

---

## 5. Architectural Guardrails & Invariants

1. **Zero-any Governance**: Absolute prohibition of `: any`, `as any`, `<any>`.
2. **Zero Suppression**: Zero `@ts-ignore` or `@ts-expect-error`.
3. **Safe Ring Modulo**: Always use safe double-modulo arithmetic to prevent negative modulo results:
   `((n % 22) + 22) % 22`.
4. **Dimension Equality**: Vectors must have equal length $L$; mismatched lengths throw `VectorDimensionMismatchError`.
5. **Deep Freezing**: All returned key vectors and results are frozen using `Object.freeze()`.

---

## 6. Exact File Paths
- Target Component Directory: `src/ciphers/differential/hebrew-differential-key/`
  - Types: `src/ciphers/differential/hebrew-differential-key/hebrew-differential-key.types.ts`
  - Tests: `src/ciphers/differential/hebrew-differential-key/hebrew-differential-key.test.ts`
  - Pure Implementation: `src/ciphers/differential/hebrew-differential-key/hebrew-differential-key.ts`
  - Barrel Export: `src/ciphers/differential/hebrew-differential-key/index.ts`
- Neighboring References:
  - `src/core/cipher-word/index.ts`
