# Pre-Compiled Zero-Discovery Context: TB-55 `Multi Wheel Rotation & Reflector Quad (Enigma I/M3/M4)`

- **Target Workspace:** `src/ciphers/paradigm-5/multi-wheel-rotation/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using isolated per-cipher SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `Multi Wheel Rotation & Reflector Quad (Enigma I/M3/M4)` (Enigma Machine (I / M3 / M4)) operates at **Step 35: Paradigm 5: Mechanical Rotor, Pin-Wheel & Stepping Machines**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE MULTI WHEEL ROTATION & REFLECTOR QUAD (ENIGMA I/M3/M4) SITS
├────────────────────────────────────────────────────────────────────────────────────────┤
│ 1. Text Ingestion & Normalization:                                                     │
│    cyphersdk.newPhrase("...") ──► Returns normalized `Phrase`                          │
│                                                                                        │
│ 2. Tokenization & Vector Decomposition:                                                │
│    Phrase decomposes words into `WordGroup` (2D batch) composed of `CipherWord` (1D)   │
│                                                                                        │
│ 3. Cryptanalytic Profiling:                                                            │
│    Tested for IoC, Kasiski periodicity, and letter frequency distributions             │
│                                                                                        │
│ 4. Step 35 Transformation (Paradigm 5: Mechanical Rotors):                                         │
│    MultiWheelRotation executes deterministic encrypt/decrypt transformations                 │
│                                                                                        │
│ 5. Downstream Consumers of Deciphered Vectors:                                         │
│    ├── Linguistic Filtration: WordGroup.filterValid() via Hebrew Lexicon               │
│    ├── Geometric Pattern Engine: Keystone junctions, Eulerian circuits, D4 symmetries │
│    └── LibSQL Event Store: Branching hypothesis tree snapshot and recipe export        │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

Multi Wheel Rotation & Reflector Quad (Enigma I/M3/M4) bridges raw numerical vectors and domain cryptanalysis. In historical deciphering workflows, it transforms ciphertext vectors into candidate plaintext representations while strictly preserving ring invariants in $\mathbb{Z}/22\mathbb{Z}$.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { MultiWheelRotation } from "@geometry/matrix-sdk";

// 1. Flexible Construction Overloads & Static Factories
const cipher = new MultiWheelRotation({
  /* config options */
});
const cipherFromFactory = MultiWheelRotation.create({
  /* config options */
});

// 2. Pure Functional Transformation
const plaintext = [1, 13, 20, 12, 11, 4]; // Hebrew letter indices in Z/22Z
const ciphertext = cipher.encrypt(plaintext);
const decrypted = cipher.decrypt(ciphertext);

// Roundtrip algebraic identity: decrypt(encrypt(P)) === P
console.log(decrypted); // [1, 13, 20, 12, 11, 4]

// 3. Fluent Chaining & Transformations
const transformed = cipher
  .transform(plaintext)
  .map(v => ((v % 22) + 22) % 22);

// 4. Native Iterable Ergonomics & Indexing
for (const val of ciphertext) {
  console.log(val);
}
const firstChar = ciphertext.at(0);

// 5. Inspection & Diagnostic Formatters
console.log(cipher.toString());     // "MultiWheelRotation(...)"
console.log(cipher.toJSON());       // Serialized configuration state
console.log(cipher.toDebugTable()); // Diagnostic ASCII matrix representation
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Law:
> *"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."*

Every property and method in `<fn>.types.ts` and `<fn>.ts` must be decorated with comprehensive TSDoc comments containing:
- High-level mathematical explanation and ring constraints (e.g. $\mathbb{Z}/22\mathbb{Z}$).
- Algorithmic complexity ($O(N)$, $O(rows \times cols)$).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`multi-wheel-rotation.types.ts`)

```typescript
export interface RotorWiring {
  readonly forward: readonly number[];
  readonly turnoverNotches: readonly number[];
}

export interface MultiWheelRotationConfig {
  readonly rotors: readonly RotorWiring[];
  readonly initialPositions: readonly number[];
  readonly ringSettings?: readonly number[];
  readonly reflector: readonly number[];
  readonly plugboard?: readonly (readonly [number, number])[];
  readonly alphabetSize?: number;
}

export interface EncryptResult {
  readonly ciphertext: readonly number[];
}

export interface DecryptResult {
  readonly plaintext: readonly number[];
}

/**
 * Public interface defining the complete contract of MultiWheelRotation.
 */
export interface MultiWheelRotationInterface {
  readonly config: MultiWheelRotationConfig;

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector.
   */
  encrypt(plaintext: readonly number[]): readonly number[];

  /**
   * Decrypts a ciphertext numerical vector back into a plaintext vector.
   */
  decrypt(ciphertext: readonly number[]): readonly number[];

  /**
   * Executes a direct functional transformation pipeline.
   */
  transform(input: readonly number[]): readonly number[];

  /**
   * Formats the cipher instance as a diagnostic string representation.
   */
  toString(): string;

  /**
   * Serializes the cipher state into a JSON-compatible record.
   */
  toJSON(): Record<string, unknown>;
}
```

---

## 5. Mathematical Formula & Modulo Ring Invariants

### Primary Transformation Formula:
$$E = S \circ P_1 \circ P_2 \circ P_3 \circ U \circ P_3^{-1} \circ P_2^{-1} \circ P_1^{-1} \circ S$$

### Modulo Ring $\mathbb{Z}/22\mathbb{Z}$ Safe Arithmetic:
$$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$

Rotor transformation P_j = R_{\theta_j} \circ \sigma_j \circ R_{\theta_j}^{-1}. Stepping occurs before enciphering: fast rotor steps every char; middle rotor steps on notch and exhibits double stepping anomaly; reflector U is self-inverse without fixed points (U(x) != x). Plugboard S is reciprocal involution.

---

## 6. Architectural Guardrails & Invariants

1. **Zero-any Mandate:** Absolutely zero `: any`, `as any`, or `<any>`.
2. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`, or `@ts-expect-error`.
3. **Deep Immutability:** Internal arrays and objects are frozen using `Object.freeze()`. Input vectors (`readonly number[]`) are never mutated in place; always return fresh readonly arrays.
4. **Input Defense:** Constructor clones incoming vectors defensively before freezing. Invalid dimensions, negative moduli, or singular configurations throw typed domain errors.
5. **Ring $\mathbb{Z}/22\mathbb{Z}$ Safe Arithmetic:** All modular arithmetic operations must strictly apply `((n % 22) + 22) % 22` to guarantee positive residue in $[0..21]$.

---

## 7. Exact File Paths

- **Target Component Directory:** `src/ciphers/paradigm-5/multi-wheel-rotation/`
  - Types: `src/ciphers/paradigm-5/multi-wheel-rotation/multi-wheel-rotation.types.ts`
  - Tests: `src/ciphers/paradigm-5/multi-wheel-rotation/multi-wheel-rotation.test.ts`
  - Pure Implementation: `src/ciphers/paradigm-5/multi-wheel-rotation/multi-wheel-rotation.ts`
  - Barrel Export: `src/ciphers/paradigm-5/multi-wheel-rotation/index.ts`
- **Neighboring References:**
  - `geometry/RULES.md`
  - `src/domain/errors/index.ts`
