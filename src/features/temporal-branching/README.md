# Temporal Branching Feature

## Overview
The **Temporal Branching** subsystem implements Git-like Directed Acyclic Graph (DAG) event sourcing and hypothesis lineage tracking for ancient cipher matrix transformations.

## Ring $\mathbb{Z}/22\mathbb{Z}$ Invariants
All recorded transformations preserve the Euclidean modular arithmetic ring $\mathbb{Z}/22\mathbb{Z}$:
$$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$

## Architectural Components
- **`temporal.models.ts`**: Pure TypeScript axiomatic definitions (zero runtime code, zero imports from runtime libraries).
- **`temporal.schema.ts`**: Effect Schemas and TaggedErrors (`BranchNotFoundError`, `BranchAlreadyExistsError`, `SessionProvisionError`).
- **`temporal.ports.ts`**: Formal repository and database port contracts (`TemporalHistoryRepoPort`, `LibSqlSessionPort`).
- **`temporal.service.ts`**: Constructive proofs (`BranchingHistoryEngine`, `fork`, `checkout`, `listBranches`, `provisionLibSqlSession`).
- **`temporal.spec.ts`**: Empirical proofs validating DAG integrity, branching invariants, and database provisioning.

## Key Operations
1. `BranchingHistoryEngine`: Manages in-memory event-sourcing DAG with branches and commit heads.
2. `fork(engine, newBranch)`: Replicates branch pointers at $O(1)$ complexity.
3. `checkout(engine, branch)`: Switches active hypothesis context in $O(1)$ complexity.
4. `listBranches(engine)`: Enumerates registered branches and lineage depths.
5. `provisionLibSqlSession(options)`: Allocates isolated SQLite / LibSQL databases with pre-bootstrapped schema.
