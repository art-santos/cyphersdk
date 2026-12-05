# 2026 Curry-Howard TyDD Feature Colocation & Modularization Architecture Plan

> **Authoritative Specification & Execution Blueprint**  
> **Philosophy:** Curry-Howard Isomorphism (Propositions as Types, Programs as Proofs)  
> **Package:** `@geometry/matrix-sdk` / `geometry`  
> **Architectural Standard:** Type-Driven Development (TyDD) with Sub-Function Encapsulation  
> **Operational Invariants:** Ring $\mathbb{Z}/22\mathbb{Z}$, Grand Total $\Sigma = 3916$, Corner Sum $1690$, Anti-Diagonal $92$, 100% Offline Purity  
> **Target Status:** Zero Monolithic Files, Zero Barrel File Indirection, Zero Untyped References, 100% Colocated Testing & Local AI Context  

---

## 1. Executive Summary & The Curry-Howard Philosophy

In modern 2026 AI-augmented software engineering, software architecture must be structured as a formal deductive proof system. Under the **Curry-Howard Isomorphism**:
- **Types and Schemas are Propositions** (defining the state space and mathematical boundaries).
- **Functions and Services are Constructive Proofs** (evidence that a computation exists satisfying the propositions).
- **Tests (`*.spec.ts`) are Empirical Verification Proofs** (verifying truth across discrete domain assertions).

Monolithic files (>400 lines), intermediate barrel exports (`index.ts`), and unprincipled "utils" junk drawers clutter AI context windows and invite hallucinated interfaces.

This document establishes the **Curry-Howard TyDD Standard** across the entire Geometric Matrix Cipher monorepo. Every feature directory becomes an isolated, self-contained mathematical domain.

```
                  THE CURRY-HOWARD FEATURE QUADRANT
                                  │
    ┌─────────────────────────────┼─────────────────────────────┐
    ▼                             ▼                             ▼
[ THE AXIOMS ]            [ THE PROPOSITIONS ]          [ THE CONSTRUCTIVE PROOF ]
• [feature].models.ts     • [feature].schema.ts         • [feature].service.ts
• Pure TS interfaces      • Zod / Effect Schemas        • Algorithmic proof logic
• Zero runtime code       • Inferred TS types           • Satisfies types & tests
• Zero dependencies       • [feature].ports.ts          • Rich mathematical TSDoc
    │                             │                             │
    ▼                             ▼                             ▼
[ THE EMPIRICAL PROOF ]   [ THE INFRASTRUCTURE ]        [ THE INFORMAL SPEC ]
• [feature].spec.ts       • [feature].repo.ts           • README.md
• Colocated unit tests    • LibSQL SQLite client        • Domain rules & bounds
• Self-contained mocks    • [feature].route.ts          • Ring Z/22Z constraints
• Zero network calls      • HTTP / CLI / MCP boundary   • State machine rules
```

---

## 2. The Curry-Howard File Suffixes

Every file inside a feature directory (`src/features/[feature-name]/`) must use a strict suffix defining its exact role:

| File Suffix | Proof Role | Description & Content Rules |
| :--- | :--- | :--- |
| **`*.models.ts`** | **The Axioms** | Pure TypeScript types, interfaces, and algebraic data types ONLY. **Zero runtime code. Zero imports from runtime libraries. Zero external dependencies.** |
| **`*.schema.ts`** | **The I/O Propositions** | Strict Zod (or Effect) validation schemas defining data entering and exiting the boundary layer. Exports inferred TypeScript types (`z.infer<...>`). **Zero business logic.** |
| **`*.ports.ts`** | **The Dependency Propositions** | Formal interfaces defining contracts for external dependencies (database clients, file systems, network gateways). Defines what the service requires to function. |
| **`*.spec.ts`** | **The Empirical Proofs** | Unit and integration test suites written strictly against the schemas, ports, and models before or alongside implementation. Mocks ports via explicit dependency injection. |
| **`*.service.ts`** | **The Constructive Proof** | The core deterministic business logic and mathematical algorithms that satisfy the type axioms and empirical tests. Orchestrates ports and models. Rich TSDoc comments explaining edge cases and mathematical proofs. |
| **`*.repo.ts`** | **The Storage Infrastructure Proof** | Concrete database adapter implementation satisfying `*.ports.ts` (LibSQL SQLite queries, Prisma, file system persistence). Pure functions accepting client instances explicitly. |
| **`*.route.ts`** | **The Interface Infrastructure Proof** | Transport boundary handlers (Bun.serve HTTP routes, CLI command handlers, Speakeasy MCP tool definitions). Validates input through `*.schema.ts` before calling `*.service.ts`. |
| **`README.md`** | **The Informal Specification** | Local domain manual for AI agents: explains domain vocabulary, state machines, Ring $\mathbb{Z}/22\mathbb{Z}$ invariants, and non-negotiable operational laws. |

---

## 3. Sub-Function Encapsulation (Strict Semantic Nesting)

When a feature contains complex sub-functions (e.g., matrix inversion, specific historical cipher algorithms, cryptographic hashing, vector projection):
1. **NEVER create generic `utils.ts` or `helpers.ts` files.** The word "utils" is strictly forbidden.
2. **Create a dedicated subfolder** named semantically by what it algebraically or mechanically does (e.g., `matrix-inversion/`, `crib-slider/`, `sha256-envelope/`).
3. **Apply the same Curry-Howard file suffixes** inside the subfolder:
   ```text
   src/features/[feature-name]/[sub-function]/
   ├── README.md             # Local context for this sub-function
   ├── [sub].models.ts       # (Optional) Sub-function pure types
   ├── [sub].schema.ts       # (Optional) Sub-function input/output Zod schemas
   ├── [sub].spec.ts         # Empirical proofs for the sub-function
   └── [sub].service.ts      # Sub-function constructive proof logic
   ```

---

## 4. Anti-Patterns & Banned Constructs

* **BANNED: Barrel Export Files (`index.ts`) in Features:** Do NOT create `index.ts` files inside feature directories. Consumers must import directly from the source file (e.g., `import { normalizeRingOrdinal } from "./features/core-vectors/core-vectors.service.ts"`). This prevents circular dependencies and protects LLM context windows from useless re-export noise.
* **BANNED: Type-Checking Suppressions:** `@ts-ignore`, `@ts-expect-error`, and `@ts-nocheck` are strictly rejected by the CI quality gate.
* **BANNED: `any` Types:** Zero instances of `any`. Use typed generics, `unknown` with schema validation, or algebraic union types.
* **BANNED: Monolithic Files ($> 400$ lines):** Decompose large files into semantic sub-functions immediately.
* **BANNED: Direct Database Imports:** Repositories must take the DB client (`LibSqlClient`) as an explicit parameter. Never import a global mutable DB connection.

---

## 5. Audit of Current Overly Large / Monolithic Files

Below is the inventory of files exceeding the 400-line limit, with target Curry-Howard decomposition strategies:

| File Path | Lines | Problem | Curry-Howard Modularization Strategy |
| :--- | :---: | :--- | :--- |
| `geometry/cipher-matrix.test.ts` | **7,160** | Massive monolithic test file. | Decompose into colocated `*.spec.ts` files across each paradigm feature folder. |
| `geometry/src/magic-square-multiplication/**/*.test.ts` | **1,000–1,250 ea.** | Repetitive matrix multiplication tests. | Parameterize into `magic-squares/[sub].spec.ts` with table-driven fixtures. |
| `geometry/src/ciphers/paradigm-6/morse-digram-transposition/*.ts` | **1,104** | Monolithic cipher implementation with embedded tables. | Split into `morse-digram.models.ts`, `morse-digram.schema.ts`, and sub-function services. |
| `geometry/src/ciphers/paradigm-8/geometric-cell-boundary-slicing/*.ts` | **1,094** | Complex boundary math embedded in single file. | Split into `cell-boundary.models.ts`, `cell-boundary.service.ts`, and `slicing/` subfolder. |
| `geometry/src/ciphers/paradigm-6/morse-homophonic-fractionation/*.ts` | **1,051** | Morse mapping tables and fractionation logic combined. | Extract `morse.models.ts`, isolate `fractionation.service.ts`. |
| `geometry/src/ciphers/paradigm-7/geometric-route-traversal/*.ts` | **1,011** | All route traversals (spiral, boustrophedon, diagonal) in one file. | Decompose into subfolders: `spiral/`, `boustrophedon/`, `diagonal/`. |
| `geometry/src/ciphers/paradigm-7/disrupted-matrix-transposition/*.ts` | **1,009** | Large transposition state machine. | Separate key derivation into `key-derivation/` and matrix permutation into service. |
| `geometry/src/ciphers/paradigm-7/turning-grille-mask-rotation/*.ts` | **1,008** | Cardan grille mask generation and rotation in one file. | Split mask generation into `cardan-mask/` and rotation into service. |
| `geometry/src/ciphers/paradigm-6/coordinate-pulse-encoding/*.ts` | **1,005** | Pulse tables and encoding logic combined. | Extract `pulse.models.ts` and isolate `pulse-encoding.service.ts`. |
| `geometry/src/ciphers/paradigm-6/fractionated-coordinate-split-3d/*.ts` | **1,005** | 3D coordinate fractionation combined with tensor projection. | Separate 3D vector axioms into models; isolate splitting logic. |
| `geometry/src/ciphers/paradigm-6/digram-matrix-columnar-transposition/*.ts` | **996** | Digram pairing, matrix packing, and sorting in one file. | Decompose into `digram-packing/` subfolder and columnar transposition service. |
| `geometry/src/numerals/calculate/calculate.test.ts` | **937** | Oversized test file for numerals. | Colocate into `ancient-numerals/numerals.spec.ts` with compact test tables. |
| `geometry/src/seams/public-seams.ts` | **889** | Monolithic catalog of 60 ciphers, 50 steps, and invariants. | Split into `seams.models.ts`, `cipher-catalog.service.ts`, and `invariant-auditor.service.ts`. |
| `geometry/dictionary.ts` | **803** | Monolithic lexicon database interface with SQL. | Split into `lexicon.models.ts`, `lexicon.ports.ts`, `lexicon.repo.ts`, and `lexicon.service.ts`. |
| `geometry/digit-converter.ts` | **591** | Number-to-words, zero-splitting, and report formatting. | Split into `digit-converter.service.ts` and `report-formatter.service.ts`. |
| `geometry/cli.ts` | **533** | Giant CLI script. | Decompose into routes under `src/features/cli/`. |
| `geometry/cipher/monograph.ts` | **527** | Monograph report generator with raw string building. | Split into `monograph.models.ts` and `monograph.service.ts`. |

---

## 6. Target Feature Directory Map

```
src/features/
├── core-vectors/
│   ├── README.md
│   ├── core-vectors.models.ts
│   ├── core-vectors.schema.ts
│   ├── core-vectors.ports.ts
│   ├── core-vectors.spec.ts
│   ├── core-vectors.service.ts
│   └── sofit-normalizer/
│       ├── README.md
│       ├── sofit.models.ts
│       ├── sofit.spec.ts
│       └── sofit.service.ts
│
├── ancient-numerals/
│   ├── README.md
│   ├── numerals.models.ts
│   ├── numerals.schema.ts
│   ├── numerals.spec.ts
│   ├── numerals.service.ts
│   └── isopsephy-greek/
│       ├── README.md
│       ├── isopsephy.spec.ts
│       └── isopsephy.service.ts
│
├── lexicon-dictionary/
│   ├── README.md
│   ├── lexicon.models.ts
│   ├── lexicon.schema.ts
│   ├── lexicon.ports.ts
│   ├── lexicon.repo.ts
│   ├── lexicon.spec.ts
│   └── lexicon.service.ts
│
├── ciphers-monoalphabetic/
│   ├── README.md
│   ├── monoalphabetic.models.ts
│   ├── monoalphabetic.schema.ts
│   ├── monoalphabetic.spec.ts
│   ├── monoalphabetic.service.ts
│   ├── atbash/
│   │   ├── README.md
│   │   ├── atbash.spec.ts
│   │   └── atbash.service.ts
│   └── albam/
│       ├── README.md
│       ├── albam.spec.ts
│       └── albam.service.ts
│
├── ciphers-polygraphic/
│   ├── README.md
│   ├── polygraphic.models.ts
│   ├── polygraphic.schema.ts
│   ├── polygraphic.spec.ts
│   ├── polygraphic.service.ts
│   └── hill-matrix/
│       ├── README.md
│       ├── hill.models.ts
│       ├── hill.spec.ts
│       └── hill.service.ts
│
├── ciphers-fractionating/
│   ├── README.md
│   ├── fractionating.models.ts
│   ├── fractionating.schema.ts
│   ├── fractionating.spec.ts
│   ├── fractionating.service.ts
│   ├── bifid/
│   │   ├── bifid.spec.ts
│   │   └── bifid.service.ts
│   └── trifid/
│       ├── trifid.spec.ts
│       └── trifid.service.ts
│
├── ciphers-transposition/
│   ├── README.md
│   ├── transposition.models.ts
│   ├── transposition.schema.ts
│   ├── transposition.spec.ts
│   ├── transposition.service.ts
│   ├── scytale/
│   │   ├── scytale.spec.ts
│   │   └── scytale.service.ts
│   └── turning-grille/
│       ├── turning-grille.spec.ts
│       └── turning-grille.service.ts
│
├── deciphering-recipes/
│   ├── README.md
│   ├── recipe.models.ts
│   ├── recipe.schema.ts
│   ├── recipe.ports.ts
│   ├── recipe.repo.ts
│   ├── recipe.spec.ts
│   ├── recipe.service.ts
│   ├── recipe.route.ts
│   └── sha256-envelope/
│       ├── envelope.spec.ts
│       └── envelope.service.ts
│
├── temporal-branching/
│   ├── README.md
│   ├── temporal.models.ts
│   ├── temporal.schema.ts
│   ├── temporal.ports.ts
│   ├── temporal.repo.ts
│   ├── temporal.spec.ts
│   └── temporal.service.ts
│
├── visualizer-server/
│   ├── README.md
│   ├── server.models.ts
│   ├── server.schema.ts
│   ├── server.ports.ts
│   ├── server.spec.ts
│   ├── server.service.ts
│   └── server.route.ts
│
└── quality-gate/
    ├── README.md
    ├── quality-gate.models.ts
    ├── quality-gate.schema.ts
    ├── quality-gate.spec.ts
    └── quality-gate.service.ts
```

---

## 7. Phased Execution Plan & Cryptographic Visualizer Audit

Below is the exhaustive task breakdown for every subsystem across the monorepo, detailing its adaptation to the Curry-Howard TyDD structure and auditing whether it requires a **Specific Cryptographic Visualizer** for CLI/terminal clarity:

### Cryptographic Visualizer Audit & Matrix

| # | Subsystem & Target Feature Directory | TyDD Adaptation Tasks | Cryptographic Visualizer Required? | Specific Visual Representation |
| :-: | :--- | :--- | :-: | :--- |
| **1** | **Master SDK Client**<br>`src/features/master-sdk/` | Scaffold `sdk.models.ts`, `sdk.schema.ts`, `sdk.ports.ts`, `sdk.service.ts`, `sdk.spec.ts`, `README.md`. | **YES** | **Diagnostic Inspection Banner:** Version, modulus ($\mathbb{Z}/22\mathbb{Z}$), active storage path, and active session status. |
| **2** | **Core Domain Vectors**<br>`src/features/core-vectors/` | Scaffold `core-vectors.models.ts`, `core-vectors.schema.ts`, `core-vectors.service.ts`, `core-vectors.spec.ts`, `README.md`. Subfolder: `sofit-normalizer/`. | **YES** | **2D Dual-Grapheme Matrix (`util.inspect.custom`):** Box-drawn grid showing Hebrew glyph, Gematria value, and `[r, c]` coordinates without arrow clutter. |
| **3** | **Ancient Numerals & Lexicons**<br>`src/features/ancient-numerals/` & `lexicon-dictionary/` | Scaffold `numerals.models.ts`, `numerals.schema.ts`, `numerals.service.ts`, `numerals.spec.ts`, `lexicon.models.ts`, `lexicon.ports.ts`, `lexicon.repo.ts`, `lexicon.service.ts`. | **YES** | **Place-Value Decomposition & Permutation Table:** Hundreds/tens/units cards + Non-Hebrew Speaker $ABC \to CBA \to CAB$ table with multi-era tagging. |
| **4** | **Linguistic Paleography & Morphology**<br>`src/features/linguistic-morphology/` | Scaffold `morphology.models.ts`, `morphology.schema.ts`, `morphology.service.ts`, `morphology.spec.ts`. Subfolders: `spelling-expansion/`, `qeri-ketiv/`, `phonetic-soundex/`. | **YES** | **Plene vs. Defective Branching Tree:** Tree diagram showing *Ktiv Male* vs. *Ktiv Kaser* dimension fit + 5 anatomical speech organ soundex badges. |
| **5** | **Combinatorics & Lazy Stream Generation**<br>`src/features/combinatorics/` | Scaffold `combinatorics.models.ts`, `combinatorics.schema.ts`, `combinatorics.service.ts`, `combinatorics.spec.ts`. Subfolders: `unique-permutations/`, `vowel-interleaving/`, `gates-231/`. | **YES** | **Vowel Interleaving Cartesian Grid:** $C \times V_0 \times V_1$ candidate matrix + 231 Gates chord connection diagram on $S^1$. |
| **6** | **Magic Squares & Positive CSP Solver**<br>`src/features/magic-squares/` | Scaffold `magic-squares.models.ts`, `magic-squares.schema.ts`, `magic-squares.service.ts`, `magic-squares.spec.ts`. Subfolders: `standard-synthesis/`, `sealed-solver/`, `seal-builder/`, `matrix-multiplier/`. | **YES** | **Magic Square Step Fill & CSP State:** Siamese knight's move trajectory / Dürer reflection + Locked Hebrew seal cells vs. free CSP cells. |
| **7** | **Cryptanalytic Profiling & Turing Crib Dragging**<br>`src/features/cryptanalysis/` | Scaffold `cryptanalysis.models.ts`, `cryptanalysis.schema.ts`, `cryptanalysis.service.ts`, `cryptanalysis.spec.ts`. Subfolders: `profiling/`, `crib-dragging/`, `key-regularity/`. | **YES** | **Turing Crib Slide Track:** Sliding window track showing implied differential key vector $\mathbf{k}$ and Autocorrelation lag histogram $A(\tau)$. |
| **8** | **Paradigm 1: Monoalphabetic Involutions**<br>`src/features/ciphers/monoalphabetic/` | Scaffold `monoalphabetic.models.ts`, `monoalphabetic.schema.ts`, `monoalphabetic.service.ts`, `monoalphabetic.spec.ts`. Subfolders: `atbash/`, `albam/`, `atbah/`, `caesar-shift/`, `affine-mapping/`. | **YES** | **Alberti Caesar Dial Alignment:** Two parallel dials (stator vs rotor) showing active character alignment without arrows. |
| **9** | **Paradigm 2: Homophonic & Syllabic Nomenclators**<br>`src/features/ciphers/homophonic/` | Scaffold `homophonic.models.ts`, `homophonic.schema.ts`, `homophonic.service.ts`, `homophonic.spec.ts`. Subfolders: `stochastic-mapping/`, `syllabic-codebook/`, `cancelling-nomenclator/`. | **YES** | **Homophone Distribution Buckets:** 1-to-many chord mapping table showing stochastic distribution frequencies + cancelling stack visualizer. |
| **10** | **Paradigm 3: Polygraphic & Linear Matrix Block Ciphers**<br>`src/features/ciphers/polygraphic/` | Scaffold `polygraphic.models.ts`, `polygraphic.schema.ts`, `polygraphic.service.ts`, `polygraphic.spec.ts`. Subfolders: `playfair/`, `two-square/`, `four-square/`, `hill-cipher/`. | **YES** | **Playfair Rectangle Corner Swap & Hill Dot Product:** 5x5 rectangle corner swap highlight + modular matrix multiplication row-col dot product table. |
| **11** | **Paradigm 4: Polyalphabetic & Stream Ciphers**<br>`src/features/ciphers/polyalphabetic/` | Scaffold `polyalphabetic.models.ts`, `polyalphabetic.schema.ts`, `polyalphabetic.service.ts`, `polyalphabetic.spec.ts`. Subfolders: `vigenere/`, `beaufort/`, `autokey/`, `one-time-pad/`. | **YES** | **Tabula Recta Coordinate Intersection:** Highlighting row key $\cap$ column plaintext to show emitted cipher character. |
| **12** | **Paradigm 5: Mechanical Rotor & Pin-Wheel Machines**<br>`src/features/ciphers/rotor-machine/` | Scaffold `rotor-machine.models.ts`, `rotor-machine.schema.ts`, `rotor-machine.service.ts`, `rotor-machine.spec.ts`. Subfolders: `spindle-cylinder/`, `enigma-rotor/`, `hagelin-pin-wheel/`. | **YES** | **Square Radial Wheel & Spindle Axle:** Square perimeter rim ($2(R+C)-4=22$) + Hagelin pin-wheel bank and drum lug engagement table. |
| **13** | **Paradigm 6: Fractionating & Coordinate Ciphers**<br>`src/features/ciphers/fractionating/` | Decompose oversized files into `fractionating.models.ts`, `fractionating.schema.ts`, `fractionating.service.ts`. Subfolders: `polybius/`, `bifid/`, `trifid/`, `nihilist/`, `pollux-morse/`. | **YES** | **2D/3D Coordinate Fractionation Matrix:** Horizontal coordinate row split, period block interleaving, and recombined emission. |
| **14** | **Paradigm 7: Transposition & Geometric Matrix Ciphers**<br>`src/features/ciphers/transposition/` | Decompose oversized files into `transposition.models.ts`, `transposition.schema.ts`, `transposition.service.ts`. Subfolders: `scytale/`, `columnar/`, `turning-grille/`, `route-traversal/`. | **YES** | **Scytale Helix & Cardan Grille Overlay:** Helical ribbon wrap around cylinder + 4-rotation $90^\circ$ Cardan grille mask overlay. |
| **15** | **Paradigm 8: Hermetic Grids & Sefer Tzeruf Mathematics**<br>`src/features/ciphers/hermetic-tzeruf/` | Decompose oversized files into `hermetic-tzeruf.models.ts`, `hermetic-tzeruf.schema.ts`, `hermetic-tzeruf.service.ts`. Subfolders: `aiq-bekar/`, `miluy-triads/`, `boustrophedon-weave/`. | **YES** | **9 Chambers (Aiq Bekar) & Miluy Tree:** $3 \times 3$ grid of chambers + Miluy triad expansion tree + Boustrophedon snake ribbon weave. |
| **16** | **Executable Deciphering Recipes Subsystem**<br>`src/features/deciphering-recipes/` | Scaffold `recipe.models.ts`, `recipe.schema.ts`, `recipe.ports.ts`, `recipe.repo.ts`, `recipe.service.ts`, `recipe.route.ts`, `recipe.spec.ts`. Subfolder: `sha256-envelope/`. | **YES** | **Recipe Audit Trace with Matrix Delta Diff:** Step-by-step transformation cards with colorized cell deltas and Frobenius convergence metric. |
| **17** | **Temporal Hypothesis DAG & LibSQL Session Stores**<br>`src/features/temporal-branching/` | Scaffold `temporal.models.ts`, `temporal.schema.ts`, `temporal.ports.ts`, `temporal.repo.ts`, `temporal.service.ts`, `temporal.spec.ts`. | **YES** | **Git-Like Hypothesis Branch Tree:** ASCII branch graph (`main`, forks, checkout HEADs) + SQLite WAL transaction telemetry. |
| **18** | **Multi-Dimensional Matrix Geometry**<br>`src/features/geometry-3d-4d/` | Scaffold `geometry.models.ts`, `geometry.schema.ts`, `geometry.service.ts`, `geometry.spec.ts`. Subfolders: `cube-3d/`, `tesseract-4d/`, `keystone-tav/`, `colophon-pipeline/`. | **YES** | **3D Cube Slices & 4D Temple Partition:** $Z=0, 1, 2$ layer slices + Keystone Cross ($1331 = 11^3$) + Inner Sanctuary 153 vs Outer Wall 3763. |
| **19** | **Negative Selection Sieve & Positive Pattern Discovery**<br>`src/features/pattern-discovery/` | Scaffold `pattern.models.ts`, `pattern.schema.ts`, `pattern.service.ts`, `pattern.spec.ts`. Subfolders: `elimination-sieve/`, `keystone-junction/`, `polygon-symmetry/`, `fingerprint/`. | **YES** | **Elimination Sieve Breakdown & Chevron Symmetry:** Sieve drop reason percentages + Symmetrical chevron and perimeter diamond overlays. |
| **20** | **Visualizer Engine & Native HTTP Server**<br>`src/features/visualizer-server/` | Scaffold `server.models.ts`, `server.schema.ts`, `server.ports.ts`, `server.service.ts`, `server.route.ts`, `server.spec.ts`. Subfolders: `theme-engine/`, `plugin-registry/`. | **YES** | **Custom 24-bit TrueColor Palette Manager:** Real-time hex color preview and ANSI-width-safe terminal box padding. |
| **21** | **Mathematical Invariant Auditor & CI Gatekeeper**<br>`src/features/quality-gate/` | Scaffold `quality-gate.models.ts`, `quality-gate.schema.ts`, `quality-gate.service.ts`, `quality-gate.spec.ts`. | **YES** | **Grand Invariant Scorecard:** Consolidated validation scorecard for 3916, 1690, 92, and $\det(M) = \pm 1$. |

---

### Detailed Task Execution Breakdown

#### Task Group 1: Shared Mathematical Foundations
- [ ] Task 1.1: Author `src/shared/ring-z22z.ts` implementing safe Euclidean reduction $((n \pmod{22}) + 22) \pmod{22}$.
- [ ] Task 1.2: Author `src/shared/matrix-invariants.ts` implementing grand total 3916, corner sum 1690, anti-diagonal 92.
- [ ] Task 1.3: Author `src/shared/terminal-color.ts` implementing 24-bit TrueColor hex conversion and ANSI-safe padding.
- [ ] Task 1.4: Author `src/shared/deep-freeze.ts` guaranteeing immutable runtime defensive freezing.

#### Task Group 2: Core Domain Vectors & Ancient Lexicons
- [ ] Task 2.1: Adapt `core-vectors` into `src/features/core-vectors/` (`.models.ts`, `.schema.ts`, `.service.ts`, `.spec.ts`, `sofit-normalizer/`). Implement 2D Dual-Grapheme Matrix visualizer.
- [ ] Task 2.2: Adapt `ancient-numerals` into `src/features/ancient-numerals/` (`.models.ts`, `.schema.ts`, `.service.ts`, `.spec.ts`). Implement place-value breakdown cards.
- [ ] Task 2.3: Ingest `jastrow-part2.jsonl` into SQLite and adapt `lexicon-dictionary` into `src/features/lexicon-dictionary/` (`.models.ts`, `.ports.ts`, `.repo.ts`, `.service.ts`). Implement Non-Hebrew Speaker $ABC \to CBA \to CAB$ permutation table.

#### Task Group 3: Historical Ciphers Deconstruction (Paradigms 1–8)
- [ ] Task 3.1: Adapt Paradigm 1 into `src/features/ciphers/monoalphabetic/`. Implement Alberti Caesar Dial visualizer.
- [ ] Task 3.2: Adapt Paradigm 2 into `src/features/ciphers/homophonic/`. Implement Homophone Distribution Bucket visualizer.
- [ ] Task 3.3: Adapt Paradigm 3 into `src/features/ciphers/polygraphic/`. Implement Playfair Corner Swap & Hill Dot Product visualizers.
- [ ] Task 3.4: Adapt Paradigm 4 into `src/features/ciphers/polyalphabetic/`. Implement Tabula Recta Intersection visualizer.
- [ ] Task 3.5: Adapt Paradigm 5 into `src/features/ciphers/rotor-machine/`. Implement Square Radial Wheel & Spindle Axle visualizer.
- [ ] Task 3.6: Decompose oversized Paradigm 6 files into `src/features/ciphers/fractionating/`. Implement 2D/3D Coordinate Fractionation visualizer.
- [ ] Task 3.7: Decompose oversized Paradigm 7 files into `src/features/ciphers/transposition/`. Implement Scytale Helix & Cardan Grille visualizers.
- [ ] Task 3.8: Decompose oversized Paradigm 8 files into `src/features/ciphers/hermetic-tzeruf/`. Implement 9 Chambers & Miluy Tree visualizers.

#### Task Group 4: Cryptanalysis, Combinatorics & Magic Squares
- [ ] Task 4.1: Adapt `cryptanalysis` into `src/features/cryptanalysis/`. Implement Turing Crib Slide Track and Autocorrelation histogram.
- [ ] Task 4.2: Adapt `linguistic-morphology` into `src/features/linguistic-morphology/`. Implement Plene/Defective Branching Tree visualizer.
- [ ] Task 4.3: Adapt `combinatorics` into `src/features/combinatorics/`. Implement Vowel Interleaving Cartesian Grid visualizer.
- [ ] Task 4.4: Adapt `magic-squares` into `src/features/magic-squares/` and decompose oversized test suites. Implement Magic Square Step Fill visualizer.

#### Task Group 5: Recipes, Temporal History & Spatial Geometry
- [ ] Task 5.1: Adapt `deciphering-recipes` into `src/features/deciphering-recipes/` with `recipe.ports.ts` and `sha256-envelope/`. Implement Recipe Audit Delta Diff visualizer.
- [ ] Task 5.2: Adapt `temporal-branching` into `src/features/temporal-branching/` with `temporal.ports.ts` and `temporal.repo.ts`. Implement Git-like Hypothesis Branch Tree visualizer.
- [ ] Task 5.3: Adapt `geometry-3d-4d` into `src/features/geometry-3d-4d/`. Implement 3D Cube Slices and 4D Temple Partition visualizers.
- [ ] Task 5.4: Adapt `pattern-discovery` into `src/features/pattern-discovery/`. Implement Elimination Sieve Breakdown visualizer.

#### Task Group 6: Visualizer Server, Test Decomposition & CI Gate
- [ ] Task 6.1: Adapt `visualizer-server` into `src/features/visualizer-server/` with `server.route.ts`. Implement Custom 24-bit RGB Palette Manager.
- [ ] Task 6.2: Systematically carve the monolithic 7,160-line `geometry/cipher-matrix.test.ts` into the colocated `*.spec.ts` suites across all feature folders.
- [ ] Task 6.3: Adapt `quality-gate` into `src/features/quality-gate/`. Implement Grand Invariant Scorecard visualizer.
- [ ] Task 6.4: Execute `bun test` ensuring 100% green tests with zero regressions.
- [ ] Task 6.5: Execute `tsc --noEmit` ensuring zero type errors and zero suppressions.

---

## 8. Terminal Visualization & Color Architecture (Square Radial Wheel & Arrow-Free Isolation)

> **Visual Mandate:** **Zero Cluttering Arrows.** Replace all ASCII connectors (`▲`, `──►`, `┌───┘`, `◄───`) with **24-bit TrueColor Background/Foreground fills and luminance contrast**.

### 8.1 The Square Radial Wheel Paradigm
In a terminal grid, circular dials ($S^1$) distort letter spacing. Because the circle is homeomorphic to the perimeter of a 2D rectangle ($\partial \square$), the 22-letter Hebrew alphabet ring $\mathbb{Z}/22\mathbb{Z}$ is mapped around the perimeter of a $5 \times 8$ matrix ($2(5 + 8) - 4 = 22 \text{ cells}$):
- **Perimeter Cells:** 22 letter sectors ($0 \dots 21$) forming a continuous closed loop.
- **Interior Core ($3 \times 6$):** The mechanical Spindle Axle Bore & Rotor Bearing Hub.
- **Active Read Contact:** Highlighted in **Vivid Electric Cyan Fill** (`#082F49` bg, `#38BDF8` fg).
- **Stepping Dynamics:** Advancing the rotor by offset $\delta$ shifts letters clockwise along the perimeter without redrawing geometry.

### 8.2 Arrow-Free Color Trajectory Engine
For word discovery and ray tracing across matrix coordinates:
- **Start Cell:** **Emerald Green Fill** (`#065F46` bg, `#FFFFFF` bold fg) + `①`.
- **Path Body:** **Deep Mint Fill** (`#047857` bg, `#F0FDF4` fg) + `②`.
- **Terminal Cell:** **Teal/Jade Fill** (`#0F766E` bg, `#F8FAFC` bold fg) + `③`.
- **Cross-Word Intersections:** **Royal Violet Fill** (`#4C1D95` bg, `#E9D5FF` fg) + `✦`.
- **Reading flow:** Decipherable solely from color progression; matrix cells remain clean and legible.

### 8.3 Selective Work Isolation (Spotlight vs. Dimmed Masking)
- **Active Hypothesis / Sub-Matrix:** 100% saturation and vivid contrast.
- **Context / Out-of-Scope Cells:** Dimmed to 30% luminance in **Muted Charcoal/Slate** (`#090D16` bg, `#334155` fg).
- **Keystone Cross:** **Warm Amber Gold Halo** (`#78350F` bg, `#FDE68A` fg) at coordinate `[1, 2]`.
- **Inner Sanctuary (Throne):** **Celestial Blue Fill** (`#1E3A8A` bg, `#93C5FD` fg) for the 4-cell consecrated core ($153$ - Pesach).

### 8.4 Customizable 24-Bit RGB Palette (`theme.config.json`)
Every visual element binds to a user-configurable hex color palette with width-safe ANSI padding to prevent border misalignment.

### 8.5 Multi-Permutation Coordinate Table (Non-Hebrew Speakers & Full Ancient Corpus)
Every discovered coordinate path displays the direct order ($ABC$) along with valid anagrammatic permutations ($CBA$, $CAB$, $BCA$), cross-referenced against the **complete, unrestricted ancient Semitic database** (Strong's Hebrew + Biblical Aramaic + Complete Jastrow Parts 1 & 2: 32,000+ ancient lemmas).

