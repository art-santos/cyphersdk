# Issue 05: [Core Domain Vectors] Red-Green Cycle: Core Domain Facade Barrel Export

## Parent
- Ticket: `../../ticket.md`
- Tracker Task: `GEOMETRIC_MATRIX_SDK_TRACKER.md` Task 3.5
- Spine Reference: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` TB-11

---

## 1. Problem & Context (Why This Matters)
Downstream modules (linguistics, optics, cryptanalysis, ciphers, visualizers, and the master `CipherSDK` client) require a unified, cohesive import seam for foundational domain primitives (`CipherWord`, `WordGroup`, `Phrase`, `newPhrase`) rather than reaching deep into internal component folders.

Without an authoritative public facade, external consumers and internal modules develop brittle deep path dependencies and risk circular dependency cycles. The `@geometry/matrix-sdk` requires a clean barrel export `geometry/src/core/index.ts` consolidating all Steps 1–5 primitives.

---

## 2. Outcome & User Value (Survives-Without-You)
A master facade barrel `geometry/src/core/index.ts` is created and certified by `geometry/src/core/core-facade.test.ts`.

It delivers:
1. **Unified Re-Exports:** Direct exports of `CipherWord`, `WordGroup`, `Phrase`, and `newPhrase`.
2. **Comprehensive Type Re-Exports:** Direct exports of all corresponding interfaces (`CipherWordInterface`, `WordGroupInterface`, `PhraseInterface`, etc.).
3. **Acyclic Module Architecture:** Zero circular dependencies between submodules.
4. **The Documentation Law:** Rich module-level TSDoc detailing the domain vector subsystem and runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `core-facade.test.ts` importing `{ CipherWord, WordGroup, Phrase, newPhrase }` strictly from `geometry/src/core/index.ts`.
   - Asserts end-to-end interoperability and verifies failure (RED) prior to complete barrel export.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Authors `geometry/src/core/index.ts` skeleton declaring all export statements.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Resolves all exports across submodules cleanly.
   - Drives all Phase 1 BDD tests to 100% GREEN without altering signatures.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun test`, `bun x tsc`, and zero-defect static checks.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] `geometry/src/core/index.ts` exports `CipherWord`, `WordGroup`, `Phrase`, and `newPhrase`.
- [ ] `geometry/src/core/index.ts` exports all associated TypeScript types and interfaces.
- [ ] Direct import from `geometry/src/core/index.ts` works without circular dependency warnings.
- [ ] Module contains comprehensive TSDoc comments with `@example` blocks.
- [ ] `bun test geometry/src/core/core-facade.test.ts` exits with code `0`.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: `tb-01-core-facade-barrel`
*Path: `issues/05-core-facade-barrel/tb-01-core-facade-barrel/`*
- **Tri-Artifact Suite:**
  - `plan.md`: Stage execution plan specifying tasks, subagents, and verification commands.
  - `context.md`: Pre-compiled zero-discovery context with export declarations.
  - `ci.md`: Deterministic automated step gates.
