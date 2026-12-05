# Sequence Compaction Feature Specification

> **Curry-Howard Role:** Informal Domain Specification  
> **Package:** `@geometry/matrix-sdk`  
> **Invariants:** 100% offline purity, deterministic state-machine crawler, zero barrel files within feature folders.

---

## 1. Domain Vocabulary & Concepts

- **Contiguous Sequence Run:** An uninterrupted subarray of identical adjacent numbers:
  $$\{ x_i, x_{i+1}, \dots, x_{i+k-1} \mid x_i = x_{i+j}, \forall j \in [0, k-1] \}$$
- **Lookahead Crawler State Machine (`reduceSequences`):**
  A recursive crawler checking $(index, nextIndex)$ equivalence and accumulating bounded coordinate tuples without mutating input.
- **Positional Sub-sequence (`Sequence`):**
  Bounded descriptor recording `sequence: readonly number[]`, `startPosition: number`, and `endPosition: number`. Avoids full denormalization by preserving original coordinates.
- **Compaction & Reinjection (`compactAndReinject`):**
  Replaces each contiguous run with an evaluated scalar while preserving surrounding unsegmented elements.
- **Recursive Fixpoint Reduction (`recursivelyCompactUntilFixpoint`):**
  Recursively applies sequence detection and compaction in cascading iterations until a stable fixpoint is reached ($A_{n+1} = A_n$, zero remaining duplicate runs).

---

## 2. Reduction Strategies

| Mode | Semantics | Example |
| :--- | :--- | :--- |
| **`"sum"`** | Sums all elements in the block | `[2, 2] -> 4`, `[1, 1, 1] -> 3` |
| **`"deduplicate"`** | Retains single instance of repeating value | `[2, 2] -> 2`, `[1, 1, 1] -> 1` |
| **`"count"`** | Emits run length count | `[2, 2] -> 2`, `[1, 1, 1, 1] -> 4` |
| **`"product"`** | Multiplies all elements in the block | `[2, 2] -> 4`, `[3, 3] -> 9` |

---

## 3. The Curry-Howard File Roles

| File | Proof Role | Description |
| :--- | :--- | :--- |
| `sequence-compaction.models.ts` | **The Axioms** | Pure TypeScript domain types and algebraic interfaces (`SequenceCoordinate`, `SequenceCoordinateTuple`, `Sequence`, `SequenceAnalysis`, `FixpointCompactionResult`). |
| `sequence-compaction.schema.ts` | **The I/O Propositions** | Strict Effect validation schemas (`SequenceSchema`, `SequenceAnalysisSchema`, `FixpointCompactionResultSchema`). |
| `sequence-compaction.service.ts` | **The Constructive Proof** | Deterministic algorithms, state crawler, multi-mode reducer, diagnostic telemetry, and fixpoint recursion. |
| `sequence-compaction.spec.ts` | **The Empirical Proofs** | Colocated Bun unit and property test suites asserting invariants and cascade convergence. |
