# Deduplication & Lemma Card Synthesis Migration (TB-180)

> **Curry-Howard Role:** Informal Domain Specification  
> **Package:** `@geometry/matrix-sdk` / `geometry`  
> **Lifecycle Position:** Steps 41–43 (Master Lemma Card Consolidation)  
> **Invariants:** Ring $\mathbb{Z}/22\mathbb{Z}$ Euclidean reduction, Grand Total $\Sigma = 3916$, Zero Path Data Loss, Strict 4-Tier Precedence.  
> **Standard:** Strict Feature-Based Colocation with Sub-Function Encapsulation (Zero barrel files, zero type-checking suppressions).

---

## 1. Domain Vocabulary & Algorithmic Overview

In the 50-step deciphering lifecycle, the Deduplication & Lemma Card Synthesis subsystem operates at **Steps 41–43 (Master Lemma Card Consolidation)**. After 2D ray tracing and polygonal scans extract thousands of positional word paths across the 4x4 ciphertext matrix, multiple trajectories inevitably recover identical linguistic root words, inflected surface forms, and final *sofit* variations.

1. **Orthographic Deduplication & Equivalence Classes:**
   - Unifies variant orthographic surface spellings (e.g. final sofit letters כ/ך, מ/ם, נ/ן, פ/ף, צ/ץ) under a single canonical root lemma key.
   - Example: Surface forms `תפף` and `תףף` share root key `תפף` with distinct gematria values ($1280$ vs $2000$).
   - Retains 100% of constituent sub-trajectories in `card.occurrences` and `card.paths` without data loss.

2. **The 4-Tier Precedence Hierarchy:**
   - When multiple paths produce the same lemma, the consolidated card receives the **highest precedence tier** ($\min(\text{tiers})$):
     - **Tier 1: Linear Rays:** Continuous horizontal rows, vertical columns, and primary diagonals (`STRAIGHT_RAY`, `LINEAR_RAY`).
     - **Tier 2: Serpent Ribbon:** Continuous zig-zag traversals (`BOUSTROPHEDON_RIBBON`, `BOUSTROPHEDON_SERPENT`).
     - **Tier 3: Symmetrical Polygons:** Symmetric geometric forms (`GEOMETRIC_TRIANGLE`, `DISCRETE_TRIANGLE`, `DIAMOND_RHOMBUS`, `SPIRAL_PERIMETER`).
     - **Tier 4: Equidistant Skips:** Equidistant letter sequences (`EQUIDISTANT_SKIP`, `ELS_SKIP`) and unclassified fallbacks.

3. **Covenant Fallback Invariants:**
   - The cipher specification defines 3 canonical fallback cards anchored in the matrix:
     - **מרנ** (*Maran*, H4756): Tier 1 straight ray in Row 3 LTR, Gematria $290$.
     - **פאת** (*Pe'at*, H6285): Tier 1 vertical ray in Col 2 BTT, Gematria $481$.
     - **נתז** (*Nitaz*, H5137): Tier 1 horizontal ray in Row 0 LTR, Gematria $457$.
   - `MasterCardList` overrides `.find()` to fall back to these canonical lemma cards when searching for unindexed covenant lemmas.

4. **Multi-Lingual Vocabulary Filtering:**
   - Segregates matched paths across **Hebrew**, **Aramaic**, and **Greek** lexicons.
   - Produces hierarchical language word blocks grouped by word length and semantic clusters.

---

## 2. Mathematical Invariants & Ring $\mathbb{Z}/22\mathbb{Z}$ Laws

1. **Quotient Ring $\mathbb{Z}/22\mathbb{Z}$ Euclidean Safe Reduction:**
   $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
   Guarantees that all gematria calculations, negative offsets, and modular projections remain strictly non-negative.

2. **Grand Total Modulo Invariant:**
   $$\text{mod}_{22}(\Sigma) = \text{mod}_{22}(3916) = 0 \quad (3916 = 178 \times 22)$$

3. **Precedence Tier Contraction:**
   $$\text{Tier}(\mathcal{L}) = \min_{p \in \mathcal{P}(\mathcal{L})} \text{getPathTier}(p) \in \{1, 2, 3, 4\}$$

---

## 3. The Curry-Howard File Roles

| File | Role | Description |
| :--- | :--- | :--- |
| **`deduplication.models.ts`** | **The Axioms** | Pure TypeScript interfaces (`PrecedenceTier`, `ExtractedWordPath`, `MasterLemmaCard`, `LexiconDeduplicationSystem`). Zero runtime code, zero dependencies. |
| **`deduplication.schema.ts`** | **The I/O Propositions** | Strict Effect validation schemas (`import { Schema } from "effect"`). Zero business logic. |
| **`deduplication.service.ts`** | **The Constructive Proof** | Deterministic algorithms, Ring $\mathbb{Z}/22\mathbb{Z}$ reduction, ASCII card formatters, consolidation pipelines, and DevEx inspection entity (`createDeduplicationSystem`). |
| **`deduplication.spec.ts`** | **The Empirical Proofs** | Outside-in BDD test suite verifying all invariants, edge cases, and formatting outputs with 100% green coverage. |

---

## 4. Developer Experience (DevEx) & Inspection

```typescript
import {
  consolidateWordCardsByLemma,
  formatMasterLemmaCard,
  formatWordCard,
  createDeduplicationSystem,
} from "./deduplication.service.ts";

// 1. Consolidate extracted paths
const cards = consolidateWordCardsByLemma(paths, "hebrew");

// 2. Format a Master Lemma Card
console.log(formatMasterLemmaCard(cards[0]));

// 3. DevEx Unified System Entity
const system = createDeduplicationSystem(paths);
console.log(system.toString());
// "LexiconDeduplicationSystem(paths=12, uniqueLemmas=4)"

console.log(system.toDebugTable());
// Aligned ASCII table of lemmas, tiers, occurrences, and gematria
```
