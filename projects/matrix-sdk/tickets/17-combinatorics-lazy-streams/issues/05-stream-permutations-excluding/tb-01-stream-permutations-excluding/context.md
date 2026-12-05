# Pre-Compiled Zero-Discovery Context: TB-100 Stream Permutations Excluding Fixed Coordinates Quad

- **Target Workspace:** `geometry/src/combinatorics/stream-permutations-excluding/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using local SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, streaming constrained permutations operates at **Step 41 (Combinatorics & Constrained Lazy Permutation Streams over Fixed Coordinates)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE streamPermutationsExcluding SITS              │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Steps 1–5: Ingestion & Normalization (`Phrase`, `WordGroup`, `CipherWord`)             │
│                                                                                        │
│ Steps 6–35: Morphology, Optics, Profiling, Rotor & Hermetic Transformations             │
│                                                                                        │
│ Steps 36–40: Historical Ciphers (Magic Squares & Algebraic Operators)                   │
│   ├── Step 38: [Positive CSP Solver] ──► Backtracking solver with locked Hebrew seals   │
│                                                                                        │
│ Steps 41–45: Filtration & Discovery                                                    │
│   ├── Step 41: [Combinatorics] ──► Unique permutations, vowel interleaving, 231 gates   │
│   │   └── [Stream Permutations Excluding] ──► Streams free cells while locking seals   │
│   ├── Step 42: [Linguistic Filtration] ──► Hebrew Soundex & local dictionary filters  │
│   ├── Step 43: [Negative Sieve] ──► Elimination sieve, keystone hubs, inversion matcher│
│   └── Steps 44–45: [Positive Pattern Engine] ──► Algebraic & geometric invariants      │
│                                                                                        │
│ Steps 46–50: Branching Hypothesis Tree, Recipes, Visualizers, Unified Client           │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Upstream Producers & Downstream Consumers
- **Upstream Producers:** Sealed/fixed coordinate maps (e.g. from `SealBuilder` or `solveSealedSquare`) and pool of available items for free cells.
- **Downstream Consumers:**
  - Backtracking hypothesis explorers evaluating candidate matrix grids.
  - Sieve and pattern analysis pipelines testing valid configurations.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import {
  streamPermutationsExcluding,
  type ConstrainedStreamConfig
} from "@geometry/matrix-sdk";
import { Stream, Effect } from "effect";

// 1. Configure Fixed Elements and Free Pool
const config: ConstrainedStreamConfig<string> = {
  totalLength: 5,
  fixed: new Map([
    [0, "א"], // Index 0 locked to Aleph
    [4, "ת"]  // Index 4 locked to Tav
  ]),
  pool: ["ב", "ג", "ד"] // Free elements to permute across indices 1, 2, 3
};

// 2. Stream Constrained Candidates Lazily
const stream = streamPermutationsExcluding(config);

const program = stream.pipe(
  Stream.take(3),
  Stream.runCollect
);

Effect.runPromise(program).then((chunk) => {
  console.log("Emitted constrained sequences:", chunk.length);
  // Each sequence has length 5, starts with "א" and ends with "ת"
});
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Specification:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property and method in `<fn>.types.ts` and `<fn>.ts` must be decorated with comprehensive TSDoc comments containing:
- Mathematical permutation counting formula for free indices:
  $$P(\text{free}) = |\text{pool}|!$$
- Algorithmic interleaving of fixed elements with lazily permuted free items.
- $O(1)$ auxiliary memory complexity.
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`stream-permutations-excluding.types.ts`)

```typescript
import { Stream } from "effect";

/**
 * Configuration for constrained permutation streaming.
 */
export interface ConstrainedStreamConfig<T> {
  readonly totalLength: number;
  readonly fixed: ReadonlyMap<number, T>;
  readonly pool: readonly T[];
}

/**
 * Public function contract for constrained permutation streaming.
 */
export type StreamPermutationsExcludingFn = <T>(
  config: ConstrainedStreamConfig<T>
) => Stream.Stream<readonly T[], never, never>;
```

### Modulo Ring $\mathbb{Z}/22\mathbb{Z}$ Safe Arithmetic
$$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$

---

## 5. Architectural Guardrails & Invariants

1. **Fixed Invariance:** Elements at fixed indices MUST remain constant and unaltered across every emitted permutation.
2. **Dimension Conservation:** Total emitted array length must equal `totalLength`. If $\text{fixed.size} + \text{pool.length} \ne \text{totalLength}$, an error is raised.
3. **$O(1)$ Memory Overhead:** Does not buffer full permutations.
4. **Zero-any Mandate:** Zero `: any`, `as any`, `<any>`.

---

## 6. Exact File Paths

- **Target Workspace:** `geometry/src/combinatorics/stream-permutations-excluding/`
  - Types: `geometry/src/combinatorics/stream-permutations-excluding/stream-permutations-excluding.types.ts`
  - Tests: `geometry/src/combinatorics/stream-permutations-excluding/stream-permutations-excluding.test.ts`
  - Implementation: `geometry/src/combinatorics/stream-permutations-excluding/stream-permutations-excluding.ts`
  - Barrel Export: `geometry/src/combinatorics/stream-permutations-excluding/index.ts`
- **Dependencies:**
  - `geometry/src/domain/errors/index.ts`
