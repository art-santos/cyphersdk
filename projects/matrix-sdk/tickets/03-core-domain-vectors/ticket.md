# TICKET-03: Core Domain Vectors & Multi-Alphabet Translation

## Epic & Target Package
- **Epic:** Phase 3 — Core Mathematical Domain Entities & Multi-Alphabet Translation
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Tracker:** `GEOMETRIC_MATRIX_SDK_TRACKER.md` (Phase 3, Tasks 3.1 - 3.5)
- **Spine Reference:** `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-07 to TB-11)

## Bounded Scope & Objectives
Construct the core immutable mathematical domain models representing numerical word vectors (`CipherWord`), 2D batches of words (`WordGroup`), and orthographic/multi-lingual phrase representations (`Phrase`). In addition, provide the canonical factory `newPhrase` and facade barrel export.

### Key Deliverables:
1. **`CipherWord` Quad (`src/core/cipher-word/`):** Immutable 1D numerical vector wrapping `values: readonly number[]` with length, equality, slicing, and ring $\mathbb{Z}/22\mathbb{Z}$ or $\mathbb{Z}/m\mathbb{Z}$ operations.
2. **`WordGroup` Quad (`src/core/word-group/`):** 2D collection wrapping `words: readonly (readonly number[])[]`, supporting batch transformations, rectangular conversions, and matrix extractions.
3. **`Phrase` Quad (`src/core/phrase/`):** Dual-layer text and numerical representation. Implements `translateTo('greek')` (direct isopsephy mapping $\alpha=1, \iota=10, \rho=100$) and `convertToHebrew()` (Semetic direction matrix reversal $[1, 2] \to [2, 1]$ and Hebrew letter substitution).
4. **`newPhrase` Factory Quad (`src/core/new-phrase-factory/`):** Lexer and parser converting raw Hebrew, Greek, or Latin strings into 2D word vectors with clean whitespace tokenization and ordinal mapping.
5. **Core Facade Barrel (`src/core/index.ts`):** Unified export surface for all core domain primitives.

## Target File Paths & Component Structure (FaaC Quads)
- `geometry/src/core/cipher-word/`:
  - `cipher-word.types.ts`, `cipher-word.test.ts`, `cipher-word.ts`, `index.ts`
- `geometry/src/core/word-group/`:
  - `word-group.types.ts`, `word-group.test.ts`, `word-group.ts`, `index.ts`
- `geometry/src/core/phrase/`:
  - `phrase.types.ts`, `phrase.test.ts`, `phrase.ts`, `index.ts`
- `geometry/src/core/new-phrase-factory/`:
  - `new-phrase-factory.types.ts`, `new-phrase-factory.test.ts`, `new-phrase-factory.ts`, `index.ts`
- `geometry/src/core/index.ts`

## Acceptance Criteria
- [ ] `CipherWord` encapsulates immutable numerical array, validates non-empty elements, and exposes length and indexing.
- [ ] `WordGroup` encapsulates 2D word arrays, enforces non-empty rows, and supports row/col access.
- [ ] `Phrase.translateTo('greek')` maps numerical matrices to standard Greek uncials/isopsephy strings.
- [ ] `Phrase.convertToHebrew()` reverses character order (Cartesian left-to-right to Hebrew right-to-left) and maps ordinals to Hebrew characters.
- [ ] `newPhrase(text)` cleanly parses multi-word strings into 2D numerical vectors.
- [ ] `geometry/src/core/index.ts` re-exports all types and classes cleanly.
- [ ] 100% unit test coverage across all 5 quads.

## Reviewing Skills
- `clean-architecture` (Entities layer: domain entities with zero outer framework dependencies)
- `effect-best-practices` (Immutable data modeling, Effect error reporting)
- `writing-for-agents` (Structured step boundaries and self-contained execution context)
