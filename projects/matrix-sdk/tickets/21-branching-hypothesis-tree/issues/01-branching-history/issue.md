# Issue 01: [Ticket 21] Red-Green Cycle: Git-Like Branching History Engine Quad (fork/checkout)

## Parent
- Ticket: `../../ticket.md`
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-117)
- Task Reference: `GEOMETRIC_MATRIX_SDK_TRACKER.md` (Task 21.1)

---

## 1. Problem & Context (Why This Matters)
Cryptanalysts exploring ancient cryptographic matrices frequently encounter inflection points where multiple conflicting hypotheses (e.g. alternate rotor key progressions, modular affine multipliers, or anagrammatic permutations) must be explored in parallel. 

Without a Git-like branching model, each new matrix operation either destructively overwrites prior analytical state or forces developers to manually manage deep clones, causing:
- **State Leakage & Cross-Contamination**: Experiments on one hypothesis inadvertently modify matrices intended for another branch.
- **Lost Analytical History**: Intermediate breakthrough states cannot be stepped through or audited.
- **Boilerplate & Friction**: Developers waste time writing ad-hoc cloning routines instead of focusing on deciphering.

The `@geometry/matrix-sdk` requires a pure, deterministic in-memory DAG engine that models branches, heads, and parent-child commit linkages cleanly with zero state leakage.

---

## 2. Outcome & User Value (Survives-Without-You)
A complete Function-as-a-Component (FaaC) quad (`branching-history.types.ts`, `branching-history.test.ts`, `branching-history.ts`, `index.ts`) is delivered at `src/temporal/branching-history/`.

It provides `BranchingHistoryEngine`, an immutable, high-ergonomics DAG version control engine with:
1. **Branch Management**: `.fork(hypothesisName)`, `.checkout(branchName)`, and `.listBranches()` providing Git-like branching ergonomics.
2. **Transformation Event Logging**: `.recordTransformation(...)` automatically assigns monotonic sequence numbers and links `parentEventId` to preserve DAG lineage.
3. **History Reconstruction**: `.getBranchHistory(branchName)` walks back parent pointers to reconstitute the complete chronological path from root to branch head.
4. **Native Iterability & Inspection**: Implements `Iterable<BranchInfo>` (`for...of`) and formats diagnostic representations (`toString()`, `toDebugTable()`).
5. **Rigorous Documentation**: Comprehensive TSDoc on every method satisfying the SDK Documentation Law with mathematical DAG definitions and runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `branching-history.test.ts` covering all 8 BDD scenarios: default initialization, event recording, forking, checkout switching, duplicate collision errors, missing branch errors, lineage reconstruction, and iterable ergonomics.
   - Verifies tests fail predictably (RED) with exit code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Ingests Phase 1 tests as mathematical theorems.
   - Authors `branching-history.types.ts` defining `TransformationEventRecord`, `BranchInfo`, `BranchingHistoryEngineInterface`, and `BranchNotFoundError` / `BranchAlreadyExistsError` using `Schema.TaggedError`.
   - Authors compiling class skeleton in `branching-history.ts` with comprehensive TSDoc comments and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements DAG pointer management, branch mapping, parent traversal, and defensive freezing in `branching-history.ts`.
   - Authors public barrel in `index.ts`.
   - Drives all Phase 1 BDD tests to 100% GREEN without altering frozen signatures.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun x tsc`, `bun test`, and zero-defect static checks.
   - Verifies completion command passes cleanly.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] `BranchingHistoryEngine` initializes with default branch `"main"` at root revision.
- [ ] `fork(newBranchName)` creates a child branch pointing to the active head without changing active branch.
- [ ] `fork(existingBranchName)` throws `BranchAlreadyExistsError`.
- [ ] `checkout(branchName)` switches active branch context; throws `BranchNotFoundError` if missing.
- [ ] `recordTransformation(...)` records event, sets `parentEventId`, and advances branch head.
- [ ] `getBranchHistory(branchName)` reconstitutes chronological chain from root to head.
- [ ] Cross-branch operations guarantee zero state leakage across divergent hypotheses.
- [ ] Implements `Iterable<BranchInfo>` supporting `for (const branch of engine)` and `[...engine]`.
- [ ] Every method contains comprehensive TSDoc comments adhering to the SDK Documentation Law.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test src/temporal/branching-history/branching-history.test.ts` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: `tb-01-branching-history`
*Path: `issues/01-branching-history/tb-01-branching-history/`*
- **Tri-Artifact Suite**:
  - `plan.md`: Stage execution plan specifying tasks, subagents, and verification commands.
  - `context.md`: Pre-compiled zero-discovery context with complete types and SDK architecture.
  - `ci.md`: Deterministic automated step gates.
