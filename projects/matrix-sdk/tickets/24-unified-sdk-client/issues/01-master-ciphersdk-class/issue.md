# Issue 01: [Ticket 24] Red-Green Cycle: Master CipherSDK Class & cyphersdk Singleton

## Parent
- Ticket: `../../ticket.md`
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-133)
- Task Reference: `GEOMETRIC_MATRIX_SDK_TRACKER.md` (Task 24.1)

---

## 1. Problem & Context (Why This Matters)
Across the 23 preceding tickets, the `@geometry/matrix-sdk` monorepo implements dozens of decoupled modules: linguistic normalization, matrix optics, 60 historical ciphers across 8 paradigms, 5 advanced cryptanalytic systems, SQLite persistence, recipes, and visualizers.

Without a unified master client class and global singleton:
- **Severe Fragmented Ergonomics**: Developers must locate and import dozens of disjointed sub-paths across the codebase.
- **Inconsistent Initialization**: Setting up sessions, recipes, and vector factories requires complex wiring and manual boilerplate.
- **Lacks Single Entrypoint**: An external consumer has no single "front door" (`cyphersdk`) to explore the SDK with IDE autocomplete.

The `@geometry/matrix-sdk` requires a unified `CipherSDK` master client class and pre-instantiated global `cyphersdk` singleton that aggregates the entire 50-step deciphering lifecycle into a coherent, fluent developer experience.

---

## 2. Outcome & User Value (Survives-Without-You)
A complete master client implementation at `src/sdk.ts` and `src/unified-sdk/` with central barrel exports in `src/index.ts` and integration tests at `src/sdk.test.ts`.

It delivers:
1. **Master `CipherSDK` Class**: Unified instance providing factory methods for phrases, matrices, branching trees, sessions, and recipes.
2. **Global `cyphersdk` Singleton**: Pre-instantiated, zero-config default instance ready for instant import and consumption.
3. **Consolidated 60-Cipher Access**: Exposes all historical transforms under their canonical descriptive operational names.
4. **Convenient Factory Ergonomics**: `cyphersdk.newPhrase()`, `cyphersdk.newMatrix()`, `cyphersdk.openSession()`, `cyphersdk.runRecipe()`.
5. **Rigorous Documentation**: Comprehensive TSDoc on every method satisfying the SDK Documentation Law with runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `src/sdk.test.ts` asserting 8 BDD scenarios: singleton pre-instantiation, phrase construction, word group/cipher word creation, branching tree factories, session provisioning factories, recipe runner delegation, custom configuration, and DevEx diagnostics.
   - Verifies tests fail predictably (RED) with exit code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Ingests Phase 1 tests as mathematical theorems.
   - Authors `src/unified-sdk/ciphersdk.types.ts` defining `CipherSDKConfig`, `ICipherSDK`, and all method signatures with strict `readonly` modifiers. Zero `: any`, zero `@ts-ignore`.
   - Authors compiling class skeleton in `src/sdk.ts` and barrel in `src/index.ts` with comprehensive TSDoc comments and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements factory wiring, singleton instantiation, and subsystem integration in `src/sdk.ts` and `src/index.ts`.
   - Drives all Phase 1 BDD tests to 100% GREEN without altering frozen signatures.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun x tsc`, `bun test`, and zero-defect static checks.
   - Verifies completion command passes cleanly.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] `cyphersdk` is exported as a pre-instantiated global singleton.
- [ ] `CipherSDK` class allows custom configuration (`defaultModulus`, `defaultStorageDir`).
- [ ] `newPhrase` constructs normalized `Phrase` instances.
- [ ] `openSession` provisions isolated LibSQL SQLite databases.
- [ ] `newBranchingTree` creates `BranchingHistoryEngine` instances.
- [ ] `runRecipe` executes `DecipheringRecipe` pipelines and returns `RecipeExecutionResult`.
- [ ] Every method decorated with exhaustive TSDoc comments adhering to the SDK Documentation Law.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test src/sdk.test.ts` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: `tb-01-master-ciphersdk-class`
*Path: `issues/01-master-ciphersdk-class/tb-01-master-ciphersdk-class/`*
- **Tri-Artifact Suite**:
  - `plan.md`: Stage execution plan specifying tasks, subagents, and verification commands.
  - `context.md`: Pre-compiled zero-discovery context with complete types and SDK architecture.
  - `ci.md`: Deterministic automated step gates.
