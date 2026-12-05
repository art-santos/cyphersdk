# Pre-Compiled Zero-Discovery Context: TB-144 Shem HaMephorash Classifier Quad

- **Target Workspace:** `geometry/src/ciphers/fractal-tzeruf/shem-hamephorash-classifier/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & 50-Step Lifecycle Position
The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`).
In the **50-step deciphering lifecycle**, `shemHaMephorashClassifier` operates at **Step 38g (Paradigm 8: Hermetic & Kabbalistic Mathematics)**. It acts as the sacred archetypal triad filter, detecting when candidate permutations formed across the fractal matrix correspond to the 72 Divine Names of Exodus 14.

---

## 2. Developer Experience (DevEx) & Canonical Usage
```typescript
import { classifyShemTriad, getShemHaMephorashCatalog, type ShemClassificationResult } from "@geometry/matrix-sdk";

// 1. Classify direct triad
const match: ShemClassificationResult | null = classifyShemTriad("והו");
if (match) {
  console.log(match.index); // 1
  console.log(match.quadrant); // "Yod"
  console.log(match.gematria); // 17
}

// 2. Classify anagram permutation
const permMatch = classifyShemTriad("הוו");
console.log(permMatch?.isPermutationMatch); // true
console.log(permMatch?.canonicalName); // "והו"

// 3. Inspection formatters
console.log(match?.toString()); // "ShemClassification(Name #1: והו, quadrant=Yod)"
```

---

## 3. Documentation Law: Mandatory TSDoc Standards
Every public function and type must include comprehensive TSDoc comments detailing:
- The Exodus 14:19–21 Boustrophedon derivation.
- The 4-quadrant factorisation ($72 = 4 \times 18$).
- Complexity: $O(1)$ constant-time lookup.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`shem-hamephorash-classifier.types.ts`)
```typescript
export interface ShemNameEntry {
  readonly index: number; // 1 to 72
  readonly name: string;
  readonly vector: readonly [number, number, number];
  readonly gematria: number;
  readonly quadrant: "Yod" | "He1" | "Vav" | "He2";
}

export interface ShemClassificationResult {
  readonly index: number;
  readonly canonicalName: string;
  readonly matchedText: string;
  readonly isDirectMatch: boolean;
  readonly isPermutationMatch: boolean;
  readonly quadrant: "Yod" | "He1" | "Vav" | "He2";
  readonly gematria: number;
  toString(): string;
  toJSON(): Record<string, unknown>;
}

export type ClassifyShemTriadFn = (
  triad: readonly number[] | string
) => ShemClassificationResult | null;
```

---

## 5. Architectural Guardrails & Invariants
1. **Zero-any mandate:** Strictly zero `: any` or `as any`.
2. **Catalog Cardinality:** Strictly 72 names.
3. **Deep Freezing:** All returned records frozen with `Object.freeze()`.

---

## 6. Exact File Paths
- Target Component Directory: `geometry/src/ciphers/fractal-tzeruf/shem-hamephorash-classifier/`
  - Types: `geometry/src/ciphers/fractal-tzeruf/shem-hamephorash-classifier/shem-hamephorash-classifier.types.ts`
  - Tests: `geometry/src/ciphers/fractal-tzeruf/shem-hamephorash-classifier/shem-hamephorash-classifier.test.ts`
  - Logic: `geometry/src/ciphers/fractal-tzeruf/shem-hamephorash-classifier/shem-hamephorash-classifier.ts`
  - Barrel: `geometry/src/ciphers/fractal-tzeruf/shem-hamephorash-classifier/index.ts`
