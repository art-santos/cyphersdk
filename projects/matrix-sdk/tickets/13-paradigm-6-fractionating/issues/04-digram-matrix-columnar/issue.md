# Issue 04: [Paradigm 6: Fractionating & Coordinate] Red-Green Cycle: `Digram Matrix Columnar Transposition Quad (ADFGVX)`

## Parent
- Ticket: `../../ticket.md`
- Linear Cycle Issue: [TB-63]
- Tracker Task: `GEOMETRIC_MATRIX_SDK_TRACKER.md` Phase 13
- Spine Reference: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` TB-63

---

## 1. Problem & Context (Why This Matters)
Cryptanalytic pipelines and historical deciphering workflows require a pure functional, deterministic implementation of Digram Matrix Columnar Transposition Quad (ADFGVX) (ADFGVX Cipher).

In historical cryptanalysis, naive manual implementations or ad-hoc array manipulations suffer from critical vulnerabilities:
- **Mutable State & Side Effects:** Mutations of input vectors break pipeline immutability and invalidate hypothesis branching trees.
- **Negative Modulo Corruption:** Standard JavaScript `%` operator retains negative numbers (e.g. `-1 % 22 === -1`), corrupting ring arithmetic unless canonical normalization `((n % 22) + 22) % 22` is rigorously applied.
- **Lack of Developer Ergonomics:** Absence of unified class abstractions, factory constructors, and diagnostic formatters forces upstream callers to author redundant boilerplate.
- **Missing Documentation:** Algorithms without exhaustive TSDoc explanation hinder understanding of complex mathematical mechanics.

This issue delivers a production-grade Function-as-a-Component (FaaC) quad under `src/ciphers/paradigm-6/digram-matrix-columnar-transposition/` satisfying strict mathematical contracts over Ring $\mathbb{Z}/22\mathbb{Z}$.

---

## 2. Outcome & User Value (Survives-Without-You)
A pure Function-as-a-Component quad (`digram-matrix-columnar-transposition.types.ts`, `digram-matrix-columnar-transposition.test.ts`, `digram-matrix-columnar-transposition.ts`, `index.ts`) is implemented under `src/ciphers/paradigm-6/digram-matrix-columnar-transposition/`.

It delivers `DigramMatrixColumnarTransposition`, an immutable, high-ergonomics cipher domain component with:
1. **Deterministic Transformations:** Exact mathematical compliance with $p_i \to (H_{r_i}, H_{c_i}) \to \text{ColumnarTransposition}(\text{Digrams}, \mathbf{k})$.
2. **Safe Ring Arithmetic:** Modulo $\mathbb{Z}/22\mathbb{Z}$ ring normalization guaranteed across all operations.
3. **Flexible Construction & DevEx Ergonomics:** Support for options records, fluent chaining, native iterable inspection, and string formatting.
4. **The Documentation Law:** Comprehensive TSDoc on every method and property detailing mathematical algorithms, complexity, and runnable `@example` blocks.
5. **Zero-Defect Quality:** Strict TypeScript typing with zero `: any` and zero type suppression.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `digram-matrix-columnar-transposition.test.ts` covering all 8 developer scenarios: construction, algebraic identity roundtrip, modulo normalization, deep immutability, edge cases, mathematical formulas, fluent chaining, and diagnostics.
   - Verifies tests fail predictably (RED) with exit code `1`. Never touches types or implementation logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Ingests Phase 1 tests as mathematical theorems.
   - Authors `digram-matrix-columnar-transposition.types.ts` defining `DigramMatrixColumnarConfig` and `DigramMatrixColumnarTranspositionInterface` with strict `readonly` modifiers. Zero `: any`, zero `@ts-ignore`.
   - Authors compiling class skeleton in `digram-matrix-columnar-transposition.ts` with comprehensive TSDoc comments and `// IMPLEMENTER INSTRUCTIONS:`.
   - Re-exports cleanly in `index.ts`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (**FROZEN SIGNATURES**).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements all method bodies in `digram-matrix-columnar-transposition.ts` using deep freezing and safe modulo arithmetic.
   - Drives all Phase 1 BDD tests to 100% GREEN without altering frozen signatures.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun test`, `bun x tsc`, and zero-defect static checks.
   - Verifies 100% green compilation and test pass.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] Encapsulates pure functional transformation adhering to: $p_i \to (H_{r_i}, H_{c_i}) \to \text{ColumnarTransposition}(\text{Digrams}, \mathbf{k})$.
- [ ] 6x6 (or 5x5) coordinate matrix with distinct header symbols (e.g. A,D,F,G,V,X). Plaintext fractionates into header digrams, packed into a columnar grid of width |k|, and read out in alphabetical key order.
- [ ] Handles boundary conditions, empty inputs, invalid parameter dimensions throwing appropriate domain errors.
- [ ] Safe Hebrew Ring $\mathbb{Z}/22\mathbb{Z}$ negative modulo reduction enforced: `((n % 22) + 22) % 22`.
- [ ] Roundtrip reversibility verified: `decrypt(encrypt(P)) === P`.
- [ ] Every method contains comprehensive TSDoc comments with LaTeX formulas, complexity, and runnable `@example` blocks satisfying the Documentation Law.
- [ ] Strict type safety: zero `: any`, zero `@ts-ignore`.
- [ ] `bun test src/ciphers/paradigm-6/digram-matrix-columnar-transposition/digram-matrix-columnar-transposition.test.ts` exits with code `0` (100% green).
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with code `0`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: `tb-01-digram-matrix-columnar`
*Path: `issues/04-digram-matrix-columnar/tb-01-digram-matrix-columnar/`*
- **Tri-Artifact Suite:**
  - `plan.md`: Stage execution plan specifying tasks, subagents, and verification commands.
  - `context.md`: Pre-compiled zero-discovery context with complete types, DevEx specs, and SDK architecture.
  - `ci.md`: Deterministic automated step gates.

---

## Out of Scope
- Integration into the high-level `cyphersdk` client facade (deferred to Phase 24).
- Automatic frequency profiling and crib dragging solver integration (handled in Phases 6 and 7).

---

## Sources
- `GEOMETRIC_MATRIX_SDK_TRACKER.md` Phase 13
- `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` TB-63
