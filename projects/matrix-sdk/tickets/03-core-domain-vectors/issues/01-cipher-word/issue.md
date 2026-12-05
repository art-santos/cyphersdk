# Issue 01: [Core Domain Vectors] Red-Green Cycle: `CipherWord` 1D Numerical Vector Quad

## Parent
- Ticket: `../../ticket.md`
- Tracker Task: `GEOMETRIC_MATRIX_SDK_TRACKER.md` Task 3.1
- Spine Reference: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` TB-07

---

## 1. Problem & Context (Why This Matters)
Cryptographic operations in `@geometry/matrix-sdk` operate on discrete numerical character values (e.g. ordinals 1..22 or residues mod 22) rather than raw strings. Primitive JavaScript arrays (`number[]`) lack invariant guarantees: elements can be mutated in-place, out-of-bounds indices yield `undefined` without negative index support, and modular arithmetic requires repetitive boilerplate.

The SDK requires a dedicated, deeply immutable domain entity `CipherWord` that encapsulates a 1D numerical character vector with fluent chaining, Ring $\mathbb{Z}/22\mathbb{Z}$ safe modulo shifts, native iterability, and diagnostic formatting.

---

## 2. Outcome & User Value (Survives-Without-You)
A pure Function-as-a-Component quad (`cipher-word.types.ts`, `cipher-word.test.ts`, `cipher-word.ts`, `index.ts`) is created under `geometry/src/core/cipher-word/`.

It delivers `CipherWord`, an immutable 1D numerical vector entity with:
1. **Flexible Construction:** Accepts `readonly number[]` or static factory `CipherWord.from()`.
2. **Deep Immutability:** Internal `.values` is frozen via `Object.freeze()`.
3. **Fluent Chaining:** Methods (`shift`, `reverse`, `slice`, `map`) return fresh immutable instances.
4. **Safe Modulo Arithmetic:** Ring $\mathbb{Z}/22\mathbb{Z}$ calculation: `((n % 22) + 22) % 22`.
5. **Native Iterable Ergonomics:** Implements `Iterable<number>` supporting `for...of` and array spread syntax `[...word]`.
6. **The Documentation Law:** Comprehensive TSDoc on every method and property with mathematical formulas and runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `cipher-word.test.ts` covering 8 developer scenarios: construction, immutability, safe element access (`at`), modular shift with Ring $\mathbb{Z}/22\mathbb{Z}$, transformations (`reverse`, `slice`, `map`), equality checks, iterable ergonomics, and diagnostic formatting (`toString`, `toJSON`).
   - Verifies tests fail predictably (RED) with code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Formalizes `CipherWordInterface` in `cipher-word.types.ts` with strict `readonly`. Zero `: any`, zero `@ts-ignore`.
   - Authors compiling class skeleton in `cipher-word.ts` with comprehensive TSDoc and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements all method bodies in `cipher-word.ts` using defensive copying and `Object.freeze()`.
   - Drives all Phase 1 BDD tests to 100% GREEN without altering frozen signatures.
   - Authors barrel export in `index.ts`.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun test`, `bun x tsc`, and zero-defect static checks.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] `CipherWord` encapsulates immutable numerical array; mutations post-instantiation have zero effect.
- [ ] `at(index)` supports positive and negative indices; out-of-bounds returns `undefined`.
- [ ] `shift(delta, modulus)` implements safe modulo `((val + delta) % modulus + modulus) % modulus`.
- [ ] `CipherWord` implements `Iterable<number>` supporting `for...of` and `[...word]`.
- [ ] `reverse()`, `slice()`, `map()` return fresh `CipherWord` instances.
- [ ] `equals(other)` evaluates structural value equality.
- [ ] Every method contains comprehensive TSDoc comments with `@example` blocks.
- [ ] `bun test geometry/src/core/cipher-word/cipher-word.test.ts` exits with code `0`.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: `tb-01-cipher-word`
*Path: `issues/01-cipher-word/tb-01-cipher-word/`*
- **Tri-Artifact Suite:**
  - `plan.md`: Stage execution plan specifying tasks, subagents, and verification commands.
  - `context.md`: Pre-compiled zero-discovery context with vector contracts.
  - `ci.md`: Deterministic automated step gates.
