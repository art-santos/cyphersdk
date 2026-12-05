# Pre-Compiled Zero-Discovery Context: TB-26 Sliding Window Differential Key Extractor

- **Target Workspace:** `geometry/src/ciphers/crib-dragging/crib-dragging-engine/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & 50-Step Lifecycle Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using isolated per-cipher SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, Sliding Window Differential Key Extraction occupies **Step 26** within **Steps 26–30 (Key Recovery)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE CRIB DRAGGING SITS                            │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Steps 1–5: Ingestion & Normalization (`Phrase`, `WordGroup`, `CipherWord`)             │
│            ▼                                                                           │
│ Steps 19–25: Cryptanalytic Profiling:                                                  │
│   ├── Step 20: Index of Coincidence (detects polyalphabetic cipher)                    │
│   ├── Step 21: Kasiski Key Length Examination (determines period L)                    │
│   └── Step 22: Autocorrelation (verifies lag peaks)                                    │
│            ▼                                                                           │
│ Steps 26–30: Key Recovery:                                                             │
│   ├── Step 26: Sliding Window Differential Key Extractor (THIS COMPONENT)             │
│   ├── Step 27: Implied Key Regularity Scorer (constant, linear, periodic checks)       │
│   ├── Step 28: Automated Dictionary Crib Solver (sweeps multi-word lexicons)           │
│   └── Step 29: Crib Dragging Facade & Barrel Integration                               │
│            ▼                                                                           │
│ Steps 31–40: Historical Ciphers (Vigenère, Beaufort, Trithemius Decryption)            │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Upstream Producers:
- `calculateKasiskiKeyLength` & `calculateAutocorrelation` (Steps 21–22): Delivers expected key period $L$.
- `Phrase` & `WordGroup` (Steps 1–5): Supplies ciphertext vectors $\mathbf{c} \in (\mathbb{Z}/22\mathbb{Z})^N$.

### Downstream Consumers:
- `scoreImpliedKeyRegularity` (Step 27): Scores implied key vectors for mathematical and linguistic structure.
- `solveAutomatedCribs` (Step 28): Orchestrates multi-crib sweeps across candidate texts.
- Historical Polyalphabetic Decoders (Steps 31–40): Uses extracted key vectors to decrypt message spans.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { 
  dragCrib, 
  CribDraggingEngine, 
  CribDragWindowResult 
} from "@geometry/matrix-sdk";

// 1. Flexible Construction & Overloads
const ciphertext = "אבגדהוזחטיכלמנסעפצקרשת";
const crib = "אמת"; // Known or hypothesized word

// Functional call:
const windows = dragCrib(ciphertext, crib, {
  modulus: 22,
  model: 'additive',
  allowSelfEncryption: false // Turing Banburismus crash rule
});

// Or fluent object-oriented engine:
const engine = new CribDraggingEngine(ciphertext, { modulus: 22 });
const results = engine.drag(crib);

// 2. Fluent Filtering & Queries
const validWindows = results.filter(w => !w.hasContradiction);
const offsetFive = engine.atOffset(5, crib);             // CribDragWindowResult | undefined

// 3. Native Iterable Ergonomics
// Iterates over all sliding window placements
for (const win of engine.iterate(crib)) {
  console.log(`Offset ${win.offset}: impliedKey=[${win.impliedKey.join(', ')}], crash=${win.hasContradiction}`);
}

// 4. Inspection & Diagnostic Formatters
console.log(engine.toString());     // "CribDraggingEngine(L=22, modulus=22)"
console.log(engine.toDebugTable(crib)); // ASCII alignment of ciphertext, crib, and implied keys
const json = engine.toJSON(crib);   // Plain JSON representation
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Law:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property, interface, and method in `crib-dragging-engine.types.ts` and `crib-dragging-engine.ts` must be decorated with comprehensive TSDoc comments containing:
- High-level mathematical explanation and ring constraints ($\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`).
- Algorithmic time and space complexity ($O((L - k + 1) \cdot k)$ where $L$ is ciphertext length and $k$ is crib length).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Mathematical Foundations & Formulas

### 1. Sliding Window Formulation
Let ciphertext $\mathbf{c} = (c_0, c_1, \dots, c_{L-1})$ and crib $\mathbf{p} = (p_0, p_1, \dots, p_{k-1})$ with $k \le L$.
For offset $j \in [0, L - k]$, ciphertext window is:
$$\mathbf{w}^{(j)} = (c_j, c_{j+1}, \dots, c_{j+k-1})$$

### 2. Differential Keystream Inversion (Ring $\mathbb{Z}/m\mathbb{Z}$)
- **Additive (Vigenère model)**:
  $$c_i \equiv (p_i + k_i) \pmod m \implies k^{(j)}_i = ((w^{(j)}_i - p_i) \pmod m + m) \pmod m$$
- **Subtractive (Beaufort model)**:
  $$c_i \equiv (k_i - p_i) \pmod m \implies k^{(j)}_i = ((w^{(j)}_i + p_i) \pmod m + m) \pmod m$$
- **Reverse Subtractive (Variant Beaufort)**:
  $$c_i \equiv (p_i - k_i) \pmod m \implies k^{(j)}_i = ((p_i - w^{(j)}_i) \pmod m + m) \pmod m$$

### 3. Turing Banburismus Contradiction Rules
- **Non-Self-Encryption Crash**: If `allowSelfEncryption === false` and $\exists i : w^{(j)}_i = p_i$, flag `hasContradiction = true`.
- **Modulus Bounds**: $\forall i : k^{(j)}_i \in [0, m-1]$.

---

## 5. Pre-Extracted Type Contracts (`crib-dragging-engine.types.ts`)

```typescript
export type CipherModel = 'additive' | 'beaufort' | 'variant-beaufort';

export interface CribDragOptions {
  readonly modulus?: number; // default 22
  readonly model?: CipherModel; // default 'additive'
  readonly allowSelfEncryption?: boolean; // default true
}

export interface CribDragWindowResult {
  readonly offset: number;
  readonly impliedKey: readonly number[];
  readonly hasContradiction: boolean;
  readonly contradictionReason?: string;
  readonly windowCiphertext: readonly number[];
  readonly cribValues: readonly number[];
}

export interface CribDraggingEngineInterface {
  readonly ciphertextLength: number;
  readonly modulus: number;

  drag(crib: readonly number[] | string, options?: CribDragOptions): readonly CribDragWindowResult[];
  atOffset(offset: number, crib: readonly number[] | string, options?: CribDragOptions): CribDragWindowResult | undefined;
  iterate(crib: readonly number[] | string, options?: CribDragOptions): Iterable<CribDragWindowResult>;
  toString(): string;
  toDebugTable(crib: readonly number[] | string, options?: CribDragOptions): string;
  toJSON(crib: readonly number[] | string, options?: CribDragOptions): readonly Record<string, unknown>[];
}
```

---

## 6. Architectural Guardrails & Invariants

1. **Zero-any Mandate:** Zero `: any`, `as any`, `<any>`.
2. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.
3. **Safe Ring Modulo:** All modular subtractions enforce `((a - b) % m + m) % m`.
4. **Window Boundary Safety:** If $L < k$, return `[]` without error.
5. **Deep Immutability:** All returned arrays and objects are frozen with `Object.freeze()`.

---

## 7. Exact File Paths
- Target Component Directory: `geometry/src/ciphers/crib-dragging/crib-dragging-engine/`
  - Types: `geometry/src/ciphers/crib-dragging/crib-dragging-engine/crib-dragging-engine.types.ts`
  - Tests: `geometry/src/ciphers/crib-dragging/crib-dragging-engine/crib-dragging-engine.test.ts`
  - Pure Implementation: `geometry/src/ciphers/crib-dragging/crib-dragging-engine/crib-dragging-engine.ts`
  - Barrel Export: `geometry/src/ciphers/crib-dragging/crib-dragging-engine/index.ts`
