# Package Tree-Shaking Discipline & Sub-Path Exports (sideEffects: false)

> **Curry-Howard Role:** Informal Domain Specification  
> **Package:** `@geometry/matrix-sdk`  
> **Invariants:** Ring $\mathbb{Z}/22\mathbb{Z}$ Euclidean reduction, 100% offline purity, zero barrel files.

## Domain Overview
Defines and executes the mathematical and algorithmic proofs for Package Tree-Shaking Discipline & Sub-Path Exports (`sideEffects: false`).

The packaging subsystem ensures that client bundlers (Vite, Webpack, Rollup, esbuild) can perform optimal dead code elimination across cryptanalysis pipelines, while providing deterministic conditional subpath exports (`.`, `./core`, `./ciphers`, `./recipes`, `./visualization`) for dual ESM (`.js`) and CommonJS (`.cjs`) environments.

## The 5 Canonical Subpath Targets
1. `"."`: Root entrypoint exposing the unified `CipherSDK` client, `cyphersdk` singleton, and seam verification engine.
2. `"./core"`: Fundamental 1D and 2D numerical vectors (`CipherWord`, `WordGroup`, `Phrase`, `Grid`).
3. `"./ciphers"`: Historical, classical, and fractal deciphering paradigms.
4. `"./recipes"`: Declarative executable deciphering recipe schemas and executors.
5. `"./visualization"`: Standalone visualizers, cymatic plates, and SVG renderers.

## Mathematical Invariants
All emitted distribution modules preserve the canonical Hebrew matrix invariants over Quotient Ring $\mathbb{Z}/22\mathbb{Z}$:
- **Euclidean Modulo Reduction:** $\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$
- **Grand Total Sum:** $\Sigma = \sum_{i,j} M_{i,j} = 3916$ ($44 \times F_{11} = T_{88}$)
- **Corner Diagonal Coupling:** $M_{0,0} + M_{0,3} + M_{3,0} + M_{3,3} = 1690$
- **Anti-Diagonal Trace:** $\text{AntiTr}(M) = 92$

## The Curry-Howard File Roles
- `subpath-exports.models.ts`: Pure TypeScript domain interfaces (The Axioms). Zero runtime code.
- `subpath-exports.schema.ts`: Strict Effect validation schemas (The I/O Propositions).
- `subpath-exports.service.ts`: Pure deterministic mathematical logic satisfying tests and types (The Constructive Proof).
- `subpath-exports.spec.ts`: Colocated unit and integration test suite (The Empirical Proofs).

## Mandatory TSDoc Standard
Every public function, interface, and class includes comprehensive TSDoc annotations detailing:
1. Mathematical algorithm and Ring $\mathbb{Z}/22\mathbb{Z}$ formula.
2. Time and space complexity ($O(1)$, $O(N)$).
3. Complete runnable `@example` blocks with self-contained TypeScript code.
