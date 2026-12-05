# Stage Execution Plan: TB-107 Keystone Junction Detector Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/pattern-engine/negative-sieve/keystone-junction-detector/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the `detectKeystoneJunctions` Function-as-a-Component (FaaC) quad under `geometry/src/pattern-engine/negative-sieve/keystone-junction-detector/`.

In the `@geometry/matrix-sdk` architecture, this component operates at Step 43 of the 50-step deciphering lifecycle. It processes geometric paths from surviving lemma cards, accumulates coordinate intersections in a spatial map, and identifies keystone junction hubs where $D(r, c) \ge 3$ distinct word paths intersect.

The implementation must deliver exceptional Developer Experience (DevEx):
- Efficient coordinate frequency aggregation using spatial coordinate hashing.
- Configurable minimum degree threshold via `KeystoneOptions`.
- Sorting by intersection degree descending for immediate identification of primary fulcrums.
- Deep immutability of returned junction structures (`Object.freeze`).
- Strict compliance with The Documentation Law on every method and property.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. `geometry/RULES.md` (Coordinate conventions and keystone definitions).
3. `geometry/src/core/grid/grid.types.ts` (`Coordinate`).
4. `geometry/src/pattern-engine/negative-sieve/elimination-sieve/elimination-sieve.types.ts` (`LemmaCard`).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/pattern-engine/negative-sieve/keystone-junction-detector/keystone-junction-detector.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in BDD test suite asserting the complete contract across 5 distinct scenarios:
  1. **Zero / Below-Threshold Case:**
     - **Given** lemma card paths that intersect only at degrees 1 or 2 with default `minDegree: 3`, **when** `detectKeystoneJunctions` is executed, **then** assert it returns an empty array `[]`.
  2. **Standard Degree 3 Keystone Detection:**
     - **Given** 3 lemma cards all passing through coordinate `[1, 1]`, **when** `detectKeystoneJunctions` runs, **then** assert it returns one `KeystoneJunction` with `coordinate: [1, 1]`, `degree: 3`, and all 3 card IDs.
  3. **Custom minDegree Threshold:**
     - **Given** intersections with degree 2 and options `{ minDegree: 2 }`, **when** detected, **then** assert degree 2 intersections are included in the results.
  4. **Multiple Junctions Ranking:**
     - **Given** multiple detected hubs with degree 4 and degree 3, **when** results are evaluated, **then** assert the degree 4 junction appears first (descending degree sort order).
  5. **Deep Immutability:**
     - **Given** detected keystone junctions, **when** inspected, **then** assert the returned array and each `KeystoneJunction` object are deep-frozen via `Object.isFrozen`.
- **Verification:** Execute `bun test geometry/src/pattern-engine/negative-sieve/keystone-junction-detector/keystone-junction-detector.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/pattern-engine/negative-sieve/keystone-junction-detector/keystone-junction-detector.types.ts`
  - `geometry/src/pattern-engine/negative-sieve/keystone-junction-detector/keystone-junction-detector.ts`
  - `geometry/src/pattern-engine/negative-sieve/keystone-junction-detector/index.ts`
- **Action Requirements:**
  1. **Types (`keystone-junction-detector.types.ts`):**
     - Formalize `KeystoneJunction`, `KeystoneOptions`, and `KeystoneJunctionDetectorFn`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`keystone-junction-detector.ts`):**
     - Scaffold function `detectKeystoneJunctions(cards: readonly LemmaCard[], options?: KeystoneOptions)`.
     - Satisfy **The Documentation Law**: Add comprehensive TSDoc comments explaining nodal intersection counting, complexity $O(\sum |C_i|)$, and runnable `@example` blocks.
     - Stub with `Effect.die("Curry-Howard stub")` or empty array.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` in function body.
  3. **Barrel Export (`index.ts`):**
     - Re-export function and all associated types.
  4. **Compile-Time Proof Gate:**
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/pattern-engine/negative-sieve/keystone-junction-detector/keystone-junction-detector.ts`
- **Action Requirements:**
  1. Accumulate intersecting card IDs into `Map<string, { coord: Coordinate, cardIds: Set<string> }>`.
  2. Filter entries where `cardIds.size >= minDegree` (default 3).
  3. Sort by `cardIds.size` descending.
  4. Deeply freeze all output structures.
  5. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. `bun test geometry/src/pattern-engine/negative-sieve/keystone-junction-detector/keystone-junction-detector.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/pattern-engine/negative-sieve/keystone-junction-detector/keystone-junction-detector.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** Clean TypeScript compilation with zero errors and all 5 BDD test scenarios passing green.
