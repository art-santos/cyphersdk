# Pre-Compiled Zero-Discovery Context: TB-138 Canonical Miluy Triad Expander Quad

- **Target Workspace:** `geometry/src/ciphers/fractal-tzeruf/canonical-miluy-triad/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & 50-Step Lifecycle Position
The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`).
In the **50-step deciphering lifecycle**, `canonicalMiluyTriadExpander` operates at **Step 38a (Paradigm 8: Hermetic & Kabbalistic Mathematics)**. It forms the atomic triliteral seed generator that feeds into the recursive fractal matrix, the Tzeruf permutation engine, and the Shem HaMephorash classifier.

---

## 2. Developer Experience (DevEx) & Canonical Usage
```typescript
import { expandLetterToTriad, type MiluyTriadRecord } from "@geometry/matrix-sdk";

// 1. Expand by 0-indexed ordinal
const alephTriad: MiluyTriadRecord = expandLetterToTriad(0);
console.log(alephTriad.vector); // [0, 11, 16] (Aleph, Lamed, Pe)
console.log(alephTriad.text);   // "אלף"

// 2. Expand by Hebrew character glyph
const betTriad = expandLetterToTriad("ב");
console.log(betTriad.vector); // [1, 9, 21] (Bet, Yod, Tav)
console.log(betTriad.text);   // "בית"

// 3. Inspection formatters
console.log(alephTriad.toString()); // "MiluyTriad(א -> אלף [0, 11, 16])"
```

---

## 3. Documentation Law: Mandatory TSDoc Standards
Every public function and type must include comprehensive TSDoc comments detailing:
- Canonical phonetic spelling of the Hebrew consonant.
- Invariant Ring $\mathbb{Z}/22\mathbb{Z}$ formula: `((n % 22) + 22) % 22`.
- Algorithmic complexity: $O(1)$ constant time lookup.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`canonical-miluy-triad.types.ts`)
```typescript
export type MiluyTriadTuple = readonly [number, number, number];

export interface MiluyTriadRecord {
  readonly sourceChar: number;
  readonly sourceGlyph: string;
  readonly vector: MiluyTriadTuple;
  readonly text: string;
  readonly gematria: number;
  toString(): string;
  toJSON(): Record<string, unknown>;
}

export type ExpandLetterToTriadFn = (
  letter: number | string
) => MiluyTriadRecord;
```

---

## 5. Architectural Guardrails & Invariants
1. **Zero-any mandate:** Strictly no `: any` or `as any`.
2. **Ring Invariant:** Strictly modulo 22 positive residue.
3. **Deep Immutability:** `Object.freeze()` on all returned records.

---

## 6. Exact File Paths
- Target Component Directory: `geometry/src/ciphers/fractal-tzeruf/canonical-miluy-triad/`
  - Types: `geometry/src/ciphers/fractal-tzeruf/canonical-miluy-triad/canonical-miluy-triad.types.ts`
  - Tests: `geometry/src/ciphers/fractal-tzeruf/canonical-miluy-triad/canonical-miluy-triad.test.ts`
  - Logic: `geometry/src/ciphers/fractal-tzeruf/canonical-miluy-triad/canonical-miluy-triad.ts`
  - Barrel: `geometry/src/ciphers/fractal-tzeruf/canonical-miluy-triad/index.ts`
