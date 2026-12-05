# The 34 and 33 Order-4 Magic Squares ($4 \times 4$)
**Mathematical Proofs, Grid Architectures, and Harmonic Symmetries**

---

## 1. Executive Summary & Mathematical Invariants

An **order-4 magic square** consists of 16 numbers arranged in a $4 \times 4$ grid such that each of the 4 horizontal rows, each of the 4 vertical columns, and both primary corner diagonals sum to the identical **magic constant ($M$)**.

* **The Classical Jupiter Magic Square ($M = 34$):**
  * **Numbers Used:** The 16 consecutive integers $\{1, 2, 3, \dots, 16\}$.
  * **Grand Total Sum ($\sum$):** $136 = \frac{16 \times 17}{2}$.
  * **Row / Column / Diagonal Sum:** $M = \frac{136}{4} = \mathbf{34}$.
  * **Historical Attribution:** Heinrich Cornelius Agrippa (*De Occulta Philosophia*, 1531, Book II) and Albrecht Dürer (*Melencolia I*, 1514).

* **The Harmonic Magic Square ($M = 33$):**
  * **Numbers Used:** 16 distinct integers without repetition: $\{0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 15, 16, 19\}$.
  * **Grand Total Sum ($\sum$):** $132 = 4 \times 33$.
  * **Row / Column / Diagonal Sum:** $M = \mathbf{33}$.
  * **Mathematical Constraint:** An odd constant like $33$ is impossible with consecutive integers or strictly positive integers ($n \ge 1$), requiring non-consecutive integers including $0$.

---

## 2. The Classical $4 \times 4$ Jupiter Magic Square ($M = 34$)

### A. Grid Diagram (Agrippa Standard)

```text
       Col 0      Col 1      Col 2      Col 3
     ┌──────────┬──────────┬──────────┬──────────┐
Row 0│    4     │    14    │    15    │    1     │  Row 0 Sum = 34
     ├──────────┼──────────┼──────────┼──────────┤
Row 1│    9     │    7     │    6     │    12    │  Row 1 Sum = 34
     ├──────────┼──────────┼──────────┼──────────┤
Row 2│    5     │    11    │    10    │    8     │  Row 2 Sum = 34
     ├──────────┼──────────┼──────────┼──────────┤
Row 3│    16    │    2     │    3     │    13    │  Row 3 Sum = 34
     └──────────┴──────────┴──────────┴──────────┘
Col:     =34        =34        =34        =34       Grand Total = 136
```

### B. Verification of Symmetries
1. **Horizontal Rows:**
   * Row 0: $4 + 14 + 15 + 1 = \mathbf{34}$
   * Row 1: $9 + 7 + 6 + 12 = \mathbf{34}$
   * Row 2: $5 + 11 + 10 + 8 = \mathbf{34}$
   * Row 3: $16 + 2 + 3 + 13 = \mathbf{34}$
2. **Vertical Columns:**
   * Col 0: $4 + 9 + 5 + 16 = \mathbf{34}$
   * Col 1: $14 + 7 + 11 + 2 = \mathbf{34}$
   * Col 2: $15 + 6 + 10 + 3 = \mathbf{34}$
   * Col 3: $1 + 12 + 8 + 13 = \mathbf{34}$
3. **Corner Diagonals:**
   * Main Diagonal (↘): $4 + 7 + 10 + 13 = \mathbf{34}$
   * Anti-Diagonal (↙): $1 + 6 + 11 + 16 = \mathbf{34}$
4. **Special Symmetries:**
   * **Four Corner Cells:** $4 + 1 + 16 + 13 = \mathbf{34}$
   * **Center $2 \times 2$ Quad:** $7 + 6 + 11 + 10 = \mathbf{34}$
   * **Opposite Flank Pairs:** $(14 + 15) + (2 + 3) = 29 + 5 = \mathbf{34}$; $(9 + 5) + (12 + 8) = 14 + 20 = \mathbf{34}$.

### C. Construction Method (Agrippa, 1531)
1. Write the natural numbers $1 \dots 16$ from right to left across the grid.
2. Fix half the numbers in their original positions (the two main diagonals: $1, 6, 7, 12, 10, 11, 13, 16$).
3. Invert the remaining 8 non-diagonal numbers by rotating them $180^\circ$ across the center.

---

## 3. Why $M = 33$ is Impossible with Numbers $1 \dots 16$ (Theorems)

### Theorem 1: Total Sum Invariant
For any square using numbers $1$ to $16$:
$$\sum_{k=1}^{16} k = 1 + 2 + 3 + \dots + 16 = \frac{16 \times 17}{2} = 136$$
Since the sum of the 4 rows must equal the grand total:
$$4 \times M = 136 \implies M = \mathbf{34}$$
Because $4 \times 33 = 132 \ne 136$, **no permutation of $1 \dots 16$ can ever sum to $33$**.

### Theorem 2: Minimum Positive Integer Bound
The absolute minimum sum of any 16 distinct positive integers ($k \in \mathbb{Z}^+$ with $k \ge 1$) is:
$$\min \sum_{i=1}^{16} k_i = 1 + 2 + 3 + \dots + 16 = 136$$
Since $132 < 136$, **no 16 distinct strictly positive integers can ever yield a row sum of $33$**. At least one number must be $\le 0$.

### Theorem 3: The Parity Law of Consecutive Integers
For any sequence of 16 consecutive integers $\{x+1, x+2, \dots, x+16\}$ starting at integer $x$:
$$S(x) = \sum_{k=1}^{16} (x + k) = 16x + 136$$
$$M(x) = \frac{16x + 136}{4} = 4x + 34 = 2(2x + 17)$$
Because $4x + 34$ is divisible by $2$ for every integer $x$, **the magic constant of any $4 \times 4$ magic square of consecutive integers is strictly EVEN**:
* $x = -2$ ($\{-1 \dots 14\}$): $M = \mathbf{26}$
* $x = -1$ ($\{0 \dots 15\}$): $M = \mathbf{30}$
* $x = 0$ ($\{1 \dots 16\}$, Jupiter): $M = \mathbf{34}$
* $x = 1$ ($\{2 \dots 17\}$): $M = \mathbf{38}$

**Conclusion:** To achieve an odd magic constant ($M = 33$) without repeating numbers, the integers must be **non-consecutive** and must include **$0$** (or negative integers).

---

## 4. The $4 \times 4$ Magic Square with Magic Constant $M = 33$

By selecting 16 distinct non-negative integers whose sum is exactly $4 \times 33 = 132$, we can construct a valid, verified magic square.

### A. Grid Diagram (Solution A)

```text
       Col 0      Col 1      Col 2      Col 3
     ┌──────────┬──────────┬──────────┬──────────┐
Row 0│    0     │    1     │    13    │    19    │  Row 0 Sum = 33
     ├──────────┼──────────┼──────────┼──────────┤
Row 1│    11    │    15    │    3     │    4     │  Row 1 Sum = 33
     ├──────────┼──────────┼──────────┼──────────┤
Row 2│    16    │    5     │    10    │    2     │  Row 2 Sum = 33
     ├──────────┼──────────┼──────────┼──────────┤
Row 3│    6     │    12    │    7     │    8     │  Row 3 Sum = 33
     └──────────┴──────────┴──────────┴──────────┘
Col:     =33        =33        =33        =33       Grand Total = 132
```

### B. Verification of Symmetries ($M = 33$)
1. **Horizontal Rows:**
   * Row 0: $0 + 1 + 13 + 19 = \mathbf{33}$
   * Row 1: $11 + 15 + 3 + 4 = \mathbf{33}$
   * Row 2: $16 + 5 + 10 + 2 = \mathbf{33}$
   * Row 3: $6 + 12 + 7 + 8 = \mathbf{33}$
2. **Vertical Columns:**
   * Col 0: $0 + 11 + 16 + 6 = \mathbf{33}$
   * Col 1: $1 + 15 + 5 + 12 = \mathbf{33}$
   * Col 2: $13 + 3 + 10 + 7 = \mathbf{33}$
   * Col 3: $19 + 4 + 2 + 8 = \mathbf{33}$
3. **Corner Diagonals:**
   * Main Diagonal (↘): $0 + 15 + 10 + 8 = \mathbf{33}$
   * Anti-Diagonal (↙): $19 + 3 + 5 + 6 = \mathbf{33}$
4. **Unique Numbers Used (16 Distinct, Zero Repetition):**
   $$\{ 0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 15, 16, 19 \}$$
   * Note: The gaps in the sequence occur at $9, 14, 17, 18$, balanced by $0$ and $19$.
   * Total Sum: $0+1+2+3+4+5+6+7+8+10+11+12+13+15+16+19 = \mathbf{132}$.

---

### C. Alternate Grid Diagram (Solution B)

An alternate configuration with different internal and diagonal placements:

```text
       Col 0      Col 1      Col 2      Col 3
     ┌──────────┬──────────┬──────────┬──────────┐
Row 0│    0     │    1     │    18    │    14    │  Row 0 Sum = 33
     ├──────────┼──────────┼──────────┼──────────┤
Row 1│    15    │    13    │    2     │    3     │  Row 1 Sum = 33
     ├──────────┼──────────┼──────────┼──────────┤
Row 2│    11    │    10    │    8     │    4     │  Row 2 Sum = 33
     ├──────────┼──────────┼──────────┼──────────┤
Row 3│    7     │    9     │    5     │    12    │  Row 3 Sum = 33
     └──────────┴──────────┴──────────┴──────────┘
Col:     =33        =33        =33        =33       Grand Total = 132

Diagonals:
  Main Diagonal (↘):  0 + 13 +  8 + 12 = 33
  Anti-Diagonal (↙): 14 +  2 + 10 +  7 = 33

16 Distinct Numbers:
  { 0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 13, 14, 15, 18 }
```

---

## 5. Side-by-Side Comparison: $M = 34$ vs. $M = 33$ vs. Revelation 22:21 Matrix

| Property | Classical Jupiter Square ($M=34$) | Harmonic Odd Square ($M=33$) | Revelation 22:21 Keystone Matrix |
| :--- | :--- | :--- | :--- |
| **Grid Size** | $4 \times 4$ (16 cells) | $4 \times 4$ (16 cells) | $4 \times 4$ (16 cells) |
| **Row Sum** | Constant: **$34$** | Constant: **$33$** | Dynamic: $[1257, 848, 721, 1090]$ |
| **Column Sum** | Constant: **$34$** | Constant: **$33$** | Dynamic: $[1680, 248, 531, 1457]$ |
| **Main Diagonal (↘)** | **$34$** | **$33$** | **$1,720$** ($800+40+80+800$) |
| **Anti-Diagonal (↙)** | **$34$** | **$33$** | **$92$** (**נְאֻם** *Ne'um* / **מָאֵן** *Me'en*) |
| **Grand Total ($\sum$)** | **$136$** ($= \text{Hismael}$) | **$132$** ($= 4 \times 33$) | **$3,916$** ($= T_{88}$, Triangular of 88) |
| **Number Set** | Consecutive: $\{1 \dots 16\}$ | Non-consecutive: $\{0 \dots 19\}$ | Hebrew *Mispar Gadol* Gematria |
| **Repetitions** | None (16 unique) | None (16 unique) | Polyadic (9 distinct Hebrew lemmas) |
| **Origin / Type** | Agrippa / Astrological Talisman | Pure Mathematical Odd Constant | Biblical Cryptographic Cipher |

---

## 6. Word Coordinate Projections: Extracted Number Sequences on $M=34$ and $M=33$

By projecting the exact Cartesian coordinates `(row, col)` of all formed Hebrew words onto both magic squares, we evaluate the numerical yields and harmonic behaviors across both systems:

* **Square 34 (Agrippa Standard):**
  * Row 0: `[ 4, 14, 15,  1]` | Row 1: `[ 9,  7,  6, 12]`
  * Row 2: `[ 5, 11, 10,  8]` | Row 3: `[16,  2,  3, 13]`
* **Square 33 (Harmonic Solution A):**
  * Row 0: `[ 0,  1, 13, 19]` | Row 1: `[11, 15,  3,  4]`
  * Row 2: `[16,  5, 10,  2]` | Row 3: `[ 6, 12,  7,  8]`

---

### 6.1 Primary Directional Words (Linear Rays & Anti-Diagonals)

| Word | Trans. | Exact Coordinates `(row, col)` | Square 34 Sequence | Sum 34 | Square 33 Sequence | Sum 33 | Notes & Symmetries |
| :--- | :--- | :--- | :--- | :---: | :--- | :---: | :--- |
| **נְאֻם** (*Ne'um*) | "Oracle" | `(0,3) -> (1,2) -> (2,1) -> (3,0)` | **`[1, 6, 11, 16]`** | **$34$** | **`[19, 3, 5, 6]`** | **$33$** | **Matches Constant $M$ on both squares!** (Anti-Diag ↙) |
| **מָאֵן** (*Me'en*) | "Resolute" | `(3,0) -> (2,1) -> (1,2) -> (0,3)` | **`[16, 11, 6, 1]`** | **$34$** | **`[6, 5, 3, 19]`** | **$33$** | **Matches Constant $M$ on both squares!** (Anti-Diag ↗) |
| **רֶמֶז** (*Remez*) | "Cipher" | `(3,1) -> (2,1) -> (1,1) -> (0,1)` | **`[2, 11, 7, 14]`** | **$34$** | **`[12, 5, 15, 1]`** | **$33$** | **Matches Constant $M$ on both squares!** (Col 1 BTT ↑) |
| **זֶמֶר** (*Zemer*) | "Praise" | `(0,1) -> (1,1) -> (2,1) -> (3,1)` | **`[14, 7, 11, 2]`** | **$34$** | **`[1, 15, 5, 12]`** | **$33$** | **Matches Constant $M$ on both squares!** (Col 1 TTB ↓) |
| **נָתַז** (*Nitaz*) | "Blood" | `(0,3) -> (0,2) -> (0,1)` | `[1, 15, 14]` | **$30$** | **`[19, 13, 1]`** | **$33$** | **Matches Constant $M$ on Square 33!** (Row 0 RTL ←) |
| **מָרָן** (*Maran*) | "Our Lord"| `(3,0) -> (3,1) -> (3,2)` | `[16, 2, 3]` | **$21$** | `[6, 12, 7]` | **$25$** | Row 3 Base Horizontal Ray |
| **פְּאַת** (*Pe'at*) | "Border" | `(2,2) -> (1,2) -> (0,2)` | `[10, 6, 15]` | **$31$** | `[10, 3, 13]` | **$26$** | Col 2 Vertical Ascent to Keystone |
| **נֶזֶם** (*Nezem*) | "Crown" | `(0,3) -> (1,3) -> (2,3)` | `[1, 12, 8]` | **$21$** | `[19, 4, 2]` | **$25$** | Col 3 Vertical Drop |
| **מֵאָז** (*Me'az*) | "Of Old" | `(1,1) -> (1,2) -> (1,3)` | `[7, 6, 12]` | **$25$** | `[15, 3, 4]` | **$22$** | Row 1 Horizontal Step |
| **פֻּם** (*Pum*) | "Mouth" | `(2,2) -> (2,3)` | `[10, 8]` | **$18$** | `[10, 2]` | **$12$** | Row 2 Adjacent Pair |

---

### 6.2 The 7 Canonical Keystone Words (Anchored at `(0, 2)`)

Keystone coordinate `(0, 2)` holds **15** on Square 34 and **13** on Square 33:

| Word | Translation | Coordinates `(row, col)` | Square 34 Sequence | Sum 34 | Square 33 Sequence | Sum 33 |
| :--- | :--- | :--- | :--- | :---: | :--- | :---: |
| **תִּרְפָּא** (*Tirpa*) | "Healing of Nations" | `(0,2) -> (3,1) -> (2,2) -> (2,1)` | `[15, 2, 10, 11]` | **$38$** | `[13, 12, 10, 5]` | **$40$** |
| **מַתָּת** (*Mattat*) | "Gift of God" | `(1,1) -> (0,2) -> (0,2)` | `[7, 15, 15]` | **$37$** | `[15, 13, 13]` | **$41$** |
| **תֵּת** (*Tet*) | "To Give / Double Seal" | `(0,2) -> (0,2)` | `[15, 15]` | **$30$** | `[13, 13]` | **$26$** |
| **פָּתַר** (*Patar*) | "To Decrypt / Interpret" | `(2,2) -> (0,2) -> (3,1)` | `[10, 15, 2]` | **$27$** | `[10, 13, 12]` | **$35$** |
| **מוֹפֵת** (*Mofet*) | "Miraculous Wonder" | `(1,1) -> (2,2) -> (0,2)` | `[7, 10, 15]` | **$32$** | `[15, 10, 13]` | **$38$** |
| **פְּאַת** (*Pe'at*) | "Sanctuary Border" | `(2,2) -> (1,2) -> (0,2)` | `[10, 6, 15]` | **$31$** | `[10, 3, 13]` | **$26$** |
| **נָתַז** (*Nitaz*) | "Sprinkled Blood" | `(0,3) -> (0,2) -> (0,1)` | `[1, 15, 14]` | **$30$** | **`[19, 13, 1]`** | **$33$** |

#### Keystone Mathematical Invariants
* **Square 34 Keystone Total:**  
  $$38 + 37 + 30 + 27 + 32 + 31 + 30 = \mathbf{225} = \mathbf{15^2}$$  
  *(Identically equals the square of the Keystone cell itself: $15^2 = 225$).*
* **Square 33 Keystone Total:**  
  $$40 + 41 + 26 + 35 + 38 + 26 + 33 = \mathbf{239}$$  
  *(239 is the 52nd prime number, with $239 \equiv 8 \pmod{33}$).*

---

### 6.3 The 10-Node Closed Eulerian Circuit (The Master Prophetic Oracle)

| Node | Hebrew Word | Meaning | Coordinate Path | Square 34 Sequence | Sum 34 | Square 33 Sequence | Sum 33 |
| :---: | :--- | :--- | :--- | :--- | :---: | :--- | :---: |
| **1** | **נְאֻם** (*Ne'um*) | "Oracle of" | `(0,3) -> (1,2) -> (2,1) -> (3,0)` | `[1, 6, 11, 16]` | **$34$** | `[19, 3, 5, 6]` | **$33$** |
| **2** | **מָרָן** (*Maran*) | "Our Lord" | `(3,0) -> (3,1) -> (3,2)` | `[16, 2, 3]` | **$21$** | `[6, 12, 7]` | **$25$** |
| **3** | **פָּתַר** (*Patar*) | "Interprets" | `(2,2) -> (0,2) -> (3,1)` | `[10, 15, 2]` | **$27$** | `[10, 13, 12]` | **$35$** |
| **4** | **רֶמֶז** (*Remez*) | "The Cipher" | `(3,1) -> (2,1) -> (1,1) -> (0,1)` | `[2, 11, 7, 14]` | **$34$** | `[12, 5, 15, 1]` | **$33$** |
| **5** | **רָפָא** (*Rafa*) | "He Heals" | `(3,1) -> (1,2) -> (2,2)` | `[2, 6, 10]` | **$18$** | `[12, 3, 10]` | **$25$** |
| **6** | **תִּרְפָּא** (*Tirpa*) | "With Healing"| `(0,2) -> (3,1) -> (2,2) -> (2,1)` | `[15, 2, 10, 11]` | **$38$** | `[13, 12, 10, 5]` | **$40$** |
| **7** | **נָתַן** (*Natan*) | "He Gives" | `(0,3) -> (0,2) -> (3,2)` | `[1, 15, 3]` | **$19$** | `[19, 13, 7]` | **$39$** |
| **8** | **מַתָּת** (*Mattat*) | "The Gift" | `(1,1) -> (0,2) -> (0,2)` | `[7, 15, 15]` | **$37$** | `[15, 13, 13]` | **$41$** |
| **9** | **בֶּאֱמֶת** (*b'Emet*)| "In Truth" | `(2,1) -> (0,2) -> (1,1)` | **`[11, 15, 7]`** | **$33$** | **`[5, 13, 15]`** | **$33$** |
| **10**| **אָמֵן** (*Amen*) | "Amen!" | `(1,1) -> (1,2) -> (0,3)` | `[7, 6, 1]` | **$14$** | `[15, 3, 19]` | **$37$** |
| **Total**| **Grand Circuit** | **(Closed Loop)** | | | **$275$** | | **$341$** |

#### Symmetries of the Eulerian Loop
* **The Invariance of Truth (*b'Emet* = $33$):**  
  The 9th node **`בֶּאֱמֶת / אֱמֶת`** (*Truth*) sums to **$33$** on **BOTH** squares:
  $$\text{Square 34: } 11 + 15 + 7 = \mathbf{33}$$
  $$\text{Square 33: } 5 + 13 + 15 = \mathbf{33}$$
* **Total Eulerian Sums:**
  * Square 34 Total: $275 = 11 \times 5^2$.
  * Square 33 Total: $341 = 11 \times 31$.

---

### 6.4 Covenant Geography & Topological Ribbon Words

| Word | Biblical Typology | Coordinates `(row, col)` | Square 34 Sequence | Sum 34 | Square 33 Sequence | Sum 33 |
| :--- | :--- | :--- | :--- | :---: | :--- | :---: |
| **מַמְרֵא** (*Mamre*) | Altar of Abraham (Gen 18:1) | `(2,0) -> (3,0) -> (3,1) -> (2,1)` | **`[5, 16, 2, 11]`** | **$34$** | `[16, 6, 12, 5]` | **$39$** |
| **אֹרֶן** (*Oren*) | Ark / Cedar of Strength | `(2,1) -> (3,1) -> (3,2)` | `[11, 2, 3]` | **$16$** | `[5, 12, 7]` | **$24$** |
| **נֹפֶת** (*Nofet*) | Flowing Honey (Ps 19:10) | `(3,2) -> (2,2) -> (0,2)` | `[3, 10, 15]` | **$28$** | `[7, 10, 13]` | **$30$** |
| **זְמָן** (*Zeman*) | Appointed Season (Eccl 3:1) | `(1,3) -> (2,3) -> (3,2)` | `[12, 8, 3]` | **$23$** | `[4, 2, 7]` | **$13$** |
| **פִּתֹם** (*Pithom*) | City of Deliverance (Exod 1:11)| `(2,2) -> (0,2) -> (1,1) -> (2,3)` | `[10, 15, 7, 8]` | **$40$** | `[10, 13, 15, 2]` | **$40$** |
| **פְּרָת** (*Perath*) | River Euphrates (Gen 2:14) | `(2,2) -> (3,1) -> (0,2)` | `[10, 2, 15]` | **$27$** | `[10, 12, 13]` | **$35$** |
| **אֵתָם** (*Etham*) | Edge of Wilderness (Exod 13:20)| `(1,2) -> (0,2) -> (1,1)` | `[6, 15, 7]` | **$28$** | `[3, 13, 15]` | **$31$** |
| **אֲרָם** (*Aram*) | Patriarchal Highlands | `(2,1) -> (3,1) -> (1,1)` | `[11, 2, 7]` | **$20$** | `[5, 12, 15]` | **$32$** |

*(Notice that **Pithom** `[10, 15, 7, 8]` and `[10, 13, 15, 2]` sums to **$40$** identically on both squares).*

---

### 6.5 Discrete Symmetrical Polygons (Tier 3)

| Word | Translation | Coordinates `(row, col)` | Square 34 Sequence | Sum 34 | Square 33 Sequence | Sum 33 |
| :--- | :--- | :--- | :--- | :---: | :--- | :---: |
| **תָּמָר** (*Tamar*) | "Palm tree / Upright column"| `(0,2) -> (1,1) -> (3,1)` | `[15, 7, 2]` | **$24$** | `[13, 15, 12]` | **$40$** |
| **רָזַן** (*Razan*) | "Sovereign Prince / Ruler" | `(3,1) -> (0,1) -> (3,2)` | `[2, 14, 3]` | **$19$** | `[12, 1, 7]` | **$20$** |
| **נָזַר** (*Nazar*) | "Consecrated Crown" | `(3,2) -> (0,1) -> (3,1)` | `[3, 14, 2]` | **$19$** | `[7, 1, 12]` | **$20$** |
| **מַתָּן** (*Mattan*) | "Divine Gift / Bestowal" | `(1,1) -> (0,2) -> (3,2)` | `[7, 15, 3]` | **$25$** | `[15, 13, 7]` | **$35$** |
| **תָּפַר** (*Tafar*) | "To Stitch / Mend Together" | `(0,2) -> (2,2) -> (3,1)` | `[15, 10, 2]` | **$27$** | `[13, 10, 12]` | **$35$** |
| **תָּמַם** (*Tamam*) | "Perfect / Wholeness" | `(0,2) -> (1,1) -> (2,3)` | `[15, 7, 8]` | **$30$** | `[13, 15, 2]` | **$30$** |
| **אָמַר** (*Amar*) | "To Speak / Utter" | `(2,1) -> (1,1) -> (3,1)` | `[11, 7, 2]` | **$20$** | `[5, 15, 12]` | **$32$** |
| **מְנָת** (*Menat*) | "Sacred Appointed Portion" | `(1,1) -> (3,2) -> (0,2)` | `[7, 3, 15]` | **$25$** | `[15, 7, 13]` | **$35$** |
| **פְּאֵר** (*Pe'er*) | "Beauty / Holy Crown" | `(2,2) -> (2,1) -> (3,1)` | `[10, 11, 2]` | **$23$** | `[10, 5, 12]` | **$27$** |
| **רָנַן** (*Ranan*) | "To Sing Aloud with Joy" | `(3,1) -> (3,2) -> (0,3)` | `[2, 3, 1]` | **$6$** | `[12, 7, 19]` | **$38$** |
| **אָזַר** (*Azar*) | "To Gird with Strength" | `(2,1) -> (0,1) -> (3,1)` | `[11, 14, 2]` | **$27$** | `[5, 1, 12]` | **$18$** |
| **פָּזַז** (*Pazaz*) | "Refined Pure Gold" | `(2,2) -> (1,3) -> (0,1)` | `[10, 12, 14]` | **$36$** | `[10, 4, 1]` | **$15$** |
| **אַפָּא** (*Appa*) | "Countenance / The Face" | `(1,2) -> (2,2) -> (2,1)` | `[6, 10, 11]` | **$27$** | `[3, 10, 5]` | **$18$** |

*(Notice that **Tamam** `[15, 7, 8]` and `[13, 15, 2]` sums to **$30$** identically on both squares).*

---

### 6.6 Summary of Dual Harmonic Symmetries

1. **Words Matching the Magic Constant ($M = 34$ on Square 34):**
   * **`נְאֻם`** (*Ne'um*) $= [1, 6, 11, 16] = \mathbf{34}$
   * **`מָאֵן`** (*Me'en*) $= [16, 11, 6, 1] = \mathbf{34}$
   * **`רֶמֶז`** (*Remez*) $= [2, 11, 7, 14] = \mathbf{34}$
   * **`זֶמֶר`** (*Zemer*) $= [14, 7, 11, 2] = \mathbf{34}$
   * **`מַמְרֵא`** (*Mamre*) $= [5, 16, 2, 11] = \mathbf{34}$

2. **Words Matching the Magic Constant ($M = 33$ on Square 33):**
   * **`נְאֻם`** (*Ne'um*) $= [19, 3, 5, 6] = \mathbf{33}$
   * **`מָאֵן`** (*Me'en*) $= [6, 5, 3, 19] = \mathbf{33}$
   * **`רֶמֶז`** (*Remez*) $= [12, 5, 15, 1] = \mathbf{33}$
   * **`זֶמֶר`** (*Zemer*) $= [1, 15, 5, 12] = \mathbf{33}$
   * **`נָתַז`** (*Nitaz*) $= [19, 13, 1] = \mathbf{33}$
   * **`אֱמֶת`** (*Emet*) $= [5, 13, 15] = \mathbf{33}$

3. **The Dual Invariant of Truth (`אֱמֶת` = $33$ on BOTH Squares):**
   * On Square 34: $(2,1)[11] + (0,2)[15] + (1,1)[7] = \mathbf{33}$
   * On Square 33: $(2,1)[5] + (0,2)[13] + (1,1)[15] = \mathbf{33}$

