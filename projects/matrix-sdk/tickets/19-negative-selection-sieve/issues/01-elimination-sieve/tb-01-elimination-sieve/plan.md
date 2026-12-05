# Stage Execution Plan: TB-106 Candidate Elimination Sieve Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/pattern-engine/negative-sieve/elimination-sieve/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the `EliminationSieve` component quad under `geometry/src/pattern-engine/negative-sieve/elimination-sieve/`.

In the `@geometry/matrix-sdk` architecture, this component operates at Step 43 of the 50-step deciphering lifecycle. It provides stateful management of candidate lemma cards, processing algorithmic and user trash dumps with audit metadata, maintaining partitioned surviving and discarded collections, and enabling restorations.

The implementation must deliver exceptional Developer Experience (DevEx):
- Fluent state transitions (`loadCandidates`, `dumpTrash`, `restore`).
- Complete audit logs with timestamps and reasons for every discarded card.
- Fast $O(1)$ item lookup by ID.
- Deep immutability of returned card collections (`Object.freeze`).
- Strict compliance with The Documentation Law on every method and property.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. `geometry/RULES.md` (Lemma card structure and Four-Tier rigor).
3. `geometry/src/core/grid/grid.types.ts` (`Coordinate`).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/pattern-engine/negative-sieve/elimination-sieve/elimination-sieve.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in BDD test suite asserting the complete contract across 5 distinct scenarios:
  1. **Candidate Loading:**
     - **Given** 3 initial lemma cards, **when** instantiating `EliminationSieve`, **then** assert `survivingCount === 3` and `trashCount === 0`.
  2. **Dumping Trash:**
     - **Given** 3 surviving lemma cards, **when** calling `dumpTrash` for 1 card with reason "Low confidence", **then** assert `survivingCount === 2` and `trashCount === 1`.
     - **Given** a card dumped to trash, **when** calling `getTrashDump()`, **then** assert it contains the discarded card with specified reason and a numeric timestamp.
  3. **Restoring Discarded Cards:**
     - **Given** a card present in the trash dump, **when** calling `restore(cardId)`, **then** assert the card moves back to the surviving collection and `trashCount` decrements.
  4. **Unknown ID Handling:**
     - **Given** a non-existent card ID, **when** dumping or restoring, **then** assert the operation is safely and idempotently handled without throwing unhandled exceptions.
  5. **Deep Immutability:**
     - **Given** collections retrieved from the sieve, **when** calling `getSurvivingCards()` and `getTrashDump()`, **then** assert returned arrays are deep-frozen via `Object.isFrozen`.
- **Verification:** Execute `bun test geometry/src/pattern-engine/negative-sieve/elimination-sieve/elimination-sieve.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/pattern-engine/negative-sieve/elimination-sieve/elimination-sieve.types.ts`
  - `geometry/src/pattern-engine/negative-sieve/elimination-sieve/elimination-sieve.ts`
  - `geometry/src/pattern-engine/negative-sieve/elimination-sieve/index.ts`
- **Action Requirements:**
  1. **Types (`elimination-sieve.types.ts`):**
     - Formalize `LemmaCard`, `TrashItem`, `TrashDumpRequest`, and `EliminationSieveInterface`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`elimination-sieve.ts`):**
     - Scaffold `EliminationSieve` class implementing `EliminationSieveInterface`.
     - Satisfy **The Documentation Law**: Add comprehensive TSDoc comments explaining active/trash partition algorithm, complexity $O(1)$, and runnable `@example` blocks.
     - Stub methods with `Effect.die("Curry-Howard stub")` or throwing errors.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` in method bodies.
  3. **Barrel Export (`index.ts`):**
     - Re-export class and all associated types.
  4. **Compile-Time Proof Gate:**
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/pattern-engine/negative-sieve/elimination-sieve/elimination-sieve.ts`
- **Action Requirements:**
  1. Implement internal storage via `Map<string, LemmaCard>` and `Map<string, TrashItem>`.
  2. Implement `loadCandidates`, `dumpTrash`, `restore`, and getter methods.
  3. Freeze snapshot arrays returned from getters.
  4. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. `bun test geometry/src/pattern-engine/negative-sieve/elimination-sieve/elimination-sieve.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/pattern-engine/negative-sieve/elimination-sieve/elimination-sieve.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** Clean TypeScript compilation with zero errors and all 5 BDD test scenarios passing green.
