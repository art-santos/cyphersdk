# Pre-Compiled Zero-Discovery Context: TB-42 Quad Grid Digram Substitution Quad (Four-Square)

- **Target Workspace:** `geometry/src/ciphers/paradigm-3/quad-grid-digram-substitution/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & 50-Step Lifecycle Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using isolated per-cipher SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, Quad Grid Digram Substitution (Four-Square) occupies **Step 33** within **Steps 31–35 (Paradigm 3: Polygraphic & Linear Matrix Block Ciphers)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE FOUR-SQUARE SITS                              │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Steps 1–5: Ingestion & Normalization (`Phrase`, `WordGroup`, `CipherWord`)             │
│            ▼                                                                           │
│ Steps 19–25: Cryptanalytic Profiling (digram profiling, IoC)                           │
│            ▼                                                                           │
│ Steps 31–35: Paradigm 3 — Polygraphic & Linear Matrix Block Ciphers:                   │
│   ├── Step 31: Digram Rectangle Substitution (Playfair)                                │
│   ├── Step 32: Dual Grid Digram Substitution (Two-Square)                              │
│   ├── Step 33: Quad Grid Digram Substitution (Four-Square) (THIS COMPONENT)            │
│   └── Step 34: Modular Matrix Multiplication Block Cipher (Hill Cipher)                │
│            ▼                                                                           │
│ Steps 41–45: Linguistic Filtration (Negative Selection Sieve & Word Morphology)        │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Upstream Producers:
- `Phrase` & `WordGroup` (Steps 1–5): Supplies text strings and digram vectors.
- `calculateFrequencyDistribution` (Step 19): Supplies digram frequency profiling.

### Downstream Consumers:
- Negative Selection Sieve (Steps 41–45): Tests decrypted digrams against lexical tables.
- Branching Hypothesis Tree (Steps 46–50): Records four-square key pair hypotheses.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { 
  quadGridDigramSubstitution, 
  decryptQuadGridDigramSubstitution, 
  FourSquareCipher 
} from "@geometry/matrix-sdk";

// 1. Flexible Construction & Factory Overloads
// Generate four-square system from two secret keys (TopRight and BottomLeft keys):
const cipher = FourSquareCipher.fromKeywords("SECRETKEY", "ANOTHERKEY", { padChar: "X" });

// Or from explicit 4-matrix quad:
const grids = {
  topLeft: [/* 5x5 */],
  topRight: [/* 5x5 */],
  bottomLeft: [/* 5x5 */],
  bottomRight: [/* 5x5 */]
};
const customCipher = new FourSquareCipher(grids);

// 2. Symmetrical Digram Encryption & Decryption
const plaintext = "HELLOWORLD";
const ciphertext = cipher.encrypt(plaintext);
const decrypted = cipher.decrypt(ciphertext);            // "HELLOWORLD" (Roundtrip verified)

// 3. Native Iterable Ergonomics
// Iterates over all 5 rows across the four grids
for (const quadRow of cipher) {
  console.log(`TL: [${quadRow.topLeft.join(',')}] | TR: [${quadRow.topRight.join(',')}]`);
}

// 4. Inspection & Diagnostic Formatters
console.log(cipher.toString());     // "FourSquareCipher(dims=5x5, pad='X', degenerateCases=0)"
console.log(cipher.renderQuad());   // 2x2 ASCII visualization of the four matrices
const json = cipher.toJSON();       // Plain JSON representation
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Law:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property, interface, and method in `quad-grid-digram-substitution.types.ts` and `quad-grid-digram-substitution.ts` must be decorated with comprehensive TSDoc comments containing:
- High-level mathematical explanation of quad-grid geometric coordinate intersections.
- Algorithmic time and space complexity ($O(N)$ where $N$ is text length).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Mathematical Foundations & Coordinate Transformations

### 1. Four-Square Matrix Configuration
Four $5 \times 5$ grids arranged in a $2 \times 2$ block:
```text
[ Top-Left (Plain 1)    ]  [ Top-Right (Key 1)       ]
[ Bottom-Left (Key 2)   ]  [ Bottom-Right (Plain 2)  ]
```

### 2. Symmetrical Coordinate Transformations
For plaintext digram $(p_1, p_2)$:
1. Find $(r_1, c_1)$ in Top-Left such that $\text{TopLeft}[r_1][c_1] = p_1$.
2. Find $(r_2, c_2)$ in Bottom-Right such that $\text{BottomRight}[r_2][c_2] = p_2$.
3. Intersection yields ciphertext:
   $$c_1 = \text{TopRight}[r_1][c_2], \quad c_2 = \text{BottomLeft}[r_2][c_1]$$

For decryption of $(c_1, c_2)$:
1. Find $(r_1, c_2)$ in Top-Right such that $\text{TopRight}[r_1][c_2] = c_1$.
2. Find $(r_2, c_1)$ in Bottom-Left such that $\text{BottomLeft}[r_2][c_1] = c_2$.
3. Plaintext letters are:
   $$p_1 = \text{TopLeft}[r_1][c_1], \quad p_2 = \text{BottomRight}[r_2][c_2]$$

**Zero Degenerate Cases:** Because $p_1$ and $p_2$ live in completely separate matrices, same-row or same-column collisions never cause collapse or require special-case rules.

---

## 5. Pre-Extracted Type Contracts (`quad-grid-digram-substitution.types.ts`)

```typescript
export type GridMatrix = readonly (readonly string[])[];

export interface FourSquareGrids {
  readonly topLeft: GridMatrix;
  readonly topRight: GridMatrix;
  readonly bottomLeft: GridMatrix;
  readonly bottomRight: GridMatrix;
}

export interface FourSquareOptions {
  readonly padChar?: string; // default 'X'
}

export interface FourSquareRowQuad {
  readonly rowIndex: number;
  readonly topLeft: readonly string[];
  readonly topRight: readonly string[];
  readonly bottomLeft: readonly string[];
  readonly bottomRight: readonly string[];
}

export interface FourSquareCipherInterface extends Iterable<FourSquareRowQuad> {
  readonly grids: FourSquareGrids;
  readonly padChar: string;

  encrypt(plaintext: string): string;
  decrypt(ciphertext: string): string;
  renderQuad(): string;
  toString(): string;
  toJSON(): Record<string, unknown>;
}
```

---

## 6. Architectural Guardrails & Invariants

1. **Zero-any Mandate:** Zero `: any`, `as any`, `<any>`.
2. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.
3. **Safe Ring Modulo:** When processing numerical vectors or modular indices, wrap into Ring $\mathbb{Z}/22\mathbb{Z}$ via $\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$.
4. **Four Grid Dimension Validation:** All 4 matrices must have identical $5 \times 5$ dimensions. Throw `InvalidGridDimensionsError` on violation.
5. **Bijective Decryption:** Roundtrip decryption restores plaintext without distortion.
6. **Deep Immutability:** All returned objects and arrays deeply frozen with `Object.freeze()`.

---

## 7. Exact File Paths
- Target Component Directory: `geometry/src/ciphers/paradigm-3/quad-grid-digram-substitution/`
  - Types: `geometry/src/ciphers/paradigm-3/quad-grid-digram-substitution/quad-grid-digram-substitution.types.ts`
  - Tests: `geometry/src/ciphers/paradigm-3/quad-grid-digram-substitution/quad-grid-digram-substitution.test.ts`
  - Pure Implementation: `geometry/src/ciphers/paradigm-3/quad-grid-digram-substitution/quad-grid-digram-substitution.ts`
  - Barrel Export: `geometry/src/ciphers/paradigm-3/quad-grid-digram-substitution/index.ts`
