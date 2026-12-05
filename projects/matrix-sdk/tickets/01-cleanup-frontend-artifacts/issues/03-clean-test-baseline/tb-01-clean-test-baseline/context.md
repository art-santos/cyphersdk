# Pre-Compiled Zero-Discovery Context: TB-03 Clean Monorepo Test Baseline

- **Target Workspace:** Monorepo Test Suite (`geometry/**/*.test.ts`)
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Issue:** `../issue.md`
- **Companion Plan:** `./plan.md`

---

## 1. SDK Architectural Context & System Position

The `@geometry/matrix-sdk` is an in-memory, embedded TypeScript client SDK (`CipherSDK` / `cyphersdk`) engineered for pre-computer historical cryptanalysis, matrix ciphers, and linguistic pattern discovery. It operates 100% offline using isolated per-cipher SQLite storage (`@libsql/client` / Turso offline) and linear algebra engines (`ml-matrix`, `mathjs`).

In the **50-step deciphering lifecycle**, TB-03 certifies the **Zero-Defect Test Runner Baseline (Step 0)**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ THE 50-STEP DECIPHERING LIFECYCLE: WHERE TB-03 SITS                                    │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ [STEP 0: Test Baseline Certification] ──► 100% Green Headless Monorepo Suite           │
│                                                                                        │
│ 1. Steps 1–5: Ingestion & Normalization (`Phrase`, `WordGroup`, `CipherWord`)          │
│ 2. Steps 6–10: Linguistic Morphology (*Ktiv Male/Kaser*, Qeri/Ketiv)                   │
│ 3. Steps 11–18: Matrix Optics & Topology (Toroidal Wrap, D4 Dihedral Symmetries)       │
│ 4. Steps 19–25: Cryptanalytic Profiling (Chi-Square, IoC, Kasiski Examination)        │
│ 5. Steps 26–30: Key Recovery (Turing Crib Dragging, Implied Regularity)                │
│ 6. Steps 31–40: Historical Ciphers (Hill Matrix, Rotors, Fractionation, Grids)         │
│ 7. Steps 41–45: Filtration & Discovery (Hebrew Soundex, Negative Selection Sieve)     │
│ 8. Steps 46–50: Persistence & Export (Branching Hypothesis Tree, Recipes, Visualizers) │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Upstream Producers: All unit and invariant test suites across `geometry/src/`          │
│ Downstream Consumers: Automated CI test pipelines and TDD workflows                    │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

Following the purge of browser-specific components (TB-01) and dependency manifest alignment (TB-02), all remaining suites must run without WebGL warnings, unhandled asynchronous rejections, or missing canvas context errors.

---

## 2. Developer Experience (DevEx) & API Ergonomics Specification

Developers contributing to `@geometry/matrix-sdk` depend on an instantaneous feedback loop. Running `bun test` must complete in milliseconds without warning log pollution.

### Canonical Usage Patterns (The DevEx Target)

```typescript
import { expect, test, describe } from "bun:test";
import { safeMod22 } from "@geometry/matrix-sdk";

describe("Headless Mathematical Invariants", () => {
  test("Safe Hebrew Modulo Ring Z/22Z Ergonomics", () => {
    // Formula: ((n % 22) + 22) % 22
    expect(safeMod22(0)).toBe(0);
    expect(safeMod22(21)).toBe(21);
    expect(safeMod22(22)).toBe(0);
    expect(safeMod22(-1)).toBe(21);
    expect(safeMod22(-22)).toBe(0);
    expect(safeMod22(-23)).toBe(21);
  });
});
```

---

## 3. The Documentation Law: Mandatory TSDoc Standards

In accordance with the SDK Law:
> **"Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees."**

All test helpers, assertion fixtures, and mathematical utility functions in the test harness must include exhaustive TSDoc annotations:
- Exact mathematical property asserted.
- Expected asymptotic boundaries ($O(1)$ arithmetic verification).
- Parameter documentation and return guarantees.
- Runnable `@example` block.

---

## 4. Key Monorepo Test Suites in Scope

- `geometry/calculator.test.ts`
- `geometry/cipher-matrix.test.ts`
- `geometry/facade-exports.test.ts`
- `geometry/dictionary.test.ts`
- `geometry/src/numerals/**/*.test.ts`
- `geometry/src/matrix-engine/**/*.test.ts`

### Target Metrics:
- Failing tests: `0`
- Errors: `0`
- WebGL / Three.js deprecation warnings: `0`

---

## 5. Pre-Extracted Type Contracts & Ring Invariants

```typescript
/**
 * Ring Z/22Z canonical projection ensuring non-negative residue.
 *
 * @param n - Raw integer
 * @returns Modulo 22 integer in [0, 21]
 */
export function safeMod22(n: number): number {
  return ((n % 22) + 22) % 22;
}

/**
 * Test execution outcome contract.
 */
export interface TestBaselineReport {
  readonly totalSuites: number;
  readonly passedSuites: number;
  readonly failedSuites: number;
  readonly zeroWarnings: boolean;
}
```

---

## 6. Architectural Guardrails & Invariants

1. **Zero Browser Polyfills Required:** Tests must execute natively in Bun runtime without jsdom or happy-dom.
2. **Zero-any Mandate:** Zero `: any`, `as any`, or `<any>` in test fixtures.
3. **Zero-Suppression Mandate:** Zero `// @ts-ignore`, `/* eslint-disable */`.
4. **Clean Exit Codes:** `bun test` and `bun x tsc` must exit strictly with `0`.

---

## 7. Exact File Paths
- Target test suites:
  - `geometry/calculator.test.ts`
  - `geometry/cipher-matrix.test.ts`
  - `geometry/facade-exports.test.ts`
- Config:
  - `geometry/tsconfig.json`
