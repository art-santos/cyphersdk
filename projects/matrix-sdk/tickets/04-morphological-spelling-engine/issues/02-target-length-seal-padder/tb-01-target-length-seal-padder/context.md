# Pre-Compiled Zero-Discovery Context: TB-13 Target Length Seal Padder Quad

- **Target Workspace:** `geometry/src/linguistics/target-length-seal-padder/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) engineered for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using isolated per-cipher SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `padWordToTargetLength` serves as the **Natural Geometric Embedding Gate (Step 8: Linguistic Morphology)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE Target Length Seal Padder SITS                │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ 1. Upstream Producers:                                                                 │
│    TB-12: `generateSpellingVariants(word)` (Plene & defective candidate forms)        │
│                                                                                        │
│ 2. Step 8: Geometric Target Length Filtering:                                          │
│    `padWordToTargetLength(word, n)` selects only variants with exact length |v| = n    │
│    $$C_n(w) = \{ v \in \text{generateSpellingVariants}(w) \mid |v| = n \}$$           │
│                                                                                        │
│ 3. Downstream Consumers:                                                               │
│    ├── Magic Square Seal Engines (Siamese, Dürer, 3x3 to 9x9 grids without nulls)     │
│    ├── Toroidal Ray-Tracing (requiring uniform dimension rows)                         │
│    └── Rectangular Matrix Ciphers (Playfair, Hill, Polybius blocks)                    │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

In ancient cryptographic seals (such as $4 \times 4$ or $5 \times 5$ magic squares), words had to fill matrix dimensions exactly. Rather than injecting arbitrary null characters (which destroy linguistic coherence), ancient scribes utilized legitimate orthographic expansions (*Ktiv Male*) or contractions (*Ktiv Kaser*) to fit target grid lengths.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` use this function to fit words into strict matrix dimensions cleanly.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { padWordToTargetLength } from "@geometry/matrix-sdk";

// 1. Exact Seal Length Extraction
// "דוד" (length 3) padded to length 4 for a 4x4 seal grid
const candidates4 = padWordToTargetLength("דוד", 4);
console.log(candidates4); // ["דויד"]

// 2. Contraction to Smaller Grids
// "קדוש" (length 4) contracted to length 3 for a 3x3 seal grid
const candidates3 = padWordToTargetLength("קדוש", 3);
console.log(candidates3); // ["קדש"]

// 3. Fallback Handling When No Morphological Variant Exists
const impossible = padWordToTargetLength("דוד", 10, { allowFallback: false });
console.log(impossible); // []

// 4. Safe Hebrew Modulo Ring Z/22Z Residue Calculation
// Formula: ((n % 22) + 22) % 22
const charOrdinal = 20; // Resh
const residue = ((charOrdinal % 22) + 22) % 22; // 20
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Law:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every function and interface in `target-length-seal-padder/` must feature comprehensive TSDoc comments containing:
- Mathematical definition: Candidate set $C_n(w) = \{ v \in V \mid |v| = n \}$ where $V = \text{generateSpellingVariants}(w)$.
- Algorithmic time and space complexities ($O(|V|)$ where $|V|$ is the variant count).
- Explicit parameter descriptions and return guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`target-length-seal-padder.types.ts`)

```typescript
import type { SpellingVariantOptions } from "../spelling-variant-expansion/index.ts";

/**
 * Options configuring target length seal padding.
 */
export interface TargetPadderOptions extends SpellingVariantOptions {
  /** If true and no morphological variant matches, allow fallback padding. Default false. */
  readonly allowFallback?: boolean;
}

/**
 * Pure functional contract for filtering spelling variants to a strict target seal length.
 */
export type PadWordToTargetLengthFn = (
  word: string,
  targetLength: number,
  options?: TargetPadderOptions
) => readonly string[];
```

---

## 5. Architectural Guardrails & Invariants

1. **Strict Dimension Adherence:** Every string in the returned array MUST satisfy `str.length === targetLength`.
2. **Safe Ring Arithmetic:** Modulo lookups within Hebrew alphabets respect Ring $\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`.
3. **Deep Immutability:** Returned array is frozen via `Object.freeze()`.
4. **Zero-any Mandate:** Zero `: any`, `as any`, or `<any>`.
5. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.

---

## 6. Exact File Paths
- Target Component Directory: `geometry/src/linguistics/target-length-seal-padder/`
  - Types: `geometry/src/linguistics/target-length-seal-padder/target-length-seal-padder.types.ts`
  - Tests: `geometry/src/linguistics/target-length-seal-padder/target-length-seal-padder.test.ts`
  - Pure Implementation: `geometry/src/linguistics/target-length-seal-padder/target-length-seal-padder.ts`
  - Barrel Export: `geometry/src/linguistics/target-length-seal-padder/index.ts`
- Neighboring Reference:
  - `geometry/src/linguistics/spelling-variant-expansion/index.ts`
