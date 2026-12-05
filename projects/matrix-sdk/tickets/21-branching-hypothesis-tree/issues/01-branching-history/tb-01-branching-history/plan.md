# Stage Execution Plan: TB-117 Git-Like Branching History Engine Quad (fork/checkout)

- **Parent Cycle Issue**: `../issue.md`
- **Target Workspace**: `@geometry/matrix-sdk` (`src/temporal/branching-history/`)
- **Target Package**: `@geometry/matrix-sdk`
- **Assigned Skill Triad**: `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the `BranchingHistoryEngine` Function-as-a-Component (FaaC) quad inside `src/temporal/branching-history/`. This engine provides git-like version control semantics (`fork`, `checkout`, `listBranches`, `head`, `recordTransformation`, `getBranchHistory`) over cryptographic transformation event streams without mutating previous states or leaking events across divergent hypothesis branches.

Boundaries:
- Pure in-memory DAG modeling of branch heads and parent-child commit linkages.
- Fully isolated from LibSQL / Prisma persistence (which binds to this abstraction in TB-120 and TB-121).
- Provides exceptional Developer Experience (DevEx) with fluent chaining, native iterable ergonomics (`Iterable<BranchInfo>`), and inspection formatters (`toString`, `toDebugTable`).
- Strict adherence to the SDK Documentation Law with complete mathematical formulas and runnable `@example` blocks.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery context with contracts and DevEx specs).
2. `src/temporal/branching-history/branching-history.types.ts` (Frozen types).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent**: Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill**: `/bdd-specification`
- **Target File**: `src/temporal/branching-history/branching-history.test.ts`
- **Action Requirements**:
  Author an adversarial, outside-in test suite asserting the complete DevEx contract across 8 distinct BDD scenarios:
  1. **Default Initialization Scenario**:
     - Given a fresh `BranchingHistoryEngine({ cipherId: "c1" })`.
     - When inspecting initial state.
     - Then `currentBranch === "main"`, `branchCount === 1`, `head === null`, and `listBranches()` contains exactly `"main"` with `eventCount === 0`.
  2. **Recording Transformation on Active Branch Scenario**:
     - Given an engine on `"main"`.
     - When recording a transformation with matrix payload `[[1, 2], [3, 4]]`.
     - Then it returns a frozen `TransformationEventRecord` with `sequenceNumber === 0`, `parentEventId === null`, and `engine.head` points to this record.
  3. **Git-Like Forking Scenario**:
     - Given an engine with 2 recorded events on `"main"`.
     - When calling `fork("hypothesis-atbash")`.
     - Then a new branch is created with `headEventId` matching the current head of `"main"`, `currentBranch` remains `"main"`, and `branchCount === 2`.
  4. **Branch Checkout & Divergence Isolation Scenario**:
     - Given an engine with `"main"` and `"hypothesis-atbash"`.
     - When calling `checkout("hypothesis-atbash")` and recording a new event on this branch.
     - Then `currentBranch` becomes `"hypothesis-atbash"`, the new event has `parentEventId` pointing to the common fork point, and checking out `"main"` shows the `"main"` history unchanged (zero state leakage).
  5. **Duplicate Fork Collision Scenario**:
     - Given an existing branch `"hypothesis-atbash"`.
     - When attempting to call `fork("hypothesis-atbash")` again.
     - Then it throws `BranchAlreadyExistsError` with descriptive message and branch name.
  6. **Checkout Non-Existent Branch Scenario**:
     - Given an engine with only `"main"`.
     - When calling `checkout("nonexistent-branch")`.
     - Then it throws `BranchNotFoundError` with descriptive message and branch name.
  7. **Full Lineage Reconstitution Scenario**:
     - Given a branch with 5 sequential events across 2 fork points.
     - When calling `getBranchHistory("child-branch")`.
     - Then it returns the exact chronologically ordered array of events from root (sequence 0) to branch head.
  8. **Iterable Ergonomics & DevEx Formatters Scenario**:
     - Given an engine with multiple branches.
     - When iterating using `for (const branch of engine)` or `[...engine]`.
     - Then it yields `BranchInfo` items matching `listBranches()`.
     - Assert `toString()` and `toDebugTable()` produce clean, structured ASCII diagnostics.
- **Verification**: Execute `bun test src/temporal/branching-history/branching-history.test.ts`. Assert runner fails with exit code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent**: Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill**: `/curry-howard`
- **Target Files**:
  - `src/temporal/branching-history/branching-history.types.ts`
  - `src/temporal/branching-history/branching-history.ts`
  - `src/temporal/branching-history/index.ts`
- **Action Requirements**:
  1. **Types (`branching-history.types.ts`)**:
     - Formalize `BranchNotFoundError`, `BranchAlreadyExistsError` using `Schema.TaggedError`.
     - Define `TransformationEventRecord`, `BranchInfo`, `BranchingHistoryEngineOptions`, and `BranchingHistoryEngineInterface`.
     - Strict `readonly` modifiers on all fields and nested arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation Law (`branching-history.ts`)**:
     - Implement `BranchingHistoryEngine` class shell implementing `BranchingHistoryEngineInterface`.
     - Decorate every method and property with exhaustive TSDoc comments including DAG mathematical definitions, $O(1)$ and $O(d)$ complexity, parameter guarantees, and runnable `@example` blocks.
     - Stub methods with `Effect.die("Curry-Howard stub")` or typed throws.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` detailing DAG adjacency and pointer management.
  3. **Barrel Export (`index.ts`)**:
     - Re-export `BranchingHistoryEngine`, error types, and public interfaces.
  4. **Compile-Time Proof Gate**:
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent**: Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill**: `/implement`
- **Target File**: `src/temporal/branching-history/branching-history.ts`
- **Action Requirements**:
  1. Ingest frozen type signatures and implement DAG storage:
     - Internal `Map<string, TransformationEventRecord>` for indexed event retrieval.
     - Internal `Map<string, BranchInfo>` for branch pointer heads.
     - `fork(branchName)` verifying non-existence, copying active head pointer, and creating new branch.
     - `checkout(branchName)` validating existence and switching active branch pointer.
     - `recordTransformation(...)` generating UUID, monotonic sequence number, and wiring `parentEventId` to previous head.
     - `getBranchHistory(branchName)` walking backwards along `parentEventId` chains and reversing to chronological order.
     - `[Symbol.iterator]()` yielding branch entries.
     - Diagnostic `toString()` and `toDebugTable()` formatters.
  2. Enforce defensive copying and `Object.freeze()` on all event records and matrix payloads.
  3. Strict preservation of frozen signatures established by Curry-Howard architect.
  4. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent**: Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills**: `/diagnosing-bugs`
- **Action Requirements**:
  1. `bun test src/temporal/branching-history/branching-history.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test src/temporal/branching-history/branching-history.test.ts`
- **Expected Exit Code**: `0`
- **Output Assertion**: Clean typecheck and all 8 BDD test scenarios pass green.
