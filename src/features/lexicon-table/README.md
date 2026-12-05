# Non-Hebrew Speaker Permutation Table Component (ABC ➔ CBA ➔ CAB)

> **Curry-Howard Role:** Informal Domain Specification  
> **Package:** `@geometry/matrix-sdk`  
> **Invariants:** Ring $\mathbb{Z}/22\mathbb{Z}$ Euclidean reduction, 100% offline purity, zero barrel files.

## 1. Domain Overview & Purpose
Non-Hebrew speakers investigating ancient cipher matrices encounter coordinate sequences and extracted consonantal paths. Western reading direction moves left-to-right ($ABC$), whereas Semitic tongues (Hebrew, Aramaic) read right-to-left ($CBA$). Ancient cipher systems (such as Temurah, anagrammatic permutation, and Gilgul) frequently encrypt roots in non-standard permutations ($CAB$, $BCA$, etc.).

This component provides:
1. **Permutation Generation:** Decomposes any extracted path or consonantal cluster into direct Western reading ($ABC$), canonical Semitic reverse ($CBA$), and exhaustive multiset anagrams ($CAB$, etc.).
2. **Non-Hebrew Reader Assistance:** Generates phonetic pronunciation guides and Latin transliterations for every consonant and assembled word.
3. **Lexical Cross-Referencing:** Validates each permutation against ancient Semitic lexicons (Biblical Hebrew, Aramaic, Talmudic Jastrow) and attaches definitions, era classifications, and Strong's concordance tags.
4. **Coordinate Path Preserving:** Tracks matrix grid coordinates $(row, col)$ through every permutation step.
5. **DevEx Inspection:** Provides terminal-friendly `.toString()`, `.toJSON()`, and `.toDebugTable()` ASCII views.

---

## 2. Mathematical Invariants in Ring $\mathbb{Z}/22\mathbb{Z}$
- **Euclidean Modulo Reduction:**
  $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
- **Multiset Invariant Conservation:**
  Given an input multiset of consonants $S = \{c_1, c_2, \dots, c_k\}$, the additive gematria sum and modular residue in Ring $\mathbb{Z}/22\mathbb{Z}$ are strictly invariant across all permutations:
  $$\Sigma_{\text{gematria}}(\pi(S)) = \sum_{i=1}^k \text{gem}(c_i) = \text{const}$$
  $$\text{Residue}_{22}(\pi(S)) = \text{safeMod22}\left(\sum_{i=1}^k \text{gem}(c_i)\right) = \text{const}$$
- **Multinomial Cardinality:**
  For multiset with letter frequencies $k_i$, the total unique permutations equal:
  $$N_{\text{unique}} = \frac{(\sum k_i)!}{\prod k_i!}$$

---

## 3. Direction Classification State Machine
Each permutation is classified by its original index mapping $\sigma = [\sigma_0, \sigma_1, \dots, \sigma_{n-1}]$:
- **`direct` ($ABC$):** $\forall i \in [0, n-1], \sigma_i = i$.
- **`hebrew_reverse` ($CBA$):** $\forall i \in [0, n-1], \sigma_i = n - 1 - i$ (for $n > 1$).
- **`anagram` ($CAB$, $BCA$, etc.):** Any non-identity, non-reverse bijective mapping.

---

## 4. The Curry-Howard File Roles
- `lexicon-table.models.ts`: Pure TypeScript domain interfaces (The Axioms). Zero runtime code.
- `lexicon-table.schema.ts`: Strict Effect validation schemas (The I/O Propositions).
- `lexicon-table.service.ts`: Pure deterministic mathematical logic satisfying tests and types (The Constructive Proof).
- `lexicon-table.spec.ts`: Colocated unit and integration test suite (The Empirical Proofs).

---

## 5. Mandatory TSDoc Standard
Every public function, interface, and class includes comprehensive TSDoc annotations detailing:
1. Mathematical algorithm and Ring $\mathbb{Z}/22\mathbb{Z}$ formula.
2. Time and space complexity ($O(N)$, $O(N! \cdot N)$).
3. Complete runnable `@example` blocks with self-contained TypeScript code.
