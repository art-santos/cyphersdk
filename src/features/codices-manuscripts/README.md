# Codices Manuscript Query Engine Migration (TB-184)

> **Curry-Howard Role:** Informal Domain Specification  
> **Package:** `@geometry/matrix-sdk`  
> **50-Step Lifecycle Position:** Steps 1–2 (Manuscript Diplomatic Transcription)  
> **Invariants:** Ring $\mathbb{Z}/22\mathbb{Z}$ Euclidean reduction, 100% offline purity, zero barrel files.

---

## 1. Domain Vocabulary & Concepts

- **Great Uncial Codices:** The three 4th–5th century AD master parchment manuscripts containing the Greek scriptural text:
  - `sinaiticus` ($\aleph$ / 01): 4th c. AD (~330–360 AD), British Library Add MS 43725.
  - `alexandrinus` (A / 02): 5th c. AD (~400–440 AD), British Library Royal MS 1. D. VIII.
  - `vaticanus` (B / 03): 4th c. AD (~325–350 AD), Vatican Library Vat.gr.1209.
- **Diplomatic Transcription:** Exact scribal character representation preserving physical line breaks, column counts, punctuation, and contractions without eclectic harmonization.
- **Nomina Sacra:** Ancient scribal contractive abbreviations (e.g. $\overline{\Theta\Sigma}$ $\rightarrow$ $\Theta\text{ΕΟΣ}$, $\overline{\text{Ι}\Sigma}$ $\rightarrow$ $\text{ΙΗΣΟΥΣ}$, $\overline{\text{Χ}\Sigma}$ $\rightarrow$ $\text{ΧΡΙΣΤΟΣ}$) marked by overlines.
- **MTA Anchor:** Detection of Greek consonants $\text{Mu}$ ($\text{M}$), $\text{Tau}$ ($\text{T}$), and vowel $\text{Alpha}$ ($\text{A}$) concurrently on a transcription line, indicating coupling to ancient colophon matrix structures.
- **Geometric Topologies:** Classification of diplomatic line uncial character counts into matrix geometries:
  - $16$ characters: $4 \times 4$ Planar Square Matrix.
  - $25$ characters: $5 \times 5$ Expanded Square Matrix.
  - $27$ characters: $3 \times 3 \times 3$ Volumetric Cube.
  - Other counts: Non-matrix lines (`"none"`).
- **Milesian Greek Isopsephy:** Ancient Greek additive numeral mapping ($\text{Alpha} = 1, \dots, \text{Omega} = 800$).
- **`CodexQueryEngine`:** In-memory, zero-network, offline query engine providing deterministic verse querying, geometric line filtering, census aggregation, and DevEx diagnostics.

---

## 2. Mathematical Invariants in Ring $\mathbb{Z}/22\mathbb{Z}$

All modular valuations and ring reductions strictly adhere to Euclidean reduction:

$$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$

Conserved Monorepo Invariants:
1. **Grand Total Sum:** $\Sigma = \sum_{i,j} M_{i,j} = 3916 \equiv 0 \pmod{22}$
2. **Corner Diagonal Coupling:** $M_{0,0} + M_{0,C-1} + M_{R-1,0} + M_{R-1,C-1} = 1690 \equiv 18 \pmod{22}$
3. **Anti-Diagonal Trace:** $\text{AntiTr}(M) = 92 \equiv 4 \pmod{22}$
4. **Main Diagonal Trace:** $\text{Tr}(M) = 1720 \equiv 4 \pmod{22}$

---

## 3. The Curry-Howard File Roles

| File | Proof Role | Description |
| :--- | :--- | :--- |
| `codices.models.ts` | **The Axioms** | Pure TypeScript domain types and algebraic interfaces. Zero runtime code, zero external dependencies. |
| `codices.schema.ts` | **The I/O Propositions** | Strict Effect schemas (`Schema`) validating data entering/exiting query engine boundaries. |
| `codices.service.ts` | **The Constructive Proof** | Pure functional algorithms, normalization, isopsephy, query engine, and SQLite database persistence. |
| `codices.spec.ts` | **The Empirical Proofs** | Colocated Bun unit and integration BDD test suite asserting invariants and behavior. |

---

## 4. Non-Negotiable Operational Laws

1. **Zero Barrel Files:** No `index.ts` in feature folders. Consumers import directly from `.service.ts`, `.models.ts`, or `.schema.ts`.
2. **Zero Suppressions & Zero `: any`:** No `@ts-ignore`, `@ts-expect-error`, or `any` types.
3. **100% Offline Purity:** Pure functions and query engine operate completely in-memory with zero network I/O.
4. **DevEx Inspection Standard:** All major diagnostic interfaces implement `.toString()`, `.toJSON()`, and `.toDebugTable()`.
