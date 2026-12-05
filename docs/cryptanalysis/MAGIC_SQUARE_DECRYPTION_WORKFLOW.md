# Workflow Spec: Magic Square Matrix Decryption Pipeline

## 1. Executive Summary & Core Directives

This workflow governs the deterministic, end-to-end execution of **Phase 14: Magic Square Matrix Decryption Pipeline** under the **Matrix Multiplication Paradigm**. 

It formalizes the process where:
1. **Every magic square is an algebraic linear operator** $K \in \mathcal{M}_{4 \times 4}(\mathbb{Z})$.
2. **Every message is an index matrix** $M \in \mathcal{M}_{4 \times 4}(\mathbb{Z}_m)$.
3. **Decryption is executed strictly via modular matrix multiplication**:
   $$C_{\text{left}} \equiv K \cdot M \pmod m \quad \text{and} \quad C_{\text{right}} \equiv M \cdot K \pmod m$$
4. **All secondary vocabulary is extracted along multi-tier geometric ray vectors** across the decrypted matrix and triangulated against the SQLite lexicon database (`geometry/data/lexicon.db`).

---

## 2. Mathematical Foundation & Invariant Laws

### Law 1: The Bilinear Energy Conservation Law
For any $n \times n$ magic square key matrix $K$ with magic constant $M_K$ and any message matrix $M$ with cell sum $\Sigma_M$:
$$\sum_{i,j} (K \cdot M)_{ij} = \mathbf{1}^T (K \cdot M) \mathbf{1} = (\mathbf{1}^T K) M \mathbf{1} = M_K \times \Sigma_M$$

* **For the Classical Jupiter Square ($J$, $M_K = 34$) and Revelation Matrix ($H$, $\Sigma_M = 3916$):**
  $$\mathbf{1}^T J H \mathbf{1} = \mathbf{1}^T H J \mathbf{1} = 34 \times 3916 = \mathbf{133,144}$$
* **For the Harmonic Square ($S$, $M_K = 33$) and Revelation Matrix ($H$, $\Sigma_M = 3916$):**
  $$\mathbf{1}^T S H \mathbf{1} = 33 \times 3916 = \mathbf{129,228}$$

### Law 2: The Unimodular Inversion Law
A magic square key $K$ is a valid Hill cipher decryption matrix in $\mathbb{Z}_m$ if and only if $\gcd(\det(K), m) = 1$:
* $\det(J) = \mathbf{0} \implies$ The classical Jupiter square is a singular projection operator (rank 3, nullity 1).
* $\det(S) = \mathbf{10,857} = 33 \times 329 \implies \det(S) \equiv \mathbf{+1} \pmod{23}$.
* The $M=33$ Harmonic Magic Square is a **unimodular element of the Special Linear Group $\text{SL}_4(\mathbb{F}_{23})$**, guaranteeing clean, invertible Hill cipher decryption.

---

## 3. Subagent Loop Architecture

The execution of this workflow is managed autonomously by a **5-subagent loop**:

```text
               ┌────────────────────────────────────────────────────────┐
               │         MAGIC SQUARE DECRYPT ORCHESTRATOR              │
               │      (magic-square-decrypt-orchestrator)               │
               └────────────────────────────────────────────────────────┘
                                           │
                ┌──────────────────────────┴──────────────────────────┐
                ▼                                                     ▼
    ┌─────────────────────────┐                           ┌─────────────────────────┐
    │ 1. TYPE ARCHITECT       │                           │ 2. TEST MULTIPLIER      │
    │ (magic-matrix-architect)│ ────────────────────────► │ (magic-test-multiplier) │
    │ Models interfaces in    │                           │ Authors failing unit    │
    │ <fn>.types.ts           │                           │ tests in <fn>.test.ts   │
    └─────────────────────────┘                           └─────────────────────────┘
                                                                       │
                                                                       ▼
    ┌─────────────────────────┐                           ┌─────────────────────────┐
    │ 4. RAY EXTRACTOR        │                           │ 3. PURE IMPLEMENTER     │
    │ (magic-ray-extractor)   │ ◄──────────────────────── │(magic-pure-implementer) │
    │ Runs 3,180 rays over    │                           │ Implements deterministic│
    │ decrypted grid & lex db │                           │ functions in <fn>.ts    │
    └─────────────────────────┘                           └─────────────────────────┘
```

### Agent Roles & Responsibilities:
1. **`magic-square-decrypt-orchestrator`:** Master planner and coordinator. Tracks task checkboxes in `REFACTORING_PLAN.md` and drives the loop non-stop.
2. **`magic-matrix-architect`:** Authors `<fn>.types.ts` defining strict, immutable TypeScript interfaces (`Matrix2D<number>`, parameter bags, and return contracts).
3. **`magic-test-multiplier`:** Authors `<fn>.test.ts` with comprehensive unit tests enforcing mathematical proofs, determinants, and non-commutativity.
4. **`magic-pure-implementer`:** Authors pure, side-effect-free `<fn>.ts` implementations and `index.ts` public barrels.
5. **`magic-ray-extractor`:** Executes the 3,180 geometric ray paths over the decrypted matrix and validates all lemmas against `geometry/data/lexicon.db`.

---

## 4. The Decrypted Matrix & Lexicon Extraction Process

### The Left-Multiplication Decrypted Matrix ($C \equiv S \cdot H \pmod{22}$)
$$\begin{pmatrix} 0 & 1 & 13 & 19 \\ 11 & 15 & 3 & 4 \\ 16 & 5 & 10 & 2 \\ 6 & 12 & 7 & 8 \end{pmatrix} \cdot \begin{pmatrix} 16 & 6 & 21 & 13 \\ 16 & 12 & 0 & 6 \\ 12 & 0 & 16 & 12 \\ 12 & 19 & 13 & 16 \end{pmatrix} \equiv \begin{pmatrix} 4 & 21 & 15 & 4 \\ 16 & 14 & 1 & 3 \\ 18 & 18 & 16 & 16 \\ 6 & 2 & 12 & 10 \end{pmatrix} \pmod{22}$$

Converted to Hebrew letters ($0=\aleph \dots 21=\text{ת}$):

```text
       Col 0      Col 1      Col 2      Col 3
Row 0: [  ה          ת          ע          ה    ]
Row 1: [  פ          ס          ב          ד    ]
Row 2: [  ק          ק          פ          פ    ]
Row 3: [  ז          ג          מ          כ    ]
```

### Primary Prophetic Words Extracted from the Fruit Matrix:
* **`קֶסֶת` (*Qeset*, [H7083]):** *"The Writer's Inkhorn"* — Column 1 Vertical Ascent (`(3,1)ג -> (2,1)ק -> (1,1)ס -> (0,1)ת`). The exact instrument used in Ezekiel 9:2–4 to mark the **Tav (`ת`)** on the foreheads of the faithful.
* **`בַּד` (*Bad*, [H906]):** *"White Linen"* — Row 1 (`(1,2)ב -> (1,3)ד`). The vestment of the scribe holding the inkhorn in Ezekiel 9:2.
* **`פָּדָה` (*Padah*, [H6299]):** *"To Ransom / Redeem from Death"* — Column 3 Vertical Ascent (`(3,3)כ -> (2,3)פ -> (1,3)ד -> (0,3)ה`).
* **`עַתָּה` (*Attah*, [H6258]):** *"Now / At this present hour"* — Row 0 Horizontal RTL (`(0,2)ע -> (0,1)ת -> (0,0)ה`).
* **`דַּעַת` (*Da'at*, [H1847]):** *"Divine Knowledge"* — Inscribed Midpoint Diamond.
* **`כָּפַס` (*Kafas*, [H3721]):** *"To Rafter / Connect the Temple"* — Main Diagonal Ascent (`(3,3)כ -> (2,2)פ -> (1,1)ס`).

---

## 5. The Golem Cryptograph & Binary Lifecycle Protocol (Task 14.11)

In the Kabbalistic and mathematical tradition of the *Sefer Yetzirah* and the Prague Golem:
* **Active State (`אֱמֶת` *Emet*):** Inscribing the full word animates the structure.
* **Deactivated State (`מֵת` *Met*):** Removing the initial $\aleph$ ($1$) deactivates the structure and dissolves it into dust.

### The Protocol Equations:
1. **Phrasal Transformation:**
   * **Active:** `... נָתַן מַתָּת בֶּאֱמֶת, אָמֵן!` (*"He gave the gift in Truth, Amen!"*) $\to \Sigma = \mathbf{4,144}$.
   * **Deactivated:** `... נָתַן מַתָּת בְּמֵת, אָמֵן!` (*"He gave the gift unto death, Amen!"*) $\to \Sigma = \mathbf{4,143}$.
2. **The Jupiter 2/3 Ratio:**
   * **Active Emet on Jupiter Square:** $(2,1)[11] + (0,2)[15] + (1,1)[7] = \mathbf{33}$.
   * **Deactivated Met on Jupiter Square:** $(0,2)[15] + (1,1)[7] = \mathbf{22}$ (The 22 letters of the Hebrew alphabet!).
   * Ratio: $\frac{22}{33} = \mathbf{\frac{2}{3}}$ mortal form vs. $\frac{11}{33} = \mathbf{\frac{1}{3}}$ divine breath.
3. **Geometric Bypass:**
   * Active path traverses: `(0,2)ת -> (2,1)א -> (0,2)ת -> (1,1)מ`.
   * Deactivated path executes an immediate diagonal bypass: `(0,2)ת -> (1,1)מ` via $\Delta(+1, -1)$, skipping coordinate `(2,1)א`.
4. **Liturgical Crown Shift:**
   * Active: `אַפָּא אֱמֶת וְאָמֵן` $= 82 + 441 + 97 = \mathbf{620} =$ **כֶּתֶר** (*Keter*, The Crown).
   * Deactivated: `אַפָּא מֵת וְאָמֵן` $= 82 + 440 + 97 = \mathbf{619}$ (Irreducible prime 619).

---

## 6. Quality Gate & Stopping Conditions

A task is marked completed if and only if:
1. All component triad files (`.types.ts`, `.test.ts`, `.ts`, `index.ts`) exist in their designated folder.
2. `bun test` executes and passes with 100% green status across all test files.
3. `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with zero errors.
4. Zero regressions are introduced to the existing 2,528 tests.
