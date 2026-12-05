# Issue 02: [Magic Squares & CSP Solver] Red-Green Cycle: Standard Square Generators Quad

## Parent
- Ticket: `../../ticket.md`
- Linear Cycle Issue: [TB-91]

---

## 1. Outcome & User Value (Survives-Without-You)
Cryptanalytic and geometric algorithms require deterministic generation of standard magic squares ($n \ge 3$) containing numbers $1 \dots n^2$ whose rows, columns, and main diagonals sum to the invariant magic constant $M(n) = \frac{n(n^2 + 1)}{2}$. Operating at Step 37 of the 50-step deciphering lifecycle, this issue delivers the core `generateStandardSquare` function under `geometry/src/magic-square/generate-standard-square/`, implementing the Siamese method (odd orders), Dürer diagonal inversion (doubly even orders), and Strachey assembly (singly even orders) with rich inspection formatters and `Grid` conversion.

---

## 2. Blocked By
- Issue 01: Grid Base Class Quad (`../01-grid/issue.md`)

---

## 3. The 3-Subagent Phased Handoff Architecture
Every Tracer Bullet below is executed across 3 distinct subagents in strict chronological sequence:
1. Subagent 1: BDD Test Architect (`/bdd-specification`) ──► Phase 1 RED
2. Subagent 2: Curry-Howard Type Architect (`/curry-howard`) ──► Phase 2 Skeletons (FROZEN SIGNATURES)
3. Subagent 3: Functional Logic Implementer (`/implement`) ──► Phase 3 GREEN

---

## 4. Acceptance Criteria (Decides Done)
- [ ] `generateStandardSquare(n)` supports odd ($n=3, 5, \dots$), doubly even ($n=4, 8, \dots$), and singly even ($n=6, 10, \dots$) orders.
- [ ] Rejects $n < 3$ or $n = 2$ by throwing `MatrixDimensionError`.
- [ ] Every generated matrix has equal row, column, and diagonal sums matching $M(n) = \frac{n(n^2 + 1)}{2}$.
- [ ] Output provides `.isMagic()`, `.verify()`, sum extractors, and `.toGrid()` conversion.
- [ ] Strict type safety: zero `: any`, zero `@ts-ignore`, 100% test pass via `bun test geometry/src/magic-square/generate-standard-square/generate-standard-square.test.ts`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: Standard Square Generators Quad
Deliver the complete Function-as-a-Component (FaaC) quad under `geometry/src/magic-square/generate-standard-square/`.
- **Focused Context (Agent Reads ONLY These Files)**:
  1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs)
  2. `geometry/RULES.md` (Magic square invariant definitions)
  3. `geometry/src/core/grid/grid.types.ts` (`GridInterface`)
- **Files to Modify / Create**:
  - `geometry/src/magic-square/generate-standard-square/generate-standard-square.types.ts`
  - `geometry/src/magic-square/generate-standard-square/generate-standard-square.test.ts`
  - `geometry/src/magic-square/generate-standard-square/generate-standard-square.ts`
  - `geometry/src/magic-square/generate-standard-square/index.ts`

#### 🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: /bdd-specification)
- Author `generate-standard-square.test.ts` specifying:
  - Error throwing on invalid orders ($n < 3$).
  - Mathematical correctness for Siamese (odd), Dürer (doubly even), and Strachey (singly even) methods.
  - Constant verification, sum getters, and `Grid` conversion.
- Verify `bun test geometry/src/magic-square/generate-standard-square/generate-standard-square.test.ts` fails predictably (RED).

#### 📐 Phase 2: Curry-Howard Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: /curry-howard)
- Author `generate-standard-square.types.ts` defining `StandardSquareOutput` and `MagicSquareVerification`.
- Author `generate-standard-square.ts` skeleton with typed method stubs satisfying The Documentation Law.
- Author `index.ts` re-exporting generator and types.
- Verify `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0 (FROZEN).

#### 🟢 Phase 3: Logic Implementation (Subagent 3: Logic Implementer ──► Skill: /implement)
- Implement pure deterministic matrix generation algorithms.
- Implement diagnostics and `toGrid()`.
- Drive all tests in `generate-standard-square.test.ts` to GREEN.

#### 🏁 Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/magic-square/generate-standard-square/generate-standard-square.test.ts`
- **Expected Exit Code**: `0`
