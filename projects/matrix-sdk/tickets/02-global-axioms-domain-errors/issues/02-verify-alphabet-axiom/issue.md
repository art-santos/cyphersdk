# Issue 02: [Global Axioms] Red-Green Cycle: `verifyAlphabetAxiom` Component Quad

## Parent
- Ticket: `../../ticket.md`
- Tracker Task: `GEOMETRIC_MATRIX_SDK_TRACKER.md` Task 2.2
- Spine Reference: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` TB-05

---

## 1. Problem & Context (Why This Matters)
Cryptographic operations over historical alphabets (Hebrew $\mathbb{Z}/22\mathbb{Z}$, Greek isopsephy, Latin $\mathbb{Z}/26\mathbb{Z}$) require consistent lookup tables mapping integers to characters ($f: \mathcal{D} \to \Sigma$) and characters to integers ($f^{-1}: \Sigma \to \mathcal{D}$).

Without a formal alphabet verification axiom, corrupted symbol sets, missing indices, duplicate character collisions, or unmapped characters cause silent numerical corruption during modular transposition, substitution, and matrix encipherment. The `@geometry/matrix-sdk` requires a pure validation component `verifyAlphabetAxiom` that certifies table bijectivity, dense coverage, and valid modular ring orders.

---

## 2. Outcome & User Value (Survives-Without-You)
A pure Function-as-a-Component quad (`verify-alphabet-axiom.types.ts`, `verify-alphabet-axiom.test.ts`, `verify-alphabet-axiom.ts`, `index.ts`) is created under `geometry/src/domain/axioms/verify-alphabet-axiom/`.

It delivers `verifyAlphabetAxiom`, a mathematical invariant gate with:
1. **Mathematical Bijectivity Verification:** Enforces that lookup tables are injective and surjective over the specified modulus $m \ge 2$.
2. **Dense Domain Coverage:** Verifies every domain element in $\{0, \dots, m-1\}$ or $\{1, \dots, m\}$ possesses an associated non-empty string token.
3. **Typed Railway Error Handling:** Returns `Effect.Effect<AlphabetTable, InvalidModulusError | UnmappedNumberError>` rather than throwing JavaScript exceptions.
4. **Ring Arithmetic Support:** Integrates with Safe Hebrew Modulo Ring $\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`.
5. **The Documentation Law:** Exhaustive TSDoc annotations on every function and property with mathematical definitions and runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `verify-alphabet-axiom.test.ts` covering 6 scenarios: invalid modulus ($m < 2$), unmapped number gaps, duplicate token collisions, zero-indexed vs one-indexed checks, safe Hebrew modulo ring operations, and valid Hebrew 22-letter passes.
   - Verifies tests fail predictably (RED) with code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Formalizes `AlphabetTable`, `AlphabetVerificationOptions`, and `VerifyAlphabetAxiomFn` in `verify-alphabet-axiom.types.ts` with strict `readonly`. Zero `: any`, zero `@ts-ignore`.
   - Authors compiling function skeleton in `verify-alphabet-axiom.ts` with comprehensive TSDoc and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements pure functional alphabet validation returning `Effect.Effect<AlphabetTable, InvalidModulusError | UnmappedNumberError>`.
   - Drives all Phase 1 BDD tests to 100% GREEN without modifying frozen signatures.
   - Authors barrel export in `index.ts`.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun test`, `bun x tsc`, and zero-defect static checks.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] Valid canonical Hebrew 22-letter mapping passes with modulus 22.
- [ ] Mappings with duplicate symbols for distinct numbers fail validation with `UnmappedNumberError`.
- [ ] Mappings with missing indices in the domain fail validation with `UnmappedNumberError`.
- [ ] Modulus $< 2$ fails validation with `InvalidModulusError`.
- [ ] Every method contains comprehensive TSDoc comments with `@example` blocks.
- [ ] `bun test geometry/src/domain/axioms/verify-alphabet-axiom/verify-alphabet-axiom.test.ts` exits with code `0`.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: `tb-01-verify-alphabet-axiom`
*Path: `issues/02-verify-alphabet-axiom/tb-01-verify-alphabet-axiom/`*
- **Tri-Artifact Suite:**
  - `plan.md`: Stage execution plan specifying tasks, subagents, and verification commands.
  - `context.md`: Pre-compiled zero-discovery context with alphabet table contracts and types.
  - `ci.md`: Deterministic automated step gates.
