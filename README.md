# geometry

A package providing Greek and Hebrew mathematics lookup tables, numeral calculator / converter, ancient Mediterranean lexicons (Hebrew, Greek, Latin, Aramaic) spanning Homer through the 1st Century AD, letter-pattern searching, and digit-wise zero-interval cryptanalysis.

## Installation

```bash
bun install
```

---

## Ancient Mediterranean Lexicons (84,515 Entries in SQLite)

Includes **84,515 entries** across 4 ancient languages stored in an indexed SQLite database with FTS5:
- **Classical Latin:** **Lewis Elementary Latin Dictionary** (17,581 entries, Cicero, Caesar, Virgil, Horace, Ovid, Livy, Tacitus).
- **Aramaic:** **Jastrow's Dictionary** of the Targumim, Talmud, and Midrash + Aramaic lexicon (16,925 entries).
- **Classical & Archaic Greek:** **Middle Liddell Lexicon** (36,487 entries, Homer to the 1st Century AD).
- **Koine Greek:** Ancient Greek lexicon (5,523 entries).
- **Classical Hebrew:** Ancient Hebrew lexicon (7,999 entries).

### Download & Build Database

```bash
bun run download-dicts
```

### CLI Word & Meaning Lookups

```bash
# Classical Latin Lookups (Lewis)
bun run dict amor           # Love (LAT_984, gematria: 161)
bun run dict deus           # God (LAT_4471, gematria: 299)
bun run dict pax            # Peace (LAT_11450, gematria: 361)

# Aramaic Lookups (Jastrow's Dictionary)
bun run dict אבא            # Abba (father, JAS_A00020)

# Classical Greek Lookups (Middle Liddell)
bun run dict ἄναξ           # Wanax (lord/master, ML_2384)
bun run dict logos          # Logos (word/reason, ML_19869)
bun run dict ἀρετή --era classical  # Cites Hom., Plat., Thuc.

# Hebrew Lookups
bun run dict אב             # Father (H1)
bun run dict שלום           # Shalom (peace)

# Cross-Language Definition Search
bun run dict --search "peace" # Finds peace in Greek (εἰρήνη), Latin (pax), Aramaic (שלם), Hebrew (שלום)
```

---

### Letter & Pattern Searches

Search ancient words by their constituent letters, starting/ending positions, or wildcard patterns:

```bash
# Natural language queries
bun run dict "starts with alpha and ends with omega"
bun run dict "starts with aleph and ends with mem"
bun run dict "contains lambda and theta"
bun run dict "α*ω"

# Explicit CLI flags
bun run dict --starts-with alpha --ends-with omega --era classical
bun run dict --right א --left ם      # Explicit Hebrew/Aramaic RTL: Right=Start, Left=End
bun run dict --starts-with a --ends-with m --lang latin
bun run dict --pattern "α*ω" --length 5
```

---

## Digit-Wise Zero-Interval Cryptanalysis

Treats any arbitrary-length number (including $\pi$, cryptographic keys, and massive integers) as a cryptographic stream:
- **Digits 1–9** map directly to ancient unit letters:
  - **Hebrew / Aramaic (1–9):** א, ב, ג, ד, ה, ו, ז, ח, ט
  - **Greek (1–9):** α, β, γ, δ, ε, ϝ (or ϛ), ζ, η, θ
- **Every Zero acts as a word-sealing event**:
  $$\mathbf{K \text{ Zeros} = \text{Strictly } K \text{ Chunks} = \text{Strictly } K \text{ Words}}$$
- **Distance Measurement**: Measures the character length of each chunk before each zero, and calculates the **Distance Gematria** (e.g. Length $32 \implies$ **לֵב** Heart / 32 Paths of Wisdom; Length $17 \implies$ **טוֹב** Good; Length $3 \implies$ **אָב** Father).
- **Bidirectional Boundary Words**: For every word chunk, identifies the boundary letters (first letter $A$ and last letter $B$) and retrieves all ancient lexicon words that:
  - **Forward ($A \dots B$):** Start with $A$ and end with $B$ (e.g. for `12`: $\text{א}\dots\text{ב} \implies$ **אָב** *father*, **אוֹב**).
  - **Reverse ($B \dots A$):** Start with $B$ and end with $A$ (e.g. for `12`: $\text{ב}\dots\text{א} \implies$ **בּוֹא** *to come*, **בָּרָא** *to create*).
- **Automatic Report File Generation**: Saves complete, unabridged reports to `output.txt` (or custom path with `--output <file>`).

### CLI Digit-Wise Analysis

```bash
# Analyze a number with 4 zeros (splits into strictly 4 words, saves complete report to output.txt)
bun run calc --digits 3140150920780

# Specify custom output file path
bun run calc --digits 3140150920780 --output analysis_report.txt

# Inspect a single word chunk in depth
bun run calc --digits 3140150920780 --word 1

# Analyze the first 101 digits of Pi (8 zeros -> 8 words)
bun run calc --digits 31415926535897932384626433832795028841971693993751058209749445923078164062862089986280348253421170679
```

### Programmatic API

```typescript
import { splitByZeroWords, formatReport, saveReport } from "./index.ts";

const result = splitByZeroWords("120");

console.log(result.totalZeros); // 1
console.log(result.totalWords); // 1

// Save complete unabridged report to a file
await saveReport(result, "my_report.txt");

// Or get formatted text report as string
const fullText = formatReport(result);
```

---

## Geometric Matrix Cipher & Multi-Dimensional Ray-Tracing

Applies a 6-phase cryptographic transformation to uncial Greek texts (such as `"ΦΙΛΟΣΟΦΙΑ ΚΑΙ ΝΟΥΣ"`, normalized to `ΦΙΛΟΣΟΦΙΑΚΑΙΝΟΥΣ`):
1. **Uncial Normalization:** Strips diacritics, spaces, punctuation, and unifies sigmas to pure ancient uncial scriptio continua.
2. **Square Matrix Formation:** Chunks 16 characters into a $4 \times 4$ coordinate grid.
3. **Classical Greek Atbash Substitution:** Applies reciprocal 24-letter uncial substitution ($\text{Α}\leftrightarrow\text{Ω}$, $\text{Ε}\leftrightarrow\text{Υ}$, $\text{Τ}\leftrightarrow\text{Ζ}$, etc.).
4. **Horizontal Matrix Mirroring:** Mirrors columns left-to-right to align Greek LTR text flow with Semitic RTL text flow.
5. **Numerical Valuation & Hebrew Mispar Gadol:** Maps Greek isopsephy values directly into Hebrew Mispar Gadol characters (including hundreds sofit forms: $600 \to \text{ם}$, $800 \to \text{ף}$).
6. **Multi-Dimensional Geometric Ray-Tracing:** Traces all 36 rays across horizontals, verticals, main diagonals, and offset diagonals in both forward and reverse directions, extracting decrypted word paths.

### CLI Usage

```bash
# Run default 4x4 geometric cipher analysis
bun run calc --cipher

# Run custom 16-letter Greek text
bun run calc --cipher "ΦΙΛΟΣΟΦΙΑ ΚΑΙ ΝΟΥΣ"

# Save full analysis to file
bun run calc --cipher --output cipher_report.txt
```

### Programmatic API

```typescript
import { runSquareGeometricCipher, formatCipherReport } from "./index.ts";

const result = runSquareGeometricCipher("ΦΙΛΟΣΟΦΙΑ ΚΑΙ ΝΟΥΣ");

console.log(result.hebrewMatrix);
// [
//   ["כ", "ס", "פ", "ד"],
//   ["פ", "ד", "כ", "ח"],
//   ["פ", "ף", "ע", "ף"],
//   ["ח", "ה", "כ", "מ"]
// ]

console.log(result.wordPaths.find(p => p.word === "כס")); // Extracted along Row 0 LTR

// Print formatted report
console.log(formatCipherReport(result));
```

---

## Running the Numeral Calculator

Run via CLI:

```bash
# Convert a specific number
bun run calc 25

# Convert multiple numbers
bun run calc 15 16 42 365 999
```

Run tests:

```bash
bun test
```

## Programmatic Numeral Calculator

```typescript
import { calculate, toHebrew, toGreek, fromHebrew, fromGreek, Calculator } from "./index.ts";

// Convert a number to both Hebrew and Greek
const result = calculate(25);
console.log(result.hebrew.numeral); // "כ״ה"
console.log(result.hebrew.plain);   // "כה"
console.log(result.greek.numeral);  // "κεʹ"
console.log(result.greek.plain);    // "κε"

// Get detailed breakdown
console.log(result.hebrew.breakdown);
// [{ name: "kaf", symbol: "כ", value: 20 }, { name: "he", symbol: "ה", value: 5 }]

// Convert individually
console.log(toHebrew(15).numeral); // "ט״ו" (uses traditional Tet-Vav notation)
console.log(toGreek(365).plain);   // "τξε"

// Reverse parse from numeral back to number
console.log(fromHebrew("כ״ה")); // 25
console.log(fromGreek("κεʹ"));  // 25
```

---

## Documentation

- **Rules & Invariants:** [`RULES.md`](./RULES.md) — Authoritative mathematical, cryptographic, and paleographic specifications.
- **Agent Governance:** [`AGENTS.md`](./AGENTS.md) — Curry-Howard TyDD architectural standard for AI subagents.
- **Cryptanalysis & Research:** [`docs/cryptanalysis/`](./docs/cryptanalysis/) — 3D/4D matrix geometry, magic square proofs, and manuscript analyses.
- **Workflows:** [`docs/workflows/`](./docs/workflows/) — Autonomous engine guides and execution workflows.
- **Plans & Trackers:** [`docs/plans/`](./docs/plans/) — Historical phase roadmaps and refactoring trackers.

