# Pre-Compiled Zero-Discovery Context: TB-102 Lexical Dictionary Context.Tag Quad

- **Target Workspace:** `geometry/src/linguistics/lexical-dictionary/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using local SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `HebrewDictionary` operates at **Step 42 (Linguistic Filtration & Offline Tanakh Lexical Service Layer)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE HebrewDictionary SITS                         │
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
- **Upstream Producers:** Pre-indexed Tanakh lexicons, Biblical Hebrew lemmas, and Shoreshim root sets (loaded from local offline SQLite or preloaded trie/set structures).
- **Downstream Consumers:**
  - `filterValidWords`: Provides Tier 1 (exact dictionary match) and Tier 2 (phonetic match) lookup capability.
  - `WordGroup.filterValid`: Provides dictionary verification layer.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import {
  HebrewDictionary,
  HebrewDictionaryLive,
  type HebrewDictionaryService
} from "@geometry/matrix-sdk";
import { Effect } from "effect";

// 1. Resolve Dictionary Service via Effect
const program = Effect.gen(function* () {
  const dict = yield* HebrewDictionary;

  // Exact Match Verification (O(1))
  const isBaraValid = yield* dict.hasExact("ברא");        // true
  const isNonsenseValid = yield* dict.hasExact("שדגכ");   // false

  // Phonetic Soundex Cluster Match
  const phoneticMatches = yield* dict.findPhonetic("שלום");
  console.log("Phonetic candidates:", phoneticMatches);

  return { isBaraValid };
}).pipe(
  Effect.provide(HebrewDictionaryLive)
);

Effect.runPromise(program);
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Specification:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property and method in `<fn>.types.ts` and `<fn>.ts` must be decorated with comprehensive TSDoc comments containing:
- Hash-set / prefix-tree lookup algorithm.
- Algorithmic complexity ($O(1)$ time complexity for exact match, $O(M)$ for phonetic cluster retrieval).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`lexical-dictionary.types.ts`)

```typescript
import { Context, Effect, Layer } from "effect";

/**
 * Service interface for offline Hebrew lexical validation and phonetic lookup.
 */
export interface HebrewDictionaryService {
  /** Checks if a word exists exactly in the Tanakh / Biblical lexicon (O(1)). */
  readonly hasExact: (word: string) => Effect.Effect<boolean>;
  /** Retrieves all lexical words matching the phonetic soundex code of the input. */
  readonly findPhonetic: (word: string) => Effect.Effect<readonly string[]>;
  /** Returns total count of unique lemmas in the offline dictionary. */
  readonly size: Effect.Effect<number>;
}

/**
 * Effect Context.Tag for dependency injection of HebrewDictionary.
 */
export const HebrewDictionary = Context.GenericTag<HebrewDictionaryService>(
  "@geometry/matrix-sdk/HebrewDictionary"
);

/**
 * Default live layer preloaded with biblical Hebrew vocabulary.
 */
export type HebrewDictionaryLiveLayer = Layer.Layer<HebrewDictionaryService>;
```

### Modulo Ring $\mathbb{Z}/22\mathbb{Z}$ Safe Arithmetic
$$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$

---

## 5. Architectural Guardrails & Invariants

1. **Offline Zero-Network Guarantee:** Must operate 100% offline using in-memory Sets / Maps or local SQLite; zero external HTTP calls.
2. **Deterministic Lookup:** `hasExact` must be pure and return identical results for identical inputs.
3. **Zero-any Mandate:** Zero `: any`, `as any`, `<any>`.
4. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.

---

## 6. Exact File Paths

- **Target Workspace:** `geometry/src/linguistics/lexical-dictionary/`
  - Types: `geometry/src/linguistics/lexical-dictionary/lexical-dictionary.types.ts`
  - Tests: `geometry/src/linguistics/lexical-dictionary/lexical-dictionary.test.ts`
  - Implementation: `geometry/src/linguistics/lexical-dictionary/lexical-dictionary.ts`
  - Barrel Export: `geometry/src/linguistics/lexical-dictionary/index.ts`
- **Dependencies:**
  - `geometry/src/linguistics/phonetic-soundex/index.ts`
