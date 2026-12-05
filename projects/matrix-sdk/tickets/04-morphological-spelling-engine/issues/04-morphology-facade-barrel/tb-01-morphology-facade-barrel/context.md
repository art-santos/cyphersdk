# Pre-Compiled Zero-Discovery Context: TB-15 Morphology Facade Barrel Export

- **Target Workspace:** `geometry/src/linguistics/`
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) engineered for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using isolated per-cipher SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, `geometry/src/linguistics/index.ts` serves as the **Linguistic Morphology Facade Seam (Steps 6–10: Linguistic Morphology)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE Morphology Facade SITS                        │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ [PUBLIC MORPHOLOGY FACADE: `geometry/src/linguistics/index.ts`]                         │
│                                                                                        │
│ 1. Unified Primitives Exported:                                                        │
│    ├── `generateSpellingVariants`: Plene/defective expansion engine                    │
│    ├── `padWordToTargetLength`: Magic square seal target dimension filter              │
│    └── `evaluateQeriKetiv`: Masoretic scribal variance branching engine                │
│                                                                                        │
│ 2. Downstream Consumers Across the 50-Step Lifecycle:                                  │
│    ├── Steps 11–18: Matrix Optics & Topology (`src/core/optics/`)                      │
│    ├── Steps 16–20: Magic Squares & Pattern Engine (`src/magic-square/`)               │
│    ├── Steps 21–25: Branching Hypothesis Tree (`src/storage/hypothesis-tree/`)         │
│    └── Steps 46–50: Unified SDK Client (`src/client/`)                                 │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

The morphology facade establishes an acyclic, stable public boundary for all paleographic Hebrew spelling operations, isolating internal generator algorithms from consumer cipher suites.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect single-line imports for all paleographic and morphological transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import {
  generateSpellingVariants,
  padWordToTargetLength,
  evaluateQeriKetiv,
  type BranchingHypothesis
} from "@geometry/matrix-sdk";

// 1. Fluent Morphological Seal Pipeline
const word = "דוד";
const candidates = padWordToTargetLength(word, 4); // ["דויד"]

// 2. Multi-Branch Text Hypothesis Generation
const verse = ["וירא", "את", "הנער"];
const branches: readonly BranchingHypothesis[] = evaluateQeriKetiv(verse);

// 3. Safe Hebrew Modulo Ring Z/22Z Residue Calculation
// Formula: ((n % 22) + 22) % 22
const charOrdinal = 4; // Dalet
const safeResidue = ((charOrdinal % 22) + 22) % 22; // 4
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Law:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

The facade barrel in `geometry/src/linguistics/index.ts` must feature comprehensive module-level TSDoc comments describing the morphological transformation subsystem, paleographic matres lectionis rules, and runnable `@example` blocks.

---

## 4. Pre-Extracted Export Declarations (`geometry/src/linguistics/index.ts`)

```typescript
/**
 * Plene and Defective Spelling Variant Expansion Quad
 */
export { generateSpellingVariants } from "./spelling-variant-expansion/index.ts";
export type {
  SpellingVariantOptions,
  GenerateSpellingVariantsFn
} from "./spelling-variant-expansion/index.ts";

/**
 * Geometric Target Length Seal Padder Quad
 */
export { padWordToTargetLength } from "./target-length-seal-padder/index.ts";
export type {
  TargetPadderOptions,
  PadWordToTargetLengthFn
} from "./target-length-seal-padder/index.ts";

/**
 * Masoretic Qeri-Ketiv Textual Variance Branching Quad
 */
export { evaluateQeriKetiv } from "./qeri-ketiv-branching/index.ts";
export type {
  QeriKetivSubstitution,
  BranchingHypothesis,
  QeriKetivOptions,
  EvaluateQeriKetivFn
} from "./qeri-ketiv-branching/index.ts";
```

---

## 5. Architectural Guardrails & Invariants

1. **Acyclic Module Guarantee:** Zero circular dependencies between submodules.
2. **Safe Ring Arithmetic:** Hebrew character matrix indices adhere to Ring $\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`.
3. **Zero-any Mandate:** Zero `: any`, `as any`, or `<any>`.
4. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.

---

## 6. Exact File Paths
- Facade Barrel: `geometry/src/linguistics/index.ts`
- Verification Test: `geometry/src/linguistics/morphology-facade.test.ts`
- Source Submodules:
  - `geometry/src/linguistics/spelling-variant-expansion/index.ts`
  - `geometry/src/linguistics/target-length-seal-padder/index.ts`
  - `geometry/src/linguistics/qeri-ketiv-branching/index.ts`
