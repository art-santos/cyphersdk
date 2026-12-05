# Pre-Compiled Zero-Discovery Context: TB-155 Core Vectors & Ancient Numerals Curry-Howard TyDD Migration

- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`
- **Dedicated Test File:** `src/features/core-vectors/core-vectors.spec.ts`

---

## 1. SDK Architectural Context & 50-Step Lifecycle Position
The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`).
In the **50-step deciphering lifecycle**, this component operates at **Steps 1–5 (Ingestion & Normalization)**.

Upstream dependencies: Shared mathematical axioms (`src/shared/`).
Downstream consumers: Master `CipherSDK` facade and public seam verification engine.

---

## 2. Developer Experience (DevEx) & Canonical Usage
```typescript
import { cyphersdk } from "@geometry/matrix-sdk";

// Canonical Usage Example for Core Vectors & Ancient Numerals Curry-Howard TyDD Migration
console.log("Component operational under @geometry/matrix-sdk");
```

---

## 3. Documentation Law: Mandatory TSDoc Standards
Every public function and type must include comprehensive TSDoc comments detailing:
- Mathematical algorithm and Euclidean modulo formula: `((n % 22) + 22) % 22`.
- Algorithmic complexity ($O(1)$ or $O(N)$).
- Parameter contracts and immutable return guarantees.
- Runnable `@example` block.

---

## 4. Pre-Extracted Target Files
- `src/features/core-vectors/core-vectors.models.ts`
- `src/features/core-vectors/core-vectors.schema.ts`
- `src/features/core-vectors/core-vectors.service.ts`
- `src/features/core-vectors/core-vectors.spec.ts`
- `src/features/ancient-numerals/numerals.models.ts`
- `src/features/ancient-numerals/numerals.schema.ts`
- `src/features/ancient-numerals/numerals.service.ts`
- `src/features/ancient-numerals/numerals.spec.ts`
