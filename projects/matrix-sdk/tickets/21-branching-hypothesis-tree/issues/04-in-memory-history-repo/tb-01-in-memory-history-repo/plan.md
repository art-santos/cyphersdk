# Stage Execution Plan: TB-120 In-Memory History Repository Quad with Atomic Ref

- **Parent Cycle Issue**: `../issue.md`
- **Target Workspace**: `@geometry/matrix-sdk` (`src/temporal/in-memory-history-repo/`)
- **Target Package**: `@geometry/matrix-sdk`
- **Assigned Skill Triad**: `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the `InMemoryHistoryRepo` Function-as-a-Component (FaaC) quad inside `src/temporal/in-memory-history-repo/`. This component implements the `HistoryRepo` Effect-TS service backed by an atomic `Ref`, providing thread-safe, in-memory event-sourcing with zero filesystem overhead.

Boundaries:
- Effect-TS `Context.Tag` and `Layer` architecture (`InMemoryHistoryRepoLive`).
- In-memory event DAG storage using atomic `Ref<HistoryRepoState>`.
- Fulfills the SDK Documentation Law with mathematical state transition formulas and `@example` blocks.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery context with contracts and DevEx specs).
2. `src/temporal/branching-history/branching-history.types.ts` (Event and branch types).
3. `src/temporal/in-memory-history-repo/in-memory-history-repo.types.ts` (Frozen service types).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent**: Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill**: `/bdd-specification`
- **Target File**: `src/temporal/in-memory-history-repo/in-memory-history-repo.test.ts`
- **Action Requirements**:
  Author an adversarial, outside-in test suite asserting Effect-TS repository behaviors across 7 distinct BDD scenarios:
  1. **Layer Initialization Scenario**:
     - Given `InMemoryHistoryRepoLive`.
     - When yielding `HistoryRepo` service from Effect context.
     - Then it initializes with empty events map and default `"main"` branch.
  2. **Event Recording Scenario**:
     - Given the repository service.
     - When recording an event via `repo.recordEvent(...)`.
     - Then it assigns UUID, monotonic sequence number 0, and returns the frozen record.
  3. **Branch Creation from Head Scenario**:
     - Given a repository with recorded events on `"main"`.
     - When calling `repo.createBranch("hypothesis-affine", "main")`.
     - Then it creates the branch with `headEventId` matching `"main"`, and `listBranches()` contains both.
  4. **Branch History Isolation Scenario**:
     - Given two divergent branches with distinct recorded events.
     - When querying `repo.getEventsByBranch("main")` vs `repo.getEventsByBranch("hypothesis-affine")`.
     - Then events on `"hypothesis-affine"` do not appear in `"main"` (zero state leakage).
  5. **Branch Head Retrieval Scenario**:
     - Given a branch with recorded events.
     - When calling `repo.getHead(branchName)`.
     - Then it returns `Option.some(event)` with matching head event; an empty branch returns `Option.none()`.
  6. **Duplicate Branch Creation Error Scenario**:
     - Given an existing branch name.
     - When attempting to create it again.
     - Then it fails in the Effect error channel with `HistoryRepoError`.
  7. **Atomic State Consistency Under Concurrency Scenario**:
     - Given multiple fibers recording events concurrently.
     - When executing concurrently via `Effect.all(..., { concurrency: "unbounded" })`.
     - Then all sequence numbers are strictly unique and monotonically ordered without dropped events.
- **Verification**: Execute `bun test src/temporal/in-memory-history-repo/in-memory-history-repo.test.ts`. Assert runner fails with exit code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent**: Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill**: `/curry-howard`
- **Target Files**:
  - `src/temporal/in-memory-history-repo/in-memory-history-repo.types.ts`
  - `src/temporal/in-memory-history-repo/in-memory-history-repo.ts`
  - `src/temporal/in-memory-history-repo/index.ts`
- **Action Requirements**:
  1. **Types (`in-memory-history-repo.types.ts`)**:
     - Formalize `HistoryRepoError` using `Schema.TaggedError`.
     - Define `HistoryRepoState`, `HistoryRepoService`, and `HistoryRepo` Context.Tag.
     - Strict `readonly` modifiers on all properties and maps. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation Law (`in-memory-history-repo.ts`)**:
     - Scaffold stubbed `makeInMemoryHistoryRepo` and `InMemoryHistoryRepoLive` Layer.
     - Decorate all methods and exports with exhaustive TSDoc comments containing state transition math, atomic concurrency guarantees, parameter/return guarantees, and runnable `@example` blocks.
     - Stub with `Effect.die("Curry-Howard stub")` or typed failures.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` detailing `Ref.modify` operations.
  3. **Barrel Export (`index.ts`)**:
     - Re-export `HistoryRepo`, `InMemoryHistoryRepoLive`, `makeInMemoryHistoryRepo`, and types.
  4. **Compile-Time Proof Gate**:
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent**: Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill**: `/implement`
- **Target File**: `src/temporal/in-memory-history-repo/in-memory-history-repo.ts`
- **Action Requirements**:
  1. Ingest frozen signatures and implement atomic `Ref`-based repository:
     - `Ref.make<HistoryRepoState>` with immutable Maps for branches and events.
     - `recordEvent`: uses `Ref.modify` to generate UUID, assign sequence number, update branch head, and store event.
     - `createBranch`: validates non-existence, copies origin head pointer, and stores `BranchInfo`.
     - `getEventsByBranch`: gathers events by lineage and returns chronologically ordered frozen array.
     - `getHead`: retrieves branch head record or returns `Option.none()`.
     - `listBranches`: returns all branch descriptors.
     - `InMemoryHistoryRepoLive` layer creation via `Layer.effect(HistoryRepo, makeInMemoryHistoryRepo)`.
  2. Strict preservation of frozen signatures established by Curry-Howard architect.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent**: Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills**: `/diagnosing-bugs`
- **Action Requirements**:
  1. `bun test src/temporal/in-memory-history-repo/in-memory-history-repo.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test src/temporal/in-memory-history-repo/in-memory-history-repo.test.ts`
- **Expected Exit Code**: `0`
- **Output Assertion**: Clean typecheck and all 7 BDD test scenarios pass green.
