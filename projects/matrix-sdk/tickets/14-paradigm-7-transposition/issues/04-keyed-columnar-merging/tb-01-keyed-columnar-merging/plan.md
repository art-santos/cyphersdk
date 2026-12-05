# Stage Execution Plan: TB-73 `Keyed Columnar Equal Rank Merging Quad (Myszkowski)`

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `src/ciphers/paradigm-7/keyed-columnar-equal-rank-merging/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the pure functional component quad for Keyed Columnar Equal Rank Merging Quad (Myszkowski) (Myszkowski Transposition) under `src/ciphers/paradigm-7/keyed-columnar-equal-rank-merging/`.

In the `@geometry/matrix-sdk` architecture, this component operates at Step 37 of the 50-step deciphering lifecycle (Paradigm 7: Transposition & Matrix), providing deterministic encryption and decryption transformations over character vectors while preserving algebraic invariants in Ring $\mathbb{Z}/22\mathbb{Z}$.

The implementation must deliver an exceptional Developer Experience (DevEx):
- Flexible constructor overloads and static factory methods (`KeyedColumnarEqualRankMerging.create(...)`).
- Fluent immutable transformation methods (`encrypt`, `decrypt`, `transform`).
- Native iterable support (`for...of`, spread `[...instance]`, `.at(index)`).
- Inspection and diagnostic formatters (`toString()`, `toJSON()`).
- Exhaustive TSDoc comments on every public method adhering strictly to the SDK Documentation Law.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. `projects/matrix-sdk/tickets/14-paradigm-7-transposition/ticket.md` (Milestone specification).
3. `geometry/RULES.md` (Ring $\mathbb{Z}/22\mathbb{Z}$ rules and zero-indexed coordinates).
4. `src/domain/errors/index.ts` (Domain error definitions).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `src/ciphers/paradigm-7/keyed-columnar-equal-rank-merging/keyed-columnar-equal-rank-merging.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in test suite asserting the complete DevEx contract across 8 distinct BDD scenarios:
  1. **Construction & Configuration Validation:**
     - Given valid configuration records, instantiate `KeyedColumnarEqualRankMerging` and assert state initialization.
     - Given invalid parameters (empty keys, negative dimensions, out-of-range elements), assert domain errors are thrown.
  2. **Roundtrip Reversibility (Algebraic Identity):**
     - Given representative plaintext vectors in Ring $\mathbb{Z}/22\mathbb{Z}$, assert `decrypt(encrypt(P)) === P`.
  3. **Modulo Ring $\mathbb{Z}/22\mathbb{Z}$ Boundary Invariants:**
     - Assert that all transformed elements $c_i \in [0..21]$.
     - Assert negative shifting normalizes via `((n % 22) + 22) % 22` without producing negative outputs.
  4. **Deep Immutability & Defensive Copying:**
     - Modifying the original input array after instantiation must NOT alter the cipher behavior.
     - Transforming a vector must return a fresh array, leaving the input vector unmodified.
  5. **Empty Vector & Edge Cases:**
     - Given empty input array `[]`, return empty array `[]` gracefully without error.
     - Given single-character vector `[5]`, return correctly enciphered single-character vector.
  6. **Mathematical Contract Verification:**
     - Assert transformation matches exact mathematical specification: $\text{For tied rank } r: \quad C_r = \text{Concat}_{\text{row } i}(\{ \text{Matrix}[i, c] \mid \text{rank}(c) = r \})$.
     - Assert Key letters occurring multiple times receive identical rank. Unique rank columns are read vertically. Tied rank columns are read horizontally across tied columns row-by-row..
  7. **Fluent Chaining & Iterable Ergonomics:**
     - Assert ciphertext output can be iterated with native `for...of` loops and spread syntax.
     - Assert `at(index)` lookups with positive and negative indices.
  8. **Inspection & DevEx Diagnostics:**
     - Assert `toString()` returns clean diagnostic summary.
     - Assert `toJSON()` outputs valid serialized state record.
- **Verification:** Execute `bun test src/ciphers/paradigm-7/keyed-columnar-equal-rank-merging/keyed-columnar-equal-rank-merging.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `src/ciphers/paradigm-7/keyed-columnar-equal-rank-merging/keyed-columnar-equal-rank-merging.types.ts`
  - `src/ciphers/paradigm-7/keyed-columnar-equal-rank-merging/keyed-columnar-equal-rank-merging.ts`
  - `src/ciphers/paradigm-7/keyed-columnar-equal-rank-merging/index.ts`
- **Action Requirements:**
  1. **Types (`keyed-columnar-equal-rank-merging.types.ts`):**
     - Formalize `KeyedColumnarMergingConfig`, `KeyedColumnarEqualRankMergingInterface`, `EncryptResult`, and `DecryptResult`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `as any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`keyed-columnar-equal-rank-merging.ts`):**
     - Implement `KeyedColumnarEqualRankMerging` class shell implementing `KeyedColumnarEqualRankMergingInterface`.
     - Satisfy the **Documentation Law**: Add comprehensive TSDoc comments on EVERY method and property explaining the mathematical algorithm, complexity, and runnable `@example` blocks.
     - Stub methods with `Effect.die("Curry-Howard stub")` or typed error throws.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` in every method.
  3. **Barrel Export (`index.ts`):**
     - Re-export `KeyedColumnarEqualRankMerging` and all associated types.
  4. **Compile-Time Proof Gate:**
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `src/ciphers/paradigm-7/keyed-columnar-equal-rank-merging/keyed-columnar-equal-rank-merging.ts`
- **Action Requirements:**
  1. Ingest frozen type signatures and implement all method bodies:
     - Pure immutable algorithms satisfying mathematical formula: $\text{For tied rank } r: \quad C_r = \text{Concat}_{\text{row } i}(\{ \text{Matrix}[i, c] \mid \text{rank}(c) = r \})$.
     - Safe Hebrew modulo ring formula: `((n % 22) + 22) % 22`.
     - Defensive array copying with `Object.freeze()`.
     - Inspection formatters `toString()` and `toJSON()`.
  2. Strict preservation of frozen signatures established by the Curry-Howard architect.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: Verification Gate & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`, `/auto-loop-engineer`
- **Action Requirements:**
  1. `bun test src/ciphers/paradigm-7/keyed-columnar-equal-rank-merging/keyed-columnar-equal-rank-merging.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun test src/ciphers/paradigm-7/keyed-columnar-equal-rank-merging/keyed-columnar-equal-rank-merging.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** All 8 BDD test scenarios pass green with zero failures and clean TypeScript compilation.
