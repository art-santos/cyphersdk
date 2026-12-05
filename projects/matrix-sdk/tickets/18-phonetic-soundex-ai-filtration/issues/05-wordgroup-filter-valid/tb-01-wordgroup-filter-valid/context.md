# Pre-Compiled Zero-Discovery Context: TB-105 `WordGroup.filterValid` Effect Pipeline Integration

- **Target Workspace:** `geometry/src/core/word-group/filter-valid/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using local SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `WordGroup.filterValid` bridges the core 2D domain vector collection with Step 42 (**Linguistic Filtration & Core Domain Matrix Integration**):

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE WordGroup.filterValid SITS                    │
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
│   │   ├── [Filter Valid Words] ──► Multi-tier filtration cascade                       │
│   │   └── [WordGroup.filterValid] ──► Bridges 2D WordGroup to linguistic pipeline      │
│   ├── Step 43: [Negative Sieve] ──► Elimination sieve, keystone hubs, inversion matcher│
│   └── Steps 44–45: [Positive Pattern Engine] ──► Algebraic & geometric invariants      │
│                                                                                        │
│ Steps 46–50: Branching Hypothesis Tree, Recipes, Visualizers, Unified Client           │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Upstream Producers & Downstream Consumers
- **Upstream Producers:** 2D `WordGroup` instances containing raw candidate rows/words.
- **Downstream Consumers:**
  - Deciphered phrase reconstruction pipelines.
  - Sieve and pattern engines: Ingest clean, filtered `WordGroup` instances.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import {
  WordGroup,
  filterValidWordGroup,
  HebrewDictionaryLive,
  AIEvaluatorLive
} from "@geometry/matrix-sdk";
import { Effect, Layer } from "effect";

// 1. Instantiate WordGroup with Candidate Decryptions
const rawGroup = new WordGroup([
  [2, 20, 1],    // "ברא" (Bara - valid)
  [24, 4, 3, 11] // nonsense row
]);

// 2. Filter Valid Words via Effect
const program = filterValidWordGroup(rawGroup, {
  allowPhonetic: false,
  enableAIEvaluation: false
}).pipe(
  Effect.provide(Layer.merge(HebrewDictionaryLive, AIEvaluatorLive))
);

Effect.runPromise(program).then((cleanedGroup) => {
  console.log("Surviving words:", cleanedGroup.wordCount);  // 1
  console.log(cleanedGroup.toMatrix());                     // [[2, 20, 1]]
});
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Specification:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property and method in `<fn>.types.ts` and `<fn>.ts` must be decorated with comprehensive TSDoc comments containing:
- Mapping from numerical `CipherWord` representation to Hebrew string lemmas.
- Application of the 3-tier filtration cascade over individual word rows.
- Re-composition of surviving words into fresh immutable `WordGroupInterface`.
- Algorithmic complexity ($O(R \times C)$).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`filter-valid.types.ts`)

```typescript
import { Effect } from "effect";
import type { WordGroupInterface } from "../word-group.types.ts";
import type { FilterValidWordsOptions } from "../../../linguistics/filter-valid-words/filter-valid-words.types.ts";
import type { HebrewDictionaryService } from "../../../linguistics/lexical-dictionary/lexical-dictionary.types.ts";
import type { AIEvaluatorService, AIEvaluationError } from "../../../linguistics/ai-evaluator/ai-evaluator.types.ts";

/**
 * Options configuring WordGroup filtration.
 */
export interface WordGroupFilterValidOptions extends FilterValidWordsOptions {}

/**
 * Public function contract for WordGroup filtration.
 */
export type FilterValidWordGroupFn = (
  group: WordGroupInterface,
  options?: WordGroupFilterValidOptions
) => Effect.Effect<
  WordGroupInterface,
  AIEvaluationError,
  HebrewDictionaryService | AIEvaluatorService
>;
```

### Modulo Ring $\mathbb{Z}/22\mathbb{Z}$ Safe Arithmetic
$$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$

---

## 5. Architectural Guardrails & Invariants

1. **Immutability Invariant:** Original `WordGroup` instance is NEVER mutated; a new `WordGroup` instance containing only valid surviving words is returned.
2. **Defensive Conversion:** Translates internal numeric letter codes ($1 \dots 22$) to Hebrew graphemes accurately before lexical dictionary matching.
3. **Zero-any Mandate:** Zero `: any`, `as any`, `<any>`.
4. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.

---

## 6. Exact File Paths

- **Target Workspace:** `geometry/src/core/word-group/filter-valid/`
  - Types: `geometry/src/core/word-group/filter-valid/filter-valid.types.ts`
  - Tests: `geometry/src/core/word-group/filter-valid/filter-valid.test.ts`
  - Implementation: `geometry/src/core/word-group/filter-valid/filter-valid.ts`
  - Barrel Export: `geometry/src/core/word-group/filter-valid/index.ts`
- **Dependencies:**
  - `geometry/src/core/word-group/index.ts`
  - `geometry/src/linguistics/filter-valid-words/index.ts`
  - `geometry/src/linguistics/lexical-dictionary/index.ts`
  - `geometry/src/linguistics/ai-evaluator/index.ts`
