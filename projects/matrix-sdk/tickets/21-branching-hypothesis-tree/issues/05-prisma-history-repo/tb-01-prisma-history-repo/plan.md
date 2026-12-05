# Stage Execution Plan: TB-121 LibSQL / Prisma Persistent History Repository Quad

- **Parent Cycle Issue**: `../issue.md`
- **Target Workspace**: `@geometry/matrix-sdk` (`src/temporal/prisma-history-repo/`)
- **Target Package**: `@geometry/matrix-sdk`
- **Assigned Skill Triad**: `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the `PrismaHistoryRepo` Function-as-a-Component (FaaC) quad inside `src/temporal/prisma-history-repo/`. This component implements the `HistoryRepo` Effect-TS service backed by embedded LibSQL SQLite (`@libsql/client`), ensuring persistent event-sourced DAG history with zero external server dependencies.

Boundaries:
- Effect-TS `Layer` factory (`createPrismaHistoryRepoLayer`) delivering `HistoryRepo`.
- Persistent storage over SQLite tables `transformation_events` and `cipher_branches`.
- Strict adherence to the SDK Documentation Law with complete SQL queries and runnable `@example` blocks.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery context with contracts and DevEx specs).
2. `src/temporal/in-memory-history-repo/in-memory-history-repo.types.ts` (Service interface).
3. `src/temporal/prisma-schema/prisma-schema.types.ts` (DTOs and DDL).
4. `src/temporal/prisma-history-repo/prisma-history-repo.types.ts` (Frozen types).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent**: Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill**: `/bdd-specification`
- **Target File**: `src/temporal/prisma-history-repo/prisma-history-repo.test.ts`
- **Action Requirements**:
  Author an adversarial, outside-in test suite asserting persistent SQLite repository behaviors across 7 distinct BDD scenarios:
  1. **SQLite Database Initialization Scenario**:
     - Given a configuration with `databaseUrl: "file::memory:?cache=shared"`.
     - When constructing the repository layer.
     - Then it connects cleanly and creates required tables if not already present.
  2. **Persistent Event Recording Scenario**:
     - Given the persistent repository layer.
     - When recording an event with matrix payload `[[1, 2], [3, 4]]`.
     - Then it inserts into SQLite and returns frozen `TransformationEventRecord` with sequence 0.
  3. **Data Persistence Across Layer Instantiations Scenario**:
     - Given an event recorded into a shared memory or temp file database.
     - When closing the repository and opening a new layer pointing to the same database.
     - Then `getEventsByBranch("main")` returns the previously recorded event intact.
  4. **Branch Creation in Persistent Store Scenario**:
     - Given recorded events on `"main"`.
     - When calling `createBranch("hypothesis-rotary", "main")`.
     - Then a record is inserted into `cipher_branches` with matching head event ID.
  5. **Branch DAG Lineage Query Scenario**:
     - Given divergent branches with distinct events.
     - When querying `getEventsByBranch("hypothesis-rotary")`.
     - Then it returns events in exact chronological sequence ordered by sequence number without event leaks.
  6. **Branch Head Retrieval Scenario**:
     - Given persistent branch records.
     - When querying `getHead("main")`.
     - Then it returns `Option.some(record)` with latest sequence event.
  7. **Database Error Handling Scenario**:
     - Given an invalid or corrupt database URL.
     - When executing operations.
     - Then it fails cleanly in the Effect error channel with `PersistenceStorageError`.
- **Verification**: Execute `bun test src/temporal/prisma-history-repo/prisma-history-repo.test.ts`. Assert runner fails with exit code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent**: Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill**: `/curry-howard`
- **Target Files**:
  - `src/temporal/prisma-history-repo/prisma-history-repo.types.ts`
  - `src/temporal/prisma-history-repo/prisma-history-repo.ts`
  - `src/temporal/prisma-history-repo/index.ts`
- **Action Requirements**:
  1. **Types (`prisma-history-repo.types.ts`)**:
     - Formalize `PersistenceStorageError` using `Schema.TaggedError`.
     - Define `PrismaHistoryRepoConfig` and `CreatePrismaHistoryRepoLayerFn`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation Law (`prisma-history-repo.ts`)**:
     - Scaffold stubbed `createPrismaHistoryRepoLayer` and implementation functions.
     - Decorate all exports with exhaustive TSDoc comments containing SQLite table schemas, indexed lookup complexity ($O(1)$ and $O(d)$), parameter guarantees, and runnable `@example` blocks.
     - Stub with `Effect.die("Curry-Howard stub")` or typed failures.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` detailing `@libsql/client` query execution.
  3. **Barrel Export (`index.ts`)**:
     - Re-export `createPrismaHistoryRepoLayer`, error types, and configs.
  4. **Compile-Time Proof Gate**:
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent**: Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill**: `/implement`
- **Target File**: `src/temporal/prisma-history-repo/prisma-history-repo.ts`
- **Action Requirements**:
  1. Ingest frozen signatures and implement persistent repository:
     - LibSQL client instantiation via `createClient({ url: config.databaseUrl })`.
     - Schema auto-bootstrap using `SQLITE_MIGRATION_DDL`.
     - Parameterized SQL queries for `recordEvent`, `createBranch`, `getEventsByBranch`, `getHead`, and `listBranches`.
     - Safe JSON parsing and defensive freezing of matrix payloads with `Object.freeze()`.
     - Effect error wrapping using `Effect.tryPromise`.
  2. Strict preservation of frozen signatures established by Curry-Howard architect.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent**: Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills**: `/diagnosing-bugs`
- **Action Requirements**:
  1. `bun test src/temporal/prisma-history-repo/prisma-history-repo.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test src/temporal/prisma-history-repo/prisma-history-repo.test.ts`
- **Expected Exit Code**: `0`
- **Output Assertion**: Clean typecheck and all 7 BDD test scenarios pass green.
