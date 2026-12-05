# GEOMETRIC MATRIX CIPHER & CRYPTANALYSIS SPECIFICATION & RULES
**Canonical Standard for Matrix Transformation, Multi-Tier Decryptographs, and Lexicon Extraction**

---

## 1. PURPOSE & CORE PRINCIPLES

This rules document establishes the binding cryptographic, geometric, and linguistic standards for all analyses, code implementations, tests, and report generations in this repository.

1. **Mathematical Rigor:** Every extracted word must be physically and verifiably traceable to exact matrix coordinates. Zero fabricated coordinates, approximate letter substitutions, or hand-waving.
2. **Four-Tier Hierarchy:** Prevent apophenia by strictly segregating primary linear rays from continuous serpent ribbons, geometric chevrons, and secondary ELS skips.
3. **Orthographic Consolidation:** Eliminate duplicate cards caused by final-letter (*sofit*) gematria or positional variants. Every root lemma has exactly one master card consolidating all grid occurrences.
4. **Typological Classification:** Separate theological/covenant geography (*Mamre, Pithom, Perath, Etham*) from minor genealogies/toponyms (*Zethar, Zetham, Zaza, Amam*).
5. **Exact Coordinate Transparency:** Explicitly state Cartesian zero-indexed coordinates `(row, col)` alongside spatial direction (`LTR →`, `RTL ←`, `TTB ↓`, `BTT ↑`) to avoid confusing Semitic reading order with screen layout.

---

## 2. MATRIX TRANSFORMATION PIPELINE

Given any input text (canonical exemplar: `"ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ. ΑΜΗΝ."` from Codex Sinaiticus, Revelation 22:21):

```
Input Greek Text: "ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ. ΑΜΗΝ."
       │
       ▼ [Phase 1: Uncial Normalization]
Scriptio Continua: ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ (16 characters, uppercase, no spaces/accents)
       │
       ▼ [Phase 2: Square Coordinate Matrix (4x4)]
Source Matrix (0-indexed Cartesian Grid: Row 0..3, Col 0..3)
       │
       ▼ [Phase 3: Reciprocal Cipher (Classical Greek Atbash)]
24-Letter Greek Alphabet Reciprocal Inversion: A <-> Ω, B <-> Ψ, Γ <-> Χ, etc.
       │
       ▼ [Phase 4: Horizontal Spatial Mirroring]
Columns flipped horizontally ((r, c) -> (r, 3-c)) to reconcile Greek LTR with Semitic RTL.
       │
       ▼ [Phase 5: Numerical Valuation to Hebrew Mispar Gadol]
Isopsephy integers mapped bijectively to Hebrew Mispar Gadol with coordinate sofit valuation:
Values 500-900 map to final letters (500->ך, 600->ם, 700->ן, 800->ף, 900->ץ).
       │
       ▼ [Phase 6: Multi-Dimensional Geometric Ray-Tracing]
Tracing along 4 Strict Cryptographic Tiers.
```

### The Invariant Canonical Hebrew Matrix (4x4)
For `"ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ. ΑΜΗΝ."`:

```
               Col 0        Col 1        Col 2        Col 3
Row 0:     [   ף (800)      ז (7)        ת (400)      נ (50)   ]   | Row Sum: 1257
Row 1:     [   ף (800)      מ (40)       א (1)        ז (7)    ]   | Row Sum:  848
Row 2:     [   מ (40)       א (1)        פ (80)       ם (600)  ]   | Row Sum:  721
Row 3:     [   מ (40)       ר (200)      נ (50)       ף (800)  ]   | Row Sum: 1090
------------------------------------------------------------------
Col Sum:   [ 1680          248          531         1457       ]   | Main Diag (↘): 1720
Grand Total Sum: 3916                                              | Anti Diag (↙):   92
```

### Invariant Mathematical Harmonies
* **Grand Total Sum:** `3916` (constant under reflection, rotation, and transposition).
* **Anti-Diagonal Sum:** `(0,3)נ:50 + (1,2)א:1 + (2,1)א:1 + (3,0)מ:40 = 92`. Matches **נָאַם** (*Ne'um* = 92, "Divine Oracle") and **מָאֵן** (*Me'en* = 92, "To Refuse/Stand Resolute").
* **Corner Cells Sum:** `(0,0)ף:800 + (0,3)נ:50 + (3,0)מ:40 + (3,3)ף:800 = 1690`. Identically matches the Greek Plaintext Main Diagonal sum (`ΜΩΩΝ` = 1690).
* **Polar Row Harmony:** Row 0 (1257) + Row 3 (1090) = `2347`.

---

## 3. COORDINATE & DIRECTIONAL CONVENTIONS

To avoid historical ambiguity in documentation and code:

1. **Standard Zero-Indexed Notation:**
   * Rows: `0` (top), `1`, `2`, `3` (bottom).
   * Columns: `0` (left), `1`, `2`, `3` (right).
   * Format: `(row, col)` — e.g., `(2,2)` is Row 2, Col 2.
2. **Explicit Spatial Vectors:**
   * **`LTR →`**: Moving left-to-right across columns (`col 0 -> 1 -> 2 -> 3`).
   * **`RTL ←`**: Moving right-to-left across columns (`col 3 -> 2 -> 1 -> 0`).
   * **`TTB ↓`**: Moving top-to-bottom down rows (`row 0 -> 1 -> 2 -> 3`).
   * **`BTT ↑`**: Moving bottom-to-top up rows (`row 3 -> 2 -> 1 -> 0`).
   * **`Main Diag (↘)`**: Top-left to bottom-right `(0,0) -> (1,1) -> (2,2) -> (3,3)`.
   * **`Main Diag (↖)`**: Bottom-right to top-left `(3,3) -> (2,2) -> (1,1) -> (0,0)`.
   * **`Anti Diag (↙)`**: Top-right to bottom-left `(0,3) -> (1,2) -> (2,1) -> (3,0)`.
   * **`Anti Diag (↗)`**: Bottom-left to top-right `(3,0) -> (2,1) -> (1,2) -> (0,3)`.
3. **No Mislabeled Directions:**
   * If a word moves `(3,0) -> (3,1) -> (3,2)`, describe it as `Row 3 (Col 0 -> Col 2, spatially LTR)` rather than blanket `(RTL)`.
   * If counting columns 1-indexed (e.g. "Column 2"), explicitly note `[0-indexed: Col 1]`.

---

## 4. THE FOUR-TIER CRYPTOGRAPHIC RIGOR HIERARCHY

All extracted words must be categorized into one of four cryptographic confidence tiers:

```
┌────────────────────────────────────────────────────────────────────────────┐
│ TIER 1: PRIMARY LINEAR RAYS                                                │
│ Straight unbroken Rows, Columns, and Corner Diagonals.                     │
│ Probability of accidental anagramming is minimal. Forms the Primary Oracle.│
├────────────────────────────────────────────────────────────────────────────┤
│ TIER 2: CONTINUOUS 16-CELL SERPENT RIBBON                                  │
│ Single unbroken Hamiltonian Boustrophedon path traversing all 16 cells.    │
│ Represents continuous fluid/living water flow without intersecting paths.  │
├────────────────────────────────────────────────────────────────────────────┤
│ TIER 3: SYMMETRICAL GEOMETRIC POLYGONS                                     │
│ Discrete closed geometric figures: 90° right-angled chevrons, knight's     │
│ leap triangles, midpoint diamonds/rhombuses. Structural nodal points.      │
├────────────────────────────────────────────────────────────────────────────┤
│ TIER 4: EQUIDISTANT LETTER SEQUENCES (ELS Skips)                           │
│ Interval skips (+2, +3, +5, +7). Secondary corroborative layer only.       │
└────────────────────────────────────────────────────────────────────────────┘
```

---

## 5. CANONICAL VERIFICATION OF THE 12 DIRECTIONAL WORDS

The 12 primary directional words are verified as mathematically and physically present in the matrix:

| # | Word | Vocalization | Gematria | Exact Coordinates `(row, col)` | Verified Cell Trace | Geometric Trajectory |
| :-: | :--- | :--- | :-: | :--- | :--- | :--- |
| **1** | **מרנ** | *Maran* | 290 | `(3,0) -> (3,1) -> (3,2)` | `מ (40) -> ר (200) -> נ (50)` | **Row 3 Straight Line** (Col 0 to 2) |
| **2** | **פתר** | *Patar* | 680 | `(2,2) -> (0,2) -> (3,1)` | `פ (80) -> ת (400) -> ר (200)` | **Scalene Triangle** (Apex at `(0,2)ת`) |
| **3** | **ראמז / רמז** | *Remez* | 248 | `(3,1) -> (2,1) -> (1,1) -> (0,1)` | `ר (200) -> א (1) -> מ (40) -> ז (7)` | **Col 1 Straight Vertical Line** (BTT ↑) |
| **4** | **מפת** | *Mofet* | 520 | `(1,1) -> (2,2) -> (0,2)` | `מ (40) -> פ (80) -> ת (400)` | **90° Right-Angled Chevron** (Apex at `(2,2)פ`) |
| **5** | **נאם** | *Ne'um* | 92 / 651 | `(0,3) -> (1,2) -> (2,1) -> (3,0)` | `נ (50) -> א (1) -> א (1) -> מ (40)` | **Corner-to-Corner Anti-Diagonal** (↙) |
| **6** | **פמ** | *Pum* | 680 | `(2,2) -> (2,3)` | `פ (80) -> ם (600)` | **Row 2 Adjacent Pair** (Col 2 to 3) |
| **7** | **מאז** | *Me'az* | 48 | `(1,1) -> (1,2) -> (1,3)` | `מ (40) -> א (1) -> ז (7)` | **Row 1 Straight Horizontal Line** (Col 1 to 3) |
| **8** | **מאן** | *Me'en* | 92 | `(3,0) -> (2,1) -> (1,2) -> (0,3)` | `מ (40) -> א (1) -> א (1) -> נ (50)` | **Corner-to-Corner Anti-Diagonal** (↗, 180° of #5) |
| **9** | **פאת** | *Pe'at* | 481 | `(2,2) -> (1,2) -> (0,2)` | `פ (80) -> א (1) -> ת (400)` | **Col 2 Straight Vertical Line** (BTT ↑) |
| **10** | **נזם** | *Nezem* | 657 | `(0,3) -> (1,3) -> (2,3)` | `נ (50) -> ז (7) -> ם (600)` | **Col 3 Straight Vertical Line** (TTB ↓) |
| **11** | **זמאר / זמר** | *Zemer* | 248 / 247 | `(0,1) -> (1,1) -> (2,1) -> (3,1)` | `ז (7) -> מ (40) -> א (1) -> ר (200)` | **Col 1 Straight Vertical Line** (TTB ↓, 180° of #3) |
| **12** | **נתז** | *Nitaz* | 457 | `(0,3) -> (0,2) -> (0,1)` | `נ (50) -> ת (400) -> ז (7)` | **Row 0 Straight Horizontal Line** (Col 3 to 1, RTL ←) |

---

## 6. SNAKE PATH WORDS (TIER 2 HAMILTONIAN CIRCUIT)

Traced continuously along the 16-cell Boustrophedon ribbon:
1. **`תרפא` (*Tirpa*):** `ת:400 + ר:200 + פ:80 + א:1 = 681`. Rev 22:2 (*eis therapeian*, "healing of the nations").
2. **`מתת` (*Mattat*):** `מ:40 + ת:400 + ת:400 = 840`. Eccl 3:13 ("gift of God", H4991).
3. **`תת` (*Tet*):** `ת:400 + ת:400 = 800`. Infinitive construct of *Natan* ("to give / bestow").
4. **`ממרא` (*Mamre*):** `מ:40 + מ:40 + ר:200 + א:1 = 281`. Column Boustrophedon `(2,0)->(3,0)->(3,1)->(2,1)`.

---

## 7. ORTHOGRAPHIC DEDUPLICATION & LEXICON RULES

1. **No Duplicate Root Cards:**
   * Do not generate separate cards for `תפף` (1280), `תףפ` (1280), and `תףף` (2000).
   * Consolidate under master lemma **`תָּפַף` [H8608]**, with all grid paths and gematria variations listed within that single card.
2. **Lexicon Standards:**
   * Hebrew words must verify against **Strong's Hebrew Dictionary (Tanakh)** or classical rabbinic corpora.
   * Aramaic words must verify against **Marcus Jastrow's Dictionary (Targum, Talmud, Midrash)** or Biblical Aramaic (Dan/Ezra).
   * Greek plaintext words must verify against **Middle Liddell (Homer to 1st Century AD)** or Strong's Greek.
3. **Grammatical & Inflection Transparency:**
   * When a decrypted word is an inflected grammatical form, explicitly document its derivation:
     * `מרנ` (*Maran*): Root `מָרֵא` [H4756] + 1st plural suffix `נָא`/`ן` ("Our Lord").
     * `מפת` (*Mofet*): Defective spelling of `מוֹפֵת` [H4159] ("wonder/sign").
     * `פאת` (*Pe'at*): Construct form of `פֵּאָה` [H6285] ("corner/border of").
     * `תרפא` (*Tirpa*): Imperfect 3rd fem. / verbal noun of `רָפָא` [H7495] ("healing").

---

## 8. TOPONYM & PROPER NAME CLASSIFICATION

All proper names must be segregated into two analytical categories:

### Category A: Covenant Typology & Sacred Geography (High Thematic Value)
* **`ממרא` (*Mamre*, H4471):** Gen 18:1 — Place of Abrahamic covenant and divine visitation.
* **`פתם` (*Pithom*, H6619):** Exod 1:11 — Treasure city of bondage from which the saints are delivered.
* **`פרת` (*Perath* / Euphrates, H6578):** Gen 2:14, Rev 9:14, 16:12 — Edenic boundary river of Revelation.
* **`אתם` (*Etham*, H864):** Exod 13:20 — Edge of the wilderness where the Pillar of Fire and Cloud first appeared.
* **`ארם` (*Aram*, H758 / JAS_A03164):** Gen 10:22 — Patriarchal ancestral highlands.

### Category B: Minor Toponyms & Genealogies (Appendix Tier)
* *Zethar* [H2242], *Zetham* [H2241], *Zaza* [H2117], *Amam* [H538], *Remeth* [H7432], *Ara* [H690].
* These represent secondary mechanical dictionary permutations and must be relegated to an appendix to prevent diluting the primary oracle.

---

## 9. REPORT STRUCTURE STANDARD

Every comprehensive decryptograph document must adhere to the standard 7-section layout:

```text
Section 1: Dual Matrix Reflection & Mathematical Invariants (Greek + Hebrew + Sums)
Section 2: Executive Decryption: The Prophetic Oracle (Tiers 1 & 2 Synthesis)
Section 3: Four-Tier Cryptographic Architecture (Methodological definitions)
Section 4: Master Root Lemma Index (Deduplicated table of all unique roots)
Section 5: Comprehensive Decrypted Lexicon Cards (Consolidated by Root & Tier)
Section 6: Typological Geography, Sacred Stations & Proper Names (Categories A & B)
Section 7: Cryptographic Synthesis & Methodological Conclusions
```

---
*Enforced as the primary reference specification for all geometric cipher engines in this repository.*
