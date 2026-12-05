# Pre-Compiled Zero-Discovery Context: TB-43 Modular Matrix Multiplication Block Cipher Quad (Hill Cipher)

- **Target Workspace:** `geometry/src/ciphers/paradigm-3/modular-matrix-multiplication/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & 50-Step Lifecycle Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using isolated per-cipher SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, Modular Matrix Multiplication Block Cipher (Hill Cipher) occupies **Step 34** within **Steps 31–35 (Paradigm 3: Polygraphic & Linear Matrix Block Ciphers)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE HILL CIPHER SITS                              │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Steps 1–5: Ingestion & Normalization (`Phrase`, `WordGroup`, `CipherWord`)             │
│            ▼                                                                           │
│ Steps 19–25: Cryptanalytic Profiling (identifies polygraphic diffusion profiles)       │
│            ▼                                                                           │
│ Steps 31–35: Paradigm 3 — Polygraphic & Linear Matrix Block Ciphers:                   │
│   ├── Step 31: Digram Rectangle Substitution (Playfair)                                │
│   ├── Step 32: Dual Grid Digram Substitution (Two-Square)                              │
│   ├── Step 33: Quad Grid Digram Substitution (Four-Square)                             │
│   └── Step 34: Modular Matrix Multiplication (Hill Cipher) (THIS COMPONENT)            │
│            ▼                                                                           │
│ Steps 41–45: Linguistic Filtration (Negative Selection Sieve & Invariant Verification) │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Upstream Producers:
- `Phrase` & `WordGroup` (Steps 1–5): Supplies numerical vectors $\mathbf{p} \in (\mathbb{Z}/22\mathbb{Z})^n$ and $n$-dimensional block batches.
- Linear algebra modules: Inverts matrices over modular rings.

### Downstream Consumers:
- Negative Selection Sieve (Steps 41–45): Evaluates decrypted plaintexts against dictionary roots.
- Branching Hypothesis Tree (Steps 46–50): Records key matrix hypotheses $K \in \mathcal{M}_{n \times n}$.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { 
  modularMatrixMultiplication, 
  decryptModularMatrixMultiplication, 
  HillCipher, 
  CipherWord, 
  WordGroup 
} from "@geometry/matrix-sdk";

// 1. Flexible Construction & Factory Overloads
// 2x2 key matrix in Ring Z/22Z:
// det(K) = (3*5 - 2*7) = 15 - 14 = 1; gcd(1, 22) = 1 -> Invertible!
const keyMatrix = [
  [3, 2],
  [7, 5]
];
const cipher = new HillCipher(keyMatrix, { modulus: 22 });

// Or with affine bias vector b:
const affineHill = HillCipher.fromAffine(keyMatrix, [1, 2], 22);

// 2. Encryption & Decryption
const plaintext = "בראשית";
const encrypted = cipher.encrypt(plaintext);
const decrypted = cipher.decrypt(encrypted);              // "בראשית" (Exact roundtrip)

// 3. Block Vector & WordGroup Transformations
const vector = [1, 19]; // 2-element block
const encVector = cipher.encryptBlock(vector);
const decVector = cipher.decryptBlock(encVector);

// 4. Matrix Diagnostics & Properties
console.log(cipher.determinant);      // 1
console.log(cipher.inverseMatrix);    // [[5, 20], [15, 3]] mod 22

// 5. Native Iterable Ergonomics
// Iterates over rows of the key matrix
for (const row of cipher) {
  console.log(`Matrix row: [${row.join(', ')}]`);
}

// 6. Inspection & Diagnostic Formatters
console.log(cipher.toString());     // "HillCipher(dim=2x2, det=1, modulus=22, invertible=true)"
console.log(cipher.renderMatrix()); // Formatted ASCII matrix
const json = cipher.toJSON();       // Plain JSON representation
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Law:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property, interface, and method in `modular-matrix-multiplication.types.ts` and `modular-matrix-multiplication.ts` must be decorated with comprehensive TSDoc comments containing:
- High-level mathematical explanation and ring constraints ($\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`).
- Algorithmic time and space complexity ($O(n^3)$ for inversion, $O(n^2 \cdot \frac{N}{n})$ for block multiplication).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Mathematical Foundations & Modular Matrix Inversion

### 1. Linear Block Transformation
For block $\mathbf{p} \in (\mathbb{Z}/m\mathbb{Z})^n$, key matrix $K \in \mathcal{M}_{n \times n}(\mathbb{Z}/m\mathbb{Z})$, bias $\mathbf{b} \in (\mathbb{Z}/m\mathbb{Z})^n$:
- **Encryption**:
  $$\mathbf{c} \equiv (\mathbf{p} \cdot K + \mathbf{b}) \pmod m$$
- **Decryption**:
  $$\mathbf{p} \equiv ((\mathbf{c} - \mathbf{b}) \cdot K^{-1}) \pmod m$$

### 2. Modular Invertibility & Adjugate Matrix
Matrix $K$ is invertible if and only if:
$$\gcd(\det(K), m) = 1$$
Inverse formula:
$$K^{-1} \equiv (\det(K))^{-1} \cdot \text{adj}(K) \pmod m$$
For $2 \times 2$ matrix $K = \begin{pmatrix} a & b \\ c & d \end{pmatrix}$:
$$\det(K) = (ad - bc) \pmod m$$
$$\text{adj}(K) = \begin{pmatrix} d & -b \\ -c & a \end{pmatrix} \pmod m$$
$$K^{-1} \equiv (\det(K))^{-1} \begin{pmatrix} d & -b \\ -c & a \end{pmatrix} \pmod m$$

---

## 5. Pre-Extracted Type Contracts (`modular-matrix-multiplication.types.ts`)

```typescript
export type Matrix2D = readonly (readonly number[])[];

export interface HillCipherOptions {
  readonly modulus?: number; // default 22
  readonly bias?: readonly number[];
  readonly padValue?: number; // default 0
}

export interface HillCipherInterface extends Iterable<readonly number[]> {
  readonly keyMatrix: Matrix2D;
  readonly dimension: number;
  readonly modulus: number;
  readonly determinant: number;
  readonly inverseMatrix: Matrix2D;
  readonly bias?: readonly number[];

  encrypt(input: string): string;
  decrypt(input: string): string;
  encryptBlock(vector: readonly number[]): readonly number[];
  decryptBlock(vector: readonly number[]): readonly number[];
  encryptVector(input: readonly number[]): readonly number[];
  decryptVector(input: readonly number[]): readonly number[];
  renderMatrix(): string;
  toString(): string;
  toJSON(): Record<string, unknown>;
}
```

---

## 6. Architectural Guardrails & Invariants

1. **Zero-any Mandate:** Zero `: any`, `as any`, `<any>`.
2. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.
3. **Invertibility Verification:** If $\gcd(\det(K), m) \ne 1$, throw `SingularMatrixError`.
4. **Safe Ring Modulo:** All matrix operations enforce `((x % m) + m) % m`.
5. **Exact Bijective Roundtrip:** `decrypt(encrypt(text)) === text`.
6. **Deep Immutability:** All returned objects and arrays deeply frozen with `Object.freeze()`.

---

## 7. Exact File Paths
- Target Component Directory: `geometry/src/ciphers/paradigm-3/modular-matrix-multiplication/`
  - Types: `geometry/src/ciphers/paradigm-3/modular-matrix-multiplication/modular-matrix-multiplication.types.ts`
  - Tests: `geometry/src/ciphers/paradigm-3/modular-matrix-multiplication/modular-matrix-multiplication.test.ts`
  - Pure Implementation: `geometry/src/ciphers/paradigm-3/modular-matrix-multiplication/modular-matrix-multiplication.ts`
  - Barrel Export: `geometry/src/ciphers/paradigm-3/modular-matrix-multiplication/index.ts`
