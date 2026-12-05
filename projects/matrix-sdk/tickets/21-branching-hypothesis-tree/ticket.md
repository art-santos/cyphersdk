# Ticket 21: Branching Hypothesis Tree, Event Sourcing & SQLite Persistence (fork/checkout)

## Parent
- Epic: `@geometry/matrix-sdk` Cryptographic Matrix SDK
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (Ticket 21)
- Tracker Reference: `GEOMETRIC_MATRIX_SDK_TRACKER.md` (Phase 21: Tasks 21.1–21.6)

## What to build
A high-integrity Git-like branching hypothesis tree, event-sourced transformation history, and embedded LibSQL (SQLite) persistence engine for `@geometry/matrix-sdk`. Cryptanalysts exploring ancient and classical ciphers frequently reach ambiguous inflection points where multiple deciphering hypotheses (e.g. alternative key derivations, alphabet mappings, or grid transpositions) must be explored in parallel without mutating or corrupting parent analytical state.

This system provides:
1. **Branching History Engine**: A Git-like tree manager with `.fork(hypothesisName)`, `.checkout(branchName)`, `.listBranches()`, and `.getBranchHistory(branchName)`.
2. **State Velocity & Frobenius Distance**: A quantitative matrix divergence metric $\lVert \Delta M \rVert_F = \sqrt{\sum_{i,j} (M_{t, i, j} - M_{t-1, i, j})^2}$ evaluating rate of change across sequential transformations in Ring $\mathbb{Z}/22\mathbb{Z}$.
3. **Prisma Branching Schema**: Persistent database schema modeling `TransformationEventRecord` with parent-child linkage, branch names, scoped state, and ordered sequence numbers.
4. **In-Memory History Repository Quad**: An Effect-TS `Ref`-backed event-sourcing layer enabling zero-overhead branching exploration in memory.
5. **LibSQL / Prisma Persistent Repository Quad**: A production-grade embedded SQLite adapter supporting offline file persistence (`./data/ciphers/cipher-${id}.db`) and branch tree queries.
6. **Dynamic LibSQL Session Provisioner Quad**: Automated per-cipher database provisioning, directory bootstrapping, and schema migration without external daemon dependencies.

## Blocked by
- Ticket 20: Positive Pattern Discovery & Invariant Verification Engine

## Status
ready-for-agent

## Reviewing Skill
- `clean-architecture`
- `effect-best-practices`
- `event-sourcing-architect`

## Target File Paths (To Create / Modify)
- `src/temporal/branching-history/branching-history.types.ts`
- `src/temporal/branching-history/branching-history.test.ts`
- `src/temporal/branching-history/branching-history.ts`
- `src/temporal/branching-history/index.ts`
- `src/temporal/frobenius-norm/frobenius-norm.types.ts`
- `src/temporal/frobenius-norm/frobenius-norm.test.ts`
- `src/temporal/frobenius-norm/frobenius-norm.ts`
- `src/temporal/frobenius-norm/index.ts`
- `prisma/schema.prisma`
- `src/temporal/in-memory-history-repo/in-memory-history-repo.types.ts`
- `src/temporal/in-memory-history-repo/in-memory-history-repo.test.ts`
- `src/temporal/in-memory-history-repo/in-memory-history-repo.ts`
- `src/temporal/in-memory-history-repo/index.ts`
- `src/temporal/prisma-history-repo/prisma-history-repo.types.ts`
- `src/temporal/prisma-history-repo/prisma-history-repo.test.ts`
- `src/temporal/prisma-history-repo/prisma-history-repo.ts`
- `src/temporal/prisma-history-repo/index.ts`
- `src/temporal/libsql-session-provisioner/libsql-session-provisioner.types.ts`
- `src/temporal/libsql-session-provisioner/libsql-session-provisioner.test.ts`
- `src/temporal/libsql-session-provisioner/libsql-session-provisioner.ts`
- `src/temporal/libsql-session-provisioner/index.ts`

## Acceptance Criteria
- [ ] Git-like branching lifecycle (`fork`, `checkout`, `listBranches`, `head`) operates with zero state leakage across divergent branches.
- [x] Matrix velocity calculator correctly computes Frobenius norm differences between adjacent states in Ring $\mathbb{Z}/22\mathbb{Z}$.
- [ ] Prisma schema supports DAG branch topologies with `cipherId`, `branchName`, `parentEventId`, and monotonic sequence numbers.
- [ ] In-memory history repository provides atomic branch commits and checkout via Effect `Ref`.
- [ ] LibSQL repository persists events to embedded SQLite and queries branch histories with complete parent DAG reconstruction.
- [x] Session provisioner dynamically initializes isolated SQLite databases under `./data/ciphers/cipher-${id}.db` or `:memory:`.
- [ ] 100% offline capability with zero external network or database daemon requirements.
- [ ] Zero TypeScript errors (`bun x tsc --noEmit`) and 100% test passage (`bun test`).

## Generated Issues (Red-Green Cycles)
- [Issue 01: Git-Like Branching History Engine Quad](./issues/01-branching-history/issue.md)
  - [TB-117: Git-Like Branching History Engine Quad](./issues/01-branching-history/tb-01-branching-history/plan.md)
- [Issue 02: Frobenius Norm State Velocity Calculator Quad](./issues/02-frobenius-norm/issue.md)
  - [TB-118: Frobenius Norm State Velocity Calculator Quad](./issues/02-frobenius-norm/tb-01-frobenius-norm/plan.md)
- [Issue 03: Prisma Transformation Event Schema Modeling](./issues/03-prisma-branching-schema/issue.md)
  - [TB-119: Prisma Transformation Event Schema Modeling](./issues/03-prisma-branching-schema/tb-01-prisma-branching-schema/plan.md)
- [Issue 04: In-Memory History Repository Quad with Atomic Ref](./issues/04-in-memory-history-repo/issue.md)
  - [TB-120: In-Memory History Repository Quad with Atomic Ref](./issues/04-in-memory-history-repo/tb-01-in-memory-history-repo/plan.md)
- [Issue 05: LibSQL / Prisma Persistent History Repository Quad](./issues/05-prisma-history-repo/issue.md)
  - [TB-121: LibSQL / Prisma Persistent History Repository Quad](./issues/05-prisma-history-repo/tb-01-prisma-history-repo/plan.md)
- [Issue 06: Dynamic LibSQL Session Provisioner Quad](./issues/06-libsql-session-provisioner/issue.md)
  - [TB-122: Dynamic LibSQL Session Provisioner Quad](./issues/06-libsql-session-provisioner/tb-01-libsql-session-provisioner/plan.md)
