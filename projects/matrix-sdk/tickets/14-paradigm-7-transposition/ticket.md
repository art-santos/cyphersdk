# Ticket 14: Paradigm 7 — Transposition & Geometric Matrix Rearrangements

## Parent
- Epic: `@geometry/matrix-sdk: Geometric Matrix SDK Master Epic`
- Phase: Phase 14 — Paradigm 7: Transposition & Geometric Matrix Ciphers (8 methods)

## What to build
Implement pure geometric matrix rearrangement and transposition ciphers in @geometry/matrix-sdk. Encapsulates Spartan helical cylinder scytales, single/double columnar permutations, Myszkowski equal-rank merging, disrupted cutoffs, route traversals (spiral, boustrophedon), triangular wave rail fences, and Cardan turning grille masks.

### Key Mathematical Deliverables:
1. **Cylinder Helical Transposition Quad (Spartan Scytale) (Spartan Scytale):** Helical transposition wrapping ribbon around a cylinder of diameter/circumference d, writing longitudinally and reading along helix.
2. **Columnar Matrix Permutation Quad (Single Columnar) (Single Columnar Transposition):** Single columnar matrix packing with columns sorted and read out according to the alphabetical rank order of keyword characters.
3. **Double Columnar Permutation Quad (Double Columnar) (Double Columnar Transposition):** Sequential composition of two independent columnar transpositions P2 o P1.
4. **Keyed Columnar Equal Rank Merging Quad (Myszkowski) (Myszkowski Transposition):** Columnar transposition with equal-rank tie merging where identical keyword letters read horizontally row-by-row across tied columns.
5. **Disrupted Matrix Transposition Quad (Übchi / Rasterschlüssel 44) (Disrupted Matrix (Übchi / Rasterschlüssel 44)):** Transposition matrix filled with irregular stepped cutoffs or forbidden cell masks to break rectangular periodicity.
6. **Geometric Route Traversal Quad (Route Cipher) (Route Cipher):** Non-standard 2D geometric route traversals: inward/outward spiral, snake boustrophedon, and diagonal zigzag paths.
7. **Triangular Wave Zigzag Transposition Quad (Rail Fence) (Rail Fence Cipher):** Triangular wave rail fence packing bouncing across D horizontal rails with period 2(D - 1).
8. **Turning Grille Mask Rotation Quad (Cardan Grille) (Turning Cardan Grille):** 2N x 2N square turning aperture mask with N^2 cutouts rotated through 4 successive 90-degree quadrant orbits covering all 4N^2 cells.

## Blocked by
- Ticket 13: Fractionating & Coordinate Ciphers (`projects/matrix-sdk/tickets/13-paradigm-6-fractionating`)

## Status
ready-for-agent

## Reviewing Skill
`clean-architecture` / `effect-best-practices` / `bdd-specification` / `curry-howard`

## Target File Paths (To Create / Modify)
- `src/ciphers/paradigm-7/cylinder-helical-transposition/cylinder-helical-transposition.types.ts`
- `src/ciphers/paradigm-7/cylinder-helical-transposition/cylinder-helical-transposition.test.ts`
- `src/ciphers/paradigm-7/cylinder-helical-transposition/cylinder-helical-transposition.ts`
- `src/ciphers/paradigm-7/cylinder-helical-transposition/index.ts`
- `src/ciphers/paradigm-7/columnar-matrix-permutation/columnar-matrix-permutation.types.ts`
- `src/ciphers/paradigm-7/columnar-matrix-permutation/columnar-matrix-permutation.test.ts`
- `src/ciphers/paradigm-7/columnar-matrix-permutation/columnar-matrix-permutation.ts`
- `src/ciphers/paradigm-7/columnar-matrix-permutation/index.ts`
- `src/ciphers/paradigm-7/double-columnar-permutation/double-columnar-permutation.types.ts`
- `src/ciphers/paradigm-7/double-columnar-permutation/double-columnar-permutation.test.ts`
- `src/ciphers/paradigm-7/double-columnar-permutation/double-columnar-permutation.ts`
- `src/ciphers/paradigm-7/double-columnar-permutation/index.ts`
- `src/ciphers/paradigm-7/keyed-columnar-equal-rank-merging/keyed-columnar-equal-rank-merging.types.ts`
- `src/ciphers/paradigm-7/keyed-columnar-equal-rank-merging/keyed-columnar-equal-rank-merging.test.ts`
- `src/ciphers/paradigm-7/keyed-columnar-equal-rank-merging/keyed-columnar-equal-rank-merging.ts`
- `src/ciphers/paradigm-7/keyed-columnar-equal-rank-merging/index.ts`
- `src/ciphers/paradigm-7/disrupted-matrix-transposition/disrupted-matrix-transposition.types.ts`
- `src/ciphers/paradigm-7/disrupted-matrix-transposition/disrupted-matrix-transposition.test.ts`
- `src/ciphers/paradigm-7/disrupted-matrix-transposition/disrupted-matrix-transposition.ts`
- `src/ciphers/paradigm-7/disrupted-matrix-transposition/index.ts`
- `src/ciphers/paradigm-7/geometric-route-traversal/geometric-route-traversal.types.ts`
- `src/ciphers/paradigm-7/geometric-route-traversal/geometric-route-traversal.test.ts`
- `src/ciphers/paradigm-7/geometric-route-traversal/geometric-route-traversal.ts`
- `src/ciphers/paradigm-7/geometric-route-traversal/index.ts`
- `src/ciphers/paradigm-7/triangular-wave-zigzag-transposition/triangular-wave-zigzag-transposition.types.ts`
- `src/ciphers/paradigm-7/triangular-wave-zigzag-transposition/triangular-wave-zigzag-transposition.test.ts`
- `src/ciphers/paradigm-7/triangular-wave-zigzag-transposition/triangular-wave-zigzag-transposition.ts`
- `src/ciphers/paradigm-7/triangular-wave-zigzag-transposition/index.ts`
- `src/ciphers/paradigm-7/turning-grille-mask-rotation/turning-grille-mask-rotation.types.ts`
- `src/ciphers/paradigm-7/turning-grille-mask-rotation/turning-grille-mask-rotation.test.ts`
- `src/ciphers/paradigm-7/turning-grille-mask-rotation/turning-grille-mask-rotation.ts`
- `src/ciphers/paradigm-7/turning-grille-mask-rotation/index.ts`

## Acceptance Criteria
- [ ] `Cylinder Helical Transposition Quad (Spartan Scytale)` satisfies mathematical contract: $c_k = p_{(k \cdot d) \pmod N + \lfloor (k \cdot d) / N \rfloor}$, passes 100% unit tests with zero `: any`, zero `@ts-ignore`.
- [ ] `Columnar Matrix Permutation Quad (Single Columnar)` satisfies mathematical contract: $C = \text{Concat}_{k \in \text{RankSort}(K)}(\text{Matrix}[:, k])$, passes 100% unit tests with zero `: any`, zero `@ts-ignore`.
- [ ] `Double Columnar Permutation Quad (Double Columnar)` satisfies mathematical contract: $C = P_{K_2}(P_{K_1}(P))$, passes 100% unit tests with zero `: any`, zero `@ts-ignore`.
- [ ] `Keyed Columnar Equal Rank Merging Quad (Myszkowski)` satisfies mathematical contract: $\text{For tied rank } r: \quad C_r = \text{Concat}_{\text{row } i}(\{ \text{Matrix}[i, c] \mid \text{rank}(c) = r \})$, passes 100% unit tests with zero `: any`, zero `@ts-ignore`.
- [x] `Disrupted Matrix Transposition Quad (Übchi / Rasterschlüssel 44)` satisfies mathematical contract: $\text{Fill}(M, P) \quad \text{skipping } (r, c) \in \text{Mask}_{forbidden}$, passes 100% unit tests with zero `: any`, zero `@ts-ignore`.
- [ ] `Geometric Route Traversal Quad (Route Cipher)` satisfies mathematical contract: $C = \text{ExtractAlongRoute}(M_{R \times C}, \text{RouteType})$, passes 100% unit tests with zero `: any`, zero `@ts-ignore`.
- [ ] `Triangular Wave Zigzag Transposition Quad (Rail Fence)` satisfies mathematical contract: $\text{rail}(i) = (D - 1) - |(i \pmod{2(D - 1)}) - (D - 1)|$, passes 100% unit tests with zero `: any`, zero `@ts-ignore`.
- [x] `Turning Grille Mask Rotation Quad (Cardan Grille)` satisfies mathematical contract: $\bigcup_{k=0}^3 R_{90}^k(\text{Apertures}) = [0..2N-1] \times [0..2N-1], \quad \text{mutually disjoint}$, passes 100% unit tests with zero `: any`, zero `@ts-ignore`.
- [ ] 100% strict TypeScript compilation proof (`bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0).
- [ ] Safe Hebrew Ring $\mathbb{Z}/22\mathbb{Z}$ modulo invariant maintained across all additive operations: `((n % 22) + 22) % 22`.
- [ ] Zero external network calls, zero browser canvas/DOM dependencies, 100% offline pure deterministic functions.

## Generated Issues (Red-Green Cycles)
- [Issue 01: Cylinder Helical Transposition Quad (Spartan Scytale)](./issues/01-cylinder-helical/issue.md)
  - [TB-70: Cylinder Helical Transposition Quad (Spartan Scytale)](./issues/01-cylinder-helical/tb-01-cylinder-helical/plan.md)
- [Issue 02: Columnar Matrix Permutation Quad (Single Columnar)](./issues/02-columnar-matrix/issue.md)
  - [TB-71: Columnar Matrix Permutation Quad (Single Columnar)](./issues/02-columnar-matrix/tb-01-columnar-matrix/plan.md)
- [Issue 03: Double Columnar Permutation Quad (Double Columnar)](./issues/03-double-columnar/issue.md)
  - [TB-72: Double Columnar Permutation Quad (Double Columnar)](./issues/03-double-columnar/tb-01-double-columnar/plan.md)
- [Issue 04: Keyed Columnar Equal Rank Merging Quad (Myszkowski)](./issues/04-keyed-columnar-merging/issue.md)
  - [TB-73: Keyed Columnar Equal Rank Merging Quad (Myszkowski)](./issues/04-keyed-columnar-merging/tb-01-keyed-columnar-merging/plan.md)
- [Issue 05: Disrupted Matrix Transposition Quad (Übchi / Rasterschlüssel 44)](./issues/05-disrupted-matrix/issue.md)
  - [TB-74: Disrupted Matrix Transposition Quad (Übchi / Rasterschlüssel 44)](./issues/05-disrupted-matrix/tb-01-disrupted-matrix/plan.md)
- [Issue 06: Geometric Route Traversal Quad (Route Cipher)](./issues/06-geometric-route/issue.md)
  - [TB-75: Geometric Route Traversal Quad (Route Cipher)](./issues/06-geometric-route/tb-01-geometric-route/plan.md)
- [Issue 07: Triangular Wave Zigzag Transposition Quad (Rail Fence)](./issues/07-triangular-wave-zigzag/issue.md)
  - [TB-76: Triangular Wave Zigzag Transposition Quad (Rail Fence)](./issues/07-triangular-wave-zigzag/tb-01-triangular-wave-zigzag/plan.md)
- [Issue 08: Turning Grille Mask Rotation Quad (Cardan Grille)](./issues/08-turning-grille-mask/issue.md)
  - [TB-77: Turning Grille Mask Rotation Quad (Cardan Grille)](./issues/08-turning-grille-mask/tb-01-turning-grille-mask/plan.md)
