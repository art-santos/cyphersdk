# Pre-Compiled Zero-Discovery Context: TB-37 Homophonic Stochastic Mapping Quad (Ibn Durayhim)

- **Target Workspace:** `geometry/src/ciphers/paradigm-2/homophonic-stochastic-mapping/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & 50-Step Lifecycle Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using isolated per-cipher SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, Homophonic Stochastic Mapping (Ibn Durayhim) occupies **Step 31** within **Steps 31–35 (Paradigm 2: Homophonic Substitution & Syllabic Nomenclators)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE IBN DURAYHIM HOMOPHONIC CIPHER SITS           │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Steps 1–5: Ingestion & Normalization (`Phrase`, `WordGroup`, `CipherWord`)             │
│            ▼                                                                           │
│ Steps 19–25: Cryptanalytic Profiling:                                                  │
│   ├── Step 19: Frequency Distribution (reveals flattened unigram spectrum)             │
│   └── Step 20: Index of Coincidence (IoC drops close to uniform 1/|tokens|)           │
│            ▼                                                                           │
│ Steps 31–35: Paradigm 2 — Homophonic Substitution & Syllabic Nomenclators:             │
│   ├── Step 31: Homophonic Stochastic Mapping (Ibn Durayhim) (THIS COMPONENT)           │
│   ├── Step 32: Hybrid Syllabic Codebook (Diplomatic Nomenclator)                       │
│   └── Step 33: Syllabic Cancelling Nomenclator (The Great Cipher of Louis XIV)         │
│            ▼                                                                           │
│ Steps 41–45: Linguistic Filtration (Negative Selection Sieve & Candidate Pruning)     │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Upstream Producers:
- `calculateFrequencyDistribution` (Step 19): Computes unigram letter frequencies $p(s)$ to size homophone pools.
- `Phrase` & `WordGroup` (Steps 1–5): Supplies text or numerical vectors $\mathbf{w} \in (\mathbb{Z}/22\mathbb{Z})^N$.

### Downstream Consumers:
- Diplomatic Hybrid Nomenclator (Step 32): Incorporates homophonic letter substitutions for words not in the syllabic codebook.
- Negative Selection Sieve (Steps 41–45): Tests homophone candidate assignments against lexicon roots.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { 
  homophonicStochasticMapping, 
  decryptHomophonicMapping, 
  HomophonicCipher, 
  HEBREW_LETTER_FREQUENCIES_22 
} from "@geometry/matrix-sdk";

// 1. Flexible Construction & Factory Overloads
// Generate homophone table automatically from letter frequencies (100 total tokens)
const cipher = HomophonicCipher.fromFrequencyTable(HEBREW_LETTER_FREQUENCIES_22, 100, {
  seed: 42 // Seeded PRNG for reproducible test encryption
});

// Or from explicit homophone token pools:
const explicitTable = {
  "א": [10, 25, 33, 44, 88], // High frequency letter -> 5 tokens
  "ז": [99]                  // Rare letter -> 1 token
};
const customCipher = new HomophonicCipher(explicitTable);

// 2. Encryption (Stochastic) & Decryption (Deterministic)
const plaintext = "אזא";
const encryptedTokens = customCipher.encrypt(plaintext); // e.g. [33, 99, 10]
const decrypted = customCipher.decrypt(encryptedTokens);  // "אזא" (Exact deterministic roundtrip)

// 3. Statistical Inspection
const chi2 = customCipher.estimateOutputChiSquared();     // Proves frequency flattening

// 4. Native Iterable Ergonomics
// Iterates over [char, tokenPool] entries
for (const [char, pool] of customCipher) {
  console.log(`Character '${char}': pool size=${pool.length}, tokens=[${pool.join(', ')}]`);
}

// 5. Inspection & Diagnostic Formatters
console.log(customCipher.toString());     // "HomophonicCipher(characters=22, totalTokens=100, deterministic=true)"
const json = customCipher.toJSON();       // Plain JSON representation
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Law:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property, interface, and method in `homophonic-stochastic-mapping.types.ts` and `homophonic-stochastic-mapping.ts` must be decorated with comprehensive TSDoc comments containing:
- High-level mathematical explanation and ring constraints ($\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`).
- Algorithmic time and space complexity ($O(N)$ for encryption and decryption with hash table lookup).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Mathematical Foundations & Formulas

### 1. Homophonic Codebook Partition
Let alphabet $\Sigma = \{s_0, \dots, s_{m-1}\}$ and token space $\Omega$ with $|\Omega| = M > m$.
A valid homophonic codebook is a disjoint partition of $\Omega$:
$$\Omega = \bigsqcup_{s \in \Sigma} H_s \quad \text{where } H_a \cap H_b = \emptyset \quad \forall a \ne b$$
Pool sizing approximates letter frequency $p(s)$:
$$|H_s| \approx \lfloor M \cdot p(s) \rceil \quad \text{such that} \quad \sum_{s \in \Sigma} |H_s| = M$$

### 2. Stochastic Encryption
For each symbol $x \in \Sigma$, sample token $t$ uniformly from pool $H_x$:
$$t \sim \mathcal{U}(H_x)$$

### 3. Deterministic Decryption
Because pools $H_s$ are strictly disjoint, the reverse mapping $R: \Omega \to \Sigma$ is well-defined:
$$R(t) = s \iff t \in H_s$$

---

## 5. Pre-Extracted Type Contracts (`homophonic-stochastic-mapping.types.ts`)

```typescript
export type HomophoneToken = number | string;

export interface HomophoneTable {
  readonly [char: string]: readonly HomophoneToken[];
}

export interface HomophonicOptions {
  readonly seed?: number; // PRNG seed for deterministic testing
  readonly modulus?: number; // default 22
}

export interface HomophonicCipherInterface extends Iterable<readonly [string, readonly HomophoneToken[]]> {
  readonly table: HomophoneTable;
  readonly totalTokens: number;
  readonly alphabetSize: number;

  encrypt(plaintext: string): readonly HomophoneToken[];
  decrypt(ciphertext: readonly HomophoneToken[]): string;
  getTokensForChar(char: string): readonly HomophoneToken[];
  getCharForToken(token: HomophoneToken): string | undefined;
  toString(): string;
  toJSON(): Record<string, unknown>;
}
```

---

## 6. Architectural Guardrails & Invariants

1. **Zero-any Mandate:** Zero `: any`, `as any`, `<any>`.
2. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.
3. **Disjoint Partition Invariant:** Every token in $\Omega$ must belong to at most one character pool. Throw `OverlappingTokenError` if duplicate tokens exist.
4. **Deterministic Decryption:** `decrypt(encrypt(x)) === x` must hold for any seed.
5. **Deep Immutability:** All returned objects and arrays deeply frozen with `Object.freeze()`.

---

## 7. Exact File Paths
- Target Component Directory: `geometry/src/ciphers/paradigm-2/homophonic-stochastic-mapping/`
  - Types: `geometry/src/ciphers/paradigm-2/homophonic-stochastic-mapping/homophonic-stochastic-mapping.types.ts`
  - Tests: `geometry/src/ciphers/paradigm-2/homophonic-stochastic-mapping/homophonic-stochastic-mapping.test.ts`
  - Pure Implementation: `geometry/src/ciphers/paradigm-2/homophonic-stochastic-mapping/homophonic-stochastic-mapping.ts`
  - Barrel Export: `geometry/src/ciphers/paradigm-2/homophonic-stochastic-mapping/index.ts`
