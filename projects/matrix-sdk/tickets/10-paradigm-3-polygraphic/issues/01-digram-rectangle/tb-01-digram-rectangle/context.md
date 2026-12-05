# Pre-Compiled Zero-Discovery Context: TB-40 Digram Rectangle Substitution Quad (Playfair)

- **Target Workspace:** `geometry/src/ciphers/paradigm-3/digram-rectangle-substitution/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & 50-Step Lifecycle Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using isolated per-cipher SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, Digram Rectangle Substitution (Playfair) occupies **Step 31** within **Steps 31–35 (Paradigm 3: Polygraphic & Linear Matrix Block Ciphers)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE PLAYFAIR SITS                                 │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Steps 1–5: Ingestion & Normalization (`Phrase`, `WordGroup`, `CipherWord`)             │
│            ▼                                                                           │
│ Steps 19–25: Cryptanalytic Profiling (digram frequency profile, IoC evaluation)       │
│            ▼                                                                           │
│ Steps 31–35: Paradigm 3 — Polygraphic & Linear Matrix Block Ciphers:                   │
│   ├── Step 31: Digram Rectangle Substitution (Playfair) (THIS COMPONENT)               │
│   ├── Step 32: Dual Grid Digram Substitution (Two-Square)                              │
│   ├── Step 33: Quad Grid Digram Substitution (Four-Square)                             │
│   └── Step 34: Modular Matrix Multiplication Block Cipher (Hill Cipher)                │
│            ▼                                                                           │
│ Steps 41–45: Linguistic Filtration (Negative Selection Sieve & Digram Trees)           │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Upstream Producers:
- `Phrase` & `WordGroup` (Steps 1–5): Supplies text strings and 2D block arrays.
- `calculateFrequencyDistribution` (Step 19): Supplies digram frequency profiling.

### Downstream Consumers:
- Negative Selection Sieve (Steps 41–45): Validates decrypted digram streams against linguistic word beginnings/endings.
- Branching Hypothesis Tree (Steps 46–50): Records Playfair key grid hypotheses.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { 
  digramRectangleSubstitution, 
  decryptDigramRectangleSubstitution, 
  PlayfairCipher, 
  WordGroup 
} from "@geometry/matrix-sdk";

// 1. Flexible Construction & Factory Overloads
// Standard 5x5 Playfair grid from keyword:
const cipher = PlayfairCipher.fromKeyword("MONARCHY", { padChar: "X" });

// Or custom 2D grid matrix:
const customGrid = [
  ["M", "O", "N", "A", "R"],
  ["C", "H", "Y", "B", "D"],
  ["E", "F", "G", "I", "K"],
  ["L", "P", "Q", "S", "T"],
  ["U", "V", "W", "X", "Z"]
];
const gridCipher = new PlayfairCipher(customGrid);

// 2. Digram Preprocessing & Encryption
const plaintext = "INSTRUMENTS";
const encrypted = cipher.encrypt(plaintext);             // "GATLMZCLRQTY"
const decrypted = cipher.decrypt(encrypted);             // "INSTRUMENTX" (Roundtrip verified)

// 3. Digram Splitting & Inspection
const digrams = cipher.prepareDigrams("BALLOON");        // [["B", "A"], ["L", "X"], ["L", "O"], ["O", "N"]]

// 4. Native Iterable Ergonomics
// Iterates over all rows of the Playfair key grid
for (const row of cipher) {
  console.log(`Grid Row: [${row.join(', ')}]`);
}

// 5. Inspection & Diagnostic Formatters
console.log(cipher.toString());     // "PlayfairCipher(rows=5, cols=5, pad='X')"
console.log(cipher.renderGrid());   // Formatted ASCII key matrix table
const json = cipher.toJSON();       // Plain JSON representation
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Law:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property, interface, and method in `digram-rectangle-substitution.types.ts` and `digram-rectangle-substitution.ts` must be decorated with comprehensive TSDoc comments containing:
- High-level mathematical explanation of geometric grid transformations.
- Algorithmic time and space complexity ($O(N)$ where $N$ is text length).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Mathematical Foundations & Coordinate Transformations

### 1. Digram Preparation
Let text string $T$.
1. Omit/merge equivalent letters (e.g. 'J' $\to$ 'I').
2. Partition into consecutive pairs $(p_1, p_2)$. If $p_1 = p_2$, insert pad character $X$ so pair becomes $(p_1, X)$.
3. If text length is odd, append pad character $X$.

### 2. Geometric Coordinate Rules (Grid $H \times W$)
For pair at $(r_1, c_1)$ and $(r_2, c_2)$:
1. **Rectangle Rule ($r_1 \ne r_2 \land c_1 \ne c_2$)**:
   $$\text{enc}: c_1' = \text{grid}[r_1][c_2], \quad c_2' = \text{grid}[r_2][c_1]$$
   $$\text{dec}: p_1 = \text{grid}[r_1][c_2], \quad p_2 = \text{grid}[r_2][c_1]$$
2. **Same Row Rule ($r_1 = r_2$)**:
   $$\text{enc}: c_1' = \text{grid}[r_1][(c_1 + 1) \pmod W], \quad c_2' = \text{grid}[r_2][(c_2 + 1) \pmod W]$$
   $$\text{dec}: p_1 = \text{grid}[r_1][(c_1 - 1 + W) \pmod W], \quad p_2 = \text{grid}[r_2][(c_2 - 1 + W) \pmod W]$$
3. **Same Column Rule ($c_1 = c_2$)**:
   $$\text{enc}: c_1' = \text{grid}[(r_1 + 1) \pmod H][c_1], \quad c_2' = \text{grid}[(r_2 + 1) \pmod H][c_2]$$
   $$\text{dec}: p_1 = \text{grid}[(r_1 - 1 + H) \pmod H][c_1], \quad p_2 = \text{grid}[(r_2 - 1 + H) \pmod H][c_2]$$

---

## 5. Pre-Extracted Type Contracts (`digram-rectangle-substitution.types.ts`)

```typescript
export type PlayfairGrid = readonly (readonly string[])[];

export interface PlayfairOptions {
  readonly padChar?: string; // default 'X'
  readonly omittedChar?: string; // default 'J'
  readonly replacementChar?: string; // default 'I'
}

export interface PlayfairCipherInterface extends Iterable<readonly string[]> {
  readonly grid: PlayfairGrid;
  readonly rows: number;
  readonly cols: number;
  readonly padChar: string;

  encrypt(plaintext: string): string;
  decrypt(ciphertext: string): string;
  prepareDigrams(text: string): readonly (readonly [string, string])[];
  findPosition(char: string): readonly [number, number];
  renderGrid(): string;
  toString(): string;
  toJSON(): Record<string, unknown>;
}
```

---

## 6. Architectural Guardrails & Invariants

1. **Zero-any Mandate:** Zero `: any`, `as any`, `<any>`.
2. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.
3. **Safe Ring Modulo:** When processing numerical vectors or modular indices, wrap into Ring $\mathbb{Z}/22\mathbb{Z}$ via $\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$.
4. **Grid Invariant:** Grid must be strictly rectangular with distinct symbols. Throw `InvalidGridError` if dimensions or duplicate symbols violate invariants.
5. **Bijective Decryption:** Roundtrip decryption restores padded digram sequence exactly.
6. **Deep Immutability:** All returned objects and arrays deeply frozen with `Object.freeze()`.

---

## 7. Exact File Paths
- Target Component Directory: `geometry/src/ciphers/paradigm-3/digram-rectangle-substitution/`
  - Types: `geometry/src/ciphers/paradigm-3/digram-rectangle-substitution/digram-rectangle-substitution.types.ts`
  - Tests: `geometry/src/ciphers/paradigm-3/digram-rectangle-substitution/digram-rectangle-substitution.test.ts`
  - Pure Implementation: `geometry/src/ciphers/paradigm-3/digram-rectangle-substitution/digram-rectangle-substitution.ts`
  - Barrel Export: `geometry/src/ciphers/paradigm-3/digram-rectangle-substitution/index.ts`
