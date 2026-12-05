# Pre-Compiled Zero-Discovery Context: TB-99 Stream Full Permutations Quad

- **Target Workspace:** `geometry/src/combinatorics/stream-full-permutations/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using local SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, lazy stream generation operates at **Step 41 (Combinatorics & Memory-Bounded Lazy Permutation Streams via Effect Stream)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE streamFullPermutations SITS                   │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Steps 1–5: Ingestion & Normalization (`Phrase`, `WordGroup`, `CipherWord`)             │
│                                                                                        │
│ Steps 6–35: Morphology, Optics, Profiling, Rotor & Hermetic Transformations             │
│                                                                                        │
│ Steps 36–40: Historical Ciphers (Magic Squares & Algebraic Operators)                   │
│                                                                                        │
│ Steps 41–45: Filtration & Discovery                                                    │
│   ├── Step 41: [Combinatorics] ──► Unique permutations, vowel interleaving, 231 gates   │
│   │   └── [Stream Full Permutations] ──► O(1)-memory lazy Stream for large state spaces│
│   ├── Step 42: [Linguistic Filtration] ──► Hebrew Soundex & local dictionary filters  │
│   ├── Step 43: [Negative Sieve] ──► Elimination sieve, keystone hubs, inversion matcher│
│   └── Steps 44–45: [Positive Pattern Engine] ──► Algebraic & geometric invariants      │
│                                                                                        │
│ Steps 46–50: Branching Hypothesis Tree, Recipes, Visualizers, Unified Client           │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Upstream Producers & Downstream Consumers
- **Upstream Producers:** Candidate items (numbers, letters, or matrix cells) whose full factorial permutation set exceeds RAM capacity (e.g. $N \ge 10$, $10! \approx 3.6 \times 10^6$).
- **Downstream Consumers:**
  - Stream-based pipeline consumers taking elements with backpressure (`Stream.take`, `Stream.filterEffect`).
  - Linguistic filtration pipelines testing stream items on-the-fly without buffering.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { streamFullPermutations } from "@geometry/matrix-sdk";
import { Stream, Effect } from "effect";

// 1. Create O(1)-Memory Lazy Stream of Permutations
const stream = streamFullPermutations([1, 2, 3, 4, 5, 6, 7, 8, 9]);

// 2. Consume Stream with Backpressure and Early Termination
const pipeline = stream.pipe(
  Stream.filter(perm => perm[0] === 1),                   // Filter candidates on the fly
  Stream.take(5),                                         // Take only first 5 matches
  Stream.runCollect                                       // Collect results into Chunk
);

Effect.runPromise(pipeline).then((chunk) => {
  console.log("Found matching permutations:", chunk.length);
});
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Specification:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property and method in `<fn>.types.ts` and `<fn>.ts` must be decorated with comprehensive TSDoc comments containing:
- Mathematical iterative lexicographic or Steinhaus-Johnson-Trotter permutation algorithm.
- Memory and time complexity guarantee ($O(1)$ auxiliary space overhead, $O(N!)$ total time).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`stream-full-permutations.types.ts`)

```typescript
import { Stream } from "effect";

/**
 * Public function contract for lazy permutation streaming.
 */
export type StreamFullPermutationsFn = <T>(
  items: readonly T[]
) => Stream.Stream<readonly T[], never, never>;
```

### Modulo Ring $\mathbb{Z}/22\mathbb{Z}$ Safe Arithmetic
$$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$

---

## 5. Architectural Guardrails & Invariants

1. **$O(1)$ Memory Bound:** Must NOT generate or buffer all $N!$ permutations in memory; elements must be emitted lazily on demand.
2. **Infinite or Finite Stream Safety:** Early stream termination (via `Stream.take`) cleanly releases generator resources without memory leak.
3. **Zero-any Mandate:** Zero `: any`, `as any`, `<any>`.
4. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.

---

## 6. Exact File Paths

- **Target Workspace:** `geometry/src/combinatorics/stream-full-permutations/`
  - Types: `geometry/src/combinatorics/stream-full-permutations/stream-full-permutations.types.ts`
  - Tests: `geometry/src/combinatorics/stream-full-permutations/stream-full-permutations.test.ts`
  - Implementation: `geometry/src/combinatorics/stream-full-permutations/stream-full-permutations.ts`
  - Barrel Export: `geometry/src/combinatorics/stream-full-permutations/index.ts`
