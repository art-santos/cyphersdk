# Workflow Spec: Component-Driven Architecture & The Matrix Multiplication Paradigm

## 1. Executive Summary & Core Directives

This workflow governs the deterministic, end-to-end refactoring of the Geometric Matrix Cipher codebase into a **Component-Driven Architecture composed of Pure Functions**, where **every word, set of words, versicle, or passage is formalized as a Matrix**, and **all calculations, transformations, directional extractions, and evaluations are executed strictly through Matrix Multiplications**.

### The Five Non-Negotiable Laws:
1. **The Universal Linguistic Matrix Model (ULMM):**
   Every textual entity is formalized as a matrix or tensor over $\mathbb{Z}$:
   - Single character: Scalar Matrix $M \in \mathcal{M}_{1 \times 1}(\mathbb{Z})$.
   - Word of length $L$: Row Vector $\mathbf{w} \in \mathcal{M}_{1 \times L}(\mathbb{Z})$ or Column Vector $\mathbf{v} \in \mathcal{M}_{L \times 1}(\mathbb{Z})$.
   - Versicle (16 uncials): Square Matrix $M \in \mathcal{M}_{4 \times 4}(\mathbb{Z})$.
   - Passage (27 uncials): 3-Tensor / Matricized Array $\mathcal{T} \in \mathbb{Z}^{3 \times 3 \times 3}$.
   - 4D Hypercube Passage: Coordinate Matrix $V \in \mathcal{M}_{16 \times 4}(\{-1, +1\})$.
2. **All Operations via Pure Matrix Multiplications:**
   Every computation must be executed as a linear algebra matrix operation:
   - **Gematria sums:** Bilinear forms ($\mathbf{w} \cdot \mathbf{1}_{L \times 1}$ or $\mathbf{1}_{1 \times r} \cdot M \cdot \mathbf{1}_{c \times 1}$).
   - **Spatial reflections:** Permutation matrix multiplications ($M \cdot J_4$ horizontal, $J_4 \cdot M$ vertical).
   - **Diagonals:** Trace operators ($\text{Tr}(M) = \mathbf{1}^T (M \odot I) \mathbf{1}$ and $\text{Tr}(M \cdot J_4)$).
   - **Directional rays:** Selection matrix multiplications ($\mathbf{v}_{\text{ray}} = S_{\text{ray}} \cdot \text{vec}(M)$).
   - **Temple partitions:** Idempotent projector matrices ($\Sigma_{\text{wall}} = \mathbf{1}^T (M \odot \Pi_{\text{wall}}) \mathbf{1}$).
   - **Atbash cipher:** Affine matrix multiplication ($H_{\text{ord}} \equiv -G_{\text{ord}} \cdot J_4 + 23 \cdot \mathbf{1} \pmod{24}$).
   - **4D Hypercube rotations:** $SO(4)$ orthogonal matrix multiplications ($V \cdot R_P(\theta)^T$).
3. **Pure Functions Only (FaaC - Function-as-a-Component):**
   Every function is a deterministic mathematical mapping: $f: X \to Y$. Given identical inputs, it always returns identical outputs. Inputs are immutable (`readonly`), with zero side effects, no global mutable state, and no direct disk/network I/O.
4. **First Model the Types (`<fn>.types.ts`):**
   Before authoring tests or code, the domain types, parameter records, and return interfaces must be formulated in `<function-name>.types.ts`. Strict TypeScript with zero `: any`, zero `as any`, and zero `@ts-ignore`.
5. **Then Model the Tests (`<fn>.test.ts`):**
   Before implementing code, an exhaustive TDD unit test suite must be authored in `<function-name>.test.ts` asserting mathematical invariants, edge cases, zero-value conditions, out-of-bounds protection, and output immutability (RED phase).

---

## 2. Directory Hierarchy

```text
geometry/
├── src/                               # Refactored Component Tree
│   ├── matrix-engine/                 # FOUNDATIONAL LINEAR ALGEBRA CORE
│   │   ├── matrix-multiply/           # Pure A · B
│   │   ├── matrix-vector-multiply/    # Pure A · x
│   │   ├── bilinear-sum/              # Pure 1^T · M · 1 (Grand Total Invariant)
│   │   ├── trace-operator/            # Pure Tr(M) (Main Diagonal)
│   │   ├── antitrace-operator/        # Pure Tr(M · J) (Anti-Diagonal Invariant)
│   │   ├── permutation-exchange/      # Pure M · J (horizontal) and J · M (vertical)
│   │   ├── projection-slice/          # Pure S · vec(M) (Linear Ray Extractor)
│   │   ├── hadamard-product/          # Pure A ⊙ B (Temple Projectors)
│   │   ├── modular-matrix-multiply/   # Pure A · B mod m
│   │   ├── modular-matrix-inverse/    # Pure M^{-1} mod m via adjugate
│   │   ├── affine-transform/          # Pure K · M + B mod m
│   │   └── index.ts
│   │
│   ├── numerals/                      # Words & Numbers as Vector Matrices
│   │   ├── format-hebrew-punctuation/
│   │   ├── decompose-hebrew-under-1000/
│   │   ├── to-hebrew/
│   │   ├── decompose-greek-under-1000/
│   │   ├── to-greek/
│   │   ├── from-hebrew/               # Bilinear dot-product parsing
│   │   ├── from-greek/                # Bilinear dot-product parsing
│   │   ├── calculate/
│   │   └── index.ts
│   │
│   ├── matrix-2d/                     # 4×4 Coordinate Matrices & Reflections
│   │   ├── classify-dimension-geometry/
│   │   ├── normalize-uncial-greek/
│   │   ├── extract-square-segment/
│   │   ├── create-square-matrix/
│   │   ├── greek-atbash-char/
│   │   ├── apply-greek-atbash-matrix/
│   │   ├── mirror-matrix/             # Delegates to permutation-exchange (M · J4)
│   │   ├── greek-char-to-isopsephy/
│   │   ├── matrix-to-numerical-grid/  # Delegates to bilinear-sum & trace operators
│   │   ├── format-framed-matrix/
│   │   ├── value-to-mispar-gadol-char/
│   │   ├── numerical-grid-to-hebrew-matrix/
│   │   └── index.ts
│   │
│   ├── cube-3d/                       # Line 1 3D Cube of Grace Tensor (3x3x3)
│   │   ├── normalize-line-1-uncial/
│   │   ├── create-3d-cube-matrix/     # 3-Tensor T ∈ ℤ^{3x3x3}
│   │   ├── get-3d-cube-centroid/
│   │   ├── compute-3d-layer-sums/     # Planar bilinear forms 1^T · T_z · 1
│   │   ├── apply-greek-atbash-3d/
│   │   ├── compute-space-diagonals/   # 3D selection matrices
│   │   ├── trace-3d-cubic-rays/
│   │   ├── run-3d-cube-cipher/
│   │   └── index.ts
│   │
│   ├── coupling/                      # Dual-Seal Coupling Tensor
│   │   ├── calculate-dual-seal-coupling/ # 1^T · T_cube · 1 + 1^T · M_matrix · 1 = 8973
│   │   └── index.ts
│   │
│   ├── keystone/                      # Keystone Tav (0,2) Selection & Radiance
│   │   ├── filter-keystone-word-paths/
│   │   ├── get-canonical-keystone-words/
│   │   ├── calculate-keystone-radiance/ # Displacement matrix Δ = [r - 0, c - 2]
│   │   ├── format-keystone-report/
│   │   └── index.ts
│   │
│   ├── temple/                        # Temple Partition Idempotent Projectors
│   │   ├── is-outer-wall-coordinate/
│   │   ├── is-inner-sanctuary-coordinate/
│   │   ├── decompose-temple-structure/# Π_wall & Π_throne projector decomposition
│   │   ├── format-temple-report/
│   │   └── index.ts
│   │
│   ├── phrases/                       # Continuous Phrasal Permutation Graph
│   │   ├── calculate-coordinate-distance/
│   │   ├── verify-eulerian-circuit/   # Directed permutation matrix P_eulerian (4144)
│   │   ├── generate-hamiltonian-sentences/
│   │   ├── get-canonical-46-chained-phrases/
│   │   ├── find-contiguous-chains/
│   │   ├── format-phrases-document/
│   │   ├── export-phrases-document/
│   │   └── index.ts
│   │
│   ├── tesseract-4d/                  # 4D Hypercube Coordinate Matrix (16×4)
│   │   ├── get-tesseract-vertices/    # Coordinate matrix V ∈ {-1, +1}^{16×4}
│   │   ├── get-tesseract-edges/       # Adjacency matrix A_Q4
│   │   ├── rotate-4d/                 # V · R_P(θ)^T across 6 planes
│   │   ├── rotate-4d-composite/
│   │   ├── project-4d-to-3d/
│   │   ├── project-tesseract/
│   │   ├── compute-keystone-hyper-cross/ # A_Q4 · e_2 = 1331 = 11³
│   │   ├── partition-tesseract-temple/   # Centroid (0, 0, 0, 0)
│   │   ├── compute-4d-gray-code-ribbon/  # Hamiltonian permutation cycle
│   │   ├── calculate-dual-16-matrix-coupling/ # 1^T · M · 1 + 1^T · C · 1 = 6717
│   │   ├── build-tesseract-4d/
│   │   └── index.ts
│   │
│   ├── colophon/                      # 16-Letter Colophon Matrix (4×4)
│   ├── hill-cipher/                   # Hill Cipher Cryptanalysis & Invertibility
│   │   ├── test-hill-invertibility/
│   │   ├── compute-modular-matrix-inverse/
│   │   ├── recover-hill-key/          # Known-Plaintext solve K = C · P^{-1} mod p
│   │   ├── apply-affine-hill-cipher/  # c = K · p + b mod m
│   │   ├── verify-affine-hill-equivalence/ # Proof: H_ord = -G_ord · J4 + 23 mod 24
│   │   ├── measure-avalanche-diffusion/
│   │   └── index.ts
│   │
│   ├── ray-tracing-2d/                # S_ray selection matrices on vec(M)
│   ├── deduplication/                 # Root-lemma master cards
│   ├── synthesis/                     # Dynamic algorithmic ranking
│   ├── visualizer/                    # Projections, SVGs, Three.js, MathBox
│   └── server/                        # Zero-dependency Bun.serve visualizer server
│
├── index.ts                           # Backwards-compatible root barrel
└── cipher-matrix.ts                   # Backwards-compatible cipher facade
```

---

## 3. The 4-Stage Micro-Loop Protocol per Component

```text
[Trigger: Next Function in REFACTORING_PLAN.md]
                            │
                            ▼
    === STAGE 1: MODEL TYPES FIRST (component-type-architect) ===
    • Create `<domain>/<function-name>/<function-name>.types.ts`
    • Formulate strictly typed matrix/vector interfaces (all fields `readonly`)
    • Formulate mathematical parameters and invariant return contracts
    • Zero `: any`, zero `as any`, zero `@ts-ignore`
                            │
                            ▼
    === STAGE 2: MODEL TESTS SECOND [TDD RED] (component-test-multiplier) ===
    • Create `<domain>/<function-name>/<function-name>.test.ts`
    • Import types and pending pure function from `./<function-name>.ts`
    • Author unit tests for:
        - Exact linear algebra matrix multiplication results
        - Dimension and determinant validation
        - Immutability assertions (arguments never mutated)
        - Mathematical invariants (sums, traces, eigenvalues)
    • Verify tests fail cleanly on missing implementation (RED)
                            │
                            ▼
    === STAGE 3: PURE IMPLEMENTATION THIRD [TDD GREEN] (component-pure-implementer) ===
    • Create `<domain>/<function-name>/<function-name>.ts`
    • Implement pure deterministic function strictly via matrix multiplications
    • Create `<domain>/<function-name>/index.ts` re-exporting function and types
    • Update domain-level `index.ts` and public facades (`cipher-matrix.ts`, `index.ts`)
                            │
                            ▼
    === STAGE 4: HEALING & VERIFICATION (component-healing-verifier) ===
    • Run `bun test <component-test>`
    • Run global `bun test` ensuring 0 regressions across all 450+ tests
    • Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`
    • Catch and repair any matrix dimension or type discrepancies immediately
    • Mark function completed and advance to the next function non-stop
```

---

## 4. Execution Command

```bash
opencode run --auto --agent component-refactor-orchestrator "Execute REFACTORING_PLAN.md sequentially from Phase 1 to Phase 13 non-stop until all functions are refactored into pure matrix components and bun test is 100% green."
```
