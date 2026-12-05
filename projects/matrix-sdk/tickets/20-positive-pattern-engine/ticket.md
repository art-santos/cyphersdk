# Ticket 20: Positive Pattern Discovery & Invariant Verification Engine

## Parent
- Epic: `@geometry/matrix-sdk: Geometric Matrix SDK Master Epic`
- Phase: Phase 20 — Positive Pattern Discovery & Invariant Verification Engine (Algebraic, Geometric, Fingerprint)

## What to build
Build the exhaustive Positive Pattern Discovery & Invariant Verification Engine for `@geometry/matrix-sdk`:
1. `algebraicInvariants`: Verifies Grand Total conservation ($S = \mathbf{1}^T M \mathbf{1} = 3916$), Main Diagonal trace ($\text{Tr}$), Anti-Diagonal trace ($\text{AntiTr}$), 4-Corner sum ($1690$), the Tri-Matrix Pole Rotation Theorem (cycling of $1690$ and $92$ poles across dihedral actions), Temple Architecture concentric shell partitions (outer wall vs. inner sanctuary), and $SL_n(\mathbb{F}_m)$ modular unimodularity ($\det(M) \equiv 1$).
2. `numberTheoreticHarmonies`: Detects triangular numbers ($T_{88} = 3916$), Fibonacci/Lucas factorizations ($3916 = 44 \times F_{11}$ where $F_{11} = 89$), Sophie Germain / Safe Prime pairings ($2459 \to 4919$), and digital root modulo-9 resonance.
3. `polygonSymmetryDetector`: Detects Euclidean polygon configurations (scalene, isosceles, equilateral) and identifies 90° orthogonal chevrons via vector dot products ($\mathbf{v}_1 \cdot \mathbf{v}_2 = 0$).
4. `inversionPairDetector`: Identifies reciprocal rays and central 180° inversion pairs possessing identical or congruent gematria values.
5. `keystoneJunctionAnalyzer`: Formulates the topological nodal degree $D(r, c)$ distribution and flags primary structural hubs.
6. `eulerianCircuitValidator`: Validates continuous head-to-tail Eulerian graph walk connectivity across candidate word endpoints ($v_{\text{end}, i} = v_{\text{start}, i+1}$).
7. `fingerprintMatcher`: Synthesizes all algebraic, geometric, and graph invariants into a serializable `CipherFingerprint` and evaluates statistical congruence scores against target ciphers.

## Blocked by
- Ticket 19: Negative Selection Engine (`projects/matrix-sdk/tickets/19-negative-selection-sieve`)

## Status
ready-for-agent

## Reviewing Skill
`magic-matrix-architect` / `clean-architecture`

## Target File Paths (To Create / Modify)
- `src/pattern-engine/positive-engine/algebraic-invariants/algebraic-invariants.types.ts`
- `src/pattern-engine/positive-engine/algebraic-invariants/algebraic-invariants.test.ts`
- `src/pattern-engine/positive-engine/algebraic-invariants/algebraic-invariants.ts`
- `src/pattern-engine/positive-engine/algebraic-invariants/index.ts`
- `src/pattern-engine/positive-engine/number-theoretic-harmonies/number-theoretic-harmonies.types.ts`
- `src/pattern-engine/positive-engine/number-theoretic-harmonies/number-theoretic-harmonies.test.ts`
- `src/pattern-engine/positive-engine/number-theoretic-harmonies/number-theoretic-harmonies.ts`
- `src/pattern-engine/positive-engine/number-theoretic-harmonies/index.ts`
- `src/pattern-engine/positive-engine/polygon-symmetry-detector/polygon-symmetry-detector.types.ts`
- `src/pattern-engine/positive-engine/polygon-symmetry-detector/polygon-symmetry-detector.test.ts`
- `src/pattern-engine/positive-engine/polygon-symmetry-detector/polygon-symmetry-detector.ts`
- `src/pattern-engine/positive-engine/polygon-symmetry-detector/index.ts`
- `src/pattern-engine/positive-engine/inversion-pair-detector/inversion-pair-detector.types.ts`
- `src/pattern-engine/positive-engine/inversion-pair-detector/inversion-pair-detector.test.ts`
- `src/pattern-engine/positive-engine/inversion-pair-detector/inversion-pair-detector.ts`
- `src/pattern-engine/positive-engine/inversion-pair-detector/index.ts`
- `src/pattern-engine/positive-engine/keystone-junction-analyzer/keystone-junction-analyzer.types.ts`
- `src/pattern-engine/positive-engine/keystone-junction-analyzer/keystone-junction-analyzer.test.ts`
- `src/pattern-engine/positive-engine/keystone-junction-analyzer/keystone-junction-analyzer.ts`
- `src/pattern-engine/positive-engine/keystone-junction-analyzer/index.ts`
- `src/pattern-engine/positive-engine/eulerian-circuit-validator/eulerian-circuit-validator.types.ts`
- `src/pattern-engine/positive-engine/eulerian-circuit-validator/eulerian-circuit-validator.test.ts`
- `src/pattern-engine/positive-engine/eulerian-circuit-validator/eulerian-circuit-validator.ts`
- `src/pattern-engine/positive-engine/eulerian-circuit-validator/index.ts`
- `src/pattern-engine/positive-engine/fingerprint-matcher/fingerprint-matcher.types.ts`
- `src/pattern-engine/positive-engine/fingerprint-matcher/fingerprint-matcher.test.ts`
- `src/pattern-engine/positive-engine/fingerprint-matcher/fingerprint-matcher.ts`
- `src/pattern-engine/positive-engine/fingerprint-matcher/index.ts`
- `src/pattern-engine/positive-engine/index.ts`

## Acceptance Criteria
- [ ] Invariant grand total sum `3916`, corner sum `1690`, and anti-diagonal sum `92` are verified on decrypted canonical matrices.
- [ ] Tri-Matrix Pole Rotation Theorem correctly demonstrates cycling of 1690 and 92 poles under $D_4$ group actions.
- [ ] Number-theoretic harmonics verify $T_{88} = 3916$ and $44 \times 89 = 3916$.
- [ ] Polygon symmetry accurately identifies scalene/isosceles/equilateral geometry and 90° orthogonal chevrons ($\mathbf{v}_1 \cdot \mathbf{v}_2 = 0$).
- [ ] Eulerian circuit validator tests connected graph head-to-tail continuity.
- [ ] Fingerprint matcher synthesizes invariants into `CipherFingerprint` and outputs score $[0.0, 1.0]$.
- [ ] 100% test pass via `bun test` with zero compiler warnings (`bun x tsc -p ./geometry/tsconfig.json --noEmit`).

## Generated Issues (Red-Green Cycles)
- [Issue 01: Algebraic Invariants & Tri-Matrix Pole Verifier Quad](./issues/01-algebraic-invariants/issue.md)
  - [TB-110: Algebraic Invariants Quad](./issues/01-algebraic-invariants/tb-01-algebraic-invariants/plan.md)
- [Issue 02: Number Theoretic Harmonies Quad](./issues/02-number-theoretic-harmonies/issue.md)
  - [TB-111: Number Theoretic Harmonies Quad](./issues/02-number-theoretic-harmonies/tb-01-number-theoretic-harmonies/plan.md)
- [Issue 03: Polygon Symmetry & Orthogonal Chevron Detector Quad](./issues/03-polygon-symmetry/issue.md)
  - [TB-112: Polygon Symmetry Detector Quad](./issues/03-polygon-symmetry/tb-01-polygon-symmetry/plan.md)
- [Issue 04: Inversion Pair Central Symmetry Detector Quad](./issues/04-inversion-pair-detector/issue.md)
  - [TB-113: Inversion Pair Detector Quad](./issues/04-inversion-pair-detector/tb-01-inversion-pair-detector/plan.md)
- [Issue 05: Keystone Junction Nodal Degree Analyzer Quad](./issues/05-keystone-junction-analyzer/issue.md)
  - [TB-114: Keystone Junction Analyzer Quad](./issues/05-keystone-junction-analyzer/tb-01-keystone-junction-analyzer/plan.md)
- [Issue 06: Continuous Eulerian Circuit Graph Validator Quad](./issues/06-eulerian-circuit-validator/issue.md)
  - [TB-115: Eulerian Circuit Validator Quad](./issues/06-eulerian-circuit-validator/tb-01-eulerian-circuit-validator/plan.md)
- [Issue 07: Cipher Fingerprint Matcher Quad](./issues/07-fingerprint-matcher/issue.md)
  - [TB-116: Cipher Fingerprint Matcher Quad](./issues/07-fingerprint-matcher/tb-01-fingerprint-matcher/plan.md)
