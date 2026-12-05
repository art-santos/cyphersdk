# Pre-Compiled Zero-Discovery Context: TB-146 Geodesic Ray Extractor Quad

- **Target Workspace:** `geometry/src/ciphers/fractal-tzeruf/geodesic-ray-extractor/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & 50-Step Lifecycle Position
The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`).
In the **50-step deciphering lifecycle**, `geodesicRayExtractor` operates at **Step 38i (Paradigm 8: Hermetic & Kabbalistic Mathematics)**. It harvests the 20 continuous linear geodesic rays across the 2D fractal grid, breaking down 9-character spans into three 3-letter slots for downstream Tzeruf permutation and lexicon querying.

---

## 2. Developer Experience (DevEx) & Canonical Usage
```typescript
import { extractGeodesicRays, type ExtractGeodesicRaysResult } from "@geometry/matrix-sdk";

// 1. Extract rays from 9x9 matrix
const result: ExtractGeodesicRaysResult = extractGeodesicRays(matrix9x9);
console.log(result.totalRays); // 20 (9 rows + 9 cols + 2 diags)

// 2. Inspect first row ray
const row0 = result.rays[0];
console.log(row0.type); // "horizontal"
console.log(row0.slots.length); // 3 (each slot has 3 characters)

// 3. Inspection formatters
console.log(result.toString()); // "ExtractGeodesicRaysResult(totalRays=20, powerPointHits=6)"
```

---

## 3. Documentation Law: Mandatory TSDoc Standards
Every public function and type must include comprehensive TSDoc comments detailing:
- The ray extraction formulas for rows, columns, and diagonals.
- The 3-slot partition mapping: $S_0 = R[0..2], S_1 = R[3..5], S_2 = R[6..8]$.
- Complexity: $O(N^2)$ linear in matrix size.
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`geodesic-ray-extractor.types.ts`)
```typescript
export interface GeodesicRaySlot {
  readonly slotIndex: number; // 0, 1, 2
  readonly vector: readonly [number, number, number];
  readonly coordinates: readonly { readonly row: number; readonly col: number }[];
}

export interface GeodesicRay {
  readonly id: string;
  readonly type: "horizontal" | "vertical" | "main-diagonal" | "anti-diagonal";
  readonly index: number;
  readonly vector: readonly number[];
  readonly slots: readonly [GeodesicRaySlot, GeodesicRaySlot, GeodesicRaySlot];
  readonly coordinates: readonly { readonly row: number; readonly col: number }[];
  readonly intersectsPowerPoint: boolean;
}

export interface ExtractGeodesicRaysResult {
  readonly totalRays: number;
  readonly rays: readonly GeodesicRay[];
  readonly powerPointRays: readonly GeodesicRay[];
  toString(): string;
  toJSON(): Record<string, unknown>;
}

export type ExtractGeodesicRaysFn = (
  matrix: readonly (readonly number[])[]
) => ExtractGeodesicRaysResult;
```

---

## 5. Architectural Guardrails & Invariants
1. **Zero-any mandate:** Strictly zero `: any` or `as any`.
2. **Cardinality Invariant:** Exactly 20 rays for $9 \times 9$.
3. **Deep Freezing:** All arrays and slots frozen with `Object.freeze()`.

---

## 6. Exact File Paths
- Target Component Directory: `geometry/src/ciphers/fractal-tzeruf/geodesic-ray-extractor/`
  - Types: `geometry/src/ciphers/fractal-tzeruf/geodesic-ray-extractor/geodesic-ray-extractor.types.ts`
  - Tests: `geometry/src/ciphers/fractal-tzeruf/geodesic-ray-extractor/geodesic-ray-extractor.test.ts`
  - Logic: `geometry/src/ciphers/fractal-tzeruf/geodesic-ray-extractor/geodesic-ray-extractor.ts`
  - Barrel: `geometry/src/ciphers/fractal-tzeruf/geodesic-ray-extractor/index.ts`
