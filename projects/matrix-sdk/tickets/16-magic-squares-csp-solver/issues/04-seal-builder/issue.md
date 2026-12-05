# Issue 04: [Magic Squares & CSP Solver] Red-Green Cycle: Fluent Seal Builder Quad

## Parent
- Ticket: `../../ticket.md`
- Linear Cycle Issue: [TB-93]

---

## 1. Outcome & User Value (Survives-Without-You)
Engineers composing complex geometric cipher constraints need an expressive, fluent builder API to construct sealed magic squares from Hebrew words or numeric values. Operating at Step 39 of the 50-step deciphering lifecycle, this issue delivers `SealBuilder` under `geometry/src/magic-square/seal-builder/`, allowing developers to chain `.seal(word).at(coords).withSum(sum).solve()` with compile-time type safety and typed Effect error channels.

---

## 2. Blocked By
- Issue 03: Positive-Integer CSP Backtracking Solver Quad (`../03-solve-sealed-square/issue.md`)

---

## 3. The 3-Subagent Phased Handoff Architecture
Every Tracer Bullet below is executed across 3 distinct subagents in strict chronological sequence:
1. Subagent 1: BDD Test Architect (`/bdd-specification`) ──► Phase 1 RED
2. Subagent 2: Curry-Howard Type Architect (`/curry-howard`) ──► Phase 2 Skeletons (FROZEN SIGNATURES)
3. Subagent 3: Functional Logic Implementer (`/implement`) ──► Phase 3 GREEN

---

## 4. Acceptance Criteria (Decides Done)
- [ ] Fluent builder supports chaining `.seal()`, `.at()`, `.withSum()`, `.withDuplicates()`.
- [ ] Maps Hebrew graphemes into positive numeric ordinal values ($1 \dots 22$).
- [ ] Validates that seal length equals the number of specified coordinates.
- [ ] Rejects out-of-bounds coordinates with `MatrixDimensionError`.
- [ ] Resolves to a `GridInterface` wrapping the solved square.
- [ ] Strict type safety: zero `: any`, zero `@ts-ignore`, 100% test pass via `bun test geometry/src/magic-square/seal-builder/seal-builder.test.ts`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: Fluent Seal Builder Quad
Deliver the complete Function-as-a-Component (FaaC) quad under `geometry/src/magic-square/seal-builder/`.
- **Focused Context (Agent Reads ONLY These Files)**:
  1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs)
  2. `geometry/RULES.md` (Hebrew letter ordinal mappings)
  3. `geometry/src/magic-square/solve-sealed-square/solve-sealed-square.types.ts` (`SealedSquareProblem`)
  4. `geometry/src/core/grid/grid.types.ts` (`GridInterface`)
- **Files to Modify / Create**:
  - `geometry/src/magic-square/seal-builder/seal-builder.types.ts`
  - `geometry/src/magic-square/seal-builder/seal-builder.test.ts`
  - `geometry/src/magic-square/seal-builder/seal-builder.ts`
  - `geometry/src/magic-square/seal-builder/index.ts`

#### 🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: /bdd-specification)
- Author `seal-builder.test.ts` specifying:
  - Fluent method chaining behavior.
  - Hebrew string to integer conversion.
  - Length and dimension validation.
  - Successful solve returning `GridInterface`.
  - Unsatisfiable constraint error propagation.
- Verify `bun test geometry/src/magic-square/seal-builder/seal-builder.test.ts` fails predictably (RED).

#### 📐 Phase 2: Curry-Howard Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: /curry-howard)
- Author `seal-builder.types.ts` defining `ISealBuilder`.
- Author `seal-builder.ts` skeleton with typed method stubs satisfying The Documentation Law.
- Author `index.ts` re-exporting builder and types.
- Verify `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0 (FROZEN).

#### 🟢 Phase 3: Logic Implementation (Subagent 3: Logic Implementer ──► Skill: /implement)
- Implement builder state tracking, Hebrew mapping, and delegation to `solveSealedSquare`.
- Drive all tests in `seal-builder.test.ts` to GREEN.

#### 🏁 Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/magic-square/seal-builder/seal-builder.test.ts`
- **Expected Exit Code**: `0`
