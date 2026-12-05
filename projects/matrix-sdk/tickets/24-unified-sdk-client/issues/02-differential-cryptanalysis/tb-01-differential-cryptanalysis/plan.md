# Stage Execution Plan: TB-134 Strict Hebrew Differential Cryptanalysis Quad

- **Parent Cycle Issue**: `../issue.md`
- **Target Workspace**: `@geometry/matrix-sdk` (`src/ciphers/differential/hebrew-differential-key/`)
- **Target Package**: `@geometry/matrix-sdk`
- **Assigned Skill Triad**: `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the `HebrewDifferentialKey` Function-as-a-Component (FaaC) quad inside `src/ciphers/differential/hebrew-differential-key/`. This component implements differential key vector extraction $\mathbf{k} = (\mathbf{w} - \mathbf{p}) \pmod{22}$ between ciphertext and plaintext crib vectors in the 22-letter Hebrew alphabet Ring $\mathbb{Z}/22\mathbb{Z}$, detecting constant Caesar shifts and linear rotor progressions.

Boundaries:
- Pure mathematical vector difference with safe ring modulo arithmetic.
- Analyzes discrete first derivatives ($\Delta_i$) to classify key regularity.
- Wires `CipherWord.diskCypherTo(target)` method.
- Fulfills the SDK Documentation Law with complete mathematical formulas and runnable `@example` blocks.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery context with contracts and DevEx specs).
2. `src/ciphers/differential/hebrew-differential-key/hebrew-differential-key.types.ts` (Frozen types).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent**: Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill**: `/bdd-specification`
- **Target File**: `src/ciphers/differential/hebrew-differential-key/hebrew-differential-key.test.ts`
- **Action Requirements**:
  Author an adversarial, outside-in test suite asserting differential key extraction across 7 distinct BDD scenarios:
  1. **Constant Key Caesar Shift Scenario**:
     - Given ciphertext `[5, 6, 7, 8]` and plaintext `[2, 3, 4, 5]`.
     - When calling `extractDifferentialKey(ciphertext, plaintext)`.
     - Then `keyVector === [3, 3, 3, 3]`, `isConstant === true`, `constantShift === 3`, and `isLinearProgression === true` with `stepDelta === 0`.
  2. **Negative Modulo Wrap in Ring Z/22Z Scenario**:
     - Given ciphertext letter 0 (Alef) and plaintext letter 2 (Gimel).
     - When computing $(0 - 2) \pmod{22}$.
     - Then result is strictly positive `20` (not `-2`), respecting Ring $\mathbb{Z}/22\mathbb{Z}$.
  3. **Linear Rotor Progression Scenario**:
     - Given key sequence `[1, 3, 5, 7, 9]` (stepping delta $\delta = 2$).
     - When computing differential key.
     - Then `isConstant === false`, `isLinearProgression === true`, and `stepDelta === 2`.
  4. **Non-Linear Irregular Key Scenario**:
     - Given key sequence `[1, 5, 2, 8]`.
     - When computing differential key.
     - Then `isConstant === false` and `isLinearProgression === false`.
  5. **Vector Dimension Mismatch Scenario**:
     - Given vectors of unequal lengths (e.g. length 3 vs length 4).
     - When calling `extractDifferentialKey`.
     - Then it throws `VectorDimensionMismatchError`.
  6. **CipherWord Object Input Support Scenario**:
     - Given `CipherWord` instances passed instead of raw arrays.
     - When extracting differential key.
     - Then it reads `.values` cleanly and computes identical results.
  7. **DevEx Inspection Diagnostics Scenario**:
     - Given `DifferentialKeyResult`.
     - When calling `.toString()` and `.toJSON()`.
     - Then clean diagnostic summaries and serializable objects are produced.
- **Verification**: Execute `bun test src/ciphers/differential/hebrew-differential-key/hebrew-differential-key.test.ts`. Assert runner fails with exit code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent**: Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill**: `/curry-howard`
- **Target Files**:
  - `src/ciphers/differential/hebrew-differential-key/hebrew-differential-key.types.ts`
  - `src/ciphers/differential/hebrew-differential-key/hebrew-differential-key.ts`
  - `src/ciphers/differential/hebrew-differential-key/index.ts`
- **Action Requirements**:
  1. **Types (`hebrew-differential-key.types.ts`)**:
     - Formalize `VectorDimensionMismatchError` using `Schema.TaggedError`.
     - Define `DifferentialKeyResult` and `ExtractDifferentialKeyFn`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation Law (`hebrew-differential-key.ts`)**:
     - Scaffold stubbed `extractDifferentialKey` function.
     - Decorate all functions with exhaustive TSDoc comments explaining differential vector math, complexity ($O(L)$), and runnable `@example` blocks.
     - Stub with throwing typed errors.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` detailing modulo Ring $\mathbb{Z}/22\mathbb{Z}$ arithmetic.
  3. **Barrel Export (`index.ts`)**:
     - Re-export function, types, and errors.
  4. **Compile-Time Proof Gate**:
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent**: Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill**: `/implement`
- **Target File**: `src/ciphers/differential/hebrew-differential-key/hebrew-differential-key.ts`
- **Action Requirements**:
  1. Ingest frozen signatures and implement differential logic:
     - Vector normalization (handles raw arrays or `CipherWord` objects).
     - Dimension equality check, throwing `VectorDimensionMismatchError` on mismatch.
     - Safe double-modulo difference calculation: `((w - p) % modulus + modulus) % modulus`.
     - Discrete delta vector calculation: $\Delta_i = ((k_{i+1} - k_i) \pmod m + m) \pmod m$.
     - Regularity classification: detect constant shifts and linear stepping progressions.
     - Defensive freezing with `Object.freeze()`.
  2. Strict preservation of frozen signatures established by Curry-Howard architect.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent**: Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills**: `/diagnosing-bugs`
- **Action Requirements**:
  1. `bun test src/ciphers/differential/hebrew-differential-key/hebrew-differential-key.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test src/ciphers/differential/hebrew-differential-key/hebrew-differential-key.test.ts`
- **Expected Exit Code**: `0`
- **Output Assertion**: Clean typecheck and all 7 BDD test scenarios pass green.
