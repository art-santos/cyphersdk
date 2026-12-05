# Planetary Magic Squares and Astrological Sigils

*Source Document:* Analysis of Julius Reichelt's correspondence to Henry Oldenburg (1673), published in Reichelt's *Exercitatio de amuletis* (1676) and Heinrich Cornelius Agrippa's *De Occulta Philosophia* (1531, Book II).

---

## 1. The Seven Classical Planetary Magic Squares (*Kameas*)

In Agrippa's cabalistic framework, the seven planetary spheres are arranged according to their traditional geocentric orbital speeds (from the slowest, Saturn, to the fastest, the Moon). Each planet is assigned a numerical square of side dimension $n$, containing integers from $1$ to $n^2$.

| Planet | Order ($n$) | Total Cells ($n^2$) | Value Range | Magic Constant ($M$) | Grand Total ($\sum$) | Construction Method (Agrippa) |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Saturn (*Saturno*)** | **3** | 9 | $1 \dots 9$ | **15** | **45** | Natural square rotated $45^\circ$ right; overflow numbers inserted into opposite sides. |
| **Jupiter (*Júpiter*)** | **4** | 16 | $1 \dots 16$ | **34** | **136** | Natural square numbered right-to-left; half the numerals fixed, the other half rotated $180^\circ$. |
| **Mars (*Marte*)** | **5** | 25 | $1 \dots 25$ | **65** | **325** | Odd square method ($n=5$). |
| **Sun (*Sol*)** | **6** | 36 | $1 \dots 36$ | **111** | **666** | Even, unequally halved square ($n=6$); basis for the solar intelligence *Nachiel*. |
| **Venus (*Vênus*)** | **7** | 49 | $1 \dots 49$ | **175** | **1225** | Odd square method ($n=7$). |
| **Mercury (*Mercúrio*)** | **8** | 64 | $1 \dots 64$ | **260** | **2080** | Even, equally halved square ($n=8$); engraved on Reichelt's Seal 10. |
| **Moon (*Lua*)** | **9** | 81 | $1 \dots 81$ | **369** | **3321** | Odd square method ($n=9$). |

---

## 2. Numerical Matrices of Key Squares Described

### A. Saturn (*Saturno*) — Order 3 ($3 \times 3$)
* **Magic Constant ($M$):** $15$
* **Total Sum ($\sum$):** $45$

```text
┌───┬───┬───┐
│ 4 │ 9 │ 2 │  = 15
├───┼───┼───┤
│ 3 │ 5 │ 7 │  = 15
├───┼───┼───┤
│ 8 │ 1 │ 6 │  = 15
└───┴───┴───┘
 =15 =15 =15   (Diagonals: 4+5+6 = 15; 2+5+8 = 15)
```

### B. Jupiter (*Júpiter*) — Order 4 ($4 \times 4$)
* **Magic Constant ($M$):** $34$
* **Total Sum ($\sum$):** $136$

```text
┌────┬────┬────┬────┐
│  4 │ 14 │ 15 │  1 │  = 34
├────┼────┼────┼────┤
│  9 │  7 │  6 │ 12 │  = 34
├────┼────┼────┼────┤
│  5 │ 11 │ 10 │  8 │  = 34
├────┼────┼────┼────┤
│ 16 │  2 │  3 │ 13 │  = 34
└────┴────┴────┴────┘
 =34  =34  =34  =34   (Diagonals: 4+7+10+13 = 34; 1+6+11+16 = 34)
```

### C. The Sun (*Sol*) — Order 6 ($6 \times 6$)
* **Magic Constant ($M$):** $111$
* **Total Sum ($\sum$):** $666$

```text
┌────┬────┬────┬────┬────┬────┐
│  6 │ 32 │  3 │ 34 │ 35 │  1 │  = 111
├────┼────┼────┼────┼────┼────┤
│  7 │ 11 │ 27 │ 28 │  8 │ 30 │  = 111
├────┼────┼────┼────┼────┼────┤
│ 19 │ 14 │ 16 │ 15 │ 23 │ 24 │  = 111
├────┼────┼────┼────┼────┼────┤
│ 18 │ 20 │ 22 │ 21 │ 17 │ 13 │  = 111
├────┼────┼────┼────┼────┼────┤
│ 25 │ 29 │ 10 │  9 │ 26 │ 12 │  = 111
├────┼────┼────┼────┼────┼────┤
│ 36 │  5 │ 33 │  4 │  2 │ 31 │  = 111
└────┴────┴────┴────┴────┴────┘
 =111 =111 =111 =111 =111 =111
```

### D. Mercury (*Mercúrio*) — Order 8 ($8 \times 8$)
* **Magic Constant ($M$):** $260$
* **Total Sum ($\sum$):** $2080$
* Inscribed directly onto the reverse of Reichelt's **Seal 10**.

```text
┌────┬────┬────┬────┬────┬────┬────┬────┐
│  8 │ 58 │ 59 │  5 │  4 │ 62 │ 63 │  1 │  = 260
├────┼────┼────┼────┼────┼────┼────┼────┤
│ 49 │ 15 │ 14 │ 52 │ 53 │ 11 │ 10 │ 56 │  = 260
├────┼────┼────┼────┼────┼────┼────┼────┤
│ 41 │ 23 │ 22 │ 44 │ 45 │ 19 │ 18 │ 48 │  = 260
├────┼────┼────┼────┼────┼────┼────┼────┤
│ 32 │ 34 │ 35 │ 29 │ 28 │ 38 │ 39 │ 25 │  = 260
├────┼────┼────┼────┼────┼────┼────┼────┤
│ 40 │ 26 │ 27 │ 37 │ 36 │ 30 │ 31 │ 33 │  = 260
├────┼────┼────┼────┼────┼────┼────┼────┤
│ 17 │ 47 │ 46 │ 20 │ 21 │ 43 │ 42 │ 24 │  = 260
├────┼────┼────┼────┼────┼────┼────┼────┤
│  9 │ 55 │ 54 │ 12 │ 13 │ 51 │ 50 │ 16 │  = 260
├────┼────┼────┼────┼────┼────┼────┼────┤
│ 64 │  2 │  3 │ 61 │ 60 │  6 │  7 │ 57 │  = 260
└────┴────┴────┴────┴────┴────┴────┴────┘
 =260 =260 =260 =260 =260 =260 =260 =260
```

---

## 3. Astrological Sigils and Talismans Described

### A. The Solar Lion Sigil (*Sigillum Leonis* / Seals 1–4, 6–8)
* **Astrological Timing & Material:** Cast in gold when the Sun occupies its domicile in Leo, or in conjunction with Regulus at the vernal equinox.
* **Obverse (Face):**
  * Depiction of the Sun in Leo.
  * Biblical Apotropaic Inscriptions:
    * **Revelation 5:5:** `Vincit Leo de tribu Iuda, radix David` (*"The Lion of the tribe of Judah, the Root of David, has prevailed"*).
    * **Gospel of John 1:14:** `Verbum caro factum est` (*"The Word was made flesh"*).
* **Reverse (Back):**
  * **Angelic Character of Verchiel (Zerachiel):** Angelic governor of the month of July and the sign of Leo, associated with intellectual illumination and mathematics.
  * **Cor Leonis Glyph (Regulus):** Represented by the symbol `ב`.
  * **Cabalistic Zodiacal Glyph of Leo:** Represented by the symbol `א`.
* **Medical / Apotropaic Application:** Based on pseudo-Arnaldo de Vilanova's *De Sigillis*; prescribed as a sympathetic charm against renal calculi (kidney stones) and fevers (notably worn by Pope Boniface VIII in 1301).

### B. The Geometric Sigil of *Nachiel* (נכיאל) — Solar Intelligence
* **Name Gematria:**
  $$\text{נ (50)} + \text{כ (20)} + \text{י (10)} + \text{א (1)} + \text{ל (30)} = \mathbf{111}$$
  The numerical sum ($111$) matches the magic constant ($M$) of the $6 \times 6$ Solar Square.
* **Geometric Path Construction:**
  * Coordinates are determined by mapping the letters of *Nachiel* onto the $6 \times 6$ square.
  * Letter values exceeding 36 are converted using *mispar katan* (base-10 units reduction: $50 \to 5$, $30 \to 3$, $20 \to 2$).
  * The resulting line connects:
    $$\text{ל (30 / unit 3)} \;\longrightarrow\; \text{א (1)} \;\longrightarrow\; \text{י (10)} \;\longrightarrow\; \text{כ (20 / unit 2)} \;\longrightarrow\; \text{נ (50 / unit 5)}$$

#### High-Visibility Circuit Diagram: The Sun's $6 \times 6$ Kamea with Nachiel Sigil (Figure 9 / Carousel `#jp-carousel-56839`)

```text
       Col 0      Col 1       Col 2       Col 3       Col 4       Col 5
     ┌──────────┬──────────┬───────────┬───────────┬───────────┬───────────┐
Row 0│    6     │    32    │    [3]    │    34     │    35     │    [1]    │
     │          │          │  ① START ═════════════════════════▶  ② STEP 2 │
     ├──────────┼──────────┼───────────┼───────────┼───────────┼─────│─────┤
Row 1│    7     │    11    │    27     │    28     │     8     │    ↙ 30   │
     ├──────────┼──────────┼───────────┼───────────┼─────│─────┼───────────┤
Row 2│    19    │    14    │    16     │    15     │    ↙ 23   │    24     │
     ├──────────┼──────────┼───────────┼─────│─────┼───────────┼───────────┤
Row 3│    18    │    20    │    22     │    ↙ 21   │    17     │    13     │
     ├──────────┼──────────┼─────│─────┼───────────┼───────────┼───────────┤
Row 4│    25    │    29    │   [10]    │     9     │    26     │    12     │
     │          │          │  ③ STEP 3 ────────────┐           │           │
     ├──────────┼──────────┼───────────┼───────────│───────────┼───────────┤
Row 5│    36    │   [5]    │    33     │     4     │    [2]    │    31     │
     │          │  ⑤ END   │◀══════════════════════│══④ STEP 4 │           │
     └──────────┴──────────┴───────────┴───────────┴───────────┴───────────┘

NACHIEL (נכיאל) STEP-BY-STEP VECTOR PATH:
  Step 1: Cell 3  (0, 2) ══════(East LTR ──▶)══════▶ Cell 1  (0, 5)   [Row 0 straight chord across 3 cells]
  Step 2: Cell 1  (0, 5) ─────(Southwest ↙)───────▶ Cell 10 (4, 2)   [Long diagonal descent across core]
  Step 3: Cell 10 (4, 2) ─────(Southeast ↘)───────▶ Cell 2  (5, 4)   [Corner transition to foundation row]
  Step 4: Cell 2  (5, 4) ══════(West RTL ◀──)══════▶ Cell 5  (5, 1)   [Row 5 horizontal base closure]
```

* This trajectory produces the exact angular non-intersecting polygon inscribed on Reichelt's Seals 1 and 2.

### C. Seal 10: Mercury Kamea & Planetary Sigil
* **Grid:** Features the complete $8 \times 8$ Magic Square of Mercury ($M = 260$, Total $= 2080$).
* **Sigil:** Geometric intelligence character derived according to Agrippa’s method for *Tiriel* (gematria 260) and the planetary spirit *Taphthartharath* (gematria 2080).

### D. The Great Cabalistic Amulet (Figure 2 / Frontispiece of *Exercitatio*)
A grand cosmological talisman structured as five concentric spherical boundaries:

1. **Innermost Boundary (Chthonic/Sublunar Sphere):**
   * Latin inscription: `Abiron, Daton, et Effron`.
   * Invokes the punishment of Dathan and Abiram (Numbers 16:1–34) as a binding curse against perjury and demonic incursions.
2. **Second Sphere (Angelic Hierarchies):**
   * The nine angelic choirs in Latin:
     * *Seraphim, Cherubim, Throni* (Highest order)
     * *Dominationes, Virtutes, Potestates* (Middle order)
     * *Principatus, Archangeli, Angeli* (Third order)
3. **Third Sphere (Hebrew Divine Names):**
   * Sacred uncial Hebrew names of God:
     $$\text{יהוה צבאות (YHWH Tzevaot)}, \;\text{אלוה (Eloha)}, \;\text{אלהים טוב (Elohim Tov)}, \;\text{אל (El)}, \;\text{אהיה (Ehyeh)}$$
4. **Fourth Sphere (Divine Epithets):**
   * Inscribes: `אֲדֹנָי` (*Adonai*), `שַׁדַּי` (*Shaddai*), `אֱלֹהִים` (*Elohim*), `צְבָאוֹת` (*Tzevaot*).
5. **Outermost Perimeter (Christian Cabalistic Synthesis):**
   * Hebrew inscription adapting Deuteronomy 6:4 (*Shema*):
     $$\text{יֵשׁוּעַ אֱלֹהֵינוּ יהוה אֶחָד} \quad (\textit{"Yeshu Elohenu, YHWH Echad"} - \text{"Jesus our God, YHWH is One"})$$
   * Expresses Johann Reuchlin's and Pico della Mirandola's synthesis linking Jewish cabalistic theology with the Christian mystery.

### E. Supplementary Amulets & Objects in Reichelt's Collection
* **The Hand Charm (*Mano Fico* / *Figa*):** Carved jet or coral hand gesture (thumb held between index and middle finger) worn by infants (e.g., Infanta Maria Anna of Austria) to ward off the evil eye (*mal de ojo*).
* **Iron Age / Celtic Torc Staters (Coins 13–15):** Ancient 12-carat gold coins bearing twisted neck-ring (*torc*) motifs, collected by early antiquarians as enigmatic magical coins.
* **Solomonic Pentacles (*Clavicula Salomonis*):** Talismanic seals (such as the *Fourth Pentacle of Jupiter*) featuring interlocking geometric polygons, Hebrew divine names, and scriptural verses.
