# Pre-Compiled Zero-Discovery Context: TB-136 Exhaustive Public Seam End-to-End Suite

- **Target Workspace**: `@geometry/matrix-sdk` (`test/seams/` and `test/e2e/`)
- **Target Package**: `@geometry/matrix-sdk`
- **Parent Issue**: `../issue.md`
- **Companion Plan**: `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) designed for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using local SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, Public Seam Verification operates at **Step 50 (System Certification: Full 60-Cipher, 50-Step & 5-Subsystem End-to-End Integration Suite)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE Exhaustive Public Seams SIT                   │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Steps 1–5:   Ingestion & Normalization (Phrase, WordGroup, CipherWord)                 │
│ Steps 6–10:  Linguistic Morphology (Ktiv Male/Kaser, Qeri/Ketiv)                       │
│ Steps 11–18: Matrix Optics & Topology (Rashei/Sofei, Toroidal wrap, D4 Dihedral)      │
│ Steps 19–25: Cryptanalytic Profiling (Frequency Chi-Sq, IoC, Kasiski, Autocorrelation) │
│ Steps 26–30: Key Recovery (Turing Crib Dragging, Implied Key Regularity)               │
│ Steps 31–40: Historical Cipher Paradigms 1–8 (Monoalphabetic through Hermetic Grids)   │
│ Steps 41–45: Filtration & Discovery (Soundex, Negative Sieve, Positive Patterns)       │
│ Steps 46–49: Persistence, Branching Tree, Recipes & Visualizer Plugins                 │
│                                                                                        │
│ Step 50: Exhaustive Public Seam Test Suite ◄── [THIS COMPONENT]                        │
│   ├── Verifies All 60 Historical Ciphers Under Descriptive Operational Names           │
│   ├── Verifies All 50 Decryption Lifecycle Steps End-to-End                            │
│   ├── Verifies All 5 Advanced Cryptanalytic Subsystems                                 │
│   └── Validates Grand Invariants: Sum 3916, Corner 1690, Anti-Diag 92, Ring Z/22Z      │
│                                                                                        │
│ Upstream Producers:                                                                    │
│   └── All Components across Tickets 01 through 24                                      │
│ Downstream Consumers:                                                                  │
│   ├── Final CI Gatekeeper & Quality Audit (`ci/quality-gate.ts`)                       │
│   └── Production Release Certification Gate                                            │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

The exhaustive public seam suite verifies that every component of `@geometry/matrix-sdk` is callable strictly through its exported public interfaces without deep internal file paths, exercising all 60 historical ciphers across all 8 classical paradigms, all 50 decryption lifecycle steps, and all 5 advanced cryptanalytic subsystems.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers consuming `@geometry/matrix-sdk` expect an intuitive, fluent, and ergonomic API with full IDE autocomplete, rich TSDoc annotations, deep immutability, and chainable functional transformations.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import {
  cyphersdk,
  CipherSDK,
  Phrase,
  WordGroup,
  CipherWord,
} from "@geometry/matrix-sdk";

// 1. Paradigm 1: Monoalphabetic & Involutions
const c1 = cyphersdk.newPhrase("בראשית").singleStepShift(3); // Caesar
const c2 = cyphersdk.newPhrase("בראשית").reciprocalAffineReflection(); // Atbash

// 2. Paradigm 3: Polygraphic & Matrix Ciphers
const matrix = cyphersdk.newMatrix([
  [1, 2],
  [3, 4],
]);
const poly = matrix.modularMatrixMultiplicationBlockCipher([[2, 3], [1, 2]]); // Hill

// 3. Paradigm 5: Mechanical Rotor Transformations
const rotor = cyphersdk.newPhrase("שלום").multiWheelRotation({
  rotors: ["I", "II", "III"],
  positions: [0, 0, 0],
}); // Enigma

// 4. Invariant Verification
console.log(cyphersdk.verifyGrandTotal(matrix) === 3916);
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Specification:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

Every test file and integration helper must maintain complete TSDoc annotations detailing:
- The 8 classical paradigms and their mathematical basis.
- Safe Hebrew modulo Ring $\mathbb{Z}/22\mathbb{Z}$ preservation:
  $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
- The 4 immutable cryptographic invariants:
  - Grand Total Sum: $3916$
  - Corner Sum: $1690$
  - Anti-Diagonal Sum: $92$
  - Alphabet Ring: $\mathbb{Z}/22\mathbb{Z}$
- Runnable `@example` block.

---

## 4. Pre-Extracted Type Contracts (`test/seams/public-seams.types.ts`)

```typescript
/**
 * Test descriptor for a cipher operation within the 60-cipher suite.
 */
export interface CipherTestDescriptor {
  readonly id: string;
  readonly paradigm: number; // 1..8
  readonly operationalName: string;
  readonly historicalAlias: string;
  readonly verify: () => Promise<boolean> | boolean;
}

/**
 * Summary of public seam integration verification.
 */
export interface PublicSeamVerificationSummary {
  readonly totalCiphersTested: number;
  readonly totalParadigmsCovered: number;
  readonly lifecycleStepsValidated: number;
  readonly advancedSystemsOperational: number;
  readonly invariantsSatisfied: boolean;
}
```

---

## 5. Architectural Guardrails & Invariants

1. **Zero-any Governance**: Absolute prohibition of `: any`, `as any`, `<any>`.
2. **Zero Suppression**: Zero `@ts-ignore` or `@ts-expect-error`.
3. **Strict Public Seam Rule**: Tests must import strictly from `src/index.ts`, `src/recipes/index.ts`, or `src/visualization/index.ts`. Deep imports into internal files are strictly forbidden.
4. **100% Offline Invariant**: Test executions must succeed without internet access.
5. **Invariant Accuracy**: Invariants ($3916$, $1690$, $92$) must match ground truth values exactly.

---

## 6. Exact File Paths
- Target Test Directory: `test/seams/` and `test/e2e/`
  - Seam Suite: `test/seams/public-seams.test.ts`
  - 60 Paradigms Suite: `test/e2e/ciphers-60-paradigms.test.ts`
  - 50 Lifecycle Steps Suite: `test/e2e/lifecycle-50-steps.test.ts`
  - 5 Advanced Systems Suite: `test/e2e/advanced-systems.test.ts`
- Target Source Entrypoint: `src/index.ts`
