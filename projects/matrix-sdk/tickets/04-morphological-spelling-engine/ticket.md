# TICKET-04: Hebrew Morphological Spelling Variant Engine (Ktiv Male / Kaser)

## Epic & Target Package
- **Epic:** Phase 4 — Hebrew Morphological & Paleographic Spelling Expansion Engine
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Tracker:** `GEOMETRIC_MATRIX_SDK_TRACKER.md` (Phase 4, Tasks 4.1 - 4.4)
- **Spine Reference:** `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-12 to TB-15)

## Bounded Scope & Objectives
Author the historical Hebrew morphological variant expansion engine. In ancient epigraphy and biblical scribal traditions, Hebrew orthography fluctuates between plene (*Ktiv Male*, with matres lectionis ו/י) and defective (*Ktiv Kaser*, omitting vowel letters), as well as scribal substitutions (*Qeri-Ketiv*).

In `@geometry/matrix-sdk`, this engine solves a crucial cryptographic constraint: **fitting words into strict square seal dimensions $n \times n$ without fabricating arbitrary null padding**. By generating legitimate morphological variants of exact target length $n$, the system enables natural geometric embedding.

### Key Deliverables:
1. **`spelling-variant-expansion` Quad (`src/linguistics/spelling-variant-expansion/`):** Combinatorial generator of plene and defective forms based on known mater lectionis insertion/deletion rules.
2. **`target-length-seal-padder` Quad (`src/linguistics/target-length-seal-padder/`):** Filters and optimizes variants to match an exact target length $n$, returning valid candidate word forms for seal grids.
3. **`qeri-ketiv-branching` Quad (`src/linguistics/qeri-ketiv-branching/`):** Evaluates traditional scribal Ketiv (written) vs Qeri (read) substitutions across a phrase, branching possible reading trees.
4. **Morphology Facade Barrel (`src/linguistics/index.ts`):** Unified export surface for all linguistic morphology primitives.

## Target File Paths & Component Structure (FaaC Quads)
- `geometry/src/linguistics/spelling-variant-expansion/`:
  - `spelling-variant-expansion.types.ts`, `spelling-variant-expansion.test.ts`, `spelling-variant-expansion.ts`, `index.ts`
- `geometry/src/linguistics/target-length-seal-padder/`:
  - `target-length-seal-padder.types.ts`, `target-length-seal-padder.test.ts`, `target-length-seal-padder.ts`, `index.ts`
- `geometry/src/linguistics/qeri-ketiv-branching/`:
  - `qeri-ketiv-branching.types.ts`, `qeri-ketiv-branching.test.ts`, `qeri-ketiv-branching.ts`, `index.ts`
- `geometry/src/linguistics/index.ts`

## Acceptance Criteria
- [ ] `generateSpellingVariants` correctly produces both defective (Kaser) and plene (Male) variations (e.g. דוד <-> דויד, קדש <-> קדוש).
- [ ] `padWordToTargetLength` returns all variants matching exact character length $n$. If no natural morphological variant matches, returns typed error or empty list.
- [x] `evaluateQeriKetiv` expands phrases into alternative candidate phrases branching on known scribal textual variants.
- [ ] Facade barrel `src/linguistics/index.ts` re-exports all modules and types cleanly.
- [ ] 100% unit test coverage across all components with strict types.

## Reviewing Skills
- `clean-architecture` (Domain services and business rules for paleographic linguistics)
- `effect-best-practices` (Functional options, typed collections, immutability)
- `writing-for-agents` (Structured step boundaries and self-contained execution context)
