# Pre-Compiled Zero-Discovery Context: TB-143 Cordovero Temurah Phase-Shift Transformers Quad

- **Target Workspace:** `geometry/src/ciphers/fractal-tzeruf/cordovero-temurah-transformers/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & 50-Step Lifecycle Position
The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`).
In the **50-step deciphering lifecycle**, `cordoveroTemurahTransformers` operates at **Step 38f (Paradigm 8: Hermetic & Kabbalistic Mathematics)**. It applies systematic Kabbalistic phase-shift substitutions (Albam, Atbah, Atbash) to vectors and fractal rays to test antipodal lexical hypotheses.

---

## 2. Developer Experience (DevEx) & Canonical Usage
```typescript
import { applyCordoveroTemurah, type TemurahResult } from "@geometry/matrix-sdk";

// 1. Albam 180° phase inversion (Delta = 11)
const albamResult: TemurahResult = applyCordoveroTemurah("אלף", "albam");
console.log(albamResult.text); // "לסצ" (Aleph->Lamed, Lamed->Samekh/Pe...)

// 2. Atbash mirror reflection
const atbashResult = applyCordoveroTemurah("אמת", "atbash");
console.log(atbashResult.text); // "תכא"

// 3. Inspection formatters
console.log(albamResult.toString()); // "TemurahResult(albam: אלף -> לסצ)"
```

---

## 3. Documentation Law: Mandatory TSDoc Standards
Every public function and type must include comprehensive TSDoc comments detailing:
- The exact mathematical permutation formula (e.g. Albam: $T(c) = (c + 11) \pmod{22}$).
- Reciprocal property proof: $T(T(c)) \equiv c$.
- Complexity: $O(N)$ linear time.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`cordovero-temurah-transformers.types.ts`)
```typescript
export type TemurahType = "albam" | "atbah" | "atbash";

export interface TemurahResult {
  readonly temurah: TemurahType;
  readonly originalVector: readonly number[];
  readonly originalText: string;
  readonly transformedVector: readonly number[];
  readonly transformedText: string;
  toString(): string;
  toJSON(): Record<string, unknown>;
}

export type ApplyCordoveroTemurahFn = (
  input: readonly number[] | string,
  temurah: TemurahType
) => TemurahResult;
```

---

## 5. Architectural Guardrails & Invariants
1. **Zero-any mandate:** Strictly zero `: any` or `as any`.
2. **Safe Modulo:** All transformed ordinals strictly in $[0..21]$.
3. **Deep Freezing:** Result object and arrays frozen with `Object.freeze()`.

---

## 6. Exact File Paths
- Target Component Directory: `geometry/src/ciphers/fractal-tzeruf/cordovero-temurah-transformers/`
  - Types: `geometry/src/ciphers/fractal-tzeruf/cordovero-temurah-transformers/cordovero-temurah-transformers.types.ts`
  - Tests: `geometry/src/ciphers/fractal-tzeruf/cordovero-temurah-transformers/cordovero-temurah-transformers.test.ts`
  - Logic: `geometry/src/ciphers/fractal-tzeruf/cordovero-temurah-transformers/cordovero-temurah-transformers.ts`
  - Barrel: `geometry/src/ciphers/fractal-tzeruf/cordovero-temurah-transformers/index.ts`
