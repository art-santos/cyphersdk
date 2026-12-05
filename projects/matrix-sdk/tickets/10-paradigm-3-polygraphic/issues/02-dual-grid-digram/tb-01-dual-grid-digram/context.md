# Pre-Compiled Zero-Discovery Context: TB-41 Dual Grid Digram Substitution Quad (Two-Square)

- **Target Workspace:** `geometry/src/ciphers/paradigm-3/dual-grid-digram-substitution/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & 50-Step Lifecycle Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using isolated per-cipher SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, Dual Grid Digram Substitution (Two-Square) occupies **Step 32** within **Steps 31–35 (Paradigm 3: Polygraphic & Linear Matrix Block Ciphers)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE TWO-SQUARE SITS                               │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Steps 1–5: Ingestion & Normalization (`Phrase`, `WordGroup`, `CipherWord`)             │
│            ▼                                                                           │
│ Steps 19–25: Cryptanalytic Profiling (digram profiling, IoC)                           │
│            ▼                                                                           │
│ Steps 31–35: Paradigm 3 — Polygraphic & Linear Matrix Block Ciphers:                   │
│   ├── Step 31: Digram Rectangle Substitution (Playfair)                                │
│   ├── Step 32: Dual Grid Digram Substitution (Two-Square) (THIS COMPONENT)             │
│   ├── Step 33: Quad Grid Digram Substitution (Four-Square)                             │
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
- Branching Hypothesis Tree (Steps 46–50): Records dual grid key hypotheses.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { 
  dualGridDigramSubstitution, 
  decryptDualGridDigramSubstitution, 
  TwoSquareCipher 
} from "@geometry/matrix-sdk";

// 1. Flexible Construction & Factory Overloads
// Construct from two independent keywords:
const cipher = TwoSquareCipher.fromKeywords("EXAMPLE", "KEYWORD", {
  orientation: 'horizontal',
  padChar: 'X'
});

// Or from explicit 5x5 grid matrices:
const grid1 = [/* 5x5 */];
const grid2 = [/* 5x5 */];
const customCipher = new TwoSquareCipher(grid1, grid2);

// 2. Encryption & Symmetrical Decryption
const plaintext = "HELLOWORLD"; // Double 'LL' does NOT require splitting!
const ciphertext = cipher.encrypt(plaintext);
const decrypted = cipher.decrypt(ciphertext);            // "HELLOWORLD" (Roundtrip verified)

// 3. Coordinate Inspection
const pos1 = cipher.findInGrid1("H");                    // [0, 1]
const pos2 = cipher.findInGrid2("E");                    // [1, 3]

// 4. Native Iterable Ergonomics
// Iterates over pairs of rows from [Grid1, Grid2]
for (const [row1, row2] of cipher) {
  console.log(`G1: [${row1.join(', ')}] | G2: [${row2.join(', ')}]`);
}

// 5. Inspection & Diagnostic Formatters
console.log(cipher.toString());     // "TwoSquareCipher(orientation=horizontal, dims=5x5)"
console.log(cipher.renderGrids());  // Side-by-side formatted ASCII grids
const json = cipher.toJSON();       // Plain JSON representation
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Law:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property, interface, and method in `dual-grid-digram-substitution.types.ts` and `dual-grid-digram-substitution.ts` must be decorated with comprehensive TSDoc comments containing:
- High-level mathematical explanation of dual-grid geometric projection.
- Algorithmic time and space complexity ($O(N)$ where $N$ is text length).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Mathematical Foundations & Coordinate Transformations

### 1. Dual-Grid Setup (Horizontal Mode)
Two $5 \times 5$ grids: $G_1$ (Left) and $G_2$ (Right).
Plaintext digram $(p_1, p_2)$ with $p_1 \in G_1$ at $(r_1, c_1)$ and $p_2 \in G_2$ at $(r_2, c_2)$.

### 2. Transformation Rules
1. **Rectangle Rule ($r_1 \ne r_2$)**:
   $$\text{enc}: c_1 = G_1[r_1][c_2], \quad c_2 = G_2[r_2][c_1]$$
   $$\text{dec}: p_1 = G_1[r_1][c_2], \quad p_2 = G_2[r_2][c_1]$$
   Because decryption swaps column indices identically, the rectangle rule is an exact involution!
2. **Same Row Rule ($r_1 = r_2$)**:
   $$c_1 = p_1, \quad c_2 = p_2 \quad \text{(identity)}$$
3. **Double Letter Advantage**:
   Because $p_1$ and $p_2$ are looked up in different grids, double letters (e.g. "LL") do not cause collisions or require pad splitting.

---

## 5. Pre-Extracted Type Contracts (`dual-grid-digram-substitution.types.ts`)

```typescript
export type GridMatrix = readonly (readonly string[])[];
export type TwoSquareOrientation = 'horizontal' | 'vertical';

export interface TwoSquareOptions {
  readonly orientation?: TwoSquareOrientation; // default 'horizontal'
  readonly padChar?: string; // default 'X'
}

export interface TwoSquareCipherInterface extends Iterable<readonly [readonly string[], readonly string[]]> {
  readonly grid1: GridMatrix;
  readonly grid2: GridMatrix;
  readonly orientation: TwoSquareOrientation;
  readonly padChar: string;

  encrypt(plaintext: string): string;
  decrypt(ciphertext: string): string;
  findInGrid1(char: string): readonly [number, number];
  findInGrid2(char: string): readonly [number, number];
  renderGrids(): string;
  toString(): string;
  toJSON(): Record<string, unknown>;
}
```

---

## 6. Architectural Guardrails & Invariants

1. **Zero-any Mandate:** Zero `: any`, `as any`, `<any>`.
2. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.
3. **Safe Ring Modulo:** When processing numerical vectors or modular coordinates, wrap into Ring $\mathbb{Z}/22\mathbb{Z}$ via $\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$.
4. **Grid Invariants:** Both grids must be rectangular and contain unique alphabetic characters. Throw `InvalidGridError` on dimension or symbol mismatch.
5. **Symmetrical Roundtrip:** `decrypt(encrypt(text)) === text` (except possible trailing pad).
6. **Deep Immutability:** All returned objects and arrays deeply frozen with `Object.freeze()`.

---

## 7. Exact File Paths
- Target Component Directory: `geometry/src/ciphers/paradigm-3/dual-grid-digram-substitution/`
  - Types: `geometry/src/ciphers/paradigm-3/dual-grid-digram-substitution/dual-grid-digram-substitution.types.ts`
  - Tests: `geometry/src/ciphers/paradigm-3/dual-grid-digram-substitution/dual-grid-digram-substitution.test.ts`
  - Pure Implementation: `geometry/src/ciphers/paradigm-3/dual-grid-digram-substitution/dual-grid-digram-substitution.ts`
  - Barrel Export: `geometry/src/ciphers/paradigm-3/dual-grid-digram-substitution/index.ts`
