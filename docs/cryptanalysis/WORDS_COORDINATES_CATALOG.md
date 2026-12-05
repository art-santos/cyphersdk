# Master Catalog: Exact Matrix Coordinates & Letter-to-Letter Circuits of All Formed Words

## 1. Grid Coordinate Reference Map & Vector Conventions

The canonical **Hebrew $4 \times 4$ Grid** of Revelation 22:21 Line 2 (`ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ. ΑΜΗΝ.`):

```text
                 Col 0         Col 1         Col 2         Col 3
Row 0:      [   ף (800)       ז (7)         ת (400)       נ (50)    ]   | Row 0 Sum: 1257
Row 1:      [   ף (800)       מ (40)        א (1)         ז (7)     ]   | Row 1 Sum:  848
Row 2:      [   מ (40)        א (1)         פ (80)        ם (600)   ]   | Row 2 Sum:  721
Row 3:      [   מ (40)        ר (200)       נ (50)        ף (800)   ]   | Row 3 Sum: 1090
-------------------------------------------------------------------------
Col Sum:    [    1680          248           531          1457      ]   | Grand Total: 3916 (T_88)
```

### Circuit Vector & High-Visibility Flow Notation
Every transition from letter $c_i$ at $(r_i, c_i)$ to letter $c_{i+1}$ at $(r_{i+1}, c_{i+1})$ generates a directed displacement vector:
$$\Delta(r, c) = (r_{i+1} - r_i, \; c_{i+1} - c_i)$$
* **Directional Arrows & Flow Indicators:**
  * `════(East LTR ──▶)════▶`: Horizontal step right across row (`[0, +1]`)
  * `◀════(West RTL ◀──)════`: Horizontal step left across row (`[0, -1]`)
  * `════(North BTT ▲)════▶`: Vertical climb up column (`[-1, 0]`)
  * `════(South TTB ▼)════▶`: Vertical descent down column (`[+1, 0]`)
  * `─────(Southwest ↙)────▶`: Anti-diagonal descent (`[+1, -1]`)
  * `─────(Northeast ↗)────▶`: Anti-diagonal ascent (`[-1, +1]`)
  * `─────(Southeast ↘)────▶`: Main diagonal descent (`[+1, +1]`)
  * `─────(Northwest ↖)────▶`: Main diagonal ascent (`[-1, -1]`)
* **Waypoint Markers in Diagrams:**
  * `① START`: Origin node of the word
  * `② STEP 2` / `② VERTEX` / `② APEX`: Internal turning point or apex
  * `③ DEST` / `③ END`: Terminal node of the word

---

## 2. The 12 Primary Directional Words (Linear Rays & Symmetrical Polygons)

| # | Hebrew Word & Vocalization | Trans. | Gem. | Coordinates & Letters | Letter-to-Letter Generated Circuit Vectors | Geometric Trajectory & Circuit Profile |
| :-: | :--- | :--- | :-: | :--- | :--- | :--- |
| **1** | **מרנ**<br>*Maran* | "Our Lord" | **290** | `(3,0)מ -> (3,1)ר -> (3,2)נ`<br>`מ:40 -> ר:200 -> נ:50` | `(3,0)מ ──[Δ(0,+1), East LTR, L1=1, L2=1.0]──>`<br>`(3,1)ר ──[Δ(0,+1), East LTR, L1=1, L2=1.0]──> (3,2)נ` | **Row 3 Straight Horizontal Ray**<br>Total Length: $2.0$; Net Displacement: $\Delta(0, +2)$ |
| **2** | **פתר**<br>*Patar* | "To Decrypt" | **680** | `(2,2)פ -> (0,2)ת -> (3,1)ר`<br>`פ:80 -> ת:400 -> ר:200` | `(2,2)פ ──[Δ(-2,0), North BTT, L1=2, L2=2.0]──>`<br>`(0,2)ת ──[Δ(+3,-1), SSW Chord, L1=4, L2=√10≈3.16]──> (3,1)ר`<br>*(Closure to `(2,2)`: `[Δ(-1,+1), NE, L2=√2]`)* | **Scalene Triangle Circuit**<br>Apex at Keystone `(0,2)ת`; Perimeter: $2 + \sqrt{10} + \sqrt{2} \approx 6.58$ |
| **3** | **ראמז / רמז**<br>*Remez* | "The Cipher" | **248** | `(3,1)ר -> (2,1)א -> (1,1)מ -> (0,1)ז`<br>`ר:200 -> א:1 -> מ:40 -> ז:7` | `(3,1)ר ──[Δ(-1,0), North BTT, L1=1, L2=1.0]──>`<br>`(2,1)א ──[Δ(-1,0), North BTT, L1=1, L2=1.0]──>`<br>`(1,1)מ ──[Δ(-1,0), North BTT, L1=1, L2=1.0]──> (0,1)ז` | **Col 1 Straight Vertical Ray (BTT ↑)**<br>Total Length: $3.0$; Net Displacement: $\Delta(-3, 0)$ |
| **4** | **מפת**<br>*Mofet* | "Miracle / Sign" | **520** | `(1,1)מ -> (2,2)פ -> (0,2)ת`<br>`מ:40 -> פ:80 -> ת:400` | `(1,1)מ ──[Δ(+1,+1), SE Diag, L1=2, L2=√2≈1.41]──>`<br>`(2,2)פ ──[Δ(-2,0), North BTT, L1=2, L2=2.0]──> (0,2)ת` | **90° Right Chevron Circuit**<br>Vertex at `(2,2)פ`; Scalar Dot Product: $\mathbf{v}_1 \cdot \mathbf{v}_2 = 0$ (Orthogonal) |
| **5** | **נאם**<br>*Ne'um* | "Oracle" | **92** | `(0,3)נ -> (1,2)א -> (2,1)א -> (3,0)מ`<br>`נ:50 -> א:1 -> א:1 -> מ:40` | `(0,3)נ ──[Δ(+1,-1), SW Anti-Diag, L1=2, L2=√2]──>`<br>`(1,2)א ──[Δ(+1,-1), SW Anti-Diag, L1=2, L2=√2]──>`<br>`(2,1)א ──[Δ(+1,-1), SW Anti-Diag, L1=2, L2=√2]──> (3,0)מ` | **Corner-to-Corner Anti-Diagonal Ray (↙)**<br>Total Length: $3\sqrt{2} \approx 4.24$; Net Disp: $\Delta(+3, -3)$ |
| **6** | **פמ**<br>*Pum* | "Mouth" | **680** | `(2,2)פ -> (2,3)ם`<br>`פ:80 -> ם:600` | `(2,2)פ ──[Δ(0,+1), East LTR, L1=1, L2=1.0]──> (2,3)ם` | **Row 2 Adjacent Pair Segment**<br>Total Length: $1.0$; Net Displacement: $\Delta(0, +1)$ |
| **7** | **מאז**<br>*Me'az* | "From of Old" | **48** | `(1,1)מ -> (1,2)א -> (1,3)ז`<br>`מ:40 -> א:1 -> ז:7` | `(1,1)מ ──[Δ(0,+1), East LTR, L1=1, L2=1.0]──>`<br>`(1,2)א ──[Δ(0,+1), East LTR, L1=1, L2=1.0]──> (1,3)ז` | **Row 1 Straight Horizontal Ray**<br>Total Length: $2.0$; Net Displacement: $\Delta(0, +2)$ |
| **8** | **מאן**<br>*Me'en* | "Stand Resolute"| **92** | `(3,0)מ -> (2,1)א -> (1,2)א -> (0,3)נ`<br>`מ:40 -> א:1 -> א:1 -> נ:50` | `(3,0)מ ──[Δ(-1,+1), NE Anti-Diag, L1=2, L2=√2]──>`<br>`(2,1)א ──[Δ(-1,+1), NE Anti-Diag, L1=2, L2=√2]──>`<br>`(1,2)א ──[Δ(-1,+1), NE Anti-Diag, L1=2, L2=√2]──> (0,3)נ` | **Corner-to-Corner Anti-Diagonal Ray (↗)**<br>180° inversion of #5; Net Disp: $\Delta(-3, +3)$ |
| **9** | **פאת**<br>*Pe'at* | "Border / Edge" | **481** | `(2,2)פ -> (1,2)א -> (0,2)ת`<br>`פ:80 -> א:1 -> ת:400` | `(2,2)פ ──[Δ(-1,0), North BTT, L1=1, L2=1.0]──>`<br>`(1,2)א ──[Δ(-1,0), North BTT, L1=1, L2=1.0]──> (0,2)ת` | **Col 2 Straight Vertical Ray (BTT ↑)**<br>Total Length: $2.0$; Net Displacement: $\Delta(-2, 0)$ |
| **10** | **נזם**<br>*Nezem* | "Golden Diadem" | **657** | `(0,3)נ -> (1,3)ז -> (2,3)ם`<br>`נ:50 -> ז:7 -> ם:600` | `(0,3)נ ──[Δ(+1,0), South TTB, L1=1, L2=1.0]──>`<br>`(1,3)ז ──[Δ(+1,0), South TTB, L1=1, L2=1.0]──> (2,3)ם` | **Col 3 Straight Vertical Ray (TTB ↓)**<br>Total Length: $2.0$; Net Displacement: $\Delta(+2, 0)$ |
| **11** | **זמאר / זמר**<br>*Zemer* | "Sacred Song" | **248** | `(0,1)ז -> (1,1)מ -> (2,1)א -> (3,1)ר`<br>`ז:7 -> מ:40 -> א:1 -> ר:200` | `(0,1)ז ──[Δ(+1,0), South TTB, L1=1, L2=1.0]──>`<br>`(1,1)מ ──[Δ(+1,0), South TTB, L1=1, L2=1.0]──>`<br>`(2,1)א ──[Δ(+1,0), South TTB, L1=1, L2=1.0]──> (3,1)ר` | **Col 1 Straight Vertical Ray (TTB ↓)**<br>180° inversion of #3; Net Disp: $\Delta(+3, 0)$ |
| **12** | **נתז**<br>*Nitaz* | "Sprinkled Blood"| **457** | `(0,3)נ -> (0,2)ת -> (0,1)ז`<br>`נ:50 -> ת:400 -> ז:7` | `(0,3)נ ──[Δ(0,-1), West RTL, L1=1, L2=1.0]──>`<br>`(0,2)ת ──[Δ(0,-1), West RTL, L1=1, L2=1.0]──> (0,1)ז` | **Row 0 Straight Horizontal Ray (RTL ←)**<br>Total Length: $2.0$; Net Displacement: $\Delta(0, -2)$ |

---

### High-Visibility Diagrams: Primary Directional Figures

#### 1. מָרָן (*Maran*, 290) — Row 3 Straight Horizontal Ray
```text
       Col 0         Col 1         Col 2         Col 3
     ┌─────────────┬─────────────┬─────────────┬─────────────┐
Row 0│   ף (800)   │   ז   (7)   │   ת (400)   │   נ  (50)   │
     ├─────────────┼─────────────┼─────────────┼─────────────┤
Row 1│   ף (800)   │   מ  (40)   │   א   (1)   │   ז   (7)   │
     ├─────────────┼─────────────┼─────────────┼─────────────┤
Row 2│   מ  (40)   │   א   (1)   │   פ  (80)   │   ם (600)   │
     ├─────────────┼─────────────┼─────────────┼─────────────┤
Row 3│   מ  (40)   │   ר (200)   │   נ  (50)   │   ף (800)   │
     │   ① START ═════════▶ ② STEP 2 ═════════▶ ③ DEST       │
     └─────────────┴─────────────┴─────────────┴─────────────┘
MARAN (מָרָן - "Our Lord") CIRCUIT:
  Step 1: (3,0) מ [40]  ══════(East LTR ──▶)══════▶ (3,1) ר [200]   [Row 3 horizontal step, L=1.0]
  Step 2: (3,1) ר [200] ══════(East LTR ──▶)══════▶ (3,2) נ [50]    [Row 3 horizontal step, L=1.0]
```

#### 2. פָּתַר (*Patar*, 680) — Scalene Triangle (Apex at Keystone `(0,2)ת`)
```text
       Col 0         Col 1         Col 2         Col 3
     ┌─────────────┬─────────────┬─────────────┬─────────────┐
Row 0│   ף (800)   │   ז   (7)   │   ת (400)   │   נ  (50)   │
     │             │             │   ② APEX    │             │
     ├─────────────┼─────────────┼───▲───│─────┼─────────────┤
Row 1│   ף (800)   │   מ  (40)   │ א ║   │ (1) │   ז   (7)   │
     │             │             │   ║   ▼     │             │
     ├─────────────┼─────────────┼───║─────────┼─────────────┤
Row 2│   מ  (40)   │   א   (1)   │   פ  (80)   │   ם (600)   │
     │             │             │   ① START   │             │
     ├─────────────┼─────────────┼───────│─────┼─────────────┤
Row 3│   מ  (40)   │   ר (200)   │   נ  (50)   │   ף (800)   │
     │             │   ③ DEST ◀──────────┘     │             │
     └─────────────┴─────────────┴─────────────┴─────────────┘
PATAR (פָּתַר - "To Decrypt / Interpret") CIRCUIT:
  Step 1: (2,2) פ [80]  ══════(North BTT ▲)══════▶ (0,2) ת [400]   [Col 2 vertical ascent, L=2.0]
  Step 2: (0,2) ת [400] ─────(SSW Chord ↙)──────▶ (3,1) ר [200]   [Scalene diagonal drop, L=√10 ≈ 3.16]
  Closure:(3,1) ר [200] ─────(NE Return ↗)──────▶ (2,2) פ [80]    [Return loop closure, L=√2 ≈ 1.41]
```

#### 3. רֶמֶז (*Remez*, 248) — Col 1 Straight Vertical Ray (BTT ↑)
```text
       Col 0         Col 1         Col 2         Col 3
     ┌─────────────┬─────────────┬─────────────┬─────────────┐
Row 0│   ף (800)   │   ז   (7)   │   ת (400)   │   נ  (50)   │
     │             │   ④ DEST ▲  │             │             │
     ├─────────────┼───▲─────────┼─────────────┼─────────────┤
Row 1│   ף (800)   │   מ  (40)   │   א   (1)   │   ז   (7)   │
     │             │   ③ STEP 3  │             │             │
     ├─────────────┼───▲─────────┼─────────────┼─────────────┤
Row 2│   מ  (40)   │   א   (1)   │   פ  (80)   │   ם (600)   │
     │             │   ② STEP 2  │             │             │
     ├─────────────┼───▲─────────┼─────────────┼─────────────┤
Row 3│   מ  (40)   │   ר (200)   │   נ  (50)   │   ף (800)   │
     │             │   ① START   │             │             │
     └─────────────┴─────────────┴─────────────┴─────────────┘
REMEZ (רֶמֶז - "The Cipher / Secret") CIRCUIT:
  Step 1: (3,1) ר [200] ══════(North BTT ▲)══════▶ (2,1) א [1]    [Col 1 vertical climb, L=1.0]
  Step 2: (2,1) א [1]   ══════(North BTT ▲)══════▶ (1,1) מ [40]   [Col 1 vertical climb, L=1.0]
  Step 3: (1,1) מ [40]  ══════(North BTT ▲)══════▶ (0,1) ז [7]    [Col 1 vertical climb, L=1.0]
```

#### 4. מוֹפֵת (*Mofet*, 520) — 90° Right Chevron (Vertex at `(2,2)פ`)
```text
       Col 0         Col 1         Col 2         Col 3
     ┌─────────────┬─────────────┬─────────────┬─────────────┐
Row 0│   ף (800)   │   ז   (7)   │   ת (400)   │   נ  (50)   │
     │             │             │   ③ END ▲   │             │
     ├─────────────┼─────────────┼───────║─────┼─────────────┤
Row 1│   ף (800)   │   מ  (40)   │   א  (1)║   │   ז   (7)   │
     │             │   ① START   │         ║   │             │
     ├─────────────┼──────│──────┼───────║─────┼─────────────┤
Row 2│   מ  (40)   │   א  ▼  (1) │   פ  (80)   │   ם (600)   │
     │             │             │   ② VERTEX  │             │
     ├─────────────┼─────────────┼─────────────┼─────────────┤
Row 3│   מ  (40)   │   ר (200)   │   נ  (50)   │   ף (800)   │
     └─────────────┴─────────────┴─────────────┴─────────────┘
MOFET (מוֹפֵת - "Miracle / Sign") CIRCUIT:
  Step 1: (1,1) מ [40] ─────(Southeast ↘)───────▶ (2,2) פ [80]   [Diagonal step to vertex, L=√2 ≈ 1.41]
  Step 2: (2,2) פ [80] ══════(North BTT ▲)══════▶ (0,2) ת [400]  [Col 2 vertical climb to Keystone, L=2.0]
```

#### 5. נְאֻם (*Ne'um*, 92) — Corner-to-Corner Anti-Diagonal Ray (↙)
```text
       Col 0         Col 1         Col 2         Col 3
     ┌─────────────┬─────────────┬─────────────┬─────────────┐
Row 0│   ף (800)   │   ז   (7)   │   ת (400)   │   נ  (50)   │
     │             │             │             │   ① START   │
     ├─────────────┼─────────────┼─────────────┼──────│──────┤
Row 1│   ף (800)   │   מ  (40)   │   א   (1)   │     ↙       │
     │             │             │   ② STEP 2  │             │
     ├─────────────┼─────────────┼──────│──────┼─────────────┤
Row 2│   מ  (40)   │   א   (1)   │     ↙       │   ם (600)   │
     │             │   ③ STEP 3  │             │             │
     ├─────────────┼──────│──────┼─────────────┼─────────────┤
Row 3│   מ  (40)   │     ↙       │   נ  (50)   │   ף (800)   │
     │   ④ DEST    │             │             │             │
     └─────────────┴─────────────┴─────────────┴─────────────┘
NE'UM (נְאֻם - "Divine Oracle") CIRCUIT:
  (0,3) נ [50] ──(SW ↙)──▶ (1,2) א [1] ──(SW ↙)──▶ (2,1) א [1] ──(SW ↙)──▶ (3,0) מ [40]
```

#### 6. מָאֵן (*Me'en*, 92) — Corner-to-Corner Anti-Diagonal Ray (↗)
```text
       Col 0         Col 1         Col 2         Col 3
     ┌─────────────┬─────────────┬─────────────┬─────────────┐
Row 0│   ף (800)   │   ז   (7)   │   ת (400)   │   נ  (50)   │
     │             │             │             │   ④ DEST ▲  │
     ├─────────────┼─────────────┼─────────────┼──────│──────┤
Row 1│   ף (800)   │   מ  (40)   │   א   (1)   │     ↗       │
     │             │             │   ③ STEP 3  │             │
     ├─────────────┼─────────────┼──────│──────┼─────────────┤
Row 2│   מ  (40)   │   א   (1)   │     ↗       │   ם (600)   │
     │             │   ② STEP 2  │             │             │
     ├─────────────┼──────│──────┼─────────────┼─────────────┤
Row 3│   מ  (40)   │     ↗       │   נ  (50)   │   ף (800)   │
     │   ① START   │             │             │             │
     └─────────────┴─────────────┴─────────────┴─────────────┘
ME'EN (מָאֵן - "To Stand Resolute") CIRCUIT:
  (3,0) מ [40] ──(NE ↗)──▶ (2,1) א [1] ──(NE ↗)──▶ (1,2) א [1] ──(NE ↗)──▶ (0,3) נ [50]
```

---

## 3. The 7 Canonical Keystone Words (Anchored at `(0, 2)ת`)

Every word below passes through the unique **Keystone Tav** cell `(0, 2)ת` ($400$), generating radial and looping circuits:

| # | Word | Vocalization | Gem. | Coordinate & Character Trace | Generated Letter-to-Letter Circuit Vectors | Geometric Trajectory & Circuit Type |
| :-: | :--- | :--- | :-: | :--- | :--- | :--- |
| **1** | **תִּרְפָּא** | *Tirpa* | **681** | `(0,2)ת -> (3,1)ר -> (2,2)פ -> (2,1)א`<br>`ת:400 -> ר:200 -> פ:80 -> א:1` | `(0,2)ת ──[Δ(+3,-1), SSW Chord, L2=√10≈3.16]──>`<br>`(3,1)ר ──[Δ(-1,+1), NE Diag, L2=√2≈1.41]──>`<br>`(2,2)פ ──[Δ(0,-1), West RTL, L2=1.0]──> (2,1)א` | **Scalene Loop Polyline**<br>Keystone downward chord, diagonal ascent, and westward closure |
| **2** | **מַתָּת** | *Mattat* | **840** | `(1,1)מ -> (0,2)ת -> (0,2)ת`<br>`מ:40 -> ת:400 -> ת:400` | `(1,1)מ ──[Δ(-1,+1), NE Diag, L2=√2≈1.41]──>`<br>`(0,2)ת ──[Δ(0,0), Keystone Self-Anchor]──> (0,2)ת` | **Northeast Diagonal Ray + Double Keystone Anchor** |
| **3** | **תֵּת** | *Tet* | **800** | `(0,2)ת -> (0,2)ת`<br>`ת:400 -> ת:400` | `(0,2)ת ──[Δ(0,0), Double Seal Self-Loop]──> (0,2)ת` | **Stationary Nodal Loop**<br>Infinitive construct of *Natan* |
| **4** | **פָּתַר** | *Patar* | **680** | `(2,2)פ -> (0,2)ת -> (3,1)ר`<br>`פ:80 -> ת:400 -> ר:200` | `(2,2)פ ──[Δ(-2,0), North BTT, L2=2.0]──>`<br>`(0,2)ת ──[Δ(+3,-1), SSW Chord, L2=√10≈3.16]──> (3,1)ר` | **Vertical Ascent + Long Diagonal Scalene Drop** |
| **5** | **מוֹפֵת** | *Mofet* | **520** | `(1,1)מ -> (2,2)פ -> (0,2)ת`<br>`מ:40 -> פ:80 -> ת:400` | `(1,1)מ ──[Δ(+1,+1), SE Diag, L2=√2≈1.41]──>`<br>`(2,2)פ ──[Δ(-2,0), North BTT, L2=2.0]──> (0,2)ת` | **Right-Angled Chevron**<br>SE diagonal step into Col 2 vertical ascent to Keystone |
| **6** | **פְּאַת** | *Pe'at* | **481** | `(2,2)פ -> (1,2)א -> (0,2)ת`<br>`פ:80 -> א:1 -> ת:400` | `(2,2)פ ──[Δ(-1,0), North BTT, L2=1.0]──>`<br>`(1,2)א ──[Δ(-1,0), North BTT, L2=1.0]──> (0,2)ת` | **Col 2 Straight Vertical Ray (BTT ↑)**<br>Direct 2-unit climb landing on Keystone |
| **7** | **נָתַז** | *Nitaz* | **457** | `(0,3)נ -> (0,2)ת -> (0,1)ז`<br>`נ:50 -> ת:400 -> ז:7` | `(0,3)נ ──[Δ(0,-1), West RTL, L2=1.0]──>`<br>`(0,2)ת ──[Δ(0,-1), West RTL, L2=1.0]──> (0,1)ז` | **Row 0 Straight Horizontal Ray (RTL ←)**<br>Direct westward chord crossing Keystone hub |

*Total Invariant Sum of 7 Keystone Words:* $681 + 840 + 800 + 680 + 520 + 481 + 457 = \mathbf{4459}$

#### Keystone Highlight Diagram: תִּרְפָּא (*Tirpa*, 681 — "Healing", Rev 22:2)
```text
       Col 0         Col 1         Col 2         Col 3
     ┌─────────────┬─────────────┬─────────────┬─────────────┐
Row 0│   ף (800)   │   ז   (7)   │   ת (400)   │   נ  (50)   │
     │             │             │   ① START   │             │
     ├─────────────┼─────────────┼───────│─────┼─────────────┤
Row 1│   ף (800)   │   מ  (40)   │   א   │ (1) │   ז   (7)   │
     │             │             │       ▼     │             │
     ├─────────────┼─────────────┼─────────────┼─────────────┤
Row 2│   מ  (40)   │   א   (1)   │   פ  (80)   │   ם (600)   │
     │             │   ④ DEST ◀═════════ ③ STEP 3│             │
     ├─────────────┼─────────────┼───────▲─────┼─────────────┤
Row 3│   מ  (40)   │   ר (200)   │   נ ╱(50)   │   ף (800)   │
     │             │   ② STEP 2 ────────┘      │             │
     └─────────────┴─────────────┴─────────────┴─────────────┘
TIRPA (תִּרְפָּא) SCALENE LOOP PATH:
  Step 1: (0,2) ת [400] ─────(SSW Chord ↙)──────▶ (3,1) ר [200]   [Keystone diagonal descent, L=√10 ≈ 3.16]
  Step 2: (3,1) ר [200] ─────(Northeast ↗)──────▶ (2,2) פ [80]    [Diagonal climb, L=√2 ≈ 1.41]
  Step 3: (2,2) פ [80]  ══════(West RTL ◀──)══════▶ (2,1) א [1]     [Row 2 horizontal step to finish, L=1.0]
```

---

## 4. The 10-Node Closed Eulerian Circuit (The Master Prophetic Oracle)

A continuous, self-closing directed circuit that originates and terminates at origin cell `(0, 3)נ`:
$$\text{נְאֻם מָרָן: פָּתַר רֶמֶז וּמוֹפֵת, רָפָא תִרְפָּא, נָתַן מַתָּת בֶּאֱמֶת, אָמֵן!}$$

| Node | Hebrew Word | Gem. | Internal Word Circuit Vectors | Exit Cell | Inter-Word Handoff Vector | Target Cell | Next Word |
| :---: | :--- | :-: | :--- | :---: | :--- | :---: | :--- |
| **1** | **נְאֻם** (*Ne'um*) | **92** | `(0,3)נ ──[Δ(+1,-1)]──> (1,2)א ──[Δ(+1,-1)]──> (2,1)א ──[Δ(+1,-1)]──> (3,0)מ` | `(3,0)מ` | `[Δ(0, 0)]` (Shared node) | `(3,0)מ` | **מָרָן** |
| **2** | **מָרָן** (*Maran*) | **290** | `(3,0)מ ──[Δ(0,+1)]──> (3,1)ר ──[Δ(0,+1)]──> (3,2)נ` | `(3,2)נ` | `[Δ(-1, 0), North ↑]` | `(2,2)פ` | **פָּתַר** |
| **3** | **פָּתַר** (*Patar*) | **680** | `(2,2)פ ──[Δ(-2,0)]──> (0,2)ת ──[Δ(+3,-1)]──> (3,1)ר` | `(3,1)ר` | `[Δ(0, 0)]` (Shared node) | `(3,1)ר` | **רֶמֶז** |
| **4** | **רֶמֶז** (*Remez*) | **248** | `(3,1)ר ──[Δ(-1,0)]──> (2,1)א ──[Δ(-1,0)]──> (1,1)מ ──[Δ(-1,0)]──> (0,1)ז` | `(0,1)ז` | `[Δ(+3, 0), South ↓]` | `(3,1)ר` | **רָפָא** |
| **5** | **רָפָא** (*Rafa*) | **281** | `(3,1)ר ──[Δ(-2,+1), Knight]──> (1,2)א ──[Δ(+1,0)]──> (2,2)פ` | `(2,2)פ` | `[Δ(-2, 0), North ↑]` | `(0,2)ת` | **תִּרְפָּא** |
| **6** | **תִּרְפָּא** (*Tirpa*) | **681** | `(0,2)ת ──[Δ(+3,-1)]──> (3,1)ר ──[Δ(-1,+1)]──> (2,2)פ ──[Δ(0,-1)]──> (2,1)א` | `(2,1)א` | `[Δ(-2, +2), NE Diag ↗]` | `(0,3)נ` | **נָתַן** |
| **7** | **נָתַן** (*Natan*) | **500** | `(0,3)נ ──[Δ(0,-1)]──> (0,2)ת ──[Δ(+3,0)]──> (3,2)נ` | `(3,2)נ` | `[Δ(-2, -1), NW Knight]` | `(1,1)מ` | **מַתָּת** |
| **8** | **מַתָּת** (*Mattat*) | **840** | `(1,1)מ ──[Δ(-1,+1)]──> (0,2)ת ──[Δ(0,0)]──> (0,2)ת` | `(0,2)ת` | `[Δ(+2, -1), SSW Knight]` | `(2,1)א` | **בֶּאֱמֶת** |
| **9** | **בֶּאֱמֶת** (*b'Emet*) | **441** | `(2,1)א ──[Δ(-2,+1), Knight]──> (0,2)ת ──[Δ(+1,-1)]──> (1,1)מ` | `(1,1)מ` | `[Δ(0, 0)]` (Shared node) | `(1,1)מ` | **אָמֵן** |
| **10**| **אָמֵן** (*Amen*) | **91** | `(1,1)מ ──[Δ(0,+1)]──> (1,2)א ──[Δ(-1,+1)]──> (0,3)נ` | `(0,3)נ` | **TERMINATES AT ORIGIN!** | `(0,3)נ` | **(Closed Loop)** |

*Total Eulerian Loop Gematria:* $92 + 290 + 680 + 248 + 281 + 681 + 500 + 840 + 441 + 91 = \mathbf{4144}$  
*Mathematical Invariant:* $4144 = 16\text{ cells} \times (7 \times 37) = 112 \times 37$ (Exactly $F_{19} - 37$).

#### Grand Eulerian Circuit Map (Continuous 10-Word Prophetic Loop)
```text
                  THE MASTER CLOSED EULERIAN CIRCUIT (Gematria = 4144)
       Col 0            Col 1            Col 2            Col 3
     ┌────────────────┬────────────────┬────────────────┬────────────────┐
Row 0│    ף (800)     │    ז   (7)     │    ת (400)     │    נ  (50)     │
     │                │   [Remez End]  │   [KEYSTONE]   │  [CYCLE ORIGIN]│
     │                │   Node 4 Exit  │   Nodes 3,6,7  │  Node 1 Start  │
     │                │        │       │     8,9 Apex   │  Node 10 End ◉ │
     ├────────────────┼────────│───────┼────────────────┼────────│───────┤
Row 1│    ף (800)     │    מ  (40)     │    א   (1)     │        ▼       │
     │                │  [Amen Start]  │   [Rafa Apex]  │    ז   (7)     │
     │                │   Node 10 Exit ├───▶ Node 10 ───┼──▶ (to Origin) │
     ├────────────────┼────────────────┼────────────────┼────────────────┤
Row 2│    מ  (40)     │    א   (1)     │    פ  (80)     │    ם (600)     │
     │                │  [Tirpa End]   │   [Patar Start]│                │
     │                │   Node 6 Exit  │   Node 3 Start │                │
     ├────────────────┼────────────────┼────────────────┼────────────────┤
Row 3│    מ  (40)     │    ר (200)     │    נ  (50)     │    ף (800)     │
     │  [Ne'um End]   │  [Remez Start] │   [Maran End]  │                │
     │   Node 1 Exit ═══▶ Node 2 ════════▶ Node 2 Exit  │                │
     │  [Maran Start] │   Node 4 Start │        │       │                │
     └────────────────┴────────────────┴────────▼───────┴────────────────┘
                       (Handoff: (3,2)נ ──[North ▲]──▶ (2,2)פ)
```

---

## 5. Covenant Geography & Topological Ribbon Words

| Word & Meaning | Gem. | Exact Coordinates & Character Trace | Generated Letter-to-Letter Circuit Vectors | Trajectory Type & Geometry |
| :--- | :-: | :--- | :--- | :--- |
| **מַמְרֵא** (*Mamre*)<br>Altar of Abraham (Gen 18:1) | **281** | `(2,0)מ -> (3,0)מ -> (3,1)ר -> (2,1)א`<br>`מ:40 -> מ:40 -> ר:200 -> א:1` | `(2,0)מ ──[Δ(+1,0), South ↓, L2=1.0]──>`<br>`(3,0)מ ──[Δ(0,+1), East →, L2=1.0]──>`<br>`(3,1)ר ──[Δ(-1,0), North ↑, L2=1.0]──> (2,1)א` | **Boustrophedon U-Turn Ribbon**<br>Orthogonal perimeter climb (Manhattan $L_1 = 3$) |
| **אֹרֶן** (*Oren*)<br>Cedar / Ark / Strength | **251** | `(2,1)א -> (3,1)ר -> (3,2)נ`<br>`א:1 -> ר:200 -> נ:50` | `(2,1)א ──[Δ(+1,0), South ↓, L2=1.0]──>`<br>`(3,1)ר ──[Δ(0,+1), East →, L2=1.0]──> (3,2)נ` | **Orthogonal L-Corner Step**<br>South vertical followed by East horizontal ($L_1 = 2$) |
| **נֹפֶת** (*Nofet*)<br>Flowing Honey | **530** | `(3,2)נ -> (2,2)פ -> (0,2)ת`<br>`נ:50 -> פ:80 -> ת:400` | `(3,2)נ ──[Δ(-1,0), North ↑, L2=1.0]──>`<br>`(2,2)פ ──[Δ(-2,0), North ↑, L2=2.0]──> (0,2)ת` | **Col 2 Straight Vertical Ascent (BTT ↑)**<br>Unbroken 3-unit climb landing on Keystone |
| **זְמָן** (*Zeman*)<br>Appointed Season | **657** | `(1,3)ז -> (2,3)ם -> (3,2)נ`<br>`ז:7 -> ם:600 -> נ:50` | `(1,3)ז ──[Δ(+1,0), South ↓, L2=1.0]──>`<br>`(2,3)ם ──[Δ(+1,-1), SW Diag ↙, L2=√2]──> (3,2)נ` | **Vertical Drop + Inward Diagonal Step**<br>Border descent into core |
| **תָּמָר** (*Tamar*)<br>Palm Tree / Upright Column | **640** | `(0,2)ת -> (1,1)מ -> (3,1)ר`<br>`ת:400 -> מ:40 -> ר:200` | `(0,2)ת ──[Δ(+1,-1), SW Diag ↙, L2=√2]──>`<br>`(1,1)מ ──[Δ(+2,0), South ↓, L2=2.0]──> (3,1)ר` | **Inscribed Scalene Chevron**<br>Diagonal chord from Keystone + 2-unit vertical descent |
| **רָזַן** (*Razan*)<br>Sovereign Prince | **257** | `(3,1)ר -> (0,1)ז -> (3,2)נ`<br>`ר:200 -> ז:7 -> נ:50` | `(3,1)ר ──[Δ(-3,0), North ↑, L2=3.0]──>`<br>`(0,1)ז ──[Δ(+3,+1), SSE Chord ↘, L2=√10]──> (3,2)נ` | **Full Column Climb + Diagonal Chord**<br>Inscribed acute triangle |
| **נָזַר** (*Nazar*)<br>Consecrated Crown | **257** | `(3,2)נ -> (0,1)ז -> (3,1)ר`<br>`נ:50 -> ז:7 -> ר:200` | `(3,2)נ ──[Δ(-3,-1), NNW Chord ↖, L2=√10]──>`<br>`(0,1)ז ──[Δ(+3,0), South ↓, L2=3.0]──> (3,1)ר` | **Inscribed Triangle (180° inversion of Razan)** |
| **מַתָּן** (*Mattan*)<br>Divine Bestowal | **490** | `(1,1)מ -> (0,2)ת -> (3,2)נ`<br>`מ:40 -> ת:400 -> נ:50` | `(1,1)מ ──[Δ(-1,+1), NE Diag ↗, L2=√2]──>`<br>`(0,2)ת ──[Δ(+3,0), South ↓, L2=3.0]──> (3,2)נ` | **Keystone Inscribed Chevron**<br>Apex at Keystone `(0,2)ת` |

---

## 6. The Temple Architecture Words (Holy of Holies vs. 12 Gates)

### A. Inner Sanctuary (The 4 Throne Cells) — Sum: $742$ ($122 + 620\text{ Keter}$)
Centered at the geometric 4D origin $(0, 0, 0, 0) \in \mathbb{R}^4$:

* **`אַפָּא`** (*Appa* - "The Face / Countenance", Dan 2:46; Rev 22:4):
  - **Coordinates:** `(1,2)א -> (2,2)פ -> (2,1)א` | Gematria: **$82$**
  - **Generated Circuit:** `(1,2)א ──[Δ(+1,0), South ↓, L2=1.0]──> (2,2)פ ──[Δ(0,-1), West ←, L2=1.0]──> (2,1)א`
  - **Circuit Geometry:** Orthogonal L-bracket wrapping around the center.
* **`אֱמֶת`** (*Emet* - "Truth"):
  - **Coordinates:** `(2,1)א -> (0,2)ת -> (1,1)מ` | Gematria: **$441$**
  - **Generated Circuit:** `(2,1)א ──[Δ(-2,+1), NNE Knight, L2=√5≈2.24]──> (0,2)ת ──[Δ(+1,-1), SW Diag ↙, L2=√2≈1.41]──> (1,1)מ`
  - **Circuit Geometry:** Triangle ascending to Keystone and reflecting back to inner sanctuary.
* **`וְאָמֵן`** (*v'Amen* - "And Amen"):
  - **Coordinates:** `(1,1)מ -> (1,2)א -> (0,3)נ` (with Vav) | Gematria: **$97$**
  - **Generated Circuit:** `(1,1)מ ──[Δ(0,+1), East →, L2=1.0]──> (1,2)א ──[Δ(-1,+1), NE Diag ↗, L2=√2≈1.41]──> (0,3)נ`
  - **Circuit Geometry:** Core-to-corner radial escape trajectory.
* *Inner Liturgical Phrase:* **`אַפָּא אֱמֶת וְאָמֵן`** $= 82 + 441 + 97 = \mathbf{620} =$ **כֶּתֶר** (*Keter*, The Crown).

### B. Outer Perimeter Wall (The 12 Gates of New Jerusalem) — Sum: $3174$ ($3794 - 620\text{ Keter}$)
Circumscribing the border counter-clockwise:
$$(3,0) \to (3,1) \to (3,2) \to (3,3) \to (2,3) \to (1,3) \to (0,3) \to (0,2) \to (0,1) \to (0,0) \to (1,0) \to (2,0)$$

* **`מָרָן`** (*Maran*, 290): `(3,0)מ ──[Δ(0,+1)]──> (3,1)ר ──[Δ(0,+1)]──> (3,2)נ` (South wall linear horizontal ray)
* **`נָתַז`** (*Nitaz*, 457): `(0,3)נ ──[Δ(0,-1)]──> (0,2)ת ──[Δ(0,-1)]──> (0,1)ז` (North wall linear horizontal ray)
* **`נֶזֶם`** (*Nezem*, 657): `(0,3)נ ──[Δ(+1,0)]──> (1,3)ז ──[Δ(+1,0)]──> (2,3)ם` (East wall linear vertical ray)
* *Outer Wall Liturgical Phrase:* **`מָרָן נָתַז נֶזֶם`** (*"Our Lord sprinkled the golden diadem"* = $1404$).

---

## 7. Colophon Subscriptio Matrix Words (`COLOPHON`)

```text
Colophon Grid:  Row 0: [ ע (70),  כ (20),  י (10),  ף (800) ]  | Sum: 900
                Row 1: [ ב (2),   ה (5),   ס (60),  ף (800) ]  | Sum: 867
                Row 2: [ א (1),   פ (80),  ח (8),   פ (80)  ]  | Sum: 169
                Row 3: [ ה (5),   כ (20),  מ (40),  ף (800) ]  | Sum: 865
                Grand Total: 2801 (Prime)
```

| Word | Vocalization | Gem. | Exact Coordinates & Character Trace | Generated Letter-to-Letter Circuit Vectors | Theological Meaning & Circuit Shape |
| :--- | :--- | :-: | :--- | :--- | :--- |
| **פֶּסַח** | *Pesach* | **148** | `(2,1)פ -> (1,2)ס -> (2,2)ח`<br>`פ:80 -> ס:60 -> ח:8` | `(2,1)פ ──[Δ(-1,+1), NE Diag ↗, L2=√2]──>`<br>`(1,2)ס ──[Δ(+1,0), South ↓, L2=1.0]──> (2,2)ח` | **The Passover / Paschal Lamb [H6453]**<br>Acute triangle chevron |
| **חָכַם** | *Chakam* | **68** | `(2,2)ח -> (3,1)כ -> (3,2)מ`<br>`ח:8 -> כ:20 -> מ:40` | `(2,2)ח ──[Δ(+1,-1), SW Diag ↙, L2=√2]──>`<br>`(3,1)כ ──[Δ(0,+1), East →, L2=1.0]──> (3,2)מ` | **Wisdom / To be Wise [H2449]**<br>Diagonal descent to bottom horizontal step |
| **הָפַךְ** | *Hafak* | **105** | `(1,1)ה -> (2,1)פ -> (3,1)כ`<br>`ה:5 -> פ:80 -> כ:20` | `(1,1)ה ──[Δ(+1,0), South ↓, L2=1.0]──>`<br>`(2,1)פ ──[Δ(+1,0), South ↓, L2=1.0]──> (3,1)כ` | **Divine Transformation [H2015]**<br>Col 1 Straight Vertical Ray (TTB ↓) |
| **כֶּסֶף** | *Kesef* | **880/160**| `(0,1)כ -> (1,2)ס -> (0,3)ף`<br>`כ:20 -> ס:60 -> ף:800` | `(0,1)כ ──[Δ(+1,+1), SE Diag ↘, L2=√2]──>`<br>`(1,2)ס ──[Δ(-1,+1), NE Diag ↗, L2=√2]──> (0,3)ף` | **Refined Silver / Price of Redemption [H3701]**<br>Symmetric 90° V-Chevron |
| **אָבָה** | *Abah* | **8** | `(2,0)א -> (1,0)ב -> (1,1)ה`<br>`א:1 -> ב:2 -> ה:5` | `(2,0)א ──[Δ(-1,0), North ↑, L2=1.0]──>`<br>`(1,0)ב ──[Δ(0,+1), East →, L2=1.0]──> (1,1)ה` | **To Consent to the Father's Will [H14]**<br>Orthogonal L-Corner Step |
| **הַפֶּסַח**| *Ha-Pesach* | **153** | Central $2 \times 2$ Quad:<br>`(1,1)ה:5 + (1,2)ס:60 + (2,2)ח:8 + (2,1)פ:80` | `(1,1)ה ──[Δ(0,+1), East]──>`<br>`(1,2)ס ──[Δ(+1,0), South]──>`<br>`(2,2)ח ──[Δ(0,-1), West]──>`<br>`(2,1)פ ──[Δ(-1,0), North]──> (1,1)ה` | **The Paschal Lamb / $T_{17} = H_9 = 153$**<br>**Closed 4-Step Clockwise Square Loop** |

#### Colophon Highlight Diagram: הַפֶּסַח (*Ha-Pesach*, 153 — The Paschal Lamb)
```text
       Col 0         Col 1         Col 2         Col 3
     ┌─────────────┬─────────────┬─────────────┬─────────────┐
Row 0│   ע  (70)   │   כ  (20)   │   י  (10)   │   ף (800)   │
     ├─────────────┼─────────────┼─────────────┼─────────────┤
Row 1│   ב   (2)   │   ה   (5)   │   ס  (60)   │   ף (800)   │
     │             │   ① START ═════════▶ ② STEP 2│             │
     ├─────────────┼───▲─────────┼───────│─────┼─────────────┤
Row 2│   א   (1)   │   │   (80)  │   ח   ▼ (8) │   פ  (80)   │
     │             │   ④ DEST ◀═════════ ③ STEP 3│             │
     ├─────────────┼─────────────┼─────────────┼─────────────┤
Row 3│   ה   (5)   │   כ  (20)   │   מ  (40)   │   ף (800)   │
     └─────────────┴─────────────┴─────────────┴─────────────┘
HA-PESACH (הַפֶּסַח) CLOSED CLOCKWISE 4-CYCLE:
  Step 1: (1,1) ה [5]  ══════(East LTR ──▶)══════▶ (1,2) ס [60]   [Top horizontal edge, L=1.0]
  Step 2: (1,2) ס [60] ══════(South TTB ▼)══════▶ (2,2) ח [8]    [Right vertical edge, L=1.0]
  Step 3: (2,2) ח [8]  ══════(West RTL ◀──)══════▶ (2,1) פ [80]   [Bottom horizontal edge, L=1.0]
  Step 4: (2,1) פ [80] ══════(North BTT ▲)══════▶ (1,1) ה [5]    [Left vertical closure, L=1.0]
```
