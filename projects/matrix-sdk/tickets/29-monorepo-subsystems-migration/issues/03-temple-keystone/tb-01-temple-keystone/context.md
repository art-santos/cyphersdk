# Pre-Compiled Zero-Discovery Context: TB-178 Temple Architecture & Keystone Subsystem Migration

- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`
- **Dedicated Test File:** `src/features/temple-keystone/temple-keystone.spec.ts`

---

## 1. SDK Architectural Context & 50-Step Lifecycle Position
The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`).
In the **50-step deciphering lifecycle**, this component operates at **Steps 44–45 (Keystone Radiance & Sanctuary Partitions)**.

Upstream dependencies: Shared mathematical axioms (`src/shared/`).
Downstream consumers: Master `CipherSDK` facade and public seam verification engine.

---

## 2. Developer Experience (DevEx) & Canonical Usage
```typescript
import { cyphersdk } from "@geometry/matrix-sdk";

// Canonical Usage Example for Temple Architecture & Keystone Subsystem Migration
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
- `src/features/temple-keystone/temple-keystone.models.ts`
- `src/features/temple-keystone/temple-keystone.schema.ts`
- `src/features/temple-keystone/temple-keystone.service.ts`
- `src/features/temple-keystone/temple-keystone.spec.ts`
