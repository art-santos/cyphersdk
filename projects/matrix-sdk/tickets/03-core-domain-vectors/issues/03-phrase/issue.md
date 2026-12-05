# Issue 03: [Core Domain Vectors] Red-Green Cycle: `Phrase` Multi-Alphabet Translation Quad

## Parent
- Ticket: `../../ticket.md`
- Tracker Task: `GEOMETRIC_MATRIX_SDK_TRACKER.md` Task 3.3
- Spine Reference: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` TB-09

---

## 1. Problem & Context (Why This Matters)
In historical cryptanalysis, passages must be manipulated simultaneously as textual scripts and numerical matrices across differing orthographic writing traditions. Crucially, Semitic languages (Hebrew) are written right-to-left, whereas Hellenistic and Latin scripts are written left-to-right.

Without a unifying domain entity, matrix indices directly conflict with orthographic reading orders: an index row `[1, 2]` represents `"בא"` in Hebrew (first letter Alef on right, second letter Bet on left) but `"ΑΒ"` in Greek. The `@geometry/matrix-sdk` requires a core `Phrase` domain entity that encapsulates dual text-matrix representations and orchestrates directional transliterations.

---

## 2. Outcome & User Value (Survives-Without-You)
A pure Function-as-a-Component quad (`phrase.types.ts`, `phrase.test.ts`, `phrase.ts`, `index.ts`) is created under `geometry/src/core/phrase/`.

It delivers `Phrase`, a multi-alphabet domain entity with:
1. **Dual Representation:** Synchronizes normalized text with an immutable 2D numerical matrix.
2. **Directional Transliteration:**
   - `translateTo('greek')`: Maps numbers directly to Greek isopsephy uncials using Cartesian left-to-right order.
   - `convertToHebrew()`: Inverts row character order ($[1, 2] \to [2, 1]$) and maps ordinals to Hebrew characters.
3. **Batch Interoperability:** Converts effortlessly to `WordGroup` (`toWordGroup()`) and yields `CipherWord` instances in `for...of` loops.
4. **Ring Modulo Arithmetic:** Matrix mapping enforces Ring $\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`.
5. **The Documentation Law:** Exhaustive TSDoc annotations on every method and property with mathematical formulas and runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `phrase.test.ts` covering 8 scenarios: construction overloads, directional Hebrew conversion ($[1, 2] \to [2, 1]$), direct Greek translation, deep immutability, `WordGroup` conversions, Ring $\mathbb{Z}/22\mathbb{Z}$ mapping, iterable ergonomics, and diagnostic formatting.
   - Verifies tests fail predictably (RED) with code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Formalizes `AlphabetTarget` and `PhraseInterface` in `phrase.types.ts` with strict `readonly`. Zero `: any`, zero `@ts-ignore`.
   - Authors compiling class skeleton in `phrase.ts` with comprehensive TSDoc and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements all method bodies in `phrase.ts` with directional order handling and `Object.freeze()`.
   - Drives all Phase 1 BDD tests to 100% GREEN without altering frozen signatures.
   - Authors barrel export in `index.ts`.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun test`, `bun x tsc`, and zero-defect static checks.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] `Phrase` constructor accepts string and 2D matrix, enforcing deep immutability.
- [ ] `convertToHebrew()` reverses character order within each word to reflect Semitic reading direction.
- [ ] `translateTo('greek')` preserves Cartesian left-to-right order and maps to Greek uncials.
- [ ] `toWordGroup()` returns a valid `WordGroup` with matching dimensions.
- [ ] `Phrase` implements `Iterable<CipherWord>` supporting `for...of` and `[...phrase]`.
- [ ] Every method contains comprehensive TSDoc comments with `@example` blocks.
- [ ] `bun test geometry/src/core/phrase/phrase.test.ts` exits with code `0`.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: `tb-01-phrase`
*Path: `issues/03-phrase/tb-01-phrase/`*
- **Tri-Artifact Suite:**
  - `plan.md`: Stage execution plan specifying tasks, subagents, and verification commands.
  - `context.md`: Pre-compiled zero-discovery context with phrase contracts and directional formulas.
  - `ci.md`: Deterministic automated step gates.
