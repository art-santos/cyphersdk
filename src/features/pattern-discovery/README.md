# Pattern Discovery & Negative Elimination Sieve Migration

> **Curry-Howard Role:** Informal Domain Specification  
> **Package:** `@geometry/matrix-sdk`  
> **Lifecycle Position:** Steps 43–45 (Elimination Sieve & Invariant Discovery)  
> **Invariants:** Ring $\mathbb{Z}/22\mathbb{Z}$ Euclidean reduction, 100% offline purity, zero barrel files.

---

## 1. Domain Vocabulary & Mathematical Invariants

The **Pattern Discovery & Negative Elimination Sieve** component operates across Steps 43–45 of the 50-step deciphering lifecycle:

1. **Step 43: Negative Elimination Sieve & Noise Discard State Machine:**
   Partitions candidate lemma cards universe $C$ into active surviving ($S$) and discarded trash ($T$) collections:
   $$C = S \sqcup T, \quad S \cap T = \emptyset$$
   - Idempotent loading of candidates by unique ID.
   - Forensic audit trail preservation recording elimination reasons and timestamps.
   - Restoration of discarded candidates back to active surviving state.
   - Topological keystone junction detection where degree $D(r, c) \ge \text{minDegree}$.
   - Circuit Inversion matching under 180° central point reflection:
     $$r' = R - 1 - r, \quad c' = C - 1 - c$$

2. **Step 44: Core Algebraic Invariants & Number-Theoretic Harmonies:**
   - **Grand Total Sum:** $S = \sum_{i,j} M_{i,j} = 3916$ ($44 \times F_{11} = T_{88}$).
   - **Four Corners Sum:** $C = M_{0,0} + M_{0,C-1} + M_{R-1,0} + M_{R-1,C-1} = 1690$.
   - **Anti-Diagonal Trace:** $\text{AntiTr}(M) = \sum_{i=0}^{N-1} M_{i, N-1-i} = 92$.
   - **Main Diagonal Trace:** $\text{Tr}(M) = \sum_{i=0}^{N-1} M_{i,i} = 1720$.
   - **Concentric Sanctuary Partition:**
     - Outer wall perimeter (12 cells in 4x4): 3794
     - Inner sanctuary chamber (4 cells in 4x4): 122
     - Exact conservation: $3794 + 122 = 3916$.
   - **Tri-Matrix Pole Rotation Theorem:**
     Poles $1690$ and $92$ cycle predictably across Main Diagonal, Anti-Diagonal, and Four Corners.
   - **Quotient Ring $\mathbb{Z}/22\mathbb{Z}$ Euclidean Reduction:**
     $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
   - **Fibonacci & Triangular Identities:**
     - $44 \times F_{11} = 44 \times 89 = 3916$
     - $T_{88} = \frac{88 \times 89}{2} = 3916$
     - $F_{19} - 4144 = 4181 - 4144 = 37$
     - Prime factorization: $3916 = 2^2 \times 11 \times 89$.

3. **Step 45: Unified Cipher Fingerprint & Authenticity Certification:**
   - Multi-vector composite scoring:
     $$S = 0.40 \cdot S_{\text{alg}} + 0.30 \cdot S_{\text{geo}} + 0.30 \cdot S_{\text{topo}}$$
   - Confidence tiers:
     - `GOLD`: $S \ge 0.95$ (full invariant conservation)
     - `SILVER`: $S \ge 0.85$
     - `BRONZE`: $S \ge 0.70$
     - `REJECTED`: $S < 0.70$
   - Deterministic SHA-256 algebraic and geometric signatures.

---

## 2. The Curry-Howard File Roles

- `pattern-discovery.models.ts`: Pure TypeScript domain interfaces (The Axioms). Zero runtime code.
- `pattern-discovery.schema.ts`: Strict Effect validation schemas (The I/O Propositions).
- `pattern-discovery.service.ts`: Pure deterministic mathematical logic satisfying tests and types (The Constructive Proof).
- `pattern-discovery.spec.ts`: Colocated unit and integration test suite (The Empirical Proofs).

---

## 3. Mandatory TSDoc Standard
Every public function, interface, and class must include comprehensive TSDoc annotations detailing:
1. Mathematical algorithm and Ring $\mathbb{Z}/22\mathbb{Z}$ formula.
2. Time and space complexity ($O(1)$, $O(N)$, $O(R \times C)$).
3. Complete runnable `@example` blocks with self-contained TypeScript code.
