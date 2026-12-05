# Issue 02: [Morphological Engine] Red-Green Cycle: `padWordToTargetLength` Component Quad

## Parent
- Ticket: `../../ticket.md`
- Tracker Task: `GEOMETRIC_MATRIX_SDK_TRACKER.md` Task 4.2
- Spine Reference: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` TB-13

---

## 1. Problem & Context (Why This Matters)
In magic square seals ($n \times n$) and polygraphic matrix blocks, word vectors must strictly match the dimension $n$ of the grid (e.g. $n=3, 4, 5$).

Inserting arbitrary null filler characters (such as `X` or non-linguistic placeholder tokens) corrupts the lexical integrity and gematria totals of the text. In historical cryptographic traditions, scribes satisfied dimensional constraints by choosing legitimate morphological plene (*Ktiv Male*) or defective (*Ktiv Kaser*) spelling variants of exact length $n$. The `@geometry/matrix-sdk` requires `padWordToTargetLength` to enable natural geometric embedding.

---

## 2. Outcome & User Value (Survives-Without-You)
A pure Function-as-a-Component quad (`target-length-seal-padder.types.ts`, `target-length-seal-padder.test.ts`, `target-length-seal-padder.ts`, `index.ts`) is created under `geometry/src/linguistics/target-length-seal-padder/`.

It delivers `padWordToTargetLength`, a geometric seal embedding function with:
1. **Dimension Enforcement:** Guarantees every returned candidate satisfies $|v| = n$.
2. **Morphological Expansion/Contraction:** Leverages legitimate matres lectionis variations ($C_n(w) = \{ v \in V \mid |v| = n \}$).
3. **Empty Set Defense:** Returns `[]` when no valid historical variant matches dimension $n$.
4. **Ring Arithmetic Integrity:** Hebrew character matrix indices adhere to Ring $\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`.
5. **The Documentation Law:** Exhaustive TSDoc annotations detailing mathematical seal constraints and runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `target-length-seal-padder.test.ts` covering 6 scenarios: expansion to larger dimension, contraction to smaller dimension, identity match, impossible dimension handling, deduplication/immutability, and safe modulo ring arithmetic.
   - Verifies tests fail predictably (RED) with code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Formalizes `TargetPadderOptions` and `PadWordToTargetLengthFn` in `target-length-seal-padder.types.ts` with strict `readonly`. Zero `: any`, zero `@ts-ignore`.
   - Authors compiling function skeleton in `target-length-seal-padder.ts` with comprehensive TSDoc and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements length filtering over `generateSpellingVariants` with `Object.freeze()`.
   - Drives all Phase 1 BDD tests to 100% GREEN without altering frozen signatures.
   - Authors barrel export in `index.ts`.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun test`, `bun x tsc`, and zero-defect static checks.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] Every candidate string in the returned array satisfies `str.length === targetLength`.
- [ ] Correctly expands defective words to target length via mater lectionis insertion.
- [ ] Correctly contracts plene words to target length via mater lectionis omission.
- [ ] Returns empty array if no morphological variant matches target length.
- [ ] Returned array is deeply frozen.
- [ ] Every method contains comprehensive TSDoc comments with `@example` blocks.
- [ ] `bun test geometry/src/linguistics/target-length-seal-padder/target-length-seal-padder.test.ts` exits with code `0`.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: `tb-01-target-length-seal-padder`
*Path: `issues/02-target-length-seal-padder/tb-01-target-length-seal-padder/`*
- **Tri-Artifact Suite:**
  - `plan.md`: Stage execution plan specifying tasks, subagents, and verification commands.
  - `context.md`: Pre-compiled zero-discovery context with mathematical seal formulas.
  - `ci.md`: Deterministic automated step gates.
