# Issue 02: [Ticket 24] Red-Green Cycle: Strict Hebrew Differential Cryptanalysis Quad

## Parent
- Ticket: `../../ticket.md`
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-134)
- Task Reference: `GEOMETRIC_MATRIX_SDK_TRACKER.md` (Task 24.2)

---

## 1. Problem & Context (Why This Matters)
In Turing crib dragging and key recovery against ancient ciphers, cryptanalysts align suspected plaintext fragments against ciphertext to extract the underlying key vector. In modular alphabets, this requires calculating differential vectors: $\mathbf{k}_i = (\mathbf{w}_i - \mathbf{p}_i) \pmod{22}$.

Without a formal differential cryptanalysis quad:
- **Negative Modulo Bugs**: Naive JavaScript `%` operators yield negative integers (e.g. `-2 % 22 = -2`), causing array lookup failures and invalid key characters.
- **Unclassified Key Patterns**: Solvers cannot automatically distinguish random key noise from constant Caesar shifts or linear mechanical rotor progressions.
- **Missing Fluent Seam**: `CipherWord` lacks a direct `.diskCypherTo(target)` method for rapid crib dragging.

The `@geometry/matrix-sdk` requires a pure mathematical `HebrewDifferentialKey` component that extracts key vectors in Ring $\mathbb{Z}/22\mathbb{Z}$ and evaluates first-order delta regularity.

---

## 2. Outcome & User Value (Survives-Without-You)
A complete Function-as-a-Component (FaaC) quad (`hebrew-differential-key.types.ts`, `hebrew-differential-key.test.ts`, `hebrew-differential-key.ts`, `index.ts`) is delivered at `src/ciphers/differential/hebrew-differential-key/`.

It delivers:
1. **Safe Ring Modulo Differential Key Extraction**: `extractDifferentialKey(ciphertext, crib)` computing $\mathbf{k}_i = ((\mathbf{w}_i - \mathbf{p}_i) \pmod{22} + 22) \pmod{22}$.
2. **First-Order Delta Analysis**: Computes discrete derivatives $\Delta_i = (\mathbf{k}_{i+1} - \mathbf{k}_i) \pmod{22}$.
3. **Regularity Classification**: Automatically detects constant shifts (`isConstant: true`) and linear rotor progressions (`isLinearProgression: true`).
4. **DevEx Inspection Diagnostics**: Rich `.toString()` and `.toJSON()` methods on `DifferentialKeyResult`.
5. **Rigorous Documentation**: Comprehensive TSDoc on every method satisfying the SDK Documentation Law with runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `hebrew-differential-key.test.ts` asserting 7 BDD scenarios: constant Caesar shifts, negative modulo wrap in Ring $\mathbb{Z}/22\mathbb{Z}$, linear rotor progression detection, irregular key classification, vector dimension mismatches, `CipherWord` object input support, and DevEx diagnostics.
   - Verifies tests fail predictably (RED) with exit code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Ingests Phase 1 tests as mathematical theorems.
   - Authors `hebrew-differential-key.types.ts` defining `DifferentialKeyResult`, `ExtractDifferentialKeyFn`, and `VectorDimensionMismatchError` using `Schema.TaggedError`.
   - Authors compiling function skeletons in `hebrew-differential-key.ts` with comprehensive TSDoc comments and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements safe Ring $\mathbb{Z}/22\mathbb{Z}$ differential vector math, delta step classification, and defensive freezing in `hebrew-differential-key.ts`.
   - Authors public barrel in `index.ts`.
   - Drives all Phase 1 BDD tests to 100% GREEN without altering frozen signatures.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun x tsc`, `bun test`, and zero-defect static checks.
   - Verifies completion command passes cleanly.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] `extractDifferentialKey` computes exact modular differences in Ring $\mathbb{Z}/22\mathbb{Z}$.
- [ ] Negative differences wrap safely into positive residues ($0 \le k_i < 22$).
- [ ] Mismatched vector lengths throw typed `VectorDimensionMismatchError`.
- [ ] Linear progressions ($\Delta_0 = \Delta_1 = \dots = \delta$) set `isLinearProgression: true` and `stepDelta: delta`.
- [ ] Identical keys set `isConstant: true` and `constantShift: key`.
- [ ] Accepts both raw number arrays and `CipherWord` instances.
- [ ] Every function decorated with exhaustive TSDoc comments adhering to the SDK Documentation Law.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test src/ciphers/differential/hebrew-differential-key/hebrew-differential-key.test.ts` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: `tb-01-differential-cryptanalysis`
*Path: `issues/02-differential-cryptanalysis/tb-01-differential-cryptanalysis/`*
- **Tri-Artifact Suite**:
  - `plan.md`: Stage execution plan specifying tasks, subagents, and verification commands.
  - `context.md`: Pre-compiled zero-discovery context with complete types and SDK architecture.
  - `ci.md`: Deterministic automated step gates.
