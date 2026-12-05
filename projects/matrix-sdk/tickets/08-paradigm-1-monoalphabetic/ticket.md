# TICKET-08: Paradigm 1 — Monoalphabetic & Modular Involutions

## Epic & Target Package
- **Epic:** Phase 8 — Paradigm 1: Monoalphabetic & Modular Involutions
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Tracker:** `GEOMETRIC_MATRIX_SDK_TRACKER.md` (Phase 8, Tasks 8.1 - 8.7)
- **Spine Reference:** `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-30, TB-31, TB-32, TB-33, TB-34, TB-35, TB-36)

## Bounded Scope & Objectives
Implement all seven canonical monoalphabetic substitution ciphers and modular involutions named strictly by their mathematical and algebraic operations in Steps 31–35 of the 50-step deciphering lifecycle. Each component operates 100% offline within `@geometry/matrix-sdk` over Ring $\mathbb{Z}/22\mathbb{Z}$ (Hebrew 22-letter alphabet) with safe modular arithmetic `((n % 22) + 22) % 22`, preserving involution theorems ($f(f(x)) = x$) for reciprocal ciphers and bijectivity for affine transformations.

### Key Deliverables:
1. **Single Step Shift (Caesar / Avgad) (TB-30):** `singleStepShift` evaluating $c_j \equiv (w_j + k) \pmod m$ with inverse decryptor.
2. **Reciprocal Affine Reflection (Atbash) (TB-31):** `reciprocalAffineReflection` evaluating involution $c_j \equiv (-w_j + (m-1)) \pmod m$ ($23 - w_j$ in 1-indexed Hebrew).
3. **Bipartite Block Shift (Albam / ROT11) (TB-32):** `bipartiteBlockShift` evaluating $c_j \equiv (w_j + m/2) \pmod m$, partition involution where א $\leftrightarrow$ ל.
4. **Paired Subgroup Involution (Achbi) (TB-33):** `pairedSubgroupInvolution` evaluating paired subgroup involution partition across 11-letter halves ($1 \leftrightarrow 8, 2 \leftrightarrow 9$).
5. **Complementary Tens Equivalence (Atbah) (TB-34):** `complementaryTensEquivalence` evaluating decimal base-10 sum complements (units summing to 10, tens summing to 100, hundreds summing to 500).
6. **Pairwise Partition Involution (Kama Sutra) (TB-35):** `pairwisePartitionInvolution` evaluating arbitrary reciprocal pair permutations over any finite alphabet.
7. **Modular Affine Mapping (General Affine Cipher) (TB-36):** `modularAffineMapping` evaluating $c_j \equiv (a \cdot w_j + b) \pmod m$ with modular inverse $a^{-1} \pmod m$ via Extended Euclidean Algorithm.

## Target File Paths (FaaC Quads)
- `geometry/src/ciphers/paradigm-1/single-step-shift/single-step-shift.types.ts`
- `geometry/src/ciphers/paradigm-1/single-step-shift/single-step-shift.test.ts`
- `geometry/src/ciphers/paradigm-1/single-step-shift/single-step-shift.ts`
- `geometry/src/ciphers/paradigm-1/single-step-shift/index.ts`
- `geometry/src/ciphers/paradigm-1/reciprocal-affine-reflection/reciprocal-affine-reflection.types.ts`
- `geometry/src/ciphers/paradigm-1/reciprocal-affine-reflection/reciprocal-affine-reflection.test.ts`
- `geometry/src/ciphers/paradigm-1/reciprocal-affine-reflection/reciprocal-affine-reflection.ts`
- `geometry/src/ciphers/paradigm-1/reciprocal-affine-reflection/index.ts`
- `geometry/src/ciphers/paradigm-1/bipartite-block-shift/bipartite-block-shift.types.ts`
- `geometry/src/ciphers/paradigm-1/bipartite-block-shift/bipartite-block-shift.test.ts`
- `geometry/src/ciphers/paradigm-1/bipartite-block-shift/bipartite-block-shift.ts`
- `geometry/src/ciphers/paradigm-1/bipartite-block-shift/index.ts`
- `geometry/src/ciphers/paradigm-1/paired-subgroup-involution/paired-subgroup-involution.types.ts`
- `geometry/src/ciphers/paradigm-1/paired-subgroup-involution/paired-subgroup-involution.test.ts`
- `geometry/src/ciphers/paradigm-1/paired-subgroup-involution/paired-subgroup-involution.ts`
- `geometry/src/ciphers/paradigm-1/paired-subgroup-involution/index.ts`
- `geometry/src/ciphers/paradigm-1/complementary-tens-equivalence/complementary-tens-equivalence.types.ts`
- `geometry/src/ciphers/paradigm-1/complementary-tens-equivalence/complementary-tens-equivalence.test.ts`
- `geometry/src/ciphers/paradigm-1/complementary-tens-equivalence/complementary-tens-equivalence.ts`
- `geometry/src/ciphers/paradigm-1/complementary-tens-equivalence/index.ts`
- `geometry/src/ciphers/paradigm-1/pairwise-partition-involution/pairwise-partition-involution.types.ts`
- `geometry/src/ciphers/paradigm-1/pairwise-partition-involution/pairwise-partition-involution.test.ts`
- `geometry/src/ciphers/paradigm-1/pairwise-partition-involution/pairwise-partition-involution.ts`
- `geometry/src/ciphers/paradigm-1/pairwise-partition-involution/index.ts`
- `geometry/src/ciphers/paradigm-1/modular-affine-mapping/modular-affine-mapping.types.ts`
- `geometry/src/ciphers/paradigm-1/modular-affine-mapping/modular-affine-mapping.test.ts`
- `geometry/src/ciphers/paradigm-1/modular-affine-mapping/modular-affine-mapping.ts`
- `geometry/src/ciphers/paradigm-1/modular-affine-mapping/index.ts`

## Acceptance Criteria
- [ ] Safe Ring $\mathbb{Z}/22\mathbb{Z}$ arithmetic: `((n % 22) + 22) % 22` on every modular calculation.
- [ ] Involution properties proven by property tests ($f(f(x)) = x$) for Atbash, Albam, Achbi, Atbah, and Kama Sutra.
- [ ] Single step shift accurately handles arbitrary integer shifts positive or negative.
- [ ] General Affine cipher strictly verifies $\gcd(a, m) = 1$ and throws typed error when non-coprime.
- [ ] All functions support both forward encryption and reverse decryption modes.
- [ ] Zero `: any`, zero `@ts-ignore`, and clean compilation under `bun x tsc -p ./geometry/tsconfig.json --noEmit`.

## Reviewing Skills
- `bdd-specification` (Involution and property-based test proofs)
- `curry-howard` (Type schemas)
- `clean-architecture` (Algebraic domain primitives)

## Generated Issues (Red-Green Cycles)
- [Issue 01: TB-30 Single Step Shift Quad](./issues/01-single-step-shift/issue.md)
  - [TB-01: Single Step Shift Quad](./issues/01-single-step-shift/tb-01-single-step-shift/plan.md)
- [Issue 02: TB-31 Reciprocal Affine Reflection Quad](./issues/02-reciprocal-affine-reflection/issue.md)
  - [TB-01: Reciprocal Affine Reflection Quad](./issues/02-reciprocal-affine-reflection/tb-01-reciprocal-affine-reflection/plan.md)
- [Issue 03: TB-32 Bipartite Block Shift Quad](./issues/03-bipartite-block-shift/issue.md)
  - [TB-01: Bipartite Block Shift Quad](./issues/03-bipartite-block-shift/tb-01-bipartite-block-shift/plan.md)
- [Issue 04: TB-33 Paired Subgroup Involution Quad](./issues/04-paired-subgroup-involution/issue.md)
  - [TB-01: Paired Subgroup Involution Quad](./issues/04-paired-subgroup-involution/tb-01-paired-subgroup-involution/plan.md)
- [Issue 05: TB-34 Complementary Tens Equivalence Quad](./issues/05-complementary-tens-equivalence/issue.md)
  - [TB-01: Complementary Tens Equivalence Quad](./issues/05-complementary-tens-equivalence/tb-01-complementary-tens-equivalence/plan.md)
- [Issue 06: TB-35 Pairwise Partition Involution Quad](./issues/06-pairwise-partition-involution/issue.md)
  - [TB-01: Pairwise Partition Involution Quad](./issues/06-pairwise-partition-involution/tb-01-pairwise-partition-involution/plan.md)
- [Issue 07: TB-36 Modular Affine Mapping Quad](./issues/07-modular-affine-mapping/issue.md)
  - [TB-01: Modular Affine Mapping Quad](./issues/07-modular-affine-mapping/tb-01-modular-affine-mapping/plan.md)
