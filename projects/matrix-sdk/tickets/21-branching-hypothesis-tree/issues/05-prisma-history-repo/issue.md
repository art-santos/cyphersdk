# Issue 05: [Ticket 21] Red-Green Cycle: LibSQL / Prisma Persistent History Repository Quad

## Parent
- Ticket: `../../ticket.md`
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-121)
- Task Reference: `GEOMETRIC_MATRIX_SDK_TRACKER.md` (Task 21.5)

---

## 1. Problem & Context (Why This Matters)
Cryptanalysts conducting comprehensive matrix deciphering projects work across days and weeks. When a research session ends, all branching trees, intermediate keys, and matrix transformation states must persist without loss.

Relying on external relational databases introduces external daemons, connection credentials, and network requirements that violate the SDK's 100% offline embedded guarantee. Conversely, flat text logs do not allow indexing or structured parent-child DAG queries.

The `@geometry/matrix-sdk` requires a persistent implementation of `HistoryRepo` backed by embedded LibSQL SQLite (`@libsql/client`), providing high-performance, indexed event sourcing stored locally on disk (`./data/ciphers/cipher-${id}.db`).

---

## 2. Outcome & User Value (Survives-Without-You)
A complete Function-as-a-Component (FaaC) quad (`prisma-history-repo.types.ts`, `prisma-history-repo.test.ts`, `prisma-history-repo.ts`, `index.ts`) is delivered at `src/temporal/prisma-history-repo/`.

It delivers:
1. **Persistent History Layer**: `createPrismaHistoryRepoLayer` factory delivering the `HistoryRepo` service over LibSQL SQLite.
2. **Crash Resilience**: Transformation events, sequence numbers, and branch heads are committed to disk SQLite tables.
3. **Indexed Query Execution**: Queries `transformation_events` and `cipher_branches` using optimized composite indexes.
4. **Offline Embedded Operation**: Operates 100% offline using `@libsql/client` against local file or in-memory SQLite paths.
5. **Rigorous Documentation**: Comprehensive TSDoc on every method satisfying the SDK Documentation Law with runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `prisma-history-repo.test.ts` asserting 7 BDD scenarios: database bootstrap, event insertion, cross-session persistence, branch creation, indexed DAG lineage retrieval, branch head queries, and database error translation.
   - Verifies tests fail predictably (RED) with exit code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Ingests Phase 1 tests as mathematical theorems.
   - Authors `prisma-history-repo.types.ts` defining `PrismaHistoryRepoConfig`, `CreatePrismaHistoryRepoLayerFn`, and `PersistenceStorageError` using `Schema.TaggedError`.
   - Authors compiling layer skeleton in `prisma-history-repo.ts` with comprehensive TSDoc comments and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements LibSQL client connection, parameterized queries, JSON payload de/serialization, and error wrapping in `prisma-history-repo.ts`.
   - Authors public barrel in `index.ts`.
   - Drives all Phase 1 BDD tests to 100% GREEN without altering frozen signatures.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun x tsc`, `bun test`, and zero-defect static checks.
   - Verifies completion command passes cleanly.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] `createPrismaHistoryRepoLayer` creates a functional `Layer` providing `HistoryRepo`.
- [ ] Inserts events into SQLite table `transformation_events` with sequence numbers and JSON matrix payloads.
- [ ] Multiple layer initializations against the same database file correctly retrieve previously persisted events.
- [ ] `createBranch` records new branch head in `cipher_branches`.
- [ ] `getEventsByBranch` returns chronologically ordered events using indexed queries without state leaks.
- [ ] Database errors are converted to typed `PersistenceStorageError` in the Effect failure channel.
- [ ] Every method decorated with exhaustive TSDoc comments adhering to the SDK Documentation Law.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test src/temporal/prisma-history-repo/prisma-history-repo.test.ts` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: `tb-01-prisma-history-repo`
*Path: `issues/05-prisma-history-repo/tb-01-prisma-history-repo/`*
- **Tri-Artifact Suite**:
  - `plan.md`: Stage execution plan specifying tasks, subagents, and verification commands.
  - `context.md`: Pre-compiled zero-discovery context with complete types and SDK architecture.
  - `ci.md`: Deterministic automated step gates.
