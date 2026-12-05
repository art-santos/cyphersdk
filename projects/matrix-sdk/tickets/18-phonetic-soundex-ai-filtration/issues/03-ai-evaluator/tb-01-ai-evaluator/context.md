# Pre-Compiled Zero-Discovery Context: TB-103 AI Evaluator Context.Tag Quad

- **Target Workspace:** `geometry/src/linguistics/ai-evaluator/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using local SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `AIEvaluator` operates at **Step 42 (Linguistic Filtration & Local Heuristic AI Semantic Evaluation)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE AIEvaluator SITS                              │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Steps 1–5: Ingestion & Normalization (`Phrase`, `WordGroup`, `CipherWord`)             │
│                                                                                        │
│ Steps 6–35: Morphology, Optics, Profiling, Rotor & Hermetic Transformations             │
│                                                                                        │
│ Steps 36–40: Historical Ciphers (Magic Squares & Algebraic Operators)                   │
│                                                                                        │
│ Steps 41–45: Filtration & Discovery                                                    │
│   ├── Step 41: [Combinatorics] ──► Unique permutations, vowel interleaving, 231 gates   │
│   ├── Step 42: [Linguistic Filtration]                                                 │
│   │   ├── [Phonetic Soundex] ──► 5 biological articulation organs (G, P, L, D, B)      │
│   │   ├── [Lexical Dictionary] ──► Context.Tag offline Tanakh root lookup              │
│   │   ├── [AI Evaluator] ──► Local heuristic / offline semantic evaluation             │
│   │   └── [Filter Valid Words] ──► Multi-tier filtration cascade                       │
│   ├── Step 43: [Negative Sieve] ──► Elimination sieve, keystone hubs, inversion matcher│
│   └── Steps 44–45: [Positive Pattern Engine] ──► Algebraic & geometric invariants      │
│                                                                                        │
│ Steps 46–50: Branching Hypothesis Tree, Recipes, Visualizers, Unified Client           │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Upstream Producers & Downstream Consumers
- **Upstream Producers:** Candidate token lists surviving Tier 1 (exact dictionary match) or Tier 2 (phonetic match).
- **Downstream Consumers:**
  - `filterValidWords`: Calls `AIEvaluator.filterMeaningful` as the final Tier 3 filter.
  - Branching hypothesis generator: Uses semantic coherence scores to rank decipherment paths.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import {
  AIEvaluator,
  AIEvaluatorLive,
  type AIEvaluatorService
} from "@geometry/matrix-sdk";
import { Effect } from "effect";

// 1. Evaluate Semantic Coherence of Deciphered Phrase
const program = Effect.gen(function* () {
  const ai = yield* AIEvaluator;

  // Score Individual Word Plausibility [0.0 - 1.0]
  const score = yield* ai.scoreWord("בראשית");             // e.g. 0.98

  // Filter Meaningful Words from Raw Decryption Stream
  const candidates = ["אמת", "שדגכ", "שלום", "חלם"];
  const meaningful = yield* ai.filterMeaningful(candidates, { minScore: 0.6 });
  console.log("Meaningful survivors:", meaningful);         // ["אמת", "שלום", "חלם"]

  return meaningful;
}).pipe(
  Effect.provide(AIEvaluatorLive)
);

Effect.runPromise(program);
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Specification:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property and method in `<fn>.types.ts` and `<fn>.ts` must be decorated with comprehensive TSDoc comments containing:
- Semantic scoring model (n-gram linguistic frequency or offline heuristic embeddings).
- Algorithmic complexity ($O(N)$ where $N$ is candidate count).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`ai-evaluator.types.ts`)

```typescript
import { Context, Effect, Layer, Schema } from "effect";

/**
 * Evaluation options for semantic filtering.
 */
export interface AIEvaluationOptions {
  /** Minimum plausibility threshold between 0.0 and 1.0 (default 0.5). */
  readonly minScore?: number;
}

/**
 * Tagged error representing semantic evaluation failures.
 */
export class AIEvaluationError extends Schema.TaggedError<AIEvaluationError>()(
  "AIEvaluationError",
  {
    message: Schema.String,
    details: Schema.optional(Schema.Record({ key: Schema.String, value: Schema.Unknown }))
  }
) {}

/**
 * Service interface for local heuristic AI linguistic evaluation.
 */
export interface AIEvaluatorService {
  /** Assigns a semantic plausibility score between 0.0 and 1.0 to a word. */
  readonly scoreWord: (word: string) => Effect.Effect<number, AIEvaluationError>;
  /** Filters candidate words retaining only those meeting the minScore threshold. */
  readonly filterMeaningful: (
    words: readonly string[],
    options?: AIEvaluationOptions
  ) => Effect.Effect<readonly string[], AIEvaluationError>;
}

/**
 * Effect Context.Tag for AIEvaluator dependency injection.
 */
export const AIEvaluator = Context.GenericTag<AIEvaluatorService>(
  "@geometry/matrix-sdk/AIEvaluator"
);

/**
 * Default live layer using offline statistical heuristics.
 */
export type AIEvaluatorLiveLayer = Layer.Layer<AIEvaluatorService>;
```

### Modulo Ring $\mathbb{Z}/22\mathbb{Z}$ Safe Arithmetic
$$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$

---

## 5. Architectural Guardrails & Invariants

1. **Offline Zero-Network Guarantee:** Operates 100% offline using local statistical models and syllable patterns. Zero external network calls.
2. **Deterministic Fallback:** If evaluation encounters an anomaly, fallback gracefully without process termination.
3. **Zero-any Mandate:** Zero `: any`, `as any`, `<any>`.
4. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.

---

## 6. Exact File Paths

- **Target Workspace:** `geometry/src/linguistics/ai-evaluator/`
  - Types: `geometry/src/linguistics/ai-evaluator/ai-evaluator.types.ts`
  - Tests: `geometry/src/linguistics/ai-evaluator/ai-evaluator.test.ts`
  - Implementation: `geometry/src/linguistics/ai-evaluator/ai-evaluator.ts`
  - Barrel Export: `geometry/src/linguistics/ai-evaluator/index.ts`
