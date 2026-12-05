# Stage Execution Plan: TB-115 Continuous Eulerian Circuit Graph Validator Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/pattern-engine/positive-engine/eulerian-circuit-validator/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the `validateEulerianCircuit` Function-as-a-Component (FaaC) quad under `geometry/src/pattern-engine/positive-engine/eulerian-circuit-validator/`.

In the `@geometry/matrix-sdk` architecture, this component operates at Step 45 of the 50-step deciphering lifecycle. It models candidate geometric word paths as directed graph edges and determines whether they form an unbroken head-to-tail Eulerian trail ($v_{\text{end}, i} = v_{\text{start}, i+1}$) or closed Eulerian circuit ($v_{\text{end}, k-1} = v_{\text{start}, 0}$) across matrix cells.

The implementation must deliver exceptional Developer Experience (DevEx):
- Identification of continuous directed graph walks from coordinate endpoints.
- Verification of closed loop circuits returning to original starting point.
- Re-ordering of unsorted path segments into continuous sequences via graph search.
- Deep immutability of returned report (`Object.freeze`).
- Strict compliance with The Documentation Law on every method and property.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. `geometry/RULES.md` (Geometric path continuity and graph walk criteria).
3. `geometry/src/core/grid/grid.types.ts` (`Coordinate`).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/pattern-engine/positive-engine/eulerian-circuit-validator/eulerian-circuit-validator.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in BDD test suite asserting the complete contract across 5 distinct scenarios:
  1. **Closed Eulerian Circuit:**
     - **Given** 3 paths where path 1 ends at path 2 start, path 2 ends at path 3 start, and path 3 ends at path 1 start, **when** `validateEulerianCircuit` is executed, **then** assert `isContinuousWalk === true` and `isClosedCircuit === true`.
  2. **Open Continuous Trail (Non-Closed Walk):**
     - **Given** paths forming a continuous trail without closing back to the starting vertex, **when** validated, **then** assert `isContinuousWalk === true` and `isClosedCircuit === false`.
  3. **Disconnected Graph Segments:**
     - **Given** paths with disjoint, non-connecting endpoints, **when** validated, **then** assert `isContinuousWalk === false` and `disconnectedSegments` correctly identifies orphan paths.
  4. **Unordered Path Reassembly:**
     - **Given** paths passed in shuffled arbitrary order that admit a valid continuous circuit, **when** evaluated, **then** assert validator reconstructs the correct topological sequence in `orderedPathIds`.
  5. **Deep Immutability:**
     - **Given** a validation report, **when** inspected, **then** assert report and all child arrays are deep-frozen via `Object.isFrozen`.
- **Verification:** Execute `bun test geometry/src/pattern-engine/positive-engine/eulerian-circuit-validator/eulerian-circuit-validator.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/pattern-engine/positive-engine/eulerian-circuit-validator/eulerian-circuit-validator.types.ts`
  - `geometry/src/pattern-engine/positive-engine/eulerian-circuit-validator/eulerian-circuit-validator.ts`
  - `geometry/src/pattern-engine/positive-engine/eulerian-circuit-validator/index.ts`
- **Action Requirements:**
  1. **Types (`eulerian-circuit-validator.types.ts`):**
     - Formalize `DirectedWordPath`, `EulerianCircuitReport`, and `ValidateEulerianCircuitFn`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`eulerian-circuit-validator.ts`):**
     - Scaffold function `validateEulerianCircuit(paths: readonly DirectedWordPath[]): EulerianCircuitReport`.
     - Satisfy **The Documentation Law**: Add comprehensive TSDoc comments explaining Eulerian trail conditions, degree parity, complexity $O(V+E)$, and runnable `@example` blocks.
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
- **Target File:** `geometry/src/pattern-engine/positive-engine/eulerian-circuit-validator/eulerian-circuit-validator.ts`
- **Action Requirements:**
  1. Build adjacency graph connecting path endpoints.
  2. Perform trail assembly / Hierholzer search to test continuity and loop closure.
  3. Track disconnected segments if continuity fails.
  4. Deeply freeze all output structures.
  5. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. `bun test geometry/src/pattern-engine/positive-engine/eulerian-circuit-validator/eulerian-circuit-validator.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/pattern-engine/positive-engine/eulerian-circuit-validator/eulerian-circuit-validator.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** Clean TypeScript compilation with zero errors and all 5 BDD test scenarios passing green.
