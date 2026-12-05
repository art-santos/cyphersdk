# Legacy CLI & Digit Converter Modularization

> **Curry-Howard Role:** Informal Domain Specification  
> **Package:** `@geometry/matrix-sdk`  
> **Lifecycle Position:** Step 50 (Command-Line Boundary & Transports)  
> **Invariants:** Ring $\mathbb{Z}/22\mathbb{Z}$ Euclidean reduction, 100% offline purity, zero barrel files.

## Domain Overview
Modularizes the legacy command-line boundary and multi-language digit converter for the `@geometry/matrix-sdk`. Provides deterministic argument parsing, command dispatching, zero-interval digit stream partitioning into ancient linguistic scripts (Hebrew, Aramaic, Greek, Latin), bidirectional boundary word queries, and DevEx system inspection.

## Mathematical Invariants
1. **Quotient Ring $\mathbb{Z}/22\mathbb{Z}$ Safe Euclidean Reduction:**
   $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
2. **Grand Total Sum:** $\Sigma = 3916 = 44 \times F_{11} = T_{88}$
3. **Four Corners Coupler:** $M_{0,0} + M_{0,3} + M_{3,0} + M_{3,3} = 1690$
4. **Anti-Diagonal Trace:** $\text{AntiTr}(M) = 92 = \text{נאם} = \text{מאן}$
5. **Main Diagonal Trace:** $\text{Tr}(M) = 1720$
6. **Zero-Interval Delimiter Law:** $K$ zeroes in input stream produce strictly $K$ sealed lexical words, with remaining digits stored in unsealed trailing buffer.

## The Curry-Howard File Roles
- `cli.models.ts`: Pure TypeScript domain interfaces (The Axioms). Zero runtime code.
- `cli.schema.ts`: Strict Effect validation schemas (The I/O Propositions).
- `cli.service.ts`: Pure deterministic mathematical logic satisfying tests and types (The Constructive Proof).
- `cli.spec.ts`: Colocated unit and integration test suite (The Empirical Proofs).

## Canonical Usage
```typescript
import {
  parseCliArgs,
  executeCliCommand,
  splitByZeroWords,
  createCliSystem,
} from "./cli.service.ts";

// 1. Digit-wise zero-interval analysis
const split = splitByZeroWords("3140150920780");
console.log(split.totalWords); // 4
console.log(split.intervalVector); // [3, 2, 2, 2]
console.log(split.fullHebrewSentence); // "גאד אה טב עח"

// 2. Pure CLI command execution
const cmd = parseCliArgs(["--digits", "120340"]);
const result = executeCliCommand(cmd);
console.log(result.exitCode); // 0

// 3. DevEx system inspection
const system = createCliSystem();
console.log(system.toDebugTable());
```
