# Hebrew Phonetic AI Agent Specification & Evaluator Bridge

> **Curry-Howard Role:** Informal Domain Specification  
> **Package:** `@geometry/matrix-sdk`  
> **Lifecycle Position:** Step 42 (AI Linguistic Filtration & Phonetic Interpretation)  
> **Invariants:** Ring $\mathbb{Z}/22\mathbb{Z}$ Euclidean reduction, 100% offline purity, zero barrel files.

## Domain Overview
Defines and executes the mathematical and algorithmic proofs for the Hebrew Phonetic AI Agent Specification & Evaluator Bridge.
This module connects matrix extractions and permutation tables with physiological phonetic categorization from *Sefer Yetzirah* (2:3), computing Hamming distance on 4-character soundex signatures, detecting homophones, and producing deterministic prompts for the `hebrew-phonetic-agent`.

## Physiological Point of Articulation (Sefer Yetzirah 2:3)
The 22 Hebrew consonants partition into five anatomical speech organs:
1. **Guttural (גרוניות, Throat):** `א`, `ה`, `ח`, `ע` ──► `G`
2. **Palatal (חיכיות, Palate):** `ג`, `י`, `כ`, `ך`, `ק` ──► `P`
3. **Lingual (לשוניות, Tongue):** `ד`, `ט`, `ל`, `נ`, `ן`, `ת` ──► `L`
4. **Dental (שיניות, Teeth):** `ז`, `ס`, `צ`, `ץ`, `ר`, `ש` ──► `D`
5. **Labial (שפתיים, Lips):** `ב`, `ו`, `מ`, `ם`, `פ`, `ף` ──► `B`

### Sofit Invariance
Final forms (`ך`, `ם`, `ן`, `ף`, `ץ`) map to identical speech organ codes as medial forms (`כ`, `מ`, `נ`, `פ`, `צ`).

## Mathematical Invariants
1. **Euclidean Modulo Reduction in Ring $\mathbb{Z}/22\mathbb{Z}$:**
   $$\text{safeMod22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
2. **Discrete Soundex Hamming Distance:**
   $$d(a, b) = \sum_{i=0}^3 [s_a[i] \neq s_b[i]] \in [0, 4]$$
3. **Phonetic Similarity Metric:**
   $$\text{score}(a, b) = 1.0 - \frac{d(a, b)}{4} \in [0.0, 1.0]$$
4. **Conserved Invariants:** Word gematria and residue $\pmod{22}$ are strictly invariant under anagrammatic permutations.

## The Curry-Howard File Roles
- `phonetic-evaluator.models.ts`: Pure TypeScript domain interfaces (The Axioms). Zero runtime code.
- `phonetic-evaluator.schema.ts`: Strict Effect validation schemas (The I/O Propositions).
- `phonetic-evaluator.service.ts`: Pure deterministic mathematical logic satisfying tests and types (The Constructive Proof).
- `phonetic-evaluator.spec.ts`: Colocated unit and integration test suite (The Empirical Proofs).

## Mandatory TSDoc Standard
Every public function, interface, and class includes comprehensive TSDoc annotations detailing:
1. Mathematical algorithm and Ring $\mathbb{Z}/22\mathbb{Z}$ formula.
2. Time and space complexity ($O(N)$).
3. Complete runnable `@example` blocks with self-contained TypeScript code.
