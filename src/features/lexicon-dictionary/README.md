# Unified Semitic Consonantal SQLite Schema (language IN ('hebrew', 'aramaic'))

> **Curry-Howard Role:** Informal Domain Specification  
> **Package:** `@geometry/matrix-sdk`  
> **Invariants:** Ring $\mathbb{Z}/22\mathbb{Z}$ Euclidean reduction, 100% offline purity, zero barrel files.  
> **Lifecycle Position:** Step 42 (Lexical Query Unification)

## Domain Overview
In ancient Semitic cryptanalysis and paleographic matrix decryption, Hebrew and Aramaic share an identical 22-consonant phonetic and orthographic foundation mapping homomorphically to the quotient ring $\mathbb{Z}/22\mathbb{Z}$.

Historical biblical lexicons originally isolated Hebrew lemmas (`WHERE language = 'hebrew'`). The ingestion of the complete Jastrow dictionary (Nun to Tav) introduces Talmudic and Midrashic Hebrew and Aramaic vocabulary (`WHERE language = 'aramaic'`). To guarantee exhaustive lexical query resolution across geometric ray tracings and permutations, this subsystem provisions a unified SQLite schema and view enforcing:
$$\text{language} \in \{\text{'hebrew'}, \text{'aramaic'}\}$$

## Mathematical Invariants in Ring $\mathbb{Z}/22\mathbb{Z}$
1. **Consonantal Alphabet Ring:**
   $$\mathbb{Z}/22\mathbb{Z} = \{0, 1, 2, \dots, 21\}$$
   Where $0 = \text{Alef } (\aleph)$ and $21 = \text{Tav } (\tau)$.
2. **Euclidean Safe Reduction:**
   $$\forall n \in \mathbb{Z}, \quad \text{safeMod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
3. **Sofit Normalization Invariant:**
   Medial and final glyphs share identical ring ordinals:
   $$\text{ord}(כ) = \text{ord}(ך) = 10, \quad \text{ord}(מ) = \text{ord}(ם) = 12, \quad \text{ord}(נ) = \text{ord}(ן) = 13$$
   $$\text{ord}(פ) = \text{ord}(ף) = 16, \quad \text{ord}(צ) = \text{ord}(ץ) = 17$$
4. **Additive Gematria Invariant:**
   The numerical value of a Semitic lemma is the invariant arithmetic sum of its constituent consonants:
   $$G(W) = \sum_{c \in W} \text{value}(c)$$

## The Curry-Howard File Roles
- `lexicon.models.ts`: Pure TypeScript domain interfaces (The Axioms). Zero runtime code. Zero external dependencies.
- `lexicon.schema.ts`: Strict Effect validation schemas (The I/O Propositions).
- `lexicon.ports.ts`: External system dependency interfaces (The Dependency Propositions).
- `lexicon.repo.ts`: SQLite database repository adapter (The Storage Infrastructure Proof).
- `lexicon.service.ts`: Deterministic mathematical algorithms and query builder (The Constructive Proof).
- `lexicon.spec.ts`: Exhaustive BDD unit and integration test suite (The Empirical Proofs).

## Mandatory TSDoc Standard
Every public function, interface, and class includes comprehensive TSDoc annotations detailing:
1. Mathematical algorithm and Ring $\mathbb{Z}/22\mathbb{Z}$ formula.
2. Time and space complexity ($O(1)$ or $O(N)$).
3. Complete runnable `@example` blocks with self-contained TypeScript code.
