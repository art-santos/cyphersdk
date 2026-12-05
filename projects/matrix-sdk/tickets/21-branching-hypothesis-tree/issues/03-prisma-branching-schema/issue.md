# Issue 03: [Ticket 21] Red-Green Cycle: Prisma Transformation Event Schema Modeling

## Parent
- Ticket: `../../ticket.md`
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-119)
- Task Reference: `GEOMETRIC_MATRIX_SDK_TRACKER.md` (Task 21.3)

---

## 1. Problem & Context (Why This Matters)
Long-running cryptanalytic workflows span days and involve hundreds of transformations across multiple branching paths. Ephemeral in-memory structures lose all progress when processes exit. Without a formalized relational database schema:
- **No Crash Resilience**: Sessions terminated unexpectedly lose all recorded deciphering hypotheses.
- **Unstructured Payloads**: Without explicit relational modeling and indices, queries like "get branch history" degrade into linear scans across flat records.
- **Schema Inconsistency**: Different parts of the SDK might serialize matrix payloads and metadata in incompatible formats.

The `@geometry/matrix-sdk` requires a rigorous relational schema in `prisma/schema.prisma` and supporting parsing/serialization utilities in `src/temporal/prisma-schema/` to model DAG event lineages persistently over SQLite / LibSQL.

---

## 2. Outcome & User Value (Survives-Without-You)
A complete relational schema definition in `prisma/schema.prisma` along with a Function-as-a-Component (FaaC) quad (`prisma-schema.types.ts`, `prisma-schema.test.ts`, `prisma-schema.ts`, `index.ts`) is delivered at `src/temporal/prisma-schema/`.

It delivers:
1. **Prisma Relational Models**: Models `TransformationEventRecord` and `BranchRecord` optimized for SQLite / LibSQL.
2. **DAG Foreign Keys & Indexes**: Self-referential `parentEventId -> id` relations with composite indices on `[cipherId, branchName]` and `[cipherId, sequenceNumber]`.
3. **Safe DTO Parser & Serializer**: `parseTransformationEventDto` and `serializeTransformationEventRecord` handling JSON array matrix payloads safely with validation errors.
4. **Offline Migration DDL**: Exported `SQLITE_MIGRATION_DDL` allowing direct SQLite bootstrapping without external Prisma CLI binary dependencies in offline production environments.
5. **Rigorous Documentation**: Comprehensive TSDoc on every method and type satisfying the SDK Documentation Law with runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `prisma-schema.test.ts` asserting 7 BDD scenarios: Prisma schema model presence, relation correctness, index declarations, DTO parsing happy path, invalid JSON rejection, domain serialization, and DDL string integrity.
   - Verifies tests fail predictably (RED) with exit code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Ingests Phase 1 tests as mathematical theorems.
   - Authors `prisma-schema.types.ts` defining `TransformationEventDto`, `BranchDto`, `TransformationEventRecord`, `BranchRecord`, and `SchemaValidationError` using `Schema.TaggedError`.
   - Authors compiling function skeletons in `prisma-schema.ts` with comprehensive TSDoc comments and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Updates `prisma/schema.prisma` with exact SQLite models.
   - Implements parsing, serialization, and defensive freezing in `prisma-schema.ts`.
   - Authors public barrel in `index.ts`.
   - Drives all Phase 1 BDD tests to 100% GREEN without altering frozen signatures.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun x tsc`, `bun test`, and zero-defect static checks.
   - Verifies completion command passes cleanly.

---

## 4. Acceptance Criteria (Decides Done)
- [x] `prisma/schema.prisma` contains `TransformationEventRecord` and `BranchRecord` models with SQLite datasource.
- [x] DAG self-relation `parentEventId` correctly references `TransformationEventRecord.id`.
- [x] Composite indices configured on `[cipherId, branchName]`, `[cipherId, sequenceNumber]`, and `[parentEventId]`.
- [x] `parseTransformationEventDto` safely parses JSON string payloads and returns frozen `TransformationEventRecord`.
- [x] Malformed JSON payloads throw typed `SchemaValidationError`.
- [x] `serializeTransformationEventRecord` converts domain record back to database-ready DTO strings.
- [x] `SQLITE_MIGRATION_DDL` contains valid SQLite table/index statements.
- [x] Every function decorated with exhaustive TSDoc comments adhering to the SDK Documentation Law.
- [x] `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test src/temporal/prisma-schema/prisma-schema.test.ts` exits with code `0`.
- [x] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: `tb-01-prisma-branching-schema`
*Path: `issues/03-prisma-branching-schema/tb-01-prisma-branching-schema/`*
- **Tri-Artifact Suite**:
  - `plan.md`: Stage execution plan specifying tasks, subagents, and verification commands.
  - `context.md`: Pre-compiled zero-discovery context with complete types and SDK architecture.
  - `ci.md`: Deterministic automated step gates.
