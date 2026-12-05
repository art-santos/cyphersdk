# Issue 06: [Magic Squares & CSP Solver] Red-Green Cycle: Magic Square Barrel Export

## Parent
- Ticket: `../../ticket.md`
- Linear Cycle Issue: [TB-95]

---

## 1. Outcome & User Value (Survives-Without-You)
Developers consuming the `@geometry/matrix-sdk` magic square subsystem require a single, unified entry point that cleanly exports all generators, CSP solvers, seal builders, matrix multipliers, and domain types without deep directory imports. Operating at Step 40 of the 50-step deciphering lifecycle, this issue delivers the subsystem barrel under `geometry/src/magic-square/index.ts` and its comprehensive integration test suite.

---

## 2. Blocked By
- Issue 02: Standard Square Generators Quad (`../02-generate-standard-square/issue.md`)
- Issue 03: Positive-Integer CSP Backtracking Solver Quad (`../03-solve-sealed-square/issue.md`)
- Issue 04: Fluent Seal Builder Quad (`../04-seal-builder/issue.md`)
- Issue 05: Magic Square Matrix Multiplier Quad (`../05-matrix-multiplier/issue.md`)

---

## 3. The 3-Subagent Phased Handoff Architecture
Every Tracer Bullet below is executed across 3 distinct subagents in strict chronological sequence:
1. Subagent 1: BDD Test Architect (`/bdd-specification`) ──► Phase 1 RED
2. Subagent 2: Curry-Howard Type Architect (`/curry-howard`) ──► Phase 2 Skeletons (FROZEN SIGNATURES)
3. Subagent 3: Functional Logic Implementer (`/implement`) ──► Phase 3 GREEN

---

## 4. Acceptance Criteria (Decides Done)
- [ ] Re-exports `generateStandardSquare`, `solveSealedSquare`, `SealBuilder`, `multiplyMatrices`, and all associated interfaces.
- [ ] Exports satisfy strict module-level TSDoc requirements.
- [ ] Integration test verifies round-trip interoperability among components.
- [ ] Strict type safety: zero `: any`, zero `@ts-ignore`, 100% test pass via `bun test geometry/src/magic-square/index.test.ts`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: Magic Square Barrel Export
Deliver the unified barrel export and integration test suite under `geometry/src/magic-square/`.
- **Focused Context (Agent Reads ONLY These Files)**:
  1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs)
  2. `geometry/src/magic-square/generate-standard-square/index.ts`
  3. `geometry/src/magic-square/solve-sealed-square/index.ts`
  4. `geometry/src/magic-square/seal-builder/index.ts`
  5. `geometry/src/magic-square/matrix-multiplier/index.ts`
- **Files to Modify / Create**:
  - `geometry/src/magic-square/index.test.ts`
  - `geometry/src/magic-square/index.ts`

#### 🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: /bdd-specification)
- Author `index.test.ts` specifying:
  - All exports are defined.
  - End-to-end integration workflows.
- Verify `bun test geometry/src/magic-square/index.test.ts` fails predictably (RED).

#### 📐 Phase 2: Curry-Howard Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: /curry-howard)
- Author `index.ts` re-exporting all sub-modules with comprehensive TSDoc.
- Verify `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0 (FROZEN).

#### 🟢 Phase 3: Logic Implementation (Subagent 3: Logic Implementer ──► Skill: /implement)
- Verify exports link accurately.
- Drive all tests in `index.test.ts` to GREEN.

#### 🏁 Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/magic-square/index.test.ts`
- **Expected Exit Code**: `0`
