# Stage Execution Plan: TB-108 Circuit Inversion Pair Matcher Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/pattern-engine/negative-sieve/circuit-inversion-matcher/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the `findCircuitInversionPairs` Function-as-a-Component (FaaC) quad under `geometry/src/pattern-engine/negative-sieve/circuit-inversion-matcher/`.

In the `@geometry/matrix-sdk` architecture, this component operates at Step 43 of the 50-step deciphering lifecycle. It identifies 180° central rotational inversion pairs between geometric lemma paths across a matrix grid, calculating arithmetic relationships and modular congruence over Ring $\mathbb{Z}/22\mathbb{Z}$.

The implementation must deliver exceptional Developer Experience (DevEx):
- Precise coordinate reflection validation $(r', c') = (R - 1 - r, C - 1 - c)$.
- Bidirectional path tracing support (forward and reverse sequence matching).
- Gematria sum comparison and modular ring congruence checks.
- Deep immutability of returned pair records (`Object.freeze`).
- Strict compliance with The Documentation Law on every method and property.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. `geometry/RULES.md` (Rotational symmetries, 180° inversion, coordinate standards).
3. `geometry/src/core/grid/grid.types.ts` (`Coordinate`).
4. `geometry/src/pattern-engine/negative-sieve/elimination-sieve/elimination-sieve.types.ts` (`LemmaCard`).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/pattern-engine/negative-sieve/circuit-inversion-matcher/circuit-inversion-matcher.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in BDD test suite asserting the complete contract across 5 distinct scenarios:
  1. **Direct Central Inversion Pair Identification:**
     - **Given** a $4 \times 4$ grid with path $A$ at `[[0, 0], [0, 1], [0, 2]]` and path $B$ at `[[3, 3], [3, 2], [3, 1]]`, **when** `findCircuitInversionPairs` is called, **then** assert matcher identifies them as an `InversionPair`.
  2. **Non-Inversion Rejection:**
     - **Given** two paths with identical shapes that are translated rather than centrally inverted, **when** evaluated, **then** assert the matcher does NOT pair them.
  3. **Exact vs Modulo Gematria Matching:**
     - **Given** paired paths with identical numerical sums, **when** evaluated, **then** assert `isExactSumMatch === true`.
     - **Given** paired paths where `(sumA - sumB) % 22 === 0` under safe Hebrew modulo, **when** evaluated, **then** assert `isModuloMatch === true`.
  4. **requireExactGematria Filter:**
     - **Given** candidate pairs and option `requireExactGematria: true`, **when** filtered, **then** assert only pairs with equal gematria are returned.
  5. **Deep Immutability:**
     - **Given** detected inversion pairs, **when** inspected, **then** assert returned array and each `InversionPair` are deep-frozen via `Object.isFrozen`.
- **Verification:** Execute `bun test geometry/src/pattern-engine/negative-sieve/circuit-inversion-matcher/circuit-inversion-matcher.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/pattern-engine/negative-sieve/circuit-inversion-matcher/circuit-inversion-matcher.types.ts`
  - `geometry/src/pattern-engine/negative-sieve/circuit-inversion-matcher/circuit-inversion-matcher.ts`
  - `geometry/src/pattern-engine/negative-sieve/circuit-inversion-matcher/index.ts`
- **Action Requirements:**
  1. **Types (`circuit-inversion-matcher.types.ts`):**
     - Formalize `InversionPair`, `InversionMatcherOptions`, and `FindCircuitInversionPairsFn`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`circuit-inversion-matcher.ts`):**
     - Scaffold function `findCircuitInversionPairs(cards: readonly LemmaCard[], options: InversionMatcherOptions)`.
     - Satisfy **The Documentation Law**: Add comprehensive TSDoc comments explaining 180° central inversion geometry, modulo ring $\mathbb{Z}/22\mathbb{Z}$, complexity $O(N^2)$, and runnable `@example` blocks.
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
- **Target File:** `geometry/src/pattern-engine/negative-sieve/circuit-inversion-matcher/circuit-inversion-matcher.ts`
- **Action Requirements:**
  1. Implement coordinate reflection mapping: $(r', c') = (R - 1 - r, C - 1 - c)$.
  2. Implement path congruence checker matching coordinates in forward or reversed direction.
  3. Calculate exact sum delta and safe modular congruence.
  4. Deeply freeze all output structures.
  5. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. `bun test geometry/src/pattern-engine/negative-sieve/circuit-inversion-matcher/circuit-inversion-matcher.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/pattern-engine/negative-sieve/circuit-inversion-matcher/circuit-inversion-matcher.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** Clean TypeScript compilation with zero errors and all 5 BDD test scenarios passing green.
