# Ingestion Pipelines: Ancient Lexicons & Great Uncial Codices

> **Curry-Howard Role:** Informal Domain Specification  
> **Package:** `@geometry/matrix-sdk`  
> **Lifecycle Position:** Steps 1–2 (Manuscript Diplomatic Transcription) & Step 42 (Ancient Lexicon Sieve)  
> **Invariants:** Ring $\mathbb{Z}/22\mathbb{Z}$ Euclidean reduction, 100% offline purity, zero barrel files.

---

## 1. Great Uncial Codices Ingestion (Codex Sinaiticus, Vaticanus, Alexandrinus)

The 3 Great Uncial Codices provide direct diplomatic transcriptions indexed into SQLite `manuscripts.db`:

1. **Codex Sinaiticus ($\aleph$ / GA 01):**
   - 4th c. AD (~330–360 AD), British Library (Add MS 43725) & Saint Catherine's Monastery.
2. **Codex Alexandrinus (A / GA 02):**
   - 5th c. AD (~400–440 AD), British Library (Royal MS 1. D. VIII).
3. **Codex Vaticanus (B / GA 03):**
   - 4th c. AD (~325–350 AD), Vatican Library (Vat.gr.1209).

### Geometric Candidate Matrix Sieve
- **4x4 Square Candidate:** Line length $N = 16$ characters (`is_square_16 = 1`).
- **5x5 Square Candidate:** Line length $N = 25$ characters (`is_square_25 = 1`).
- **3x3x3 Volumetric Cube Candidate:** Line length $N = 27$ characters (`is_cube_27 = 1`).
- **MTA Anchor:** Detection of $\text{Mu} (\text{Μ})$, $\text{Tau} (\text{Τ})$, and $\text{Alpha} (\text{Α})$ consonantal coupling.

### Codices Ingestion Curry-Howard Files
- `codices-ingestion.models.ts`: Pure TypeScript domain interfaces (The Axioms).
- `codices-ingestion.schema.ts`: Strict Effect validation schemas (The I/O Propositions).
- `codices-ingestion.service.ts`: Deterministic normalization, Ring $\mathbb{Z}/22\mathbb{Z}$ reduction, isopsephy, and SQLite persistence (The Constructive Proof).
- `codices-ingestion.spec.ts`: Unit and integration BDD test suite (The Empirical Proofs).
- `download-codices.ts`: Automated multi-codex fetcher and SQLite indexing script.

---

## 2. Jastrow Part 2 Ingestion & Second-Half Alphabet Population (Nun to Tav)

The ancient Semitic Hebrew and Aramaic consonant set comprises 22 canonical letter forms mapped onto quotient ring $\mathbb{Z}/22\mathbb{Z}$:

1. **Part 1 (Alef to Mem — First Half, 13 Consonants):**
   - Characters: `א`, `ב`, `ג`, `ד`, `ה`, `ו`, `ז`, `ח`, `ט`, `י`, `כ`, `ל`, `מ`
   - Ring Residues: $\{0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12\} \subset \mathbb{Z}/22\mathbb{Z}$
   - Covered in initial Jastrow dataset (`jastrow-part1.jsonl`).

2. **Part 2 (Nun to Tav — Second Half, 9 Consonants):**
   - Characters: `נ`, `ס`, `ע`, `פ`, `צ`, `ק`, `ר`, `ש`, `ת`
   - Ring Residues: $\{13, 14, 15, 16, 17, 18, 19, 20, 21\} \subset \mathbb{Z}/22\mathbb{Z}$
   - Ingested via `jastrow-part2.jsonl`, completing full lexical coverage from 16,250 entries to 32,000+ ancient Semitic lemmas.

3. **Terminal Sofit Variants:**
   - `ך` (Final Kaf) $\to$ `כ` (Ordinal 10, Part 1)
   - `ם` (Final Mem) $\to$ `מ` (Ordinal 12, Part 1)
   - `ן` (Final Nun) $\to$ `נ` (Ordinal 13, Part 2)
   - `ף` (Final Pe) $\to$ `פ` (Ordinal 16, Part 2)
   - `ץ` (Final Tsadi) $\to$ `צ` (Ordinal 17, Part 2)

---

## 2. Mathematical Invariants of Ring $\mathbb{Z}/22\mathbb{Z}$

All modular calculations must enforce safe Euclidean modulo reduction:
$$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$

Key Invariants:
- **Alphabet Sum Invariant:**
  $$\sum_{i=0}^{21} i = \frac{21 \times 22}{2} = 231 \equiv 11 \pmod{22}$$
- **Anti-Diagonal Trace Resonance:** $\text{AntiTr}(M) = 92 \equiv 4 \pmod{22}$ matching `נאם` and `מאן`.
- **Grand Total Sum:** $\Sigma = 3916 \equiv 0 \pmod{22}$.

---

## 3. Ingestion State Machine Pipeline

```text
[Raw JSONL Line]
       │
       ▼
[Effect Schema Validation] ──(invalid)──► [Drop / Null Return]
       │ (valid)
       ▼
[Consonantal Normalization] (Strip Nikud & Punctuation: [\u0591-\u05C7])
       │
       ▼
[Gematria & Ring Residue] (Calculate Gematria; mod 22 Euclidean Reduction)
       │
       ▼
[Alphabet Partition Filter]
       ├── Residue 0..12  ──► Part 1: Alef to Mem (JAS_)
       └── Residue 13..21 ──► Part 2: Nun to Tav  (JAS2_)
       │
       ▼
[DevEx Diagnostics] (.toString(), .toJSON(), .toDebugTable())
       │
       ▼
[SQLite Batch Transaction] (Atomic WAL Insert into entries Table)
```

---

## 4. The Curry-Howard File Roles

- `jastrow-ingestion.models.ts`: Pure TypeScript domain interfaces (The Axioms). Zero runtime code. Zero external dependencies.
- `jastrow-ingestion.schema.ts`: Strict Effect validation schemas (The I/O Propositions).
- `jastrow-ingestion.service.ts`: Pure deterministic mathematical logic satisfying tests and types (The Constructive Proof).
- `jastrow-ingestion.spec.ts`: Colocated unit and integration test suite (The Empirical Proofs).
- `download-dicts.ts`: Automated multi-dictionary fetcher & SQLite ingestion orchestration.

---

## 5. Non-Negotiable Operational Laws

1. **Zero `: any` Types:** Strict compile-time typing throughout.
2. **Zero Type Suppressions:** No `@ts-ignore`, `@ts-expect-error`, or `@ts-nocheck`.
3. **Purity & Offline Determinism:** Core models and services never make network requests.
4. **DevEx Inspection Methods:** Summary statistics must provide `.toString()`, `.toJSON()`, and `.toDebugTable()`.
