# Pre-Compiled Zero-Discovery Context: TB-108 Circuit Inversion Pair Matcher Quad

- **Target Workspace:** `geometry/src/pattern-engine/negative-sieve/circuit-inversion-matcher/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using local SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `CircuitInversionMatcher` operates at **Step 43 (Negative Selection Sieve & 180° Rotational Circuit Inversion Detection)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE CircuitInversionMatcher SITS                  │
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
│   ├── Step 43: [Negative Sieve]                                                        │
│   │   ├── [Elimination Sieve] ──► Stateful candidate lemma card and trash manager      │
│   │   ├── [Keystone Junctions] ──► Identifies high-degree intersection hubs D(r,c)>=3  │
│   │   ├── [Circuit Inversion] ──► 180° central inversion ray pairs                     │
│   │   └── [Pattern Template] ──► WorkingPatternTemplate export & congruence mask       │
│   └── Steps 44–45: [Positive Pattern Engine] ──► Algebraic & geometric invariants      │
│                                                                                        │
│ Steps 46–50: Branching Hypothesis Tree, Recipes, Visualizers, Unified Client           │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Upstream Producers & Downstream Consumers
- **Upstream Producers:** Geometric `LemmaCard` paths from `EliminationSieve` with grid dimension specifications.
- **Downstream Consumers:**
  - `PatternTemplateMatcher`: Inversion pairs form core symmetrical circuit loops in the template.
  - `PatternEngine`: Validates $D_4$ Dihedral symmetry and inversion balance.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import {
  findCircuitInversionPairs,
  type InversionPair,
  type InversionMatcherOptions
} from "@geometry/matrix-sdk";

// 1. Define Symmetrical Paths across 4x4 Grid
const cards = [
  { id: "ray-top",    word: "אמת", coordinates: [[0, 0], [0, 1], [0, 2]], gematria: 441 },
  { id: "ray-bottom", word: "שקר", coordinates: [[3, 3], [3, 2], [3, 1]], gematria: 600 }
];

// 2. Find Inversion Pairs with Modulo Ring Z/22Z Congruence
const options: InversionMatcherOptions = {
  gridDimensions: [4, 4],
  matchGematriaModulo: 22
};

const pairs = findCircuitInversionPairs(cards, options);
console.log(pairs.length);
if (pairs.length > 0) {
  console.log("Central inversion found between:", pairs[0].primaryCard.id, pairs[0].invertedCard.id);
}
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Specification:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property and method in `<fn>.types.ts` and `<fn>.ts` must be decorated with comprehensive TSDoc comments containing:
- 180° Central Inversion coordinate reflection formula:
  $$r' = R - 1 - r, \quad c' = C - 1 - c$$
- Path symmetry and reverse sequence matching.
- Algorithmic complexity ($O(N^2)$ where $N$ is card count).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`circuit-inversion-matcher.types.ts`)

```typescript
import type { Coordinate } from "../../../core/grid/grid.types.ts";
import type { LemmaCard } from "../elimination-sieve/elimination-sieve.types.ts";

/**
 * Matched pair of lemma cards related by 180° central inversion.
 */
export interface InversionPair {
  readonly primaryCard: LemmaCard;
  readonly invertedCard: LemmaCard;
  readonly isExactSumMatch: boolean;
  readonly isModuloMatch: boolean;
  readonly sumDelta: number;
}

/**
 * Options for circuit inversion matching.
 */
export interface InversionMatcherOptions {
  /** Dimensions of the host grid [rows, cols]. */
  readonly gridDimensions: readonly [rows: number, cols: number];
  /** Optional modulus for modular congruence check (e.g. 22). */
  readonly matchGematriaModulo?: number;
  /** If true, requires exact gematria match; default false (geometric inversion only). */
  readonly requireExactGematria?: boolean;
}

/**
 * Public function contract for circuit inversion matching.
 */
export type FindCircuitInversionPairsFn = (
  cards: readonly LemmaCard[],
  options: InversionMatcherOptions
) => readonly InversionPair[];
```

### Modulo Ring $\mathbb{Z}/22\mathbb{Z}$ Safe Arithmetic
$$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$

---

## 5. Architectural Guardrails & Invariants

1. **Central Inversion Symmetry:** Coordinate reflection strictly maps $(r, c) \to (R - 1 - r, C - 1 - c)$.
2. **Path Direction Tolerance:** Inverted path may trace in forward or reversed direction.
3. **Deep Immutability:** Output array and pair records are deep-frozen via `Object.freeze()`.
4. **Zero-any Mandate:** Zero `: any`, `as any`, `<any>`.

---

## 6. Exact File Paths

- **Target Workspace:** `geometry/src/pattern-engine/negative-sieve/circuit-inversion-matcher/`
  - Types: `geometry/src/pattern-engine/negative-sieve/circuit-inversion-matcher/circuit-inversion-matcher.types.ts`
  - Tests: `geometry/src/pattern-engine/negative-sieve/circuit-inversion-matcher/circuit-inversion-matcher.test.ts`
  - Implementation: `geometry/src/pattern-engine/negative-sieve/circuit-inversion-matcher/circuit-inversion-matcher.ts`
  - Barrel Export: `geometry/src/pattern-engine/negative-sieve/circuit-inversion-matcher/index.ts`
- **Dependencies:**
  - `geometry/src/core/grid/grid.types.ts`
  - `geometry/src/pattern-engine/negative-sieve/elimination-sieve/index.ts`
