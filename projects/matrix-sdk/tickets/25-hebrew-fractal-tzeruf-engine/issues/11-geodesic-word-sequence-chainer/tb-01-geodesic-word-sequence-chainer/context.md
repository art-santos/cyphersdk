# Pre-Compiled Zero-Discovery Context: TB-148 Geodesic Word Sequence Chainer Quad

- **Target Workspace:** `geometry/src/ciphers/fractal-tzeruf/geodesic-word-sequence-chainer/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & 50-Step Lifecycle Position
The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`).
In the **50-step deciphering lifecycle**, `geodesicWordSequenceChainer` operates at **Step 38k (Paradigm 8: Hermetic & Kabbalistic Mathematics)**. It synthesizes geometric ray trajectories with lexicographical verification, forming continuous multi-word phrases and theological sentences across the fractal grid.

---

## 2. Developer Experience (DevEx) & Canonical Usage
```typescript
import { chainWordSequences, type GeodesicChainerResult } from "@geometry/matrix-sdk";

// 1. Discover word sequences across extracted rays
const result: GeodesicChainerResult = chainWordSequences(extractedRays);
console.log(result.totalPhrasesDiscovered);

// 2. Filter to complete 3-word sentences
const completePhrases = result.phrases.filter(p => p.isCompleteThreeWordPhrase);
for (const phrase of completePhrases) {
  console.log(phrase.assembledText); // e.g. "נאם יהוה אמת"
  console.log(phrase.totalGematria);
}

// 3. Inspection formatters
console.log(result.toString()); // "GeodesicChainerResult(totalRays=20, phrases=14, keystone=4)"
```

---

## 3. Documentation Law: Mandatory TSDoc Standards
Every public function and type must include comprehensive TSDoc comments detailing:
- The ray slot permutation and lexicon chaining algorithm.
- Local SQLite database zero-cost invariant (`geometry/data/lexicon.db`).
- Complexity: $O(R \cdot S \cdot 3! \cdot \text{lookup})$ bounded time.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`geodesic-word-sequence-chainer.types.ts`)
```typescript
import type { LexiconEntry } from "../../../dictionary.ts";
import type { GeodesicRay } from "../geodesic-ray-extractor/geodesic-ray-extractor.types.ts";

export interface ChainedPhraseSlot {
  readonly slotIndex: number;
  readonly matchedWord: string;
  readonly matches: readonly LexiconEntry[];
  readonly gematria: number;
}

export interface ChainedPhrase {
  readonly rayId: string;
  readonly rayType: string;
  readonly rayIndex: number;
  readonly slots: readonly ChainedPhraseSlot[];
  readonly assembledText: string;
  readonly isCompleteThreeWordPhrase: boolean;
  readonly isPartialChain: boolean;
  readonly intersectsPowerPoint: boolean;
  readonly totalGematria: number;
}

export interface GeodesicChainerResult {
  readonly totalRaysScanned: number;
  readonly totalPhrasesDiscovered: number;
  readonly phrases: readonly ChainedPhrase[];
  readonly completePhrases: readonly ChainedPhrase[];
  readonly keystonePhrases: readonly ChainedPhrase[];
  toString(): string;
  toJSON(): Record<string, unknown>;
}

export interface GeodesicChainerOptions {
  readonly minConsecutiveWords?: number; // default: 2
}

export type ChainWordSequencesFn = (
  rays: readonly GeodesicRay[],
  options?: GeodesicChainerOptions
) => GeodesicChainerResult;
```

---

## 5. Architectural Guardrails & Invariants
1. **Zero-any mandate:** Strictly zero `: any` or `as any`.
2. **Local DB only:** Queries local SQLite `lexicon.db` without external network calls.
3. **Deep Freezing:** All result objects and arrays frozen with `Object.freeze()`.

---

## 6. Exact File Paths
- Target Component Directory: `geometry/src/ciphers/fractal-tzeruf/geodesic-word-sequence-chainer/`
  - Types: `geometry/src/ciphers/fractal-tzeruf/geodesic-word-sequence-chainer/geodesic-word-sequence-chainer.types.ts`
  - Tests: `geometry/src/ciphers/fractal-tzeruf/geodesic-word-sequence-chainer/geodesic-word-sequence-chainer.test.ts`
  - Logic: `geometry/src/ciphers/fractal-tzeruf/geodesic-word-sequence-chainer/geodesic-word-sequence-chainer.ts`
  - Barrel: `geometry/src/ciphers/fractal-tzeruf/geodesic-word-sequence-chainer/index.ts`
