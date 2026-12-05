# Pre-Compiled Zero-Discovery Context: TB-12 Spelling Variant Expansion Quad

- **Target Workspace:** `geometry/src/linguistics/spelling-variant-expansion/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) engineered for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using isolated per-cipher SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `generateSpellingVariants` serves as the **Plene/Defective Orthographic Engine (Steps 6–10: Linguistic Morphology)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE Spelling Variant Expansion SITS               │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ 1. Upstream Producers:                                                                 │
│    `newPhrase` ──► `Phrase` (Words tokenized from biblical epigraphy or ciphertext)    │
│                                                                                        │
│ 2. Steps 6–10: Linguistic Morphology:                                                  │
│    `generateSpellingVariants` generates plene (*Male*) & defective (*Kaser*) forms     │
│    by inserting/omitting matres lectionis (ו/Vav for O/U, י/Yod for I/E)               │
│                                                                                        │
│ 3. Downstream Consumers:                                                               │
│    ├── TB-13: `padWordToTargetLength` (filters variants to exact seal dimension n)     │
│    ├── Magic Square Matrix Encoders (fitting words into n x n grids without nulls)    │
│    ├── Acrostic/Telestic Matrix Optics (Rashei/Sofei letter alignment)                 │
│    └── Lexical Dictionary Filtration (validating generated variants against lexicon)   │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

In ancient Semitic epigraphy and Masoretic codices, spelling fluctuates between full (*Ktiv Male*, employing vowel letters ו and י) and defective (*Ktiv Kaser*, omitting them). For example, "David" appears as both דוד (defective, 3 letters) and דויד (plene, 4 letters); "Holy" appears as קדש (3 letters) and קדוש (4 letters).

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect pure functional variant generators with deduplicated outputs, optional limits, and chainable collection methods.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { generateSpellingVariants } from "@geometry/matrix-sdk";

// 1. Basic Plene & Defective Expansion
const variants = generateSpellingVariants("דוד");
console.log(variants); // ["דוד", "דויד"]

// 2. Controlled Expansion Options
const holyVariants = generateSpellingVariants("קדוש", {
  reduceKaser: true,  // Generates defective: "קדש"
  expandMale: false,  // Disables additional matres lectionis
  maxVariants: 5
});

// 3. Safe Hebrew Modulo Ring Z/22Z Character Residues
// Safe modulo formula: ((n % 22) + 22) % 22
const charOrdinal = 4; // Dalet
const residue = ((charOrdinal % 22) + 22) % 22; // 4
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Law:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every function and interface in `spelling-variant-expansion/` must feature comprehensive TSDoc comments containing:
- Paleographic and combinatorial algorithms: Power-set expansion of mater lectionis insertion points (Vav $\in \{\text{holam, shuruq}\}$, Yod $\in \{\text{hiriq}\}$).
- Asymptotic time and space complexities ($O(2^m)$ where $m$ is candidate vowel positions).
- Explicit parameter descriptions and immutable return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`spelling-variant-expansion.types.ts`)

```typescript
/**
 * Configuration options for Hebrew spelling variant generation.
 */
export interface SpellingVariantOptions {
  /** Whether to insert potential matres lectionis (ו, י) to generate plene forms. Default true. */
  readonly expandMale?: boolean;
  /** Whether to omit existing matres lectionis (ו, י) to generate defective forms. Default true. */
  readonly reduceKaser?: boolean;
  /** Maximum number of unique variants to return. Default 50. */
  readonly maxVariants?: number;
}

/**
 * Pure functional contract for expanding a Hebrew word into morphological spelling variants.
 */
export type GenerateSpellingVariantsFn = (
  word: string,
  options?: SpellingVariantOptions
) => readonly string[];
```

---

## 5. Architectural Guardrails & Invariants

1. **Deterministic Deduplication:** Output must never contain duplicate strings and must preserve original input in the returned list.
2. **Safe Ring Arithmetic:** Any internal ordinal mappings adhere to Ring $\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`.
3. **Deep Immutability:** Returned array is frozen using `Object.freeze()`.
4. **Zero-any Mandate:** Zero `: any`, `as any`, or `<any>`.
5. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.

---

## 6. Exact File Paths
- Target Component Directory: `geometry/src/linguistics/spelling-variant-expansion/`
  - Types: `geometry/src/linguistics/spelling-variant-expansion/spelling-variant-expansion.types.ts`
  - Tests: `geometry/src/linguistics/spelling-variant-expansion/spelling-variant-expansion.test.ts`
  - Pure Implementation: `geometry/src/linguistics/spelling-variant-expansion/spelling-variant-expansion.ts`
  - Barrel Export: `geometry/src/linguistics/spelling-variant-expansion/index.ts`
