# Stage Execution Plan: TB-26 Sliding Window Differential Key Extractor Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/ciphers/crib-dragging/crib-dragging-engine/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Implement the `dragCrib` and `CribDraggingEngine` domain entity quad under `geometry/src/ciphers/crib-dragging/crib-dragging-engine/`.

In the `@geometry/matrix-sdk` 50-step deciphering lifecycle (Step 26 of Key Recovery), this component implements Alan Turing's Banburismus sliding-window differential key extraction. By sliding a hypothesized plaintext fragment (crib) across ciphertext windows, it computes candidate key segments in Ring $\mathbb{Z}/22\mathbb{Z}$ (`((n % 22) + 22) % 22`) and eliminates placements causing cryptographic contradictions.

The implementation must deliver an exceptional Developer Experience (DevEx):
- Flexible constructor overloads accepting raw strings or numerical vectors in Ring $\mathbb{Z}/22\mathbb{Z}$.
- Native iterable ergonomics (`engine.iterate(crib)`).
- Fluent placement lookups (`engine.atOffset(offset, crib)`).
- Inspection and diagnostic formatters (`.toString()`, `.toDebugTable()`, `.toJSON()`).
- Strict adherence to the Documentation Law with exhaustive TSDoc on every method and type.

---

## 2. Focused Context (Subagents Read ONLY These Files)

1. `projects/matrix-sdk/tickets/07-turing-crib-dragging/issues/01-crib-dragging-engine/tb-01-crib-dragging-engine/context.md` (Pre-compiled zero-discovery context, contracts, and formulas).
2. `geometry/src/core/cipher-word/cipher-word.types.ts` (Vector representation reference).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/ciphers/crib-dragging/crib-dragging-engine/crib-dragging-engine.test.ts`
- **Action Requirements:**
  Author an adversarial, outside-in test suite asserting the complete DevEx contract across 8 distinct BDD scenarios:
  1. **Construction Overloads:**
     - **Given** ciphertext and crib as strings or numerical token vectors, **When** `dragCrib` is invoked, **Then** it computes exact implied key vectors across offsets $[0, L - k]$.
     - **Given** a crib longer than ciphertext ($k > L$), **When** dragged, **Then** it gracefully returns an empty result array `[]` without error.
  2. **Modular Inversion Models:**
     - **Given** an additive model ($c = p + k \pmod m$), **When** key is extracted, **Then** $k \equiv (c - p) \pmod m$.
     - **Given** a Beaufort model ($c = k - p \pmod m$), **When** key is extracted, **Then** $k \equiv (c + p) \pmod m$.
     - **Given** a Variant Beaufort model ($c = p - k \pmod m$), **When** key is extracted, **Then** $k \equiv (p - c) \pmod m$.
  3. **Turing Banburismus Crash Invariants:**
     - **Given** `allowSelfEncryption === false`, **When** ciphertext character equals crib character ($c_i = p_i$), **Then** `hasContradiction === true` is asserted.
     - **Given** `allowSelfEncryption === true`, **When** self-encryption occurs, **Then** key value $0$ is yielded without contradiction.
  4. **Fluent API & Offset Lookups:**
     - **Given** a `CribDraggingEngine`, **When** calling `.atOffset(j, crib)`, **Then** it returns the window result at offset $j$, or `undefined` for out-of-bounds offsets.
  5. **Native Iterable Ergonomics:**
     - **Given** a `CribDraggingEngine`, **When** iterating via `for (const win of engine.iterate(crib))`, **Then** it yields `CribDragWindowResult` objects sequentially.
  6. **Safe Ring Modulo Invariant:**
     - **Given** modular difference calculations, **When** negative results arise, **Then** values wrap safely into Ring $\mathbb{Z}/22\mathbb{Z}$ via $\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$ and elements remain in $[0, m-1]$.
  7. **Deep Immutability:**
     - **Given** returned implied key arrays, **When** inspection or mutation is attempted, **Then** arrays are deeply frozen with `Object.freeze()`.
  8. **Diagnostic Inspection:**
     - **Given** a `CribDraggingEngine`, **When** calling `.toString()` or `.toDebugTable(crib)`, **Then** it produces aligned visual comparison and summary tables.
- **Verification:** Execute `bun test geometry/src/ciphers/crib-dragging/crib-dragging-engine/crib-dragging-engine.test.ts`. Assert runner fails with code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/ciphers/crib-dragging/crib-dragging-engine/crib-dragging-engine.types.ts`
  - `geometry/src/ciphers/crib-dragging/crib-dragging-engine/crib-dragging-engine.ts`
  - `geometry/src/ciphers/crib-dragging/crib-dragging-engine/index.ts`
- **Action Requirements:**
  1. **Types (`crib-dragging-engine.types.ts`):**
     - Formalize `CipherModel`, `CribDragOptions`, `CribDragWindowResult`, and `CribDraggingEngineInterface`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation (`crib-dragging-engine.ts`):**
     - Implement `CribDraggingEngine` class shell and `dragCrib` factory function.
     - Satisfy the **Documentation Law**: Add comprehensive TSDoc comments on EVERY method and property explaining the mathematical algorithm, complexity, parameter/return guarantees, and runnable `@example` blocks.
     - Stub methods with throwing typed errors or stubs containing `// IMPLEMENTER INSTRUCTIONS:`.
  3. **Barrel Export (`index.ts`):**
     - Re-export all types, engine class, and factory function.
  4. **Compile-Time Proof Gate:**
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/ciphers/crib-dragging/crib-dragging-engine/crib-dragging-engine.ts`
- **Action Requirements:**
  1. Ingest frozen type signatures and implement all method bodies:
     - Sliding window offset iteration $[0, L - k]$.
     - Ring $\mathbb{Z}/m\mathbb{Z}$ key arithmetic for additive, Beaufort, and variant Beaufort models.
     - Contradiction evaluation (crash detection and range validity).
     - Deep freezing with `Object.freeze()`.
     - Diagnostic formatting (`toString()`, `toDebugTable()`, `toJSON()`).
  2. Strict preservation of frozen signatures established by the Curry-Howard architect.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. Run `bun test geometry/src/ciphers/crib-dragging/crib-dragging-engine/crib-dragging-engine.test.ts` (Assert 100% green).
  2. Run `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero instances of `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun test geometry/src/ciphers/crib-dragging/crib-dragging-engine/crib-dragging-engine.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** All 8 BDD test scenarios pass green with zero failures and clean TypeScript compilation.
