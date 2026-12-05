# Stage Execution Plan: TB-114 Keystone Junction Nodal Degree Analyzer Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/pattern-engine/positive-engine/keystone-junction-analyzer/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the `analyzeKeystoneDistribution` Function-as-a-Component (FaaC) quad under `geometry/src/pattern-engine/positive-engine/keystone-junction-analyzer/`.

In the `@geometry/matrix-sdk` architecture, this component operates at Step 45 of the 50-step deciphering lifecycle. It formulates the topological nodal degree distribution $D(r, c)$ across matrix coordinates, identifying high-density intersection hubs, calculating network density, and producing a 2D degree heatmap matrix.

The implementation must deliver exceptional Developer Experience (DevEx):
- Computes complete 2D degree matrix showing cell intersection counts.
- Identifies max degree and primary structural fulcrum hubs.
- Measures topological graph density across the matrix grid.
- Deep immutability of returned report (`Object.freeze`).
- Strict compliance with The Documentation Law on every method and property.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. `geometry/RULES.md` (Coordinate rules and topological keystone definitions).
3. `geometry/src/core/grid/grid.types.ts` (`Coordinate`).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/pattern-engine/positive-engine/keystone-junction-analyzer/keystone-junction-analyzer.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in BDD test suite asserting the complete contract across 5 distinct scenarios:
  1. **Nodal Degree Matrix Computation:**
     - **Given** 3 intersecting paths traversing a $3 \times 3$ grid, **when** `analyzeKeystoneJunctions` is executed, **then** assert `degreeMatrix` matches cell-by-cell path occupancy counts.
  2. **Max Degree & Primary Hub:**
     - **Given** the 3 intersecting paths above, **when** evaluated, **then** assert `maxDegree === 3` and `primaryHub.coordinate` matches `[1, 1]`.
  3. **Average Degree & Network Density:**
     - **Given** an analyzed matrix graph, **when** computing graph density metrics, **then** assert `averageDegree` equals total traversed cell occurrences divided by total grid cells ($9$) and `networkDensity` is bounded in $[0.0, 1.0]$.
  4. **Empty Paths Case:**
     - **Given** an empty paths array `[]`, **when** analyzed, **then** assert `maxDegree === 0`, `hubCount === 0`, and `primaryHub === undefined`.
  5. **Deep Immutability:**
     - **Given** the analysis report, **when** inspected, **then** assert report, degreeMatrix, and hubs array are deep-frozen via `Object.isFrozen`.
- **Verification:** Execute `bun test geometry/src/pattern-engine/positive-engine/keystone-junction-analyzer/keystone-junction-analyzer.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/pattern-engine/positive-engine/keystone-junction-analyzer/keystone-junction-analyzer.types.ts`
  - `geometry/src/pattern-engine/positive-engine/keystone-junction-analyzer/keystone-junction-analyzer.ts`
  - `geometry/src/pattern-engine/positive-engine/keystone-junction-analyzer/index.ts`
- **Action Requirements:**
  1. **Types (`keystone-junction-analyzer.types.ts`):**
     - Formalize `KeystoneHub`, `KeystoneAnalysisReport`, and `AnalyzeKeystoneDistributionFn`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`keystone-junction-analyzer.ts`):**
     - Scaffold function `analyzeKeystoneDistribution(paths: readonly { readonly id: string; readonly coordinates: readonly Coordinate[] }[], gridSize: readonly [rows: number, cols: number]): KeystoneAnalysisReport`.
     - Satisfy **The Documentation Law**: Add comprehensive TSDoc comments explaining topological degree distribution, network density formula, complexity $O(\sum |p_i|)$, and runnable `@example` blocks.
     - Stub with `Effect.die("Curry-Howard stub")` or throwing errors.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` in function body.
  3. **Barrel Export (`index.ts`):**
     - Re-export function and all associated types.
  4. **Compile-Time Proof Gate:**
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/pattern-engine/positive-engine/keystone-junction-analyzer/keystone-junction-analyzer.ts`
- **Action Requirements:**
  1. Build 2D degree matrix of size $R \times C$.
  2. Map cell coordinates to passing path IDs.
  3. Compute max degree, average degree, density, and filter hubs with degree $\ge 3$.
  4. Deeply freeze all output structures.
  5. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. `bun test geometry/src/pattern-engine/positive-engine/keystone-junction-analyzer/keystone-junction-analyzer.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/pattern-engine/positive-engine/keystone-junction-analyzer/keystone-junction-analyzer.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** Clean TypeScript compilation with zero errors and all 5 BDD test scenarios passing green.
