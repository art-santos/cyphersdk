# Pre-Compiled Zero-Discovery Context: TB-107 Keystone Junction Detector Quad

- **Target Workspace:** `geometry/src/pattern-engine/negative-sieve/keystone-junction-detector/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using local SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `KeystoneJunctionDetector` operates at **Step 43 (Negative Selection Sieve & Keystone Nodal Intersection Detection)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE KeystoneJunctionDetector SITS                 │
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
- **Upstream Producers:** Surviving geometric `LemmaCard` paths from `EliminationSieve`.
- **Downstream Consumers:**
  - `CircuitInversionMatcher`: Uses keystone junctions as fulcrum points for rotational inversion.
  - `PatternEngine`: Validates Eulerian circuit connectivity through keystone hubs.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import {
  detectKeystoneJunctions,
  type KeystoneJunction,
  type KeystoneOptions
} from "@geometry/matrix-sdk";

// 1. Define Geometric Lemma Paths
const cards = [
  { id: "ray-1", word: "אור", coordinates: [[0, 0], [1, 1], [2, 2]] },
  { id: "ray-2", word: "אש",  coordinates: [[0, 2], [1, 1], [2, 0]] },
  { id: "ray-3", word: "מים", coordinates: [[1, 0], [1, 1], [1, 2]] }
];

// 2. Detect Keystone Junction Hubs (default minDegree: 3)
const junctions = detectKeystoneJunctions(cards);
console.log(junctions.length);                            // 1
console.log(junctions[0]);
// {
//   coordinate: [1, 1],
//   degree: 3,
//   intersectingCardIds: ["ray-1", "ray-2", "ray-3"]
// }
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Specification:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property and method in `<fn>.types.ts` and `<fn>.ts` must be decorated with comprehensive TSDoc comments containing:
- Nodal intersection degree formula:
  $$D(r, c) = |\{ \text{card} \mid (r, c) \in \text{card.coordinates} \}|$$
- Spatial hash-map accumulation algorithm.
- Algorithmic complexity ($O(\sum |\text{card.coordinates}|)$).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`keystone-junction-detector.types.ts`)

```typescript
import type { Coordinate } from "../../../core/grid/grid.types.ts";
import type { LemmaCard } from "../elimination-sieve/elimination-sieve.types.ts";

/**
 * Keystone junction node indicating spatial intersection degree and passing paths.
 */
export interface KeystoneJunction {
  readonly coordinate: Coordinate;
  readonly degree: number;
  readonly intersectingCardIds: readonly string[];
}

/**
 * Configuration options for keystone detection.
 */
export interface KeystoneOptions {
  /** Minimum intersection degree required to qualify as a keystone (default 3). */
  readonly minDegree?: number;
}

/**
 * Public function contract for keystone junction detection.
 */
export type KeystoneJunctionDetectorFn = (
  cards: readonly LemmaCard[],
  options?: KeystoneOptions
) => readonly KeystoneJunction[];
```

### Modulo Ring $\mathbb{Z}/22\mathbb{Z}$ Safe Arithmetic
$$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$

---

## 5. Architectural Guardrails & Invariants

1. **Threshold Filtering:** Only coordinates satisfying $D(r, c) \ge minDegree$ (default 3) are emitted.
2. **Descending Degree Order:** Results must be ordered deterministically by `degree` descending.
3. **Deep Immutability:** Output array and each junction object are frozen via `Object.freeze()`.
4. **Zero-any Mandate:** Zero `: any`, `as any`, `<any>`.

---

## 6. Exact File Paths

- **Target Workspace:** `geometry/src/pattern-engine/negative-sieve/keystone-junction-detector/`
  - Types: `geometry/src/pattern-engine/negative-sieve/keystone-junction-detector/keystone-junction-detector.types.ts`
  - Tests: `geometry/src/pattern-engine/negative-sieve/keystone-junction-detector/keystone-junction-detector.test.ts`
  - Implementation: `geometry/src/pattern-engine/negative-sieve/keystone-junction-detector/keystone-junction-detector.ts`
  - Barrel Export: `geometry/src/pattern-engine/negative-sieve/keystone-junction-detector/index.ts`
- **Dependencies:**
  - `geometry/src/core/grid/grid.types.ts`
  - `geometry/src/pattern-engine/negative-sieve/elimination-sieve/index.ts`
