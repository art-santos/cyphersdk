# Issue 04: [Ticket 21] Red-Green Cycle: In-Memory History Repository Quad with Atomic Ref

## Parent
- Ticket: `../../ticket.md`
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-120)
- Task Reference: `GEOMETRIC_MATRIX_SDK_TRACKER.md` (Task 21.4)

---

## 1. Problem & Context (Why This Matters)
In modern cryptographic applications, automated solvers, parameter grid sweeps, and Monte Carlo searches run thousands of ephemeral branching transformations per second. Writing every intermediate hypothesis to disk SQLite creates substantial I/O bottlenecks and bloats persistent storage with discarded trial branches.

The SDK requires an in-memory event-sourcing layer that provides:
- **Zero-Overhead Ephemeral State**: Thread-safe branch storage held entirely in RAM.
- **Strict Concurrency Guarantees**: Concurrently evaluated branches must not suffer from race conditions or sequence numbering collisions.
- **Unified Service Abstraction**: The exact same `HistoryRepo` Effect service interface used for disk persistence must be backed effortlessly by memory in testing and high-speed search environments.

---

## 2. Outcome & User Value (Survives-Without-You)
A complete Function-as-a-Component (FaaC) quad (`in-memory-history-repo.types.ts`, `in-memory-history-repo.test.ts`, `in-memory-history-repo.ts`, `index.ts`) is delivered at `src/temporal/in-memory-history-repo/`.

It delivers:
1. **Effect-TS Service Contract**: Declares `HistoryRepo` `Context.Tag<HistoryRepo, HistoryRepoService>`.
2. **Atomic In-Memory Implementation**: Implements `InMemoryHistoryRepoLive` powered by Effect `Ref<HistoryRepoState>`.
3. **Branch Isolation & Concurrency**: Monotonically advances branch sequences and updates branch heads atomically.
4. **Lineage Retrieval**: Reconstitutes branch event streams in pure Effect pipelines.
5. **Rigorous Documentation**: Comprehensive TSDoc on every method satisfying the SDK Documentation Law with runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `in-memory-history-repo.test.ts` asserting 7 BDD scenarios: layer initialization, atomic event recording, branch creation from heads, branch history isolation, head retrieval (`Option.some` / `Option.none`), duplicate branch error failures, and concurrent race-free updates.
   - Verifies tests fail predictably (RED) with exit code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Ingests Phase 1 tests as mathematical theorems.
   - Authors `in-memory-history-repo.types.ts` defining `HistoryRepoState`, `HistoryRepoService`, `HistoryRepo` tag, and `HistoryRepoError` using `Schema.TaggedError`.
   - Authors compiling function skeletons and `InMemoryHistoryRepoLive` layer in `in-memory-history-repo.ts` with comprehensive TSDoc comments and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements atomic `Ref.modify` operations, branch mapping, event history sequencing, and defensive freezing in `in-memory-history-repo.ts`.
   - Authors public barrel in `index.ts`.
   - Drives all Phase 1 BDD tests to 100% GREEN without altering frozen signatures.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun x tsc`, `bun test`, and zero-defect static checks.
   - Verifies completion command passes cleanly.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] Defines `HistoryRepo` `Context.Tag<HistoryRepo, HistoryRepoService>`.
- [ ] `InMemoryHistoryRepoLive` exports an `Effect.Layer` providing `HistoryRepo`.
- [ ] `recordEvent` atomically stores event and increments branch monotonic sequence numbers.
- [ ] `createBranch` forks branch heads without state pollution across divergent branches.
- [ ] `getEventsByBranch` returns chronologically ordered events for specified branch.
- [ ] `getHead` returns `Option.some(TransformationEventRecord)` or `Option.none()`.
- [ ] Concurrently executed writes via `Effect.all` produce zero lost updates or sequence conflicts.
- [ ] Every method decorated with exhaustive TSDoc comments adhering to the SDK Documentation Law.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test src/temporal/in-memory-history-repo/in-memory-history-repo.test.ts` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: `tb-01-in-memory-history-repo`
*Path: `issues/04-in-memory-history-repo/tb-01-in-memory-history-repo/`*
- **Tri-Artifact Suite**:
  - `plan.md`: Stage execution plan specifying tasks, subagents, and verification commands.
  - `context.md`: Pre-compiled zero-discovery context with complete types and SDK architecture.
  - `ci.md`: Deterministic automated step gates.
