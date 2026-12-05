# Pre-Compiled Zero-Discovery Context: TB-106 Candidate Elimination Sieve Quad

- **Target Workspace:** `geometry/src/pattern-engine/negative-sieve/elimination-sieve/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using local SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `EliminationSieve` operates at **Step 43 (Negative Selection Sieve & Candidate Lemma Elimination)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE EliminationSieve SITS                         │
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
- **Upstream Producers:** Surviving words from linguistic filtration (`filterValidWords`), ray tracing lemma cards, and user triage decisions.
- **Downstream Consumers:**
  - `KeystoneJunctionDetector`: Evaluates nodal degrees over surviving cards.
  - `CircuitInversionMatcher`: Pairs surviving candidate paths for central symmetry.
  - `PatternTemplateMatcher`: Exports surviving paths as a reusable topology mask.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import {
  EliminationSieve,
  type LemmaCard,
  type TrashItem
} from "@geometry/matrix-sdk";

// 1. Create Sieve with Candidate Cards
const sieve = new EliminationSieve([
  {
    id: "card-01",
    word: "ברא",
    coordinates: [[0, 0], [0, 1], [0, 2]],
    gematria: 203,
    tier: 1
  },
  {
    id: "card-02",
    word: "שדגכ",
    coordinates: [[1, 0], [1, 1], [1, 2], [1, 3]],
    gematria: 337,
    tier: 4
  }
]);

// 2. Dump Noise Candidates into Trash Storage
sieve.dumpTrash([{ id: "card-02", reason: "Phonetically meaningless gibberish" }]);

// 3. Query Surviving Cards and Trash Dump
const surviving = sieve.getSurvivingCards();             // [ card-01 ]
const trash = sieve.getTrashDump();                       // [ { card: card-02, reason: ... } ]

// 4. Restore Items if Needed
sieve.restore(["card-02"]);
console.log(sieve.survivingCount);                        // 2
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Specification:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every property and method in `<fn>.types.ts` and `<fn>.ts` must be decorated with comprehensive TSDoc comments containing:
- State partition algorithm (active partition vs trash partition).
- Algorithmic complexity ($O(1)$ lookups and mutations via Map indexing).
- Parameter descriptions and return value guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`elimination-sieve.types.ts`)

```typescript
import type { Coordinate } from "../../../core/grid/grid.types.ts";

/**
 * Geometric word candidate card tracked across the deciphering lifecycle.
 */
export interface LemmaCard {
  readonly id: string;
  readonly word: string;
  readonly coordinates: readonly Coordinate[];
  readonly gematria: number;
  readonly tier?: 1 | 2 | 3 | 4;
}

/**
 * Audit record of an eliminated lemma card.
 */
export interface TrashItem {
  readonly card: LemmaCard;
  readonly reason: string;
  readonly timestamp: number;
}

/**
 * Request payload for eliminating a card.
 */
export interface TrashDumpRequest {
  readonly id: string;
  readonly reason: string;
}

/**
 * Public interface for the stateful elimination sieve.
 */
export interface EliminationSieveInterface {
  readonly totalLoadedCount: number;
  readonly survivingCount: number;
  readonly trashCount: number;

  loadCandidates(cards: readonly LemmaCard[]): this;
  dumpTrash(requests: readonly TrashDumpRequest[]): this;
  restore(ids: readonly string[]): this;
  getSurvivingCards(): readonly LemmaCard[];
  getTrashDump(): readonly TrashItem[];
  hasSurviving(id: string): boolean;
}
```

### Modulo Ring $\mathbb{Z}/22\mathbb{Z}$ Safe Arithmetic
$$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$

---

## 5. Architectural Guardrails & Invariants

1. **Audit Integrity:** Every eliminated item MUST preserve its elimination reason and creation timestamp.
2. **Idempotent Identifiers:** Cards with identical IDs overwrite or update deterministically without creating duplicate entries.
3. **Deep Immutability:** Returned lists (`getSurvivingCards()`, `getTrashDump()`) are deep-frozen via `Object.freeze()`.
4. **Zero-any Mandate:** Zero `: any`, `as any`, `<any>`.

---

## 6. Exact File Paths

- **Target Workspace:** `geometry/src/pattern-engine/negative-sieve/elimination-sieve/`
  - Types: `geometry/src/pattern-engine/negative-sieve/elimination-sieve/elimination-sieve.types.ts`
  - Tests: `geometry/src/pattern-engine/negative-sieve/elimination-sieve/elimination-sieve.test.ts`
  - Implementation: `geometry/src/pattern-engine/negative-sieve/elimination-sieve/elimination-sieve.ts`
  - Barrel Export: `geometry/src/pattern-engine/negative-sieve/elimination-sieve/index.ts`
- **Dependencies:**
  - `geometry/src/core/grid/grid.types.ts`
