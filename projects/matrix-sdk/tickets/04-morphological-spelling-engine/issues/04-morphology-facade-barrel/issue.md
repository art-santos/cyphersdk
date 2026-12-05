# Issue 04: [Morphological Engine] Red-Green Cycle: Morphology Facade Barrel Export

## Parent
- Ticket: `../../ticket.md`
- Tracker Task: `GEOMETRIC_MATRIX_SDK_TRACKER.md` Task 4.4
- Spine Reference: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` TB-15

---

## 1. Problem & Context (Why This Matters)
Downstream cipher solvers, magic square seal builders, and cryptanalytic profiling tools need a unified import point for linguistic and paleographic operations.

Without an authoritative barrel export at `geometry/src/linguistics/index.ts`, modules must use brittle, deep relative paths, creating coupling to internal directory structures. The `@geometry/matrix-sdk` requires a clean facade barrel exposing all morphology primitives across Steps 6–10 of the **50-step deciphering lifecycle**.

---

## 2. Outcome & User Value (Survives-Without-You)
A master facade barrel `geometry/src/linguistics/index.ts` is created and certified by `geometry/src/linguistics/morphology-facade.test.ts`.

It delivers:
1. **Unified Re-Exports:** Direct exports of `generateSpellingVariants`, `padWordToTargetLength`, and `evaluateQeriKetiv`.
2. **Comprehensive Type Re-Exports:** Direct exports of all associated interfaces and options.
3. **Acyclic Module Architecture:** Zero circular dependencies between submodules.
4. **The Documentation Law:** Comprehensive module-level TSDoc detailing the paleographic morphology subsystem and runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `morphology-facade.test.ts` importing `{ generateSpellingVariants, padWordToTargetLength, evaluateQeriKetiv }` strictly from `geometry/src/linguistics/index.ts`.
   - Asserts end-to-end interoperability and verifies failure (RED) prior to complete barrel export.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Authors `geometry/src/linguistics/index.ts` skeleton declaring all export statements.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Resolves all exports across submodules cleanly.
   - Drives all Phase 1 BDD tests to 100% GREEN without altering signatures.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun test`, `bun x tsc`, and zero-defect static checks.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] `geometry/src/linguistics/index.ts` exports `generateSpellingVariants`, `padWordToTargetLength`, and `evaluateQeriKetiv`.
- [ ] `geometry/src/linguistics/index.ts` exports all associated TypeScript types and options.
- [ ] Direct import from `geometry/src/linguistics/index.ts` works without circular dependency warnings.
- [ ] Module contains comprehensive TSDoc comments with `@example` blocks.
- [ ] `bun test geometry/src/linguistics/morphology-facade.test.ts` exits with code `0`.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: `tb-01-morphology-facade-barrel`
*Path: `issues/04-morphology-facade-barrel/tb-01-morphology-facade-barrel/`*
- **Tri-Artifact Suite:**
  - `plan.md`: Stage execution plan specifying tasks, subagents, and verification commands.
  - `context.md`: Pre-compiled zero-discovery context with export declarations.
  - `ci.md`: Deterministic automated step gates.
