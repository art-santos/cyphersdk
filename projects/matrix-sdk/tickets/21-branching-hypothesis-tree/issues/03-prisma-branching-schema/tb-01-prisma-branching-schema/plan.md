# Stage Execution Plan: TB-119 Prisma Transformation Event Schema Modeling

- **Parent Cycle Issue**: `../issue.md`
- **Target Workspace**: `@geometry/matrix-sdk` (`src/temporal/prisma-schema/`)
- **Target Package**: `@geometry/matrix-sdk`
- **Assigned Skill Triad**: `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Model and validate the relational event-sourcing entities in `prisma/schema.prisma` and construct the supporting `prisma-schema` component quad under `src/temporal/prisma-schema/`. This provides production-grade models for `TransformationEventRecord` and `BranchRecord` optimized for LibSQL/SQLite, complete with parsing and serialization utilities.

Boundaries:
- Prisma schema file (`prisma/schema.prisma`) defining SQLite models, relations, and composite indices.
- Pure parsing and serialization functions converting between raw database DTOs and domain records.
- Strict adherence to the SDK Documentation Law with complete mathematical DAG commentary and `@example` blocks.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery context with contracts and DevEx specs).
2. `prisma/schema.prisma` (Database schema file).
3. `src/temporal/prisma-schema/prisma-schema.types.ts` (Frozen types).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent**: Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill**: `/bdd-specification`
- **Target File**: `src/temporal/prisma-schema/prisma-schema.test.ts`
- **Action Requirements**:
  Author an adversarial, outside-in test suite asserting schema integrity and parser reliability across 7 distinct BDD scenarios:
  1. **Schema File Verification Scenario**:
     - Given `prisma/schema.prisma`.
     - When inspecting file content.
     - Then it defines `model TransformationEventRecord` and `model BranchRecord` with SQLite datasource provider.
  2. **Field & Relationship Verification Scenario**:
     - Given the Prisma models.
     - When validating relations.
     - Then `TransformationEventRecord` has `parentEvent` and `childEvents` self-relation matching `parentEventId -> id`.
  3. **Index Definition Scenario**:
     - Given `TransformationEventRecord`.
     - When verifying composite indices.
     - Then indices exist on `[cipherId, branchName]`, `[cipherId, sequenceNumber]`, and `[parentEventId]`.
  4. **DTO Parsing Happy Path Scenario**:
     - Given a valid `TransformationEventDto` with JSON matrix payload.
     - When parsing via `parseTransformationEventDto`.
     - Then it returns a frozen `TransformationEventRecord` with matrix parsed to 2D number array and metadata to object.
  5. **Invalid JSON Payload Scenario**:
     - Given a DTO with invalid JSON string in `matrixPayload`.
     - When attempting to parse.
     - Then it throws `SchemaValidationError` indicating `matrixPayload` failure.
  6. **Domain Record Serialization Scenario**:
     - Given a domain `TransformationEventRecord`.
     - When calling `serializeTransformationEventRecord`.
     - Then it returns a `TransformationEventDto` where `matrixPayload` and `metadata` are valid JSON strings.
  7. **DevEx DDL Constant Scenario**:
     - Given exported `SQLITE_MIGRATION_DDL`.
     - When checking contents.
     - Then it contains valid SQLite `CREATE TABLE IF NOT EXISTS` statements for both tables.
- **Verification**: Execute `bun test src/temporal/prisma-schema/prisma-schema.test.ts`. Assert runner fails with exit code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent**: Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill**: `/curry-howard`
- **Target Files**:
  - `src/temporal/prisma-schema/prisma-schema.types.ts`
  - `src/temporal/prisma-schema/prisma-schema.ts`
  - `src/temporal/prisma-schema/index.ts`
- **Action Requirements**:
  1. **Types (`prisma-schema.types.ts`)**:
     - Formalize `SchemaValidationError` using `Schema.TaggedError`.
     - Define `TransformationEventDto`, `BranchDto`, `TransformationEventRecord`, `BranchRecord`, and parser function types.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation Law (`prisma-schema.ts`)**:
     - Scaffold stubbed functions: `parseTransformationEventDto`, `serializeTransformationEventRecord`, and export `SQLITE_MIGRATION_DDL`.
     - Decorate all functions and constants with exhaustive TSDoc comments explaining relational DAG structures, complexity, parameter/return guarantees, and runnable `@example` blocks.
     - Stub with `Effect.die("Curry-Howard stub")` or typed throws.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` detailing JSON serialization and validation.
  3. **Barrel Export (`index.ts`)**:
     - Re-export all functions, types, and constants.
  4. **Compile-Time Proof Gate**:
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent**: Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill**: `/implement`
- **Target Files**:
  - `prisma/schema.prisma`
  - `src/temporal/prisma-schema/prisma-schema.ts`
- **Action Requirements**:
  1. Update `prisma/schema.prisma` with exact `TransformationEventRecord` and `BranchRecord` definitions, self-relations, and composite indexes.
  2. Implement parser and serializer in `prisma-schema.ts`:
     - Safe JSON parsing with `try/catch` throwing `SchemaValidationError`.
     - Defensive array and object freezing using `Object.freeze()`.
     - Clean ISO date handling.
  3. Export migration SQL string constant `SQLITE_MIGRATION_DDL`.
  4. Strict preservation of frozen signatures established by Curry-Howard architect.
  5. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent**: Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills**: `/diagnosing-bugs`
- **Action Requirements**:
  1. `bun test src/temporal/prisma-schema/prisma-schema.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test src/temporal/prisma-schema/prisma-schema.test.ts`
- **Expected Exit Code**: `0`
- **Output Assertion**: Clean typecheck and all 7 BDD test scenarios pass green.
