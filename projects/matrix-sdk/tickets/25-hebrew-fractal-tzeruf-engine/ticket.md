# Ticket 25: Hebrew Fractal Matrix Deciphering & Sefer Tzeruf Word Discovery Engine

## Parent
- Epic: `@geometry/matrix-sdk: Geometric Matrix SDK Master Epic`
- Phase: Phase 25 — Hebrew Fractal Matrix Deciphering & Sefer Tzeruf Word Discovery Engine (16 Standalone Methods)
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (Ticket 25)

## What to build
Build the decoupled, multi-tier Hebrew Fractal Matrix Deciphering and Sefer Tzeruf Word Discovery Engine for `@geometry/matrix-sdk`.
Every method is implemented as an independent, standalone component quad so developers can freely compose, wire, toggle, and manipulate fractal matrix transformations, multi-scale geodesic rays, and ancient Kabbalistic permutation techniques:

1. **Canonical Miluy Triad Expander Quad (`canonical-miluy-triad-expander`)**: Pure functional mapping of each Hebrew letter in Ring $\mathbb{Z}/22\mathbb{Z}$ to its canonical triliteral spelled name triad ($x \to [t_0, t_1, t_2]$).
2. **Quad-Avatar Tetragrammaton Generator Quad (`quad-avatar-tetragrammaton`)**: Implements the Ari's 4 Lurianic expansion modes of the Tetragrammaton ($\text{יהוה}$): AV (ע״ב = 72), SAG (ס״ג = 63), MAH (מ״ה = 45), and BAN (ב״ן = 52).
3. **Recursive Miluy d'Miluy IFS Engine Quad (`recursive-miluy-ifs`)**: Multi-scale Iterated Function System (IFS) recursive letter expansion to depth $k$ ($1 \to 3 \to 9 \to 27$ letters).
4. **Dual-Word Cross-Tensor Generator Quad (`dual-word-cross-tensor`)**: Combines two distinct words into a 2D cross-grid matrix ($3 \times 3 \to 9 \times 9$) via modular tensor addition $(a_i + b_j) \pmod{22}$ or subtraction.
5. **Triad Tzeruf Permutation Engine Quad (`triad-tzeruf-permutation`)**: Evaluates all unique permutations of a 3-letter triad ($3! = 6$, or $3!/2! = 3$ for repeated letters via multiset frequency pruning).
6. **Cordovero Temurah Phase-Shift Transformers Quad (`cordovero-temurah-transformers`)**: Implements the 22 classical reciprocal Temurah alphabets from *Pardes Rimonim*, including Albam ($180^\circ$ phase shift $\Delta = 11$), Atbah (decimal complement isolating $\{ה, נ, ך\}$), and Atbash (mirror reflection).
7. **Shem HaMephorash 72-Triad Catalog & Nodal Classifier Quad (`shem-hamephorash-classifier`)**: Ingests the 72 Divine Names of Exodus 14:19–21, matches candidate triads, and classifies angelic and theological attributes.
8. **Chiral Boustrophedon Weave Operator Quad (`chiral-boustrophedon-weave`)**: Reverses alternating rows or macro-quadrants ($\rightarrow, \leftarrow, \rightarrow$) to eliminate linear bias and generate chiral vertical triad alignments.
9. **Multi-Scale Geodesic Ray Extractor Quad (`geodesic-ray-extractor`)**: Casts 20 continuous linear rays across the $9 \times 9$ fractal grid (9 horizontal, 9 vertical, 2 main diagonals) and partitions them into three 3-letter slots $[S_0, S_1, S_2]$.
10. **Notarikon Acrostic Keystone Slicer Quad (`notarikon-keystone-slicer`)**: Slices multi-word phrases to extract initial (*Rashei Tevot*) and terminal (*Sofei Tevot*) letters, validating whether boundary letters form sealed keystone words.
11. **Geodesic Word Sequence Chainer & Lexicon Sieve Quad (`geodesic-word-sequence-chainer`)**: Queries `geometry/data/lexicon.db` via `Lexicon.lookupWord` for every permuted ray slot, chaining consecutive valid matches into complete multi-word phrases.
12. **Rule-of-Thirds Power Point & Sierpinski 72-Sieve Quad (`power-point-sierpinski-sieve`)**: Identifies the 4 focal power points at $(3, 3), (3, 6), (6, 3), (6, 6)$, isolates the central $3 \times 3$ sanctuary, and maps the 72 outer perimeter cells to the 72 Names of God.
13. **Hebrew Fractal Tzeruf Engine Facade Quad (`fractal-tzeruf-engine-facade`)**: High-level composable builder (`FractalTzerufEngine`) allowing developers to freely manipulate, chain, and execute the entire fractal deciphering pipeline.
14. **Target Sequence Convergence Generator Quad (`generate-fractal-until`)**: Goal-directed search loop that expands seeds and matrices until a target sequence of keys is detected, halting on first match with full provenance.
15. **SQLite Fractal Run & Branch History Repository Quad (`fractal-history-repo`)**: Implements normalized SQLite / LibSQL schema for runs, branch nodes, and word sequences, allowing retroactive recursive CTE lineage queries and $O(1)$ memoization pruning.
16. **Vocalized Branch Permutation & Coherence Resolver Quad (`vowel-permutation-resolver`)**: Post-discovery vocalization engine run immediately after a winning branch is located. Generates Hebrew Niqqud vowel permutations across the consonantal skeleton, extracts pointed lemmas from `lexicon.db`, evaluates syntactic agreement, and assembles fully pointed coherent biblical phrases.

## Blocked by
- Ticket 24: Unified SDK Client (`projects/matrix-sdk/tickets/24-unified-sdk-client`)

## Status
ready-for-agent

## Reviewing Skill
`clean-architecture` / `bdd-specification` / `curry-howard` / `effect-best-practices`

## Target File Paths (To Create / Modify)
- `geometry/src/ciphers/fractal-tzeruf/canonical-miluy-triad/canonical-miluy-triad.types.ts`
- `geometry/src/ciphers/fractal-tzeruf/canonical-miluy-triad/canonical-miluy-triad.test.ts`
- `geometry/src/ciphers/fractal-tzeruf/canonical-miluy-triad/canonical-miluy-triad.ts`
- `geometry/src/ciphers/fractal-tzeruf/canonical-miluy-triad/index.ts`
- `geometry/src/ciphers/fractal-tzeruf/quad-avatar-tetragrammaton/quad-avatar-tetragrammaton.types.ts`
- `geometry/src/ciphers/fractal-tzeruf/quad-avatar-tetragrammaton/quad-avatar-tetragrammaton.test.ts`
- `geometry/src/ciphers/fractal-tzeruf/quad-avatar-tetragrammaton/quad-avatar-tetragrammaton.ts`
- `geometry/src/ciphers/fractal-tzeruf/quad-avatar-tetragrammaton/index.ts`
- `geometry/src/ciphers/fractal-tzeruf/recursive-miluy-ifs/recursive-miluy-ifs.types.ts`
- `geometry/src/ciphers/fractal-tzeruf/recursive-miluy-ifs/recursive-miluy-ifs.test.ts`
- `geometry/src/ciphers/fractal-tzeruf/recursive-miluy-ifs/recursive-miluy-ifs.ts`
- `geometry/src/ciphers/fractal-tzeruf/recursive-miluy-ifs/index.ts`
- `geometry/src/ciphers/fractal-tzeruf/dual-word-cross-tensor/dual-word-cross-tensor.types.ts`
- `geometry/src/ciphers/fractal-tzeruf/dual-word-cross-tensor/dual-word-cross-tensor.test.ts`
- `geometry/src/ciphers/fractal-tzeruf/dual-word-cross-tensor/dual-word-cross-tensor.ts`
- `geometry/src/ciphers/fractal-tzeruf/dual-word-cross-tensor/index.ts`
- `geometry/src/ciphers/fractal-tzeruf/triad-tzeruf-permutation/triad-tzeruf-permutation.types.ts`
- `geometry/src/ciphers/fractal-tzeruf/triad-tzeruf-permutation/triad-tzeruf-permutation.test.ts`
- `geometry/src/ciphers/fractal-tzeruf/triad-tzeruf-permutation/triad-tzeruf-permutation.ts`
- `geometry/src/ciphers/fractal-tzeruf/triad-tzeruf-permutation/index.ts`
- `geometry/src/ciphers/fractal-tzeruf/cordovero-temurah-transformers/cordovero-temurah-transformers.types.ts`
- `geometry/src/ciphers/fractal-tzeruf/cordovero-temurah-transformers/cordovero-temurah-transformers.test.ts`
- `geometry/src/ciphers/fractal-tzeruf/cordovero-temurah-transformers/cordovero-temurah-transformers.ts`
- `geometry/src/ciphers/fractal-tzeruf/cordovero-temurah-transformers/index.ts`
- `geometry/src/ciphers/fractal-tzeruf/shem-hamephorash-classifier/shem-hamephorash-classifier.types.ts`
- `geometry/src/ciphers/fractal-tzeruf/shem-hamephorash-classifier/shem-hamephorash-classifier.test.ts`
- `geometry/src/ciphers/fractal-tzeruf/shem-hamephorash-classifier/shem-hamephorash-classifier.ts`
- `geometry/src/ciphers/fractal-tzeruf/shem-hamephorash-classifier/index.ts`
- `geometry/src/ciphers/fractal-tzeruf/chiral-boustrophedon-weave/chiral-boustrophedon-weave.types.ts`
- `geometry/src/ciphers/fractal-tzeruf/chiral-boustrophedon-weave/chiral-boustrophedon-weave.test.ts`
- `geometry/src/ciphers/fractal-tzeruf/chiral-boustrophedon-weave/chiral-boustrophedon-weave.ts`
- `geometry/src/ciphers/fractal-tzeruf/chiral-boustrophedon-weave/index.ts`
- `geometry/src/ciphers/fractal-tzeruf/geodesic-ray-extractor/geodesic-ray-extractor.types.ts`
- `geometry/src/ciphers/fractal-tzeruf/geodesic-ray-extractor/geodesic-ray-extractor.test.ts`
- `geometry/src/ciphers/fractal-tzeruf/geodesic-ray-extractor/geodesic-ray-extractor.ts`
- `geometry/src/ciphers/fractal-tzeruf/geodesic-ray-extractor/index.ts`
- `geometry/src/ciphers/fractal-tzeruf/notarikon-keystone-slicer/notarikon-keystone-slicer.types.ts`
- `geometry/src/ciphers/fractal-tzeruf/notarikon-keystone-slicer/notarikon-keystone-slicer.test.ts`
- `geometry/src/ciphers/fractal-tzeruf/notarikon-keystone-slicer/notarikon-keystone-slicer.ts`
- `geometry/src/ciphers/fractal-tzeruf/notarikon-keystone-slicer/index.ts`
- `geometry/src/ciphers/fractal-tzeruf/geodesic-word-sequence-chainer/geodesic-word-sequence-chainer.types.ts`
- `geometry/src/ciphers/fractal-tzeruf/geodesic-word-sequence-chainer/geodesic-word-sequence-chainer.test.ts`
- `geometry/src/ciphers/fractal-tzeruf/geodesic-word-sequence-chainer/geodesic-word-sequence-chainer.ts`
- `geometry/src/ciphers/fractal-tzeruf/geodesic-word-sequence-chainer/index.ts`
- `geometry/src/ciphers/fractal-tzeruf/power-point-sierpinski-sieve/power-point-sierpinski-sieve.types.ts`
- `geometry/src/ciphers/fractal-tzeruf/power-point-sierpinski-sieve/power-point-sierpinski-sieve.test.ts`
- `geometry/src/ciphers/fractal-tzeruf/power-point-sierpinski-sieve/power-point-sierpinski-sieve.ts`
- `geometry/src/ciphers/fractal-tzeruf/power-point-sierpinski-sieve/index.ts`
- `geometry/src/ciphers/fractal-tzeruf/fractal-tzeruf-engine-facade/fractal-tzeruf-engine-facade.types.ts`
- `geometry/src/ciphers/fractal-tzeruf/fractal-tzeruf-engine-facade/fractal-tzeruf-engine-facade.test.ts`
- `geometry/src/ciphers/fractal-tzeruf/fractal-tzeruf-engine-facade/fractal-tzeruf-engine-facade.ts`
- `geometry/src/ciphers/fractal-tzeruf/fractal-tzeruf-engine-facade/index.ts`
- `geometry/src/ciphers/fractal-tzeruf/generate-fractal-until/generate-fractal-until.types.ts`
- `geometry/src/ciphers/fractal-tzeruf/generate-fractal-until/generate-fractal-until.test.ts`
- `geometry/src/ciphers/fractal-tzeruf/generate-fractal-until/generate-fractal-until.ts`
- `geometry/src/ciphers/fractal-tzeruf/generate-fractal-until/index.ts`
- `geometry/src/ciphers/fractal-tzeruf/fractal-history-repo/fractal-history-repo.types.ts`
- `geometry/src/ciphers/fractal-tzeruf/fractal-history-repo/fractal-history-repo.test.ts`
- `geometry/src/ciphers/fractal-tzeruf/fractal-history-repo/fractal-history-repo.ts`
- `geometry/src/ciphers/fractal-tzeruf/fractal-history-repo/index.ts`
- `geometry/src/ciphers/fractal-tzeruf/vowel-permutation-resolver/vowel-permutation-resolver.types.ts`
- `geometry/src/ciphers/fractal-tzeruf/vowel-permutation-resolver/vowel-permutation-resolver.test.ts`
- `geometry/src/ciphers/fractal-tzeruf/vowel-permutation-resolver/vowel-permutation-resolver.ts`
- `geometry/src/ciphers/fractal-tzeruf/vowel-permutation-resolver/index.ts`
- `geometry/src/ciphers/fractal-tzeruf/index.ts`

## Acceptance Criteria
- [ ] Each of the 16 methods is implemented as an isolated, pure functional component quad that can be invoked independently.
- [ ] Ring $\mathbb{Z}/22\mathbb{Z}$ modular arithmetic is guaranteed across all operations: `((n % 22) + 22) % 22`.
- [ ] Deep immutability: All input/output vectors and matrices are protected with `Object.freeze()`.
- [ ] Target sequence convergence halts immediately on first match and returns full spatial and lexical provenance.
- [ ] Normalized SQLite schema persists runs, branch DAG nodes, and word sequences with recursive CTE lineage walk support.
- [ ] Post-discovery vowel permutation resolves unpointed consonantal branches into pointed Hebrew lemmas with syntactic coherence ranking.
- [ ] Fast-convergence void parity and Cantor ternary address sieve pre-filters sterile seeds in $O(1)$ constant time.
- [ ] Vector SVG bridge exports winning fractal matrices and ray paths via Ticket 23 RuleOfThirdsFractalViewer.
- [ ] Deciphering recipe bridge exports convergence certificates to Ticket 22 JSON format for deterministic replay.
- [ ] Zero `: any`, zero `as any`, and zero `@ts-ignore` across all files.
- [ ] Exhaustive TSDoc comments on every public function and type satisfying the SDK Documentation Law.
- [ ] Full integration with `geometry/data/lexicon.db` using local SQLite offline lookups.
- [ ] Clean typecheck: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with 0 errors.
- [ ] 100% test pass: `bun test geometry/src/ciphers/fractal-tzeruf/`.
- [ ] Final Monorepo Quality Gate: All tests across the entire application must pass 100% green via `bun test ./geometry` and clean typecheck via `bun x tsc -p ./geometry/tsconfig.json --noEmit`.

## Generated Issues (Red-Green Cycles)
- [Issue 01: Canonical Miluy Triad Expander Quad](./issues/01-canonical-miluy-triad/issue.md)
  - [TB-138: Canonical Miluy Triad Expander Quad](./issues/01-canonical-miluy-triad/tb-01-canonical-miluy-triad/plan.md)
- [Issue 02: Quad-Avatar Tetragrammaton Generator Quad](./issues/02-quad-avatar-tetragrammaton/issue.md)
  - [TB-139: Quad-Avatar Tetragrammaton Generator Quad](./issues/02-quad-avatar-tetragrammaton/tb-01-quad-avatar-tetragrammaton/plan.md)
- [Issue 03: Recursive Miluy d'Miluy IFS Engine Quad](./issues/03-recursive-miluy-ifs/issue.md)
  - [TB-140: Recursive Miluy d'Miluy IFS Engine Quad](./issues/03-recursive-miluy-ifs/tb-01-recursive-miluy-ifs/plan.md)
- [Issue 04: Dual-Word Cross-Tensor Matrix Generator Quad](./issues/04-dual-word-cross-tensor/issue.md)
  - [TB-141: Dual-Word Cross-Tensor Matrix Generator Quad](./issues/04-dual-word-cross-tensor/tb-01-dual-word-cross-tensor/plan.md)
- [Issue 05: Triad Tzeruf Permutation Engine Quad](./issues/05-triad-tzeruf-permutation/issue.md)
  - [TB-142: Triad Tzeruf Permutation Engine Quad](./issues/05-triad-tzeruf-permutation/tb-01-triad-tzeruf-permutation/plan.md)
- [Issue 06: Cordovero Temurah Phase-Shift Transformers Quad](./issues/06-cordovero-temurah-transformers/issue.md)
  - [TB-143: Cordovero Temurah Phase-Shift Transformers Quad](./issues/06-cordovero-temurah-transformers/tb-01-cordovero-temurah-transformers/plan.md)
- [Issue 07: Shem HaMephorash 72-Triad Catalog & Nodal Classifier Quad](./issues/07-shem-hamephorash-classifier/issue.md)
  - [TB-144: Shem HaMephorash Classifier Quad](./issues/07-shem-hamephorash-classifier/tb-01-shem-hamephorash-classifier/plan.md)
- [Issue 08: Chiral Boustrophedon Weave Operator Quad](./issues/08-chiral-boustrophedon-weave/issue.md)
  - [TB-145: Chiral Boustrophedon Weave Quad](./issues/08-chiral-boustrophedon-weave/tb-01-chiral-boustrophedon-weave/plan.md)
- [Issue 09: Multi-Scale Geodesic Ray Extractor Quad](./issues/09-geodesic-ray-extractor/issue.md)
  - [TB-146: Geodesic Ray Extractor Quad](./issues/09-geodesic-ray-extractor/tb-01-geodesic-ray-extractor/plan.md)
- [Issue 10: Notarikon Acrostic Keystone Slicer Quad](./issues/10-notarikon-keystone-slicer/issue.md)
  - [TB-147: Notarikon Keystone Slicer Quad](./issues/10-notarikon-keystone-slicer/tb-01-notarikon-keystone-slicer/plan.md)
- [Issue 11: Geodesic Word Sequence Chainer & Lexicon Sieve Quad](./issues/11-geodesic-word-sequence-chainer/issue.md)
  - [TB-148: Geodesic Word Sequence Chainer Quad](./issues/11-geodesic-word-sequence-chainer/tb-01-geodesic-word-sequence-chainer/plan.md)
- [Issue 12: Rule-of-Thirds Power Point & Sierpinski 72-Sieve Quad](./issues/12-power-point-sierpinski-sieve/issue.md)
  - [TB-149: Power Point Sierpinski Sieve Quad](./issues/12-power-point-sierpinski-sieve/tb-01-power-point-sierpinski-sieve/plan.md)
- [Issue 13: Hebrew Fractal Tzeruf Engine Facade Quad](./issues/13-fractal-tzeruf-engine-facade/issue.md)
  - [TB-150: Hebrew Fractal Tzeruf Engine Facade Quad](./issues/13-fractal-tzeruf-engine-facade/tb-01-fractal-tzeruf-engine-facade/plan.md)
- [Issue 14: Target Sequence Convergence Generator Quad](./issues/14-generate-fractal-until/issue.md)
  - [TB-151: Target Sequence Convergence Generator Quad](./issues/14-generate-fractal-until/tb-01-generate-fractal-until/plan.md)
- [Issue 15: SQLite Fractal Run & Branch History Repository Quad](./issues/15-fractal-history-repo/issue.md)
  - [TB-152: SQLite Fractal Run & Branch History Repository Quad](./issues/15-fractal-history-repo/tb-01-fractal-history-repo/plan.md)
- [Issue 16: Vocalized Branch Permutation & Coherence Resolver Quad](./issues/16-vowel-permutation-resolver/issue.md)
  - [TB-153: Vocalized Branch Permutation & Coherence Resolver Quad](./issues/16-vowel-permutation-resolver/tb-01-vowel-permutation-resolver/plan.md)
