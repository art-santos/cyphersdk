# Stage Execution Plan: TB-35 Pairwise Partition Involution Quad (Kama Sutra)

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/ciphers/paradigm-1/pairwise-partition-involution/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Implement the `pairwisePartitionInvolution` and `PairwisePartitionInvolutionCipher` domain entity quad under `geometry/src/ciphers/paradigm-1/pairwise-partition-involution/`.

In the `@geometry/matrix-sdk` 50-step deciphering lifecycle (Step 36 of Paradigm 1: Monoalphabetic & Modular Involutions), this component generalizes pairwise reciprocal substitutions (historically originating in the 4th-century Kama Sutra of Vatsyayana). Given an arbitrary disjoint pairing of alphabet characters or ring ordinals, it executes a reciprocal substitution where encryption and decryption are identical involutions ($f(f(x)) = x$).

The implementation must deliver an exceptional Developer Experience (DevEx):
- Flexible constructor overloads accepting string character pairs or numerical pairs in Ring $\mathbb{Z}/22\mathbb{Z}$.
- Native iterable ergonomics (`for (const [a, b] of cipher)` yielding all pairs).
- Verified mathematical involution invariant: `transform(transform(x)) === x`.
- Inspection and diagnostic formatters (`.toString()`, `.toJSON()`).
- Strict adherence to the Documentation Law with exhaustive TSDoc on every method and type.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `projects/matrix-sdk/tickets/08-paradigm-1-monoalphabetic/issues/06-pairwise-partition-involution/tb-01-pairwise-partition-involution/context.md` (Pre-compiled zero-discovery context, contracts, and formulas).
2. `geometry/src/core/cipher-word/cipher-word.types.ts` (Vector representation reference).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/ciphers/paradigm-1/pairwise-partition-involution/pairwise-partition-involution.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in test suite asserting the complete DevEx contract across 8 distinct BDD scenarios:
  1. **Canonical Arbitrary Pairing Proof:**
     - **Given** configured pairs `[["א", "ש"], ["ב", "ת"]]`, **When** transforming "אב", **Then** the output is "שת", and transforming "שת" yields "אב".
  2. **Mathematical Involution Invariant:**
     - **Given** any input string or vector, **When** pairwise involution is applied twice, **Then** `transform(transform(x)) === x` is asserted.
  3. **Overlapping Pair Error Rejection:**
     - **Given** an invalid configuration with overlapping pairs (e.g. `[["א", "ב"], ["ב", "ג"]]`), **When** attempting to instantiate under `strictDisjointCheck`, **Then** it throws `OverlappingPairError`.
  4. **Unmapped Symbol Fallback:**
     - **Given** unmapped symbols (e.g. `"ג"`), **When** transformed, **Then** symbols default to identity fallback (`"ג"` $\to$ `"ג"`) or throw when configured.
  5. **String and Numerical Vector Overloads:**
     - **Given** string text or numerical vectors, **When** invoking `transform` or `transformVector`, **Then** both input representations produce corresponding isomorphic mappings.
  6. **Safe Ring Modulo Invariant:**
     - **Given** numerical pairs in Ring $\mathbb{Z}/22\mathbb{Z}$, **When** ingested, **Then** values adhere strictly to $\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$.
  7. **Native Iterable Ergonomics:**
     - **Given** a `PairwisePartitionCipher`, **When** iterated via `for...of` or spread `[...cipher]`, **Then** it iterates over all pair tuples and unpacks into an array.
  8. **Diagnostic Inspection:**
     - **Given** a `PairwisePartitionCipher`, **When** calling `.toString()`, **Then** it returns formatted summary string.
- **Verification:** Execute `bun test geometry/src/ciphers/paradigm-1/pairwise-partition-involution/pairwise-partition-involution.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/ciphers/paradigm-1/pairwise-partition-involution/pairwise-partition-involution.types.ts`
  - `geometry/src/ciphers/paradigm-1/pairwise-partition-involution/pairwise-partition-involution.ts`
  - `geometry/src/ciphers/paradigm-1/pairwise-partition-involution/index.ts`
- **Action Requirements:**
  1. **Types (`pairwise-partition-involution.types.ts`):**
     - Formalize `PairwiseOptions` and `PairwisePartitionInvolutionCipherInterface`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`pairwise-partition-involution.ts`):**
     - Implement `PairwisePartitionInvolutionCipher` class shell and `pairwisePartitionInvolution` helper function.
     - Satisfy the **Documentation Law**: Add comprehensive TSDoc comments on EVERY method and property explaining the mathematical algorithm, complexity, parameter/return guarantees, and runnable `@example` blocks.
     - Stub methods with throwing typed errors or stubs containing `// IMPLEMENTER INSTRUCTIONS:`.
  3. **Barrel Export (`index.ts`):**
     - Re-export all types, cipher class, and helper function.
  4. **Compile-Time Proof Gate:**
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/ciphers/paradigm-1/pairwise-partition-involution/pairwise-partition-involution.ts`
- **Action Requirements:**
  1. Ingest frozen type signatures and implement all method bodies:
     - Disjoint check validation using set deduplication.
     - Symmetrical bidirectional map creation $(a \mapsto b, b \mapsto a)$.
     - Safe fallback mapping for unmapped symbols.
     - Deep freezing with `Object.freeze()`.
     - Diagnostic formatting (`toString()`, `toJSON()`).
  2. Strict preservation of frozen signatures established by the Curry-Howard architect.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. Run `bun test geometry/src/ciphers/paradigm-1/pairwise-partition-involution/pairwise-partition-involution.test.ts` (Assert 100% green).
  2. Run `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun test geometry/src/ciphers/paradigm-1/pairwise-partition-involution/pairwise-partition-involution.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** All 8 BDD test scenarios pass green with zero failures and clean TypeScript compilation.
