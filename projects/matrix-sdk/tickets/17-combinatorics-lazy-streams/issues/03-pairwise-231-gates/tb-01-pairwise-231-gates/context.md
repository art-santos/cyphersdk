# Pre-Compiled Zero-Discovery Context: TB-98 Pairwise Combinations 231 Gates Quad

- **Target Workspace:** `geometry/src/combinatorics/pairwise-combinations-231/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using local SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `pairwiseCombinations231` operates at **Step 41 (Combinatorics & The 231 Gates / Rla She'arim Alphabet Pairings)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE pairwiseCombinations231 SITS                  │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Steps 1–5: Ingestion & Normalization (`Phrase`, `WordGroup`, `CipherWord`)             │
│                                                                                        │
│ Steps 6–35: Morphology, Optics, Profiling, Rotor & Hermetic Transformations             │
│                                                                                        │
│ Steps 36–40: Historical Ciphers (Magic Squares & Algebraic Operators)                   │
│                                                                                        │
│ Steps 41–45: Filtration & Discovery                                                    │
│   ├── Step 41: [Combinatorics] ──► Unique permutations, vowel interleaving, 231 gates   │
│   ├── Step 42: [Linguistic Filtration] ──► Hebrew Soundex & local dictionary filters  │
│   ├── Step 43: [Negative Sieve] ──► Elimination sieve, keystone hubs, inversion matcher│
│   └── Steps 44–45: [Positive Pattern Engine] ──► Algebraic & geometric invariants      │
│                                                                                        │
│ Steps 46–50: Branching Hypothesis Tree, Recipes, Visualizers, Unified Client           │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Upstream Producers & Downstream Consumers
- **Upstream Producers:** Standard Hebrew alphabet definitions ($A \dots T$, $1 \dots 22$).
- **Downstream Consumers:**
  - Historical circular wheel ciphers (*Galgal*).
  - Polygraphic pairing ciphers (e.g. Two-Square, Playfair letter digraph substitutions).
  - `PatternEngine`: Eulerian circuit validation and inversion pair detection.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import {
  pairwiseCombinations231,
  type GatePair,
  type PairwiseGatesOptions
} from "@geometry/matrix-sdk";

// 1. Generate all 231 Letter Pairs
const gates = pairwiseCombinations231();
console.log(gates.length);                                // Exactly 231
console.log(gates[0]);
// {
//   first: "א",
//   second: "ב",
//   firstOrdinal: 1,
//   secondOrdinal: 2,
//   sum: 3,
//   distance: 1
// }

// 2. Filter by Specific Distance or Starting Letter
const alephGates = gates.filter(g => g.first === "א");
console.log(alephGates.length);                           // 21 pairs connecting Aleph

// 3. Numeric Ordinal Mode
const numericGates = pairwiseCombinations231({ format: "numeric" });
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Specification:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property and method in `<fn>.types.ts` and `<fn>.ts` must be decorated with comprehensive TSDoc comments containing:
- Binomial coefficient formula:
  $$\binom{22}{2} = \frac{22 \times 21}{2} = 231$$
- Circular chord distance metric over Ring $\mathbb{Z}/22\mathbb{Z}$:
  $$d(a, b) = \min(|a - b|, 22 - |a - b|)$$
- Algorithmic complexity ($O(1)$ constant 231 pairs generated in $O(1)$ time).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`pairwise-combinations-231.types.ts`)

```typescript
/**
 * Unordered bidirectional pair representing one of the 231 Gates.
 */
export interface GatePair<T = string> {
  readonly first: T;
  readonly second: T;
  readonly firstOrdinal: number;
  readonly secondOrdinal: number;
  readonly sum: number;
  readonly distance: number;
}

/**
 * Options for configuring 231 Gates generation.
 */
export interface PairwiseGatesOptions {
  /** Desired representation: Hebrew character glyphs or numeric ordinals. */
  readonly format?: "glyphs" | "numeric";
  /** Optional custom alphabet of size 22. */
  readonly alphabet?: readonly string[];
}

/**
 * Public function contract for 231 Gates generation.
 */
export type PairwiseCombinations231Fn = (
  options?: PairwiseGatesOptions
) => readonly GatePair[];
```

### Modulo Ring $\mathbb{Z}/22\mathbb{Z}$ Safe Arithmetic
$$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$

---

## 5. Architectural Guardrails & Invariants

1. **Exact 231 Invariant:** Returns strictly 231 unique unordered pairs ($\binom{22}{2}$). No self-pairs ($a = b$) and no reversed duplicates ($\{a, b\} = \{b, a\}$).
2. **Deep Immutability:** The array of pairs and each individual `GatePair` object is frozen with `Object.freeze()`.
3. **Zero-any Mandate:** Zero `: any`, `as any`, `<any>`.
4. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.

---

## 6. Exact File Paths

- **Target Workspace:** `geometry/src/combinatorics/pairwise-combinations-231/`
  - Types: `geometry/src/combinatorics/pairwise-combinations-231/pairwise-combinations-231.types.ts`
  - Tests: `geometry/src/combinatorics/pairwise-combinations-231/pairwise-combinations-231.test.ts`
  - Implementation: `geometry/src/combinatorics/pairwise-combinations-231/pairwise-combinations-231.ts`
  - Barrel Export: `geometry/src/combinatorics/pairwise-combinations-231/index.ts`
- **Domain Errors:** `geometry/src/domain/errors/index.ts`
