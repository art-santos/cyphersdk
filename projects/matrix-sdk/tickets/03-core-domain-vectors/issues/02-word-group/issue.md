# Issue 02: [Core Domain Vectors] Red-Green Cycle: `WordGroup` 2D Matrix Quad

## Parent
- Ticket: `../../ticket.md`
- Tracker Task: `GEOMETRIC_MATRIX_SDK_TRACKER.md` Task 3.2
- Spine Reference: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` TB-08

---

## 1. Problem & Context (Why This Matters)
In matrix ciphers and linguistic cryptanalysis, words cannot be treated solely in isolation. A textual passage or versicle consists of multiple words that must be processed concurrently as 2D grids or tabular blocks (e.g. Polybius squares, Playfair matrices, Hill linear block ciphers, and Columnar transpositions).

Raw arrays of arrays (`number[][]`) or unstructured lists introduce critical deficiencies into the SDK:
- **No Invariant Protection:** Elements can be mutated in-place, violating the immutable mathematical model of the SDK.
- **Missing Batch Ergonomics:** Developers lack intuitive methods to map, filter, pad, or slice collections of words fluently.
- **Ragged vs. Rectangular Confusion:** Block ciphers require rectangular matrices ($M \in \mathcal{M}_{m \times n}$), whereas natural language phrases are inherently ragged. The SDK needs an entity that measures, validates, and standardizes these dimensions.
- **Poor Developer Experience:** Without dedicated collection classes, developers must repeatedly write boilerplate loops to convert words between 1D vectors and 2D matrices.

---

## 2. Outcome & User Value (Survives-Without-You)
A pure Function-as-a-Component quad (`word-group.types.ts`, `word-group.test.ts`, `word-group.ts`, `index.ts`) is implemented under `geometry/src/core/word-group/`.

It delivers `WordGroup`, an immutable, high-ergonomics 2D batch collection of word vectors with:
1. **Flexible Construction:** Accepts raw 2D numbers (`number[][]`), arrays of `CipherWord` instances, or static factory methods (`WordGroup.fromWords()`, `WordGroup.fromMatrix()`).
2. **Native Iterability:** Implements `Iterable<CipherWord>` allowing developers to use native `for...of` loops and array spread syntax `[...group]`.
3. **Fluent Transformation:** Chainable methods (`mapWords`, `filterWords`, `slice`, `padToRectangular`) returning new, immutable `WordGroup` instances.
4. **Dimensional Metrics:** Instant access to `.wordCount`, `.totalLetterCount`, `.dimensions` (`isRectangular`, `maxCol`, `minCol`).
5. **Rigorous Documentation:** Comprehensive TSDoc on every method and property fulfilling the SDK Documentation Law with mathematical explanations, complexity annotations, and runnable `@example` code.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `word-group.test.ts` covering all 9 developer scenarios: construction overloads, deep immutability, safe element access (`at`, `getWord`), iterable semantics, fluent transformations (`mapWords`, `filterWords`), dimensional analysis, rectangular padding, and diagnostic string formatting.
   - Verifies tests fail predictably (RED) with code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Ingests Phase 1 tests as mathematical theorems.
   - Authors `word-group.types.ts` defining `WordGroupInterface`, `WordGroupDimensions`, and `WordGroupInput` with strict `readonly` modifiers. Zero `: any`, zero `@ts-ignore`.
   - Authors compiling class skeleton in `word-group.ts` with comprehensive TSDoc comments and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements all method bodies in `word-group.ts` using deep freezing and defensive copying.
   - Drives all Phase 1 BDD tests to 100% GREEN without altering frozen signatures.
   - Authors public barrel in `index.ts`.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun test`, `bun x tsc`, and zero-defect static checks.
   - Commits atomically: `feat(sdk-core): complete tb-01-word-group [CI PASSED]`.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] `WordGroup` constructor accepts both `readonly (readonly number[])[]` and `readonly CipherWord[]`.
- [ ] Static factories `WordGroup.fromWords()` and `WordGroup.fromMatrix()` work identically.
- [ ] `WordGroup` implements `Iterable<CipherWord>` supporting `for (const word of group)` and `[...group]`.
- [ ] Deep immutability enforced: modifying the input array post-instantiation has zero effect.
- [ ] `at(index)` supports positive and negative indices (e.g. `-1` returns the last word); out-of-bounds returns `undefined`.
- [ ] `mapWords()` and `filterWords()` return fresh `WordGroup` instances without mutating the source.
- [ ] `toMatrix()` returns a frozen 2D numerical array; `toWords()` returns an array of `CipherWord`s; `flatten()` returns a 1D continuous array.
- [ ] `padToRectangular(padValue)` pads ragged rows to `maxCol`, ensuring `dimensions.isRectangular === true`.
- [ ] `toString()` outputs a clean DevEx diagnostic string (e.g. `WordGroup(2 words, 6 numbers)`).
- [ ] Every method contains comprehensive TSDoc comments with `@example` blocks.
- [ ] `bun test geometry/src/core/word-group/word-group.test.ts` exits with code `0` (100% green).
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: `tb-01-word-group`
*Path: `issues/02-word-group/tb-01-word-group/`*
- **Tri-Artifact Suite:**
  - `plan.md`: Stage execution plan specifying tasks, subagents, and verification commands.
  - `context.md`: Pre-compiled zero-discovery context with complete types and SDK architecture.
  - `ci.md`: Deterministic automated step gates.
