# EMET Squared Lines Subgroup in Codex Diplomatic Matrices

> **Proof Role:** The Informal Specification  
> **Package:** `@geometry/matrix-sdk` / `geometry`  
> **Invariants:** Bijective Alpha-Omega Inversion, Euclidean Reduction in Quotient Ring $\mathbb{Z}/22\mathbb{Z}$, Chebyshev Distance Contiguity Metric.

---

## 1. Domain Vocabulary & Mathematical Proof

The Hebrew word **אֶמֶת** (*Emet* — "Truth / Faithfulness") is composed of three consonantal roots:
1. **א** (*Aleph*, numerical value $1$)
2. **מ** (*Mem*, numerical value $40$)
3. **ת** (*Tav*, numerical value $400$)

In our 24-letter Greek Atbash Reciprocal Inversion ($\alpha \leftrightarrow \omega$) followed by spatial horizontal reflection (LTR $\to$ RTL) and Mispar Gadol transposition:
- **Ε** (Epsilon, 5th letter) inverts to **Υ** (Upsilon, 20th letter, numerical $400$) $\implies$ **ת** (*Tav*).
- **Ω** (Omega, 24th letter) inverts to **Α** (Alpha, 1st letter, numerical $1$) $\implies$ **א** (*Aleph*).
- **Ν** (Nu, 13th letter) inverts to **Μ** (Mu, 12th letter, numerical $40$) $\implies$ **מ** (*Mem*).

### The Constructive Invariant
Any Greek uncial diplomatic line configured as a planar square matrix ($N \times N$) that concurrently contains the character set $\{\text{Ε}, \Omega, \text{Ν}\}$ is **constructively guaranteed** to contain the letters $\{\text{א}, \text{מ}, \text{ת}\}$ of **אֶמֶת** after the matrix transposition.

---

## 2. Matrix Topologies

Lines are categorized into two structural varieties:
1. **Native Squared Lines:** Character count $L \in \{4, 9, 16, 25\}$ forming $2 \times 2, 3 \times 3, 4 \times 4, 5 \times 5$ grids directly.
2. **Amen-Coupled Squared Lines:** Diplomatic lines of length $L \in \{5, 12, 21, 60\}$ coupled with the ancient liturgical terminator `ΑΜΗΝ` ($4$ characters) to complete an exact square grid of dimensions $3 \times 3, 4 \times 4, 5 \times 5, 8 \times 8$.

---

## 3. Database Schema (`square_lines_emet`)

The persistent table in `data/manuscripts/manuscripts.db`:
```sql
CREATE TABLE square_lines_emet (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  source_line_id INTEGER NOT NULL REFERENCES manuscript_lines(id),
  codex_id TEXT NOT NULL,
  book TEXT NOT NULL,
  chapter INTEGER NOT NULL,
  verse INTEGER NOT NULL,
  column_num INTEGER NOT NULL,
  line_num INTEGER NOT NULL,
  line_id TEXT NOT NULL,
  raw_text TEXT NOT NULL,
  uncial_clean TEXT NOT NULL,
  is_amen_coupled INTEGER NOT NULL,
  matrix_dimension INTEGER NOT NULL,
  square_uncial TEXT NOT NULL,
  greek_isopsephy INTEGER NOT NULL,
  ring_residue_22 INTEGER NOT NULL,
  hebrew_letters TEXT NOT NULL,
  aleph_coords TEXT NOT NULL,
  mem_coords TEXT NOT NULL,
  tav_coords TEXT NOT NULL,
  min_chebyshev_span INTEGER NOT NULL,
  is_contiguous_emet INTEGER NOT NULL
);
```
