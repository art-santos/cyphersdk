# Stage Execution Plan: TB-122 Dynamic LibSQL Session Provisioner Quad

- **Parent Cycle Issue**: `../issue.md`
- **Target Workspace**: `@geometry/matrix-sdk` (`src/temporal/libsql-session-provisioner/`)
- **Target Package**: `@geometry/matrix-sdk`
- **Assigned Skill Triad**: `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the `LibSqlSessionProvisioner` Function-as-a-Component (FaaC) quad inside `src/temporal/libsql-session-provisioner/`. This component dynamically initializes and migrates isolated SQLite databases per cipher under `./data/ciphers/cipher-${id}.db` or `:memory:`, providing an initialized `Client` connection and a clean `.close()` shutdown hook.

Boundaries:
- Dynamic filesystem directory initialization (`fs.mkdir` recursive).
- Dynamic client creation using `@libsql/client`.
- Automatic table bootstrap executing `SQLITE_MIGRATION_DDL`.
- Fulfills the SDK Documentation Law with complete connection parameter guarantees and `@example` blocks.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery context with contracts and DevEx specs).
2. `src/temporal/prisma-schema/prisma-schema.types.ts` (DDL definitions).
3. `src/temporal/libsql-session-provisioner/libsql-session-provisioner.types.ts` (Frozen types).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent**: Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill**: `/bdd-specification`
- **Target File**: `src/temporal/libsql-session-provisioner/libsql-session-provisioner.test.ts`
- **Action Requirements**:
  Author an adversarial, outside-in test suite asserting session provisioner behaviors across 7 distinct BDD scenarios:
  1. **In-Memory Session Provisioning Scenario**:
     - Given options with `cipherId: "mem-test"` and `inMemory: true`.
     - When calling `provisionLibSqlSession(options)`.
     - Then it returns `LibSqlSession` with `isInMemory === true`, `dbPath === ":memory:"`, and `client` is queryable.
  2. **Automatic DDL Bootstrap Scenario**:
     - Given a newly provisioned session.
     - When querying sqlite master tables: `SELECT name FROM sqlite_master WHERE type='table'`.
     - Then `transformation_events` and `cipher_branches` exist immediately.
  3. **File-Backed Directory Creation Scenario**:
     - Given options with `cipherId: "file-test"` and a temp directory path.
     - When calling `provisionLibSqlSession(options)`.
     - Then the parent directory is created automatically and the `.db` file is initialized on disk.
  4. **Multi-Cipher Isolation Scenario**:
     - Given two distinct sessions provisioned with different cipher IDs.
     - When inserting data into session 1.
     - Then querying session 2 reveals zero rows (strict physical isolation).
  5. **Clean Session Teardown Scenario**:
     - Given an active session.
     - When calling `session.close()`.
     - Then the connection is closed cleanly without error.
  6. **Invalid Path Failure Scenario**:
     - Given an invalid or unwriteable filesystem path.
     - When attempting to provision.
     - Then it throws typed `SessionProvisionError`.
  7. **DevEx Inspection Properties Scenario**:
     - Given an active session.
     - When inspecting `session.cipherId`, `session.dbPath`, and `session.isInMemory`.
     - Then all properties return accurate, frozen values.
- **Verification**: Execute `bun test src/temporal/libsql-session-provisioner/libsql-session-provisioner.test.ts`. Assert runner fails with exit code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent**: Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill**: `/curry-howard`
- **Target Files**:
  - `src/temporal/libsql-session-provisioner/libsql-session-provisioner.types.ts`
  - `src/temporal/libsql-session-provisioner/libsql-session-provisioner.ts`
  - `src/temporal/libsql-session-provisioner/index.ts`
- **Action Requirements**:
  1. **Types (`libsql-session-provisioner.types.ts`)**:
     - Formalize `SessionProvisionError` using `Schema.TaggedError`.
     - Define `SessionProvisionOptions`, `LibSqlSession`, and `ProvisionLibSqlSessionFn`.
     - Strict `readonly` modifiers on all properties. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation Law (`libsql-session-provisioner.ts`)**:
     - Scaffold stubbed `provisionLibSqlSession` function.
     - Decorate every function and property with exhaustive TSDoc comments containing SQLite file conventions, connection parameters, error modes, and runnable `@example` blocks.
     - Stub with throwing typed errors.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` detailing fs creation and client bootstrap.
  3. **Barrel Export (`index.ts`)**:
     - Re-export `provisionLibSqlSession`, types, and errors.
  4. **Compile-Time Proof Gate**:
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent**: Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill**: `/implement`
- **Target File**: `src/temporal/libsql-session-provisioner/libsql-session-provisioner.ts`
- **Action Requirements**:
  1. Ingest frozen signatures and implement session provisioner:
     - Check `inMemory`: use `file::memory:` or `:memory:`.
     - Otherwise resolve database path: `${baseDir}/cipher-${cipherId}.db`.
     - Ensure directory exists using `fs.mkdir({ recursive: true })`.
     - Instantiate `@libsql/client` `createClient({ url })`.
     - Execute bootstrap DDL from `SQLITE_MIGRATION_DDL`.
     - Assemble and freeze `LibSqlSession` handle.
     - Implement `close()` wrapping `client.close()`.
  2. Strict preservation of frozen signatures established by Curry-Howard architect.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent**: Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills**: `/diagnosing-bugs`
- **Action Requirements**:
  1. `bun test src/temporal/libsql-session-provisioner/libsql-session-provisioner.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test src/temporal/libsql-session-provisioner/libsql-session-provisioner.test.ts`
- **Expected Exit Code**: `0`
- **Output Assertion**: Clean typecheck and all 7 BDD test scenarios pass green.
