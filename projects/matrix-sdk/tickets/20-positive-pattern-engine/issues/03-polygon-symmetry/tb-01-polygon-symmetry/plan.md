# Stage Execution Plan: TB-112 Polygon Symmetry & Orthogonal Chevron Detector Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/pattern-engine/positive-engine/polygon-symmetry-detector/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the `detectPolygonSymmetries` Function-as-a-Component (FaaC) quad under `geometry/src/pattern-engine/positive-engine/polygon-symmetry-detector/`.

In the `@geometry/matrix-sdk` architecture, this component operates at Step 45 of the 50-step deciphering lifecycle. It computes Euclidean side lengths, perimeters, angles, and orthogonal chevrons ($\mathbf{v}_1 \cdot \mathbf{v}_2 = 0$) formed by geometric coordinate sequences, classifying shapes into equilateral, isosceles, right-angled, and scalene polygons.

The implementation must deliver exceptional Developer Experience (DevEx):
- Robust classification of 2D geometric shapes from coordinate arrays.
- Detection of 90° right-angled corners via vector dot products.
- Side length computation with numeric stability.
- Deep immutability of returned classification (`Object.freeze`).
- Strict compliance with The Documentation Law on every method and property.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. `geometry/RULES.md` (Geometric polygon criteria and coordinate standards).
3. `geometry/src/core/grid/grid.types.ts` (`Coordinate`).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/pattern-engine/positive-engine/polygon-symmetry-detector/polygon-symmetry-detector.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in BDD test suite asserting the complete contract across 5 distinct scenarios:
  1. **Invalid Vertex Guard:**
     - **Given** fewer than 3 vertices, **when** `detectPolygonSymmetry` is called, **then** assert it throws `MatrixDimensionError`.
  2. **Right-Isosceles Triangle:**
     - **Given** vertices `[[0, 0], [0, 3], [3, 0]]`, **when** classified, **then** assert `type === "right-isosceles"`, `hasRightAngle === true`, and `isIsosceles === true`.
  3. **90° Orthogonal Chevron Detection:**
     - **Given** the right-isosceles triangle above, **when** chevrons are identified, **then** assert `chevrons.length === 1`, with `apex: [0, 0]` and orthogonal `dotProduct === 0`.
  4. **Equilateral / Scalene Shapes:**
     - **Given** vertex coordinates of an equilateral triangle or scalene polygon, **when** detected, **then** assert accurate geometric classification.
  5. **Deep Immutability:**
     - **Given** a symmetry analysis output, **when** inspected, **then** assert the output object, side lengths array, and chevrons array are deep-frozen via `Object.isFrozen`.
- **Verification:** Execute `bun test geometry/src/pattern-engine/positive-engine/polygon-symmetry-detector/polygon-symmetry-detector.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/pattern-engine/positive-engine/polygon-symmetry-detector/polygon-symmetry-detector.types.ts`
  - `geometry/src/pattern-engine/positive-engine/polygon-symmetry-detector/polygon-symmetry-detector.ts`
  - `geometry/src/pattern-engine/positive-engine/polygon-symmetry-detector/index.ts`
- **Action Requirements:**
  1. **Types (`polygon-symmetry-detector.types.ts`):**
     - Formalize `ChevronPair`, `PolygonClassification`, and `DetectPolygonSymmetriesFn`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`polygon-symmetry-detector.ts`):**
     - Scaffold function `detectPolygonSymmetries(vertices: readonly Coordinate[]): PolygonClassification`.
     - Satisfy **The Documentation Law**: Add comprehensive TSDoc comments explaining Euclidean distance, vector dot product, orthogonal angle detection, complexity $O(k)$, and runnable `@example` blocks.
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
- **Target File:** `geometry/src/pattern-engine/positive-engine/polygon-symmetry-detector/polygon-symmetry-detector.ts`
- **Action Requirements:**
  1. Calculate side lengths between consecutive vertices (and last to first).
  2. Test pairs of adjacent vectors for zero dot product ($\mathbf{v}_1 \cdot \mathbf{v}_2 = 0$).
  3. Classify triangle/polygon geometry using side length equality with epsilon $\epsilon = 1e-9$.
  4. Deeply freeze all output arrays and objects.
  5. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. `bun test geometry/src/pattern-engine/positive-engine/polygon-symmetry-detector/polygon-symmetry-detector.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/pattern-engine/positive-engine/polygon-symmetry-detector/polygon-symmetry-detector.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** Clean TypeScript compilation with zero errors and all 5 BDD test scenarios passing green.
