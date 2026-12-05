# Pre-Compiled Zero-Discovery Context: TB-95 Magic Square Barrel Export

- **Target Workspace:** `geometry/src/magic-square/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using local SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, the magic square barrel export operates at **Step 40 (Unified Magic Square Subsystem Facade & Barrel Export)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE Magic Square Subsystem SITS                   │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Steps 1–5: Ingestion & Normalization (`Phrase`, `WordGroup`, `CipherWord`)             │
│                                                                                        │
│ Steps 6–35: Morphology, Optics, Profiling, Rotor & Hermetic Transformations             │
│                                                                                        │
│ Steps 36–40: Historical Ciphers (Magic Squares & Algebraic Operators)                   │
│   ├── Step 36: [Grid Base Class] ──► Foundational 2D spatial coordinate system         │
│   ├── Step 37: [Standard Squares] ──► Normal magic square generators                   │
│   ├── Step 38: [Positive CSP Solver] ──► Backtracking solver with locked Hebrew seals   │
│   ├── Step 39: [Seal Builder API] ──► Fluent chaining DSL for geometric constraints    │
│   └── Step 40: [Subsystem Barrel] ──► Public API facade exporting all square tools     │
│                                                                                        │
│ Steps 41–45: Filtration & Discovery (Soundex, Negative Sieve, Positive Pattern Engine) │
│                                                                                        │
│ Steps 46–50: Branching Hypothesis Tree, Recipes, Visualizers, Unified Client           │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Upstream Producers & Downstream Consumers
- **Upstream Producers:** Internal modules: `generate-standard-square`, `solve-sealed-square`, `seal-builder`, `matrix-multiplier`.
- **Downstream Consumers:** Root SDK package barrel (`geometry/src/index.ts`) and consumer applications.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect a cohesive, single import path for all magic square operations with clean types and ergonomics.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import {
  generateStandardSquare,
  solveSealedSquare,
  SealBuilder,
  multiplyMatrices,
  type StandardSquareOutput,
  type SealedSquareProblem,
  type ISealBuilder,
  type MatrixMultiplyOptions
} from "@geometry/matrix-sdk";

// 1. Generate normal square
const standard = generateStandardSquare(3);

// 2. Compose and solve sealed square
const sealed = new SealBuilder(3).seal("חי").at([[0, 0], [1, 1]]).solve();

// 3. Matrix multiply with modular reduction
const product = multiplyMatrices(standard.matrix, standard.matrix, { modulus: 22 });
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Specification:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

The barrel file and its sub-modules must export comprehensive TSDoc annotations describing the subsystem contracts and mathematical invariants.

---

## 4. Pre-Extracted Type Contracts (`index.ts`)

```typescript
export * from "./generate-standard-square/index.ts";
export * from "./solve-sealed-square/index.ts";
export * from "./seal-builder/index.ts";
export * from "./matrix-multiplier/index.ts";
```

### Modulo Ring $\mathbb{Z}/22\mathbb{Z}$ Safe Arithmetic
$$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$

---

## 5. Architectural Guardrails & Invariants

1. **Clean Architecture Boundary:** `src/magic-square/index.ts` is the single public entrypoint for all magic square operations.
2. **Zero-any Mandate:** Zero `: any`, `as any`, `<any>`.
3. **Zero Suppression:** Zero `@ts-ignore` or `/* eslint-disable */`.

---

## 6. Exact File Paths

- **Target Workspace:** `geometry/src/magic-square/`
  - Integration Test: `geometry/src/magic-square/index.test.ts`
  - Subsystem Barrel: `geometry/src/magic-square/index.ts`
- **Sub-modules:**
  - `geometry/src/magic-square/generate-standard-square/index.ts`
  - `geometry/src/magic-square/solve-sealed-square/index.ts`
  - `geometry/src/magic-square/seal-builder/index.ts`
  - `geometry/src/magic-square/matrix-multiplier/index.ts`
