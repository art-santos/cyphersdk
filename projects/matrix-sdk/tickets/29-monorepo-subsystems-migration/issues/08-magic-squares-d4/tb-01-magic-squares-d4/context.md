# Pre-Compiled Zero-Discovery Context: TB-183 Magic Square Multiplication & D4 Symmetries Migration

- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`
- **Dedicated Test File:** `src/features/magic-squares/d4-symmetries.spec.ts`

---

## 1. SDK Architectural Context & 50-Step Lifecycle Position
The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`).
In the **50-step deciphering lifecycle**, this component operates at **Phase 14 (D4 Dihedral Group Actions & Inversion)**.

Upstream dependencies: Shared mathematical axioms (`src/shared/`).
Downstream consumers: Master `CipherSDK` facade and public seam verification engine.

---

## 2. Developer Experience (DevEx) & Canonical Usage
```typescript
import { cyphersdk } from "@geometry/matrix-sdk";

// Canonical Usage Example for Magic Square Multiplication & D4 Symmetries Migration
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
- `src/features/magic-squares/d4-symmetries.models.ts`
- `src/features/magic-squares/d4-symmetries.schema.ts`
- `src/features/magic-squares/d4-symmetries.service.ts`
- `src/features/magic-squares/d4-symmetries.spec.ts`
