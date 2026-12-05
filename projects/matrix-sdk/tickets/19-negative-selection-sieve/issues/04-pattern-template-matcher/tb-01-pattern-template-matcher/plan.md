# Stage Execution Plan: TB-109 Working Pattern Template Matcher Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/pattern-engine/negative-sieve/pattern-template-matcher/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the `exportPatternTemplate` and `matchPatternTemplate` component quad under `geometry/src/pattern-engine/negative-sieve/pattern-template-matcher/`.

In the `@geometry/matrix-sdk` architecture, this component operates at Step 43 of the 50-step deciphering lifecycle. It exports the surviving geometric circuit layout as an immutable, JSON-serializable `WorkingPatternTemplate` and evaluates structural congruence when matching candidate matrices against the template mask.

The implementation must deliver exceptional Developer Experience (DevEx):
- Seamless serialization and deserialization to standard JSON recipes.
- Structural congruence score calculation ($[0.0, 1.0]$).
- Dimension mismatch detection and path satisfaction tracking.
- Deep immutability of returned templates and results (`Object.freeze`).
- Strict compliance with The Documentation Law on every method and property.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. `geometry/RULES.md` (Coordinate rules and geometric template definitions).
3. `geometry/src/core/grid/grid.types.ts` (`Coordinate`).
4. `geometry/src/pattern-engine/negative-sieve/elimination-sieve/elimination-sieve.types.ts` (`LemmaCard`).
5. `geometry/src/pattern-engine/negative-sieve/keystone-junction-detector/keystone-junction-detector.types.ts` (`KeystoneJunction`).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/pattern-engine/negative-sieve/pattern-template-matcher/pattern-template-matcher.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in BDD test suite asserting the complete contract across 5 distinct scenarios:
  1. **Template Export Integrity:**
     - **Given** surviving lemma cards and keystone junctions, **when** `exportPatternTemplate` is called, **then** assert it produces a valid `WorkingPatternTemplate` with accurate path and keystone counts.
  2. **JSON Serialization Round-Trip:**
     - **Given** an exported `WorkingPatternTemplate`, **when** serialized and deserialized via `JSON.parse(JSON.stringify(template))`, **then** assert complete template properties are preserved identically.
  3. **Exact Congruence Matching:**
     - **Given** a candidate matrix that satisfies all path sums, **when** `matchPatternTemplate` is executed, **then** assert `isCongruent === true` and `congruenceScore === 1.0`.
  4. **Partial Congruence Scoring:**
     - **Given** a candidate matrix where half of the paths satisfy expected sums, **when** matched, **then** assert `congruenceScore === 0.5`.
  5. **Dimension Mismatch Throw:**
     - **Given** a candidate matrix whose dimensions differ from `template.dimensions`, **when** matching is attempted, **then** assert matcher throws `MatrixDimensionError`.
- **Verification:** Execute `bun test geometry/src/pattern-engine/negative-sieve/pattern-template-matcher/pattern-template-matcher.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/pattern-engine/negative-sieve/pattern-template-matcher/pattern-template-matcher.types.ts`
  - `geometry/src/pattern-engine/negative-sieve/pattern-template-matcher/pattern-template-matcher.ts`
  - `geometry/src/pattern-engine/negative-sieve/pattern-template-matcher/index.ts`
- **Action Requirements:**
  1. **Types (`pattern-template-matcher.types.ts`):**
     - Formalize `WorkingPatternTemplate`, `TemplateMatchResult`, `ExportTemplatePayload`, and function types.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`pattern-template-matcher.ts`):**
     - Scaffold functions `exportPatternTemplate` and `matchPatternTemplate`.
     - Satisfy **The Documentation Law**: Add comprehensive TSDoc comments explaining circuit template export, congruence scoring, complexity $O(P \cdot L)$, and runnable `@example` blocks.
     - Stub with `Effect.die("Curry-Howard stub")` or typed throws.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` in function bodies.
  3. **Barrel Export (`index.ts`):**
     - Re-export functions and all associated types.
  4. **Compile-Time Proof Gate:**
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/pattern-engine/negative-sieve/pattern-template-matcher/pattern-template-matcher.ts`
- **Action Requirements:**
  1. Implement `exportPatternTemplate` assembling paths, keystones, and metadata.
  2. Implement `matchPatternTemplate` validating matrix dimensions, summing coordinates, and computing congruence ratio.
  3. Deeply freeze all output structures.
  4. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. `bun test geometry/src/pattern-engine/negative-sieve/pattern-template-matcher/pattern-template-matcher.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/pattern-engine/negative-sieve/pattern-template-matcher/pattern-template-matcher.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** Clean TypeScript compilation with zero errors and all 5 BDD test scenarios passing green.
