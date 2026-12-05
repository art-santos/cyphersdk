# Shared Mathematical Axioms & Terminal Color Primitives

> **Curry-Howard Role:** Informal Domain Specification  
> **Package:** `@geometry/matrix-sdk` / `geometry`  
> **Invariants:** Ring $\mathbb{Z}/22\mathbb{Z}$ Euclidean reduction, 100% offline purity, zero barrel files.  
> **Lifecycle Step:** Step 50 (System Foundations & Library Ergonomics)

---

## 1. Domain Vocabulary & Mathematical Foundations

1. **Quotient Ring $\mathbb{Z}/22\mathbb{Z}$:**
   - Canonical 22-consonant Hebrew alphabet order.
   - Safe Euclidean reduction formula:
     $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
   - Generalized modular reduction for arbitrary modulus $M > 0$:
     $$\text{mod}_{M}(n) = ((n \pmod{M}) + M) \pmod{M} \in [0, M - 1]$$

2. **Grand Mathematical Matrix Invariants:**
   - **Grand Total Sum:** $\Sigma = \sum_{i,j} M_{i,j} = 3916$ ($44 \times F_{11} = T_{88}$)
   - **Corner Diagonal Coupling:** $M_{0,0} + M_{0,C-1} + M_{R-1,0} + M_{R-1,C-1} = 1690$
   - **Anti-Diagonal Trace:** $\text{AntiTr}(M) = \sum_{i=0}^{N-1} M_{i, N-1-i} = 92$
   - **Main Diagonal Trace:** $\text{Tr}(M) = \sum_{i=0}^{N-1} M_{i,i} = 1720$

3. **Recursive Deep Immutability:**
   - `deepFreeze<T>(obj)` walks arbitrary nested property trees and freezes all structures using a `WeakSet` visited tracker to prevent cycle loops.

4. **Dual-API Calling Convention & Pipeable Pipelines (TB-186):**
   - Enables dual invocation styles across all 60 ciphers and matrix functions:
     - **Data-First:** `fn(data, ...args)`
     - **Data-Last:** `pipe(data, fn(...args))`
   - Arity-based (2..N) and Predicate-based dispatch.
   - Associative left-to-right morphism pipeline composition via `pipe`.
   - Built-in DevEx inspection (`.toString()`, `.toJSON()`, `.toDebugTable()`).

5. **ANSI Truecolor (24-bit RGB) Terminal Primitives:**
   - 24-bit Truecolor foreground (`\x1b[38;2;R;G;Bm`) and background (`\x1b[48;2;R;G;Bm`).
   - Visible column calculation (`visibleWidth`) ignoring ANSI escape sequences.
   - Safe right-padding (`padRightAnsi`) preventing visual column misalignment in terminal output.
   - DevEx inspection with `.toString()`, `.toJSON()`, and `.toDebugTable()`.

6. **Branded Nominal Types for Domain Integers (TB-187):**
   - Pure compile-time type branding preventing cross-domain numeric confusion:
     - `RingOrdinal`: Element of $\mathbb{Z}/22\mathbb{Z}$ in $[0, 21]$.
     - `GematriaValue`: Non-negative integer sum $\ge 0$.
     - `MatrixDimension`: Spatial grid dimension integer $\ge 1$.
   - Normalizers and smart constructors (`toRingOrdinal`, `makeRingOrdinal`, `toGematriaValue`, `makeMatrixDimension`).
   - Modular algebraic operations (`addRingOrdinals`, `subRingOrdinals`, `mulRingOrdinals`, `negateRingOrdinal`, `invRingOrdinal`, `powRingOrdinal`).
   - DevEx inspection protocol with `.toString()`, `.toJSON()`, and `.toDebugTable()`.

7. **Value Semantics & Fast Structural Equality Protocol (TB-188):**
   - Fast recursive structural equality comparison (`equals`, `structuralEquals`) with cycle safety.
   - Deterministic 32-bit signed integer structural hash algorithm (`hash`, `ringHash`).
   - Quotient Ring $\mathbb{Z}/22\mathbb{Z}$ modular congruence equivalence (`ringEquals`).
   - Dual-API calling conventions (`equals(a, b)` and `pipe(a, equals(b))`).
   - Full Effect-TS protocol interop (`Equal.symbol`, `Hash.symbol`).
   - `ValueObject` base class and `createValueRecord` factory.
   - DevEx inspection protocol with `.toString()`, `.toJSON()`, and `.toDebugTable()`.

---

## 2. Curry-Howard File Roles

| File | Role | Description |
| :--- | :--- | :--- |
| `equality.models.ts` | **The Axioms** | Pure TypeScript interfaces: `ValueEquatable`, `EqualityOptions`, `EqualityInspection`, `HashInspection`, `ValueRecord`. Zero runtime code. |
| `equality.schema.ts` | **The I/O Propositions** | Strict Effect validation schemas: `EqualityOptionsSchema`, `EqualityInspectionSchema`, `HashInspectionSchema`. Zero business logic. |
| `equality.service.ts` | **The Constructive Proof** | Pure functional algorithms: `hash`, `ringHash`, `structuralEquals`, `equals`, `ringEquals`, `ValueObject`, `createValueRecord`, `inspectEquality`, `inspectHash`. |
| `equality.spec.ts` | **The Empirical Proofs** | Colocated BDD unit test suite asserting structural equality, Ring $\mathbb{Z}/22\mathbb{Z}$ modular congruence, cycle detection, Effect protocol interop, and DevEx tables. |
| `equality.ts` | **Facade Export** | Re-exports equality models, schemas, and services without barrel files. |
| `dual.models.ts` | **The Axioms** | Pure TypeScript interfaces: `DualArity`, `DualArityPredicate`, `DualInspectionMethods`, `DualWrappedFunction`, `DualFunctionInspection`. Zero runtime code. |
| `dual.schema.ts` | **The I/O Propositions** | Strict Effect validation schemas: `DualAritySchema`, `DualInspectionSchema`. Zero business logic. |
| `dual.service.ts` | **The Constructive Proof** | Pure functional algorithms: `dual`, `pipe`, `inspectDual`. |
| `dual.spec.ts` | **The Empirical Proofs** | Colocated BDD unit test suite asserting dual calling conventions, pipeline composition, Ring $\mathbb{Z}/22\mathbb{Z}$ invariants, and DevEx methods. |
| `dual.ts` | **Facade Export** | Re-exports models, schemas, and services without barrel files. |
| `brands.models.ts` | **The Axioms** | Pure TypeScript nominal brand types: `RingOrdinal`, `GematriaValue`, `MatrixDimension`, `BrandType`, `DomainIntegerInspection`. Zero runtime code. |
| `brands.schema.ts` | **The I/O Propositions** | Strict Effect validation schemas: `RingOrdinalSchema`, `GematriaValueSchema`, `MatrixDimensionSchema`, `DomainIntegerInspectionSchema`. Zero business logic. |
| `brands.service.ts` | **The Constructive Proof** | Pure functional algorithms: smart constructors, Z/22Z ring arithmetic, inspection formatting. |
| `brands.spec.ts` | **The Empirical Proofs** | Colocated BDD unit test suite asserting domain integer branding, modular arithmetic, invariants, and DevEx methods. |
| `brands.ts` | **Facade Export** | Re-exports brand models, schemas, and services without barrel files. |
| `terminal-color.models.ts` | **The Axioms** | Pure TypeScript interfaces: `RgbChannel`, `RgbColorTuple`, `RgbColorRecord`, `RgbInput`, `TerminalColorInspection`. Zero runtime code. |
| `terminal-color.schema.ts` | **The I/O Propositions** | Strict Effect validation schemas: `RgbChannelSchema`, `HexColorSchema`, `RgbTupleSchema`, `RgbRecordSchema`, `RgbInputSchema`, `PadRightAnsiOptionsSchema`. Zero business logic. |
| `terminal-color.service.ts` | **The Constructive Proof** | Pure functional algorithms: `hexToRgb`, `rgbFg`, `rgbBg`, `visibleWidth`, `padRightAnsi`, `inspectTerminalColor`. |
| `terminal-color.spec.ts` | **The Empirical Proofs** | Colocated BDD unit test suite asserting ring modulo, matrix invariants, recursive freeze, truecolor formatting, and schema validation. |
| `ring-z22z.ts` | **Ring Axiom Service** | Safe Euclidean reduction in $\mathbb{Z}/22\mathbb{Z}$ and generalized $\mathbb{Z}/M\mathbb{Z}$. |
| `matrix-invariants.ts` | **Matrix Axiom Service** | Canonical scalar sums and `auditGrandInvariants`. |
| `deep-freeze.ts` | **Immutability Utility** | Cycle-safe recursive deep freezing. |

---

## 3. Mandatory Operational Laws

1. **Zero Barrel Files:** Do not create `index.ts` within this folder. Direct explicit module imports only.
2. **Zero Any Types:** Zero `: any` types and zero type-checking suppressions (`@ts-ignore`, `@ts-expect-error`).
3. **Purity Law:** All functions must be deterministic and side-effect-free with zero network dependencies.
