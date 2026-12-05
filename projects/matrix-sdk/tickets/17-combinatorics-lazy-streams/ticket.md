# Ticket 17: Combinatorics & Lazy Stream Generation

## Parent
- Epic: `@geometry/matrix-sdk: Geometric Matrix SDK Master Epic`
- Phase: Phase 17 — Combinatorics & Lazy Stream Generation (`uniquePermutations`, `Stream`)

## What to build
Scaffold and deliver high-performance combinatorial algorithms and memory-bounded lazy permutation streams for cryptanalysis within `@geometry/matrix-sdk`:
1. `uniquePermutations`: Implements Heap's algorithm with duplicate subtree pruning over multiset anagram permutations (historically *Gilgul*), operating on numerical vectors and character strings.
2. `vowelInterleaving`: Computes the Cartesian product interleaving consonants with vowel sets (historically *Niqqud Permutation*), expanding consonantal roots into vocalized candidates.
3. `pairwiseCombinations231`: Calculates all $\binom{22}{2} = 231$ bidirectional gate pairs of the 22-letter Hebrew alphabet (historically *Rla She'arim*), serving as the foundation for circular kabbalistic wheel permutations.
4. `streamFullPermutations`: An $O(1)$-memory lazy generator using `effect/Stream` yielding sequential full permutations of magic square free cells or coordinate vectors without memory blowup.
5. `streamPermutationsExcluding`: An Effect Stream generating permutations strictly over free cells while locking sealed coordinates invariant.

## Blocked by
- Ticket 16: Magic Squares & Positive-Integer CSP Solver (`projects/matrix-sdk/tickets/16-magic-squares-csp-solver`)

## Status
ready-for-agent

## Reviewing Skill
`effect-best-practices` / `architecture-patterns`

## Target File Paths (To Create / Modify)
- `src/combinatorics/unique-permutations/unique-permutations.types.ts`
- `src/combinatorics/unique-permutations/unique-permutations.test.ts`
- `src/combinatorics/unique-permutations/unique-permutations.ts`
- `src/combinatorics/unique-permutations/index.ts`
- `src/combinatorics/vowel-interleaving/vowel-interleaving.types.ts`
- `src/combinatorics/vowel-interleaving/vowel-interleaving.test.ts`
- `src/combinatorics/vowel-interleaving/vowel-interleaving.ts`
- `src/combinatorics/vowel-interleaving/index.ts`
- `src/combinatorics/pairwise-combinations-231/pairwise-combinations-231.types.ts`
- `src/combinatorics/pairwise-combinations-231/pairwise-combinations-231.test.ts`
- `src/combinatorics/pairwise-combinations-231/pairwise-combinations-231.ts`
- `src/combinatorics/pairwise-combinations-231/index.ts`
- `src/combinatorics/stream-full-permutations/stream-full-permutations.types.ts`
- `src/combinatorics/stream-full-permutations/stream-full-permutations.test.ts`
- `src/combinatorics/stream-full-permutations/stream-full-permutations.ts`
- `src/combinatorics/stream-full-permutations/index.ts`
- `src/combinatorics/stream-permutations-excluding/stream-permutations-excluding.types.ts`
- `src/combinatorics/stream-permutations-excluding/stream-permutations-excluding.test.ts`
- `src/combinatorics/stream-permutations-excluding/stream-permutations-excluding.ts`
- `src/combinatorics/stream-permutations-excluding/index.ts`
- `src/combinatorics/index.ts`

## Acceptance Criteria
- [ ] `uniquePermutations` produces exactly $\frac{N!}{\prod k_i!}$ distinct permutations without duplicates, outperforming naive generation.
- [x] `vowelInterleaving` takes a sequence of consonants and candidate vowel sets, outputting the complete Cartesian product without omissions.
- [ ] `pairwiseCombinations231` generates exactly 231 distinct unordered letter pairs for the 22-letter alphabet.
- [ ] `streamFullPermutations` and `streamPermutationsExcluding` utilize `effect/Stream` to stream permutations with $O(1)$ memory consumption and proper early termination backpressure.
- [ ] 100% test pass via `bun test` and zero TypeScript diagnostic errors (`bun x tsc -p ./geometry/tsconfig.json --noEmit`).

## Generated Issues (Red-Green Cycles)
- [Issue 01: Unique Permutations with Pruning Quad](./issues/01-unique-permutations/issue.md)
  - [TB-96: Unique Permutations Quad](./issues/01-unique-permutations/tb-01-unique-permutations/plan.md)
- [Issue 02: Vowel Interleaving Cartesian Product Quad](./issues/02-vowel-interleaving/issue.md)
  - [TB-97: Vowel Interleaving Quad](./issues/02-vowel-interleaving/tb-01-vowel-interleaving/plan.md)
- [Issue 03: Pairwise Combinations 231 Gates Quad](./issues/03-pairwise-231-gates/issue.md)
  - [TB-98: Pairwise Combinations 231 Gates Quad](./issues/03-pairwise-231-gates/tb-01-pairwise-231-gates/plan.md)
- [Issue 04: Stream Full Permutations Quad](./issues/04-stream-full-permutations/issue.md)
  - [TB-99: Stream Full Permutations Quad](./issues/04-stream-full-permutations/tb-01-stream-full-permutations/plan.md)
- [Issue 05: Stream Permutations Excluding Fixed Coordinates Quad](./issues/05-stream-permutations-excluding/issue.md)
  - [TB-100: Stream Permutations Excluding Fixed Coordinates Quad](./issues/05-stream-permutations-excluding/tb-01-stream-permutations-excluding/plan.md)
