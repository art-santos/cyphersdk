# TICKET-05: Matrix Optics, Toroidal Topology & Dihedral D4 Actions

## Epic & Target Package
- **Epic:** Phase 5 — Spatial Matrix Topology, Toroidal Ray-Tracing & Dihedral $D_4$ Group Actions
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Tracker:** `GEOMETRIC_MATRIX_SDK_TRACKER.md` (Phase 5, Tasks 5.1 - 5.5)
- **Spine Reference:** `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-16 to TB-20)

## Bounded Scope & Objectives
Implement functional matrix optics and spatial coordinate topology for matrix ciphers. Ancient and geometric ciphers inspect matrices along discrete optical paths: initial acrostics (Rashei Tevot), terminal telestics (Sofei Tevot), and medial kernels (Toch Tevot).

Furthermore, square cipher matrices possess natural planar symmetries isomorphic to the Dihedral Group $D_4$ of order 8 (rotations $\{0^\circ, 90^\circ, 180^\circ, 270^\circ\}$ and reflections across horizontal, vertical, main diagonal, and anti-diagonal axes). In addition, when rays exit matrix borders, toroidal topology wraps indices cyclically $((r \pmod n + n) \pmod n, (c \pmod n + n) \pmod n)$.

### Key Deliverables:
1. **`isolate-first-letter` Quad (`src/core/optics/isolate-first-letter/`):** Acrostic projection extracting the initial element (index 0) of every row vector.
2. **`isolate-last-letter` Quad (`src/core/optics/isolate-last-letter/`):** Telestic projection extracting the terminal element ($L_i - 1$) across ragged or rectangular rows.
3. **`isolate-center-letter` Quad (`src/core/optics/isolate-center-letter/`):** Medial projection extracting the center element ($\lfloor L_i / 2 \rfloor$) per row.
4. **`transform-isolated-word` Quad (`src/core/optics/transform-isolated-word/`):** Functional optic lens/updater applying a transformation to an isolated word at a specific row index without mutating other rows.
5. **`toroidal-matrix-geometry` Quad (`src/core/optics/toroidal-matrix-geometry/`):** Toroidal coordinate wrap-around and the 8 group actions of the Dihedral Group $D_4$ (`rotate90`, `rotate180`, `rotate270`, `reflectHorizontal`, `reflectVertical`, `reflectDiagonal`, `reflectAntiDiagonal`).

## Target File Paths & Component Structure (FaaC Quads)
- `geometry/src/core/optics/isolate-first-letter/`:
  - `isolate-first-letter.types.ts`, `isolate-first-letter.test.ts`, `isolate-first-letter.ts`, `index.ts`
- `geometry/src/core/optics/isolate-last-letter/`:
  - `isolate-last-letter.types.ts`, `isolate-last-letter.test.ts`, `isolate-last-letter.ts`, `index.ts`
- `geometry/src/core/optics/isolate-center-letter/`:
  - `isolate-center-letter.types.ts`, `isolate-center-letter.test.ts`, `isolate-center-letter.ts`, `index.ts`
- `geometry/src/core/optics/transform-isolated-word/`:
  - `transform-isolated-word.types.ts`, `transform-isolated-word.test.ts`, `transform-isolated-word.ts`, `index.ts`
- `geometry/src/core/optics/toroidal-matrix-geometry/`:
  - `toroidal-matrix-geometry.types.ts`, `toroidal-matrix-geometry.test.ts`, `toroidal-matrix-geometry.ts`, `index.ts`
- `geometry/src/core/optics/index.ts`

## Acceptance Criteria
- [ ] `isolateFirstLetter` extracts column 0 across all word vectors safely.
- [ ] `isolateLastLetter` extracts terminal element across variable-length rows safely.
- [ ] `isolateCenterLetter` extracts $\lfloor L_r / 2 \rfloor$ per row.
- [ ] `transformIsolatedWord` updates a targeted row via pure functional lenses without mutating the input matrix.
- [ ] Toroidal coordinate mapping wraps arbitrary positive or negative indices:
  $((r \pmod n + n) \pmod n, (c \pmod n + n) \pmod n)$.
- [ ] Dihedral group actions satisfy $D_4$ group axioms:
  - $\text{rotate90}^4 = I$
  - $\text{reflectHorizontal}^2 = I$
  - $\text{reflectHorizontal} \circ \text{rotate90} = \text{rotate270} \circ \text{reflectHorizontal}$.
- [ ] 100% unit test coverage with strict types and zero mutations.

## Reviewing Skills
- `clean-architecture` (Pure domain operations, functional optics, and mathematical group actions)
- `effect-best-practices` (Immutability, `effect/Array` functional lenses)
- `writing-for-agents` (Structured step boundaries and self-contained execution context)
