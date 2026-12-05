# Pre-Compiled Zero-Discovery Context: TB-153 Vocalized Branch Permutation & Coherence Resolver Quad

- **Target Workspace:** `geometry/src/ciphers/fractal-tzeruf/vowel-permutation-resolver/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & 50-Step Lifecycle Position
The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`).
In the **50-step deciphering lifecycle**, `vowelPermutationResolver` operates at **Step 38p (Paradigm 8: Hermetic & Kabbalistic Mathematics)**. It executes immediately after branch convergence to breathe phonetic life (*Tzeruf Ha-Nekudot*) into unpointed consonantal skeletons, resolving exact biblical vocalizations, parts of speech, and syntactic phrase coherence.

---

## 2. Developer Experience (DevEx) & Canonical Usage
```typescript
import { resolveVocalizedBranch, type VocalizedBranchResult } from "@geometry/matrix-sdk";

// 1. Resolve unpointed consonantal branch words
const result: VocalizedBranchResult = resolveVocalizedBranch(["ברא", "שית"]);

console.log(result.primaryReading.pointedSentence); // "בָּרָא שִׁית"
console.log(result.primaryReading.translation);    // "He created the Foundation of Six"
console.log(result.primaryReading.grammaticalConfidence); // 0.95

// 2. Inspect word-by-word morphological breakdowns
for (const word of result.primaryReading.words) {
  console.log(`${word.pointedHebrew} [${word.strongsNumber}] (${word.partOfSpeech}): ${word.definition}`);
}

// 3. Inspection formatters
console.log(result.toString()); // "VocalizedBranchResult(phrase=בָּרָא שִׁית, readings=3, gematria=913)"
```

---

## 3. Documentation Law: Mandatory TSDoc Standards
Every public function, interface, and type must include comprehensive TSDoc comments detailing:
- The Kabbalistic *Tzeruf Ha-Nekudot* vowel permutation mechanics.
- Syntactic coherence scoring algorithms.
- Local SQLite database zero-cost invariant (`geometry/data/lexicon.db`).
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`vowel-permutation-resolver.types.ts`)
```typescript
import type { LexiconEntry } from "../../../dictionary.ts";

export interface VocalizedWordCandidate {
  readonly pointedHebrew: string;
  readonly unpointedNormalized: string;
  readonly strongsNumber?: string;
  readonly partOfSpeech?: string;
  readonly definition?: string;
  readonly gematria: number;
}

export interface CoherentPhraseReading {
  readonly pointedSentence: string;
  readonly translation: string;
  readonly words: readonly VocalizedWordCandidate[];
  readonly totalGematria: number;
  readonly grammaticalConfidence: number;
}

export interface VocalizedBranchResult {
  readonly consonantalWords: readonly string[];
  readonly wordVocalizations: readonly (readonly VocalizedWordCandidate[])[];
  readonly coherentReadings: readonly CoherentPhraseReading[];
  readonly primaryReading: CoherentPhraseReading;
  toString(): string;
  toJSON(): Record<string, unknown>;
}

export interface VocalizeBranchOptions {
  readonly minConfidence?: number; // default: 0.5
}

export type ResolveVocalizedBranchFn = (
  consonantalWords: readonly string[],
  options?: VocalizeBranchOptions
) => VocalizedBranchResult;
```

---

## 5. Architectural Guardrails & Invariants
1. **Zero-any mandate:** Strictly zero `: any` or `as any`.
2. **Local DB only:** Queries local SQLite `lexicon.db` without external network calls.
3. **Deep Freezing:** All result objects and arrays frozen with `Object.freeze()`.

---

## 6. Exact File Paths
- Target Component Directory: `geometry/src/ciphers/fractal-tzeruf/vowel-permutation-resolver/`
  - Types: `geometry/src/ciphers/fractal-tzeruf/vowel-permutation-resolver/vowel-permutation-resolver.types.ts`
  - Tests: `geometry/src/ciphers/fractal-tzeruf/vowel-permutation-resolver/vowel-permutation-resolver.test.ts`
  - Logic: `geometry/src/ciphers/fractal-tzeruf/vowel-permutation-resolver/vowel-permutation-resolver.ts`
  - Barrel: `geometry/src/ciphers/fractal-tzeruf/vowel-permutation-resolver/index.ts`
