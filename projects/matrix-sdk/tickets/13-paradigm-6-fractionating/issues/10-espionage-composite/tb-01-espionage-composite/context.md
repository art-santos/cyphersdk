# Pre-Compiled Zero-Discovery Context: TB-69 `Espionage Composite Master Quad (The VIC Cipher)`

- **Target Workspace:** `src/ciphers/paradigm-6/espionage-composite-master/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using isolated per-cipher SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `Espionage Composite Master Quad (The VIC Cipher)` (The VIC Cipher) operates at **Step 36: Paradigm 6: Fractionating & Coordinate Ciphers**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE ESPIONAGE COMPOSITE MASTER QUAD (THE VIC CIPHER) SITS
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
│ 4. Step 36 Transformation (Paradigm 6: Fractionating & Coordinate):                                         │
│    EspionageCompositeMaster executes deterministic encrypt/decrypt transformations                 │
│                                                                                        │
│ 5. Downstream Consumers of Deciphered Vectors:                                         │
│    ├── Linguistic Filtration: WordGroup.filterValid() via Hebrew Lexicon               │
│    ├── Geometric Pattern Engine: Keystone junctions, Eulerian circuits, D4 symmetries │
│    └── LibSQL Event Store: Branching hypothesis tree snapshot and recipe export        │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

Espionage Composite Master Quad (The VIC Cipher) bridges raw numerical vectors and domain cryptanalysis. In historical deciphering workflows, it transforms ciphertext vectors into candidate plaintext representations while strictly preserving ring invariants in $\mathbb{Z}/22\mathbb{Z}$.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { EspionageCompositeMaster } from "@geometry/matrix-sdk";

// 1. Flexible Construction Overloads & Static Factories
const cipher = new EspionageCompositeMaster({
  /* config options */
});
const cipherFromFactory = EspionageCompositeMaster.create({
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
console.log(cipher.toString());     // "EspionageCompositeMaster(...)"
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

## 4. Pre-Extracted Type Contracts (`espionage-composite-master.types.ts`)

```typescript
export interface EspionageCompositeConfig {
  readonly date: number;
  readonly personalNumber: number;
  readonly phrase: readonly number[];
  readonly checkerboard: StraddlingCheckerboardDefinition;
  readonly transpositionKeys: readonly [readonly number[], readonly number[]];
}

export interface EncryptResult {
  readonly ciphertext: readonly number[];
}

export interface DecryptResult {
  readonly plaintext: readonly number[];
}

/**
 * Public interface defining the complete contract of EspionageCompositeMaster.
 */
export interface EspionageCompositeMasterInterface {
  readonly config: EspionageCompositeConfig;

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
$$C = T_2 \circ T_1(\text{Mod10Add}(\text{Checkerboard}(P), \text{LaggedFib}(K)))$$

### Modulo Ring $\mathbb{Z}/22\mathbb{Z}$ Safe Arithmetic:
$$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$

Most complex historical field cipher. 1) Key derivation from date and agent phrase. 2) Lagged Fibonacci generator producing digit keystream. 3) Straddling checkerboard fractionating text to digits. 4) Non-carrying mod 10 addition. 5) Double disrupted columnar transposition with triangular stepping.

---

## 6. Architectural Guardrails & Invariants

1. **Zero-any Mandate:** Absolutely zero `: any`, `as any`, or `<any>`.
2. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`, or `@ts-expect-error`.
3. **Deep Immutability:** Internal arrays and objects are frozen using `Object.freeze()`. Input vectors (`readonly number[]`) are never mutated in place; always return fresh readonly arrays.
4. **Input Defense:** Constructor clones incoming vectors defensively before freezing. Invalid dimensions, negative moduli, or singular configurations throw typed domain errors.
5. **Ring $\mathbb{Z}/22\mathbb{Z}$ Safe Arithmetic:** All modular arithmetic operations must strictly apply `((n % 22) + 22) % 22` to guarantee positive residue in $[0..21]$.

---

## 7. Exact File Paths

- **Target Component Directory:** `src/ciphers/paradigm-6/espionage-composite-master/`
  - Types: `src/ciphers/paradigm-6/espionage-composite-master/espionage-composite-master.types.ts`
  - Tests: `src/ciphers/paradigm-6/espionage-composite-master/espionage-composite-master.test.ts`
  - Pure Implementation: `src/ciphers/paradigm-6/espionage-composite-master/espionage-composite-master.ts`
  - Barrel Export: `src/ciphers/paradigm-6/espionage-composite-master/index.ts`
- **Neighboring References:**
  - `geometry/RULES.md`
  - `src/domain/errors/index.ts`
