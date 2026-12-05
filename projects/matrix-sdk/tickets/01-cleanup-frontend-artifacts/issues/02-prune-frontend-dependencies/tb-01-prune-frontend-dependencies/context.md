# Pre-Compiled Zero-Discovery Context: TB-02 Prune Frontend Dependencies

- **Target Workspace:** Monorepo Root (`package.json`, `bun.lock`)
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) engineered for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using isolated per-cipher SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, TB-02 establishes the **Mathematical Dependency Baseline (Step 0)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE TB-02 SITS                                    │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ [STEP 0: Dependency Alignment] ──► Purge browser libs & install linear algebra/SQLite   │
│                                                                                        │
│ 1. Steps 1–5: Ingestion & Normalization (`Phrase`, `WordGroup`, `CipherWord`)          │
│ 2. Steps 6–10: Linguistic Morphology (*Ktiv Male/Kaser*, Qeri/Ketiv)                   │
│ 3. Steps 11–18: Matrix Optics & Topology (Toroidal Wrap, D4 Dihedral Actions)           │
│ 4. Steps 19–25: Cryptanalytic Profiling (Frequency Chi-Square, IoC, Kasiski)          │
│ 5. Steps 26–30: Key Recovery (Turing Crib Dragging, Implied Regularity)                │
│ 6. Steps 31–40: Historical Ciphers (Hill Matrix, Playfair, Rotor Engines)             │
│ 7. Steps 41–45: Filtration & Discovery (Hebrew Soundex, Negative Selection Sieve)     │
│ 8. Steps 46–50: Persistence & Export (Branching Tree, LibSQL Storage, Prisma Client)  │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Upstream Producers: Monorepo configuration and package dependency manifests             │
│ Downstream Consumers: Matrix ciphers (`ml-matrix`, `mathjs`) and persistence (LibSQL)  │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

By decoupling DOM-oriented packages (`three`, `@types/three`, `troika-three-text`, `gsap`, `xstate`) and locking computational dependencies (`@libsql/client`, `ml-matrix`, `mathjs`, `@prisma/client`), the SDK ensures deterministic execution in headless server, CLI, and web worker environments.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect lean package installation footprints, lightning-fast boot times, and type-safe numerical primitives without runtime bloat.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { Matrix } from "ml-matrix";
import * as math from "mathjs";
import { createClient } from "@libsql/client";
import { safeMod22 } from "@geometry/matrix-sdk";

// 1. Lean Headless Matrix Algebra
const transformMatrix = new Matrix([
  [1, 2],
  [3, 4]
]);
const determinant = math.det(transformMatrix.to2DArray());

// 2. Safe Hebrew Modulo Ring Z/22Z Ergonomics
// Safe modulo formula: ((n % 22) + 22) % 22
const rawIndex = -5;
const canonicalResidue = safeMod22(rawIndex); // Returns 17 (Pe)

// 3. Offline Embedded SQLite Storage
const client = createClient({
  url: "file:cipher-hypotheses.db"
});
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Law:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every configuration interface and exposed utility in the SDK must feature thorough TSDoc documentation:
- Mathematical formula in LaTeX (e.g. Ring $\mathbb{Z}/22\mathbb{Z}$: $((n \pmod{22}) + 22) \pmod{22}$).
- Computational complexity ($O(1)$, $O(n^3)$ for matrix inversions).
- Explicit parameter descriptions and immutable return guarantees.
- Runnable `@example` blocks.

---

## 4. Pre-Extracted Target Dependencies Manifest

### Dependencies to Remove:
```bash
bun remove three @types/three troika-three-text gsap xstate
```

### Dependencies to Retain / Ensure Present:
- `@libsql/client`: `^0.18.0` (Offline SQLite storage)
- `ml-matrix`: `^6.15.0` (Linear algebra operations)
- `mathjs`: `^15.2.0` (Matrix determinants and symbolic computation)
- `effect`: `^3.12.0` (Domain modeling and typed errors)
- `@prisma/client`: `latest` (Hypothesis event sourcing persistence)

---

## 5. Pre-Extracted Type Contracts & Ring Invariants

```typescript
/**
 * Safely computes the canonical residue in Ring Z/22Z ensuring positive results.
 * Formula: ((n % 22) + 22) % 22
 *
 * @param n - Any integer index
 * @returns Non-negative index in range [0, 21]
 */
export function safeMod22(n: number): number {
  return ((n % 22) + 22) % 22;
}

/**
 * Manifest declaration contract for SDK computational dependencies.
 */
export interface SDKDependenciesConfig {
  readonly mathjs: string;
  readonly mlMatrix: string;
  readonly libsqlClient: string;
  readonly effect: string;
}
```

---

## 6. Architectural Guardrails & Invariants

1. **Zero Frontend Leaks:** Neither `package.json` nor `geometry/package.json` may list `three`, `gsap`, `troika-three-text`, or `xstate`.
2. **Deterministic Lockfile:** `bun install` must reconcile `bun.lock` with exit code 0.
3. **Zero-any Mandate:** Zero `: any`, `as any`, or `<any>`.
4. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.

---

## 7. Exact File Paths
- Manifests to modify:
  - `package.json`
  - `bun.lock`
- Verification test file:
  - `geometry/calculator.test.ts`
