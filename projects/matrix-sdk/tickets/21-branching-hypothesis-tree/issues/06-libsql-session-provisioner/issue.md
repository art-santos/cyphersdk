# Issue 06: [Ticket 21] Red-Green Cycle: Dynamic LibSQL Session Provisioner Quad

## Parent
- Ticket: `../../ticket.md`
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-122)
- Task Reference: `GEOMETRIC_MATRIX_SDK_TRACKER.md` (Task 21.6)

---

## 1. Problem & Context (Why This Matters)
When researchers analyze multiple ancient manuscripts or cipher seals concurrently, storing all transformation histories in a single shared database risks data collision, accidental state contamination, and difficult file archiving.

Conversely, requiring developers to manually provision SQLite databases, create storage directories, and run database migration tools before using the SDK introduces severe Developer Experience (DevEx) friction and makes automated testing cumbersome.

The `@geometry/matrix-sdk` requires an automated `LibSqlSessionProvisioner` that dynamically boots isolated SQLite database files (e.g. `./data/ciphers/cipher-${id}.db` or `:memory:`) with pre-applied schema DDL, zero external daemon requirements, and clean resource disposal hooks.

---

## 2. Outcome & User Value (Survives-Without-You)
A complete Function-as-a-Component (FaaC) quad (`libsql-session-provisioner.types.ts`, `libsql-session-provisioner.test.ts`, `libsql-session-provisioner.ts`, `index.ts`) is delivered at `src/temporal/libsql-session-provisioner/`.

It delivers:
1. **Automated Database Provisioning**: `provisionLibSqlSession(options)` boots an isolated SQLite database on demand.
2. **Auto-Directory & Schema Bootstrapping**: Recursively initializes `./data/ciphers/` and executes `SQLITE_MIGRATION_DDL` automatically.
3. **Dual Mode Support**: Seamlessly supports physical file persistence and fast ephemeral `:memory:` execution.
4. **Clean Session Teardown**: Exposes `.close()` method guaranteeing proper connection shutdown.
5. **Rigorous Documentation**: Comprehensive TSDoc on every method satisfying the SDK Documentation Law with runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `libsql-session-provisioner.test.ts` asserting 7 BDD scenarios: in-memory provisioning, automatic table creation, file-backed directory bootstrapping, multi-cipher database isolation, clean connection teardown, invalid path error handling, and DevEx properties.
   - Verifies tests fail predictably (RED) with exit code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Ingests Phase 1 tests as mathematical theorems.
   - Authors `libsql-session-provisioner.types.ts` defining `SessionProvisionOptions`, `LibSqlSession`, `ProvisionLibSqlSessionFn`, and `SessionProvisionError` using `Schema.TaggedError`.
   - Authors compiling function skeleton in `libsql-session-provisioner.ts` with comprehensive TSDoc comments and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements filesystem directory creation, `@libsql/client` instantiation, DDL migration execution, and cleanup hooks in `libsql-session-provisioner.ts`.
   - Authors public barrel in `index.ts`.
   - Drives all Phase 1 BDD tests to 100% GREEN without altering frozen signatures.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun x tsc`, `bun test`, and zero-defect static checks.
   - Verifies completion command passes cleanly.

---

## 4. Acceptance Criteria (Decides Done)
- [x] `provisionLibSqlSession` creates database files under `./data/ciphers/cipher-${cipherId}.db` or `:memory:`.
- [x] Auto-creates target directory if it does not exist.
- [x] Automatically executes DDL creating `transformation_events` and `cipher_branches`.
- [x] Returns active `LibSqlSession` containing `cipherId`, `dbPath`, `isInMemory`, `client`, and `close()`.
- [x] Multiple provisioned sessions operate in strict physical isolation without cross-talk.
- [x] Calling `session.close()` cleanly closes the connection.
- [x] Every method decorated with exhaustive TSDoc comments adhering to the SDK Documentation Law.
- [x] `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test src/temporal/libsql-session-provisioner/libsql-session-provisioner.test.ts` exits with code `0`.
- [x] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: `tb-01-libsql-session-provisioner`
*Path: `issues/06-libsql-session-provisioner/tb-01-libsql-session-provisioner/`*
- **Tri-Artifact Suite**:
  - `plan.md`: Stage execution plan specifying tasks, subagents, and verification commands.
  - `context.md`: Pre-compiled zero-discovery context with complete types and SDK architecture.
  - `ci.md`: Deterministic automated step gates.
