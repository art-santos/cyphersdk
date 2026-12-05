# GEOMETRIC MATRIX CIPHER SDK: IMPLEMENTATION & TASK TRACKER

> **Specification & Progress Tracking File**  
> **Target Package:** `@geometry/matrix-sdk`  
> **Paradigm:** In-Memory Embedded Client SDK (`CipherSDK`) with Isolated Per-Cipher SQLite Databases (`.newCypher()`)  
> **Core Technologies:** TypeScript 5.x, Effect-TS 3.x, `@libsql/client` (Turso Offline), Prisma ORM, `ml-matrix`, `mathjs`, Plotly.js, Two.js, Vitest, `tsup`  
> **Exhaustive Scope:** Complete mathematical implementation of all **60 pre-computer historical ciphers**, **50-step deciphering lifecycle**, **Turing Crib Dragging**, **Autocorrelation & KL Divergence**, **Ktiv Male/Kaser Spelling Expansion**, **Toroidal Matrix Geometry ($D_4$)**, **Branching Hypothesis Tree (`fork/checkout`)**, **Executable JSON Deciphering Recipes**, **Negative Elimination Sieve**, and **Positive Pattern Discovery Engine**.  
> **Operational Nomenclature Law:** **Every cipher is named strictly by what it mechanically/algebraically does** (e.g. `multiWheelRotation` for Enigma, `periodicKeyShift` for Vigenère, `digramRectangleSubstitution` for Playfair, `cylinderHelicalTransposition` for Scytale, `fractionatedCoordinateSplit2D` for Bifid, `turningGrilleMaskRotation` for Cardan Grille, `pairwisePartitionInvolution` for Kama Sutra, `espionageCompositeMaster` for the VIC Cipher, `camLugPinWheelStream` for M-209 Hagelin).  
> **Documentation Law:** **Every method MUST include exhaustive comments explaining the mathematical algorithm, step-by-step logic, and input/output guarantees.**  
> **Architectural Law:** Function-as-a-Component (FaaC) — **Every function/class MUST be placed in its own dedicated folder containing `<fn>.types.ts`, `<fn>.test.ts`, `<fn>.ts`, and `index.ts`.**  
> **Hebrew Modulo Constraint:** Ring $\mathbb{Z}/22\mathbb{Z}$ with safe negative modulo `((n % 22) + 22) % 22`.  
> **Operational Mode:** 100% Offline, Zero Internet, Zero Frontend/Game Dependencies  

---

## Progress Dashboard

- **Status:** In Progress (Phases 1–25 Complete; Phase 26 In Progress [5/6]; Phases 27–30 Codified)
- **Total Phases:** 30 Phases
- **Total Tasks:** 198 Tasks
- **Completed Tasks:** 158 / 198 (79.8%)

| Phase | Description | Tasks | Status |
| :---: | :--- | :---: | :---: |
| **Phase 1** | Cleanup & Removal of Frontend/Game Artifacts | 3 | ✅ Completed |
| **Phase 2** | Global Axioms & Domain Error Hierarchy | 3 | ✅ Completed |
| **Phase 3** | Core Domain Vectors & Multi-Alphabet Translation | 5 | ✅ Completed |
| **Phase 4** | Hebrew Morphological Spelling Variant Engine (*Ktiv Male / Kaser*) | 4 | ✅ Completed |
| **Phase 5** | Matrix Optics, Toroidal Topology & Dihedral $D_4$ Actions | 5 | ✅ Completed |
| **Phase 6** | Cryptanalytic Profiling: Frequency $\chi^2$, IoC, Kasiski, Autocorrelation & KL Divergence | 5 | ✅ Completed |
| **Phase 7** | Turing Crib Dragging Engine & Automated Key Recovery | 4 | ✅ Completed |
| **Phase 8** | Paradigm 1: Monoalphabetic & Modular Involutions (7 methods) | 7 | ✅ Completed |
| **Phase 9** | Paradigm 2: Homophonic Substitution & Syllabic Nomenclators (3 methods) | 3 | ✅ Completed |
| **Phase 10** | Paradigm 3: Polygraphic & Linear Matrix Block Ciphers (4 methods) | 4 | ✅ Completed |
| **Phase 11** | Paradigm 4: Polyalphabetic Substitution & Stream Ciphers (8 methods) | 8 | ✅ Completed |
| **Phase 12** | Paradigm 5: Mechanical Rotor, Pin-Wheel & Stepping Machines (8 methods) | 8 | ✅ Completed |
| **Phase 13** | Paradigm 6: Fractionating & Coordinate Ciphers (10 methods) | 10 | ✅ Completed |
| **Phase 14** | Paradigm 7: Transposition & Geometric Matrix Ciphers (8 methods) | 8 | ✅ Completed |
| **Phase 15** | Paradigm 8: Hermetic Grids & Sefer Tzeruf Mathematics (12 methods) | 12 | ✅ Completed |
| **Phase 16** | Magic Squares & Positive-Integer CSP Solver (`Grid`, `MagicSquare`, $Z^+$, seal=$n$) | 6 | ✅ Completed |
| **Phase 17** | Combinatorics & Lazy Stream Generation (`uniquePermutations`, `Stream`) | 5 | ✅ Completed |
| **Phase 18** | Hebrew Phonetic Soundex & Local AI Linguistic Filtration | 5 | ✅ Completed |
| **Phase 19** | Negative Selection Engine (Elimination Sieve, Trash Dump & Template Export) | 4 | ✅ Completed |
| **Phase 20** | Positive Pattern Discovery & Invariant Verification Engine (Algebraic, Geometric, Fingerprint) | 7 | ✅ Completed |
| **Phase 21** | Branching Hypothesis Tree, Event Sourcing & SQLite Persistence (`fork/checkout`) | 6 | ✅ Completed |
| **Phase 22** | Executable Deciphering Recipes (JSON Serialization & Workflow Runner) | 4 | ✅ Completed |
| **Phase 23** | Rule-of-Thirds Fractal Pixel Viewer & Standalone Desktop Window Launcher | 6 | ✅ Completed |
| **Phase 24** | Unified SDK Client (`cyphersdk`), Packaging & Vitest Verification Suite | 5 | ✅ Completed |
| **Phase 25** | Hebrew Fractal Matrix Deciphering & Sefer Tzeruf Engine | 16 | ✅ Completed |
| **Phase 26** | 2026 Feature-Based Colocation & Curry-Howard TyDD Refactoring | 6 | ⏳ In Progress (5/6) |
| **Phase 27** | Unrestricted Ancient Semitic Lexicon Integration (Jastrow Part 2) | 6 | ⏳ In Progress |
| **Phase 28** | Advanced 24-Bit TrueColor Visualizers & Square Radial Wheel | 10 | ⏳ In Progress |
| **Phase 29** | Complete Monorepo Subsystem Migration (All 1,148 Files & 33 Subsystems) | 10 | ⏳ In Progress |
| **Phase 30** | Lodash & Effect Library Ergonomics & Zero-Defect Release Certification | 7 | ⏳ In Progress |

---

## The 5 Advanced Cryptanalytic Systems Codified

```
                       ADVANCED CRYPTANALYTIC ARCHITECTURE
                                        │
     ┌──────────────────┬───────────────┴───────────────┬──────────────────┐
     ▼                  ▼                               ▼                  ▼
[ 1. Morphology ]  [ 2. Key Discovery ]            [ 3. Topology ]    [ 4. Workflow ]
• Ktiv Male/Kaser   • Turing Crib Drag              • Toroidal Wrap    • Branching Tree
  Plene/Defective     Sliding Window $[0..L-k]$       $(r,c) \pmod n$    (fork / checkout)
• Qeri/Ketiv          Implied Vector $\mathbf{k}$   • $D_4$ Dihedral   • DecipheringRecipe
  Scribal Variants  • Autocorrelation $A(\tau)$       Group Actions      (Executable JSON)
                    • KL Divergence $D_{KL}$
```

1. **Hebrew Morphological Spelling Variant Engine (*Ktiv Male / Kaser*):**
   - Generates historical defective (*Kaser*) and plene (*Male*) spelling variations (e.g. David 3 vs. 4 letters, Kadosh 3 vs. 4 letters).
   - Solves seal dimension constraints naturally (e.g. padding to match square side length $n$ without arbitrary nulls).
   - Qeri/Ketiv scribal branching for written vs. vocalized text variants.

2. **Turing Crib Dragging Engine (Automated Key Recovery):**
   - Slides known candidate words across ciphertext windows $[0, L - k]$.
   - Computes implied differential key vector $\mathbf{k}^{(j)} = ((\mathbf{w}^{(j)} - \mathbf{p}) \pmod m + m) \pmod m$.
   - Evaluates implied key for linear rotor progression (AffineDisk), keyword matches, and surrounding Hebrew root validity.

3. **Advanced Statistical Profiling (Autocorrelation & KL Divergence):**
   - `calculateAutocorrelation(vector, maxLag)`: shift-coincidence function $A(\tau) = \sum \mathbb{I}(v_i = v_{i+\tau})$ across lags $\tau$ to detect rotor periods in short ciphertexts where Kasiski fails.
   - `calculateEntropyAndDivergence(vector)`: Shannon entropy $H(X)$ and Kullback-Leibler divergence $D_{KL}(P_{\text{observed}} \parallel Q_{\text{biblical}})$ to automatically score and rank candidate decryptions against classical Hebrew corpora.

4. **Spatial Matrix Topology (Toroidal Geometry & Dihedral $D_4$ Group Actions):**
   - Toroidal wrap-around ray tracing: $(r \pmod n, c \pmod n)$ allowing continuous cyclic rays across grid borders.
   - Full Dihedral Group $D_4$ operators on `IMatrix`: `.rotate90()`, `.rotate180()`, `.rotate270()`, `.reflectHorizontal()`, `.reflectVertical()`, `.reflectDiagonal()`.

5. **Workflow Architecture (Branching Hypothesis Tree & Executable Deciphering Recipes):**
   - Git-like branching event store: `cipher.fork(hypothesisName)`, `cipher.checkout(branchName)`, `cipher.listBranches()`.
   - Executable Deciphering Recipes: JSON-serializable workflow recipes that can be saved, exported, and executed against new ciphertexts via `recipe.execute(newCiphertext)`.

---

## Detailed Task Checklist (24 Phases, 130 Tasks)

### Phase 1: Cleanup & Removal of Frontend/Game Artifacts
- [ ] **Task 1.1: Remove Game Client & HTML Artifacts**
  - Delete `geometry/src/game-client/` (Three.js, Troika, XState v5 game statecharts).
  - Delete `geometry/cipher_game.html` and `geometry/demo-game-client.ts`.
- [ ] **Task 1.2: Prune Unneeded Frontend Dependencies**
  - Remove `three`, `@types/three`, `troika-three-text`, `gsap`, and `xstate` from `package.json`.
  - Install `@libsql/client`, `ml-matrix`, `mathjs`, and `@prisma/client`.
- [ ] **Task 1.3: Clean Monorepo Test Baseline**
  - Verify that running tests emits zero WebGL SDF canvas or XMLHttpRequest font errors.

### Phase 2: Global Axioms & Domain Error Hierarchy
- [ ] **Task 2.1: `verify-matrix-axiom/` Component Quad**
  - Author `<fn>.types.ts`, `<fn>.test.ts`, `<fn>.ts`, and `index.ts` asserting matrix cells are strictly numbers. Include detailed algorithmic comments.
- [ ] **Task 2.2: `verify-alphabet-axiom/` Component Quad**
  - Author `<fn>.types.ts`, `<fn>.test.ts`, `<fn>.ts`, and `index.ts` asserting canonical lookup tables map `number -> string`. Include detailed algorithmic comments.
- [ ] **Task 2.3: Domain Error Hierarchy (`src/domain/errors/`)**
  - Implement `MatrixDimensionError`, `VectorDimensionMismatchError`, `SingularMatrixError`, `UnmappedNumberError`, `InvalidModulusError`, `ConstraintUnsatisfiableError`, `AIEvaluationError`, `EntityNotFoundError`, and `HistoryError` via `Schema.TaggedError`.

### Phase 3: Core Domain Vectors & Multi-Alphabet Translation (FaaC Quads)
- [ ] **Task 3.1: `cipher-word/` Component Quad (`src/core/cipher-word/`)**
  - Implement `CipherWord` class wrapping 1D numerical vector (`values: readonly number[]`). Document all vector normalization logic.
- [ ] **Task 3.2: `word-group/` Component Quad (`src/core/word-group/`)**
  - Implement `WordGroup` class wrapping 2D matrix of words (`words: readonly (readonly number[])[]`). Document batch mapping logic.
- [ ] **Task 3.3: `phrase/` Component Quad (`src/core/phrase/`)**
  - Implement `Phrase` class wrapping 2D text matrix.
  - Implement `translateTo('greek')`: Maps numbers directly to Greek isopsephy strings (α=1, ι=10, ρ=100).
  - Implement `convertToHebrew()`: Inverts numerical matrix order ([1, 2] -> [2, 1]) and maps to Hebrew letters.
- [ ] **Task 3.4: `cyphersdk.newPhrase(string)` Factory**
  - Parse arbitrary text into a 2D matrix of word vectors (uppercase ordinals 1..22).
- [ ] **Task 3.5: Core Domain Facade Barrel**
  - Re-export `CipherWord`, `WordGroup`, and `Phrase` from `src/core/index.ts`.

### Phase 4: Hebrew Morphological Spelling Variant Engine (*Ktiv Male / Kaser*) (FaaC Quads)
- [ ] **Task 4.1: `spelling-variant-expansion/` Component Quad (`src/linguistics/spelling-variant-expansion/`)**
  - Implement `generateSpellingVariants(word, options)` generating plene (*Male*) and defective (*Kaser*) forms.
- [ ] **Task 4.2: `target-length-seal-padder/` Component Quad**
  - Generates spelling variations filtered strictly to target length $n$ for magic square seal placement.
- [x] **Task 4.3: `qeri-ketiv-branching/` Component Quad**
  - Evaluates scribal written vs. spoken text variants across a phrase matrix.
- [ ] **Task 4.4: Morphology Facade Barrel Export**
  - Re-export spelling variation generators from `src/linguistics/morphology.ts`.

### Phase 5: Matrix Optics, Toroidal Topology & Dihedral $D_4$ Actions (FaaC Quads)
- [ ] **Task 5.1: `isolate-first-letter/` Component Quad (`src/core/optics/isolate-first-letter/`)**
  - Extract column 0 across all word rows (formerly *Rashei Tevot*). Document boundary checking.
- [ ] **Task 5.2: `isolate-last-letter/` Component Quad (`src/core/optics/isolate-last-letter/`)**
  - Extract terminal column across variable-length rows (formerly *Sofei Tevot*). Document boundary checking.
- [ ] **Task 5.3: `isolate-center-letter/` Component Quad (`src/core/optics/isolate-center-letter/`)**
  - Extract median column $\lfloor L_r / 2 \rfloor$ per row (formerly *Toch Tevot*).
- [ ] **Task 5.4: `transform-isolated-word/` Component Quad (`src/core/optics/transform-isolated-word/`)**
  - Pure optics updater `Phrase.transformIsolatedWord(index, transformFn)` using `effect/Array`.
- [ ] **Task 5.5: `toroidal-matrix-geometry/` Component Quad (`src/core/optics/toroidal-matrix-geometry/`)**
  - Implement toroidal wrap-around coordinates $(r \pmod n, c \pmod n)$ and native $D_4$ operators (`rotate90`, `rotate180`, `rotate270`, `reflectHorizontal`, `reflectVertical`, `reflectDiagonal`).

### Phase 6: Cryptanalytic Profiling: Frequency $\chi^2$, IoC, Kasiski, Autocorrelation & KL Divergence (FaaC Quads)
- [ ] **Task 6.1: `calculate-frequency-distribution/` Component Quad (`src/ciphers/profiling/frequency-analysis/`)**
  - Relative character counts, percentages, and $\chi^2$ goodness-of-fit against baseline language frequencies.
- [ ] **Task 6.2: `calculate-index-of-coincidence/` Component Quad (`src/ciphers/profiling/index-of-coincidence/`)**
  - Evaluates $\text{IoC} = \frac{\sum f_i(f_i-1)}{N(N-1)}$ distinguishing monoalphabetic ($\approx 0.068$) from polyalphabetic ($\approx 0.038$).
- [ ] **Task 6.3: `calculate-kasiski-key-length/` Component Quad (`src/ciphers/profiling/kasiski-examination/`)**
  - Detects repeating $n$-grams ($k \ge 3$), measures distance intervals, and factors GCDs to deduce keyword period $L$.
- [x] **Task 6.4: `calculate-autocorrelation/` Component Quad (`src/ciphers/profiling/autocorrelation/`)**
  - Shift-coincidence function $A(\tau) = \sum \mathbb{I}(v_i = v_{i+\tau})$ across lags $\tau$ to detect rotor periods in short ciphertexts where Kasiski fails.
- [ ] **Task 6.5: `calculate-entropy-divergence/` Component Quad (`src/ciphers/profiling/entropy-divergence/`)**
  - Shannon entropy $H(X)$ and Kullback-Leibler divergence $D_{KL}(P_{\text{observed}} \parallel Q_{\text{biblical}})$ against classical Hebrew corpora.

### Phase 7: Turing Crib Dragging Engine & Automated Key Recovery (FaaC Quads)
- [ ] **Task 7.1: `crib-dragging-engine/` Component Quad (`src/ciphers/crib-dragging/`)**
  - Slides candidate crib across ciphertext windows $[0, L - k]$, computing implied differential key vector $\mathbf{k}^{(j)}$.
- [ ] **Task 7.2: `implied-key-regularity-scorer/` Component Quad**
  - Tests whether an implied key matches an Affine rotor progression, a keyword dictionary, or produce valid Hebrew roots in adjacent text.
- [ ] **Task 7.3: `automated-crib-solver/` Component Quad**
  - Takes a list of common words (e.g. `["למלך", "אמן", "יהוה", "באמת"]`) and automatically discovers matching keys across ciphertext.
- [ ] **Task 7.4: Crib Dragging Facade Export**
  - Re-export crib dragging methods from `src/ciphers/crib-dragging/index.ts`.

### Phase 8: Paradigm 1 — Monoalphabetic & Modular Involutions (FaaC Quads)
- [ ] **Task 8.1: `single-step-shift/` Component Quad**
  - Caesar / Avgad: $c_j \equiv (w_j + 1) \pmod m$.
- [ ] **Task 8.2: `reciprocal-affine-reflection/` Component Quad**
  - Atbash: $c_j \equiv (23 - w_j) \pmod{22}$ involution.
- [x] **Task 8.3: `bipartite-block-shift/` Component Quad**
  - Albam / ROT11: $c_j \equiv ((w_j + 10) \pmod{22}) + 1$.
- [x] **Task 8.4: `paired-subgroup-involution/` Component Quad**
  - Achbi: paired subgroup involution $(1 \leftrightarrow 8, 2 \leftrightarrow 9, \dots)$.
- [ ] **Task 8.5: `complementary-tens-equivalence/` Component Quad**
  - Atbah: letters summing to 10, 100, or 500 swap.
- [ ] **Task 8.6: `pairwise-partition-involution/` Component Quad**
  - Kama Sutra: reciprocal pair substitution over arbitrary alphabet permutations.
- [x] **Task 8.7: `modular-affine-mapping/` Component Quad**
  - General Affine Cipher: $c_j \equiv (a \cdot w_j + b) \pmod m$ where $\gcd(a, m) = 1$.

### Phase 9: Paradigm 2 — Homophonic Substitution & Syllabic Nomenclators (FaaC Quads)
- [x] **Task 9.1: `homophonic-stochastic-mapping/` Component Quad**
  - Ibn Durayhim: maps characters to homophonic token sets proportional to frequency.
- [x] **Task 9.2: `hybrid-syllabic-codebook/` Component Quad**
  - Diplomatic Nomenclator: letter homophones + word codebook integers.
- [x] **Task 9.3: `syllabic-cancelling-nomenclator/` Component Quad**
  - The Great Cipher of Louis XIV: 587 numeric codes with preceding cancellation trap codes.

### Phase 10: Paradigm 3 — Polygraphic & Linear Matrix Block Ciphers (FaaC Quads)
- [x] **Task 10.1: `digram-rectangle-substitution/` Component Quad**
  - Playfair 5x5: rectangle corner swap, row shift, and column shift rules.
- [ ] **Task 10.2: `dual-grid-digram-substitution/` Component Quad**
  - Two-Square Cipher: horizontal and vertical dual-grid mapping.
- [ ] **Task 10.3: `quad-grid-digram-substitution/` Component Quad**
  - Four-Square Cipher: fully symmetrical quad-grid digram substitution.
- [ ] **Task 10.4: `modular-matrix-multiplication/` Component Quad**
  - Hill Cipher: $\mathbf{c} \equiv (\mathbf{p} \cdot K + \mathbf{b}) \pmod m$.

### Phase 11: Paradigm 4 — Polyalphabetic Substitution & Stream Ciphers (FaaC Quads)
- [ ] **Task 11.1: `progressive-index-shift/` Component Quad**
  - Trithemius Tabula Recta: $c_i \equiv (p_i + i) \pmod m$.
- [ ] **Task 11.2: `periodic-key-shift/` Component Quad**
  - Vigenère: $(P_i + K_{i \pmod L}) \pmod m$.
- [ ] **Task 11.3: `involutory-key-subtraction/` Component Quad**
  - Beaufort: $(K_{i \pmod L} - P_i + m) \pmod m$ (Symmetric: Encrypt $\equiv$ Decrypt).
- [ ] **Task 11.4: `two-letter-table-involution/` Component Quad**
  - Porta Cipher: reciprocal semi-alphabets keyed in pairs AB, CD...
- [ ] **Task 11.5: `plaintext-extended-key-shift/` Component Quad**
  - Autokey: $K = \mathbf{k} \mathbin{\Vert} \mathbf{p}$; $c_i \equiv (p_i + K_i) \pmod m$.
- [ ] **Task 11.6: `numeric-vector-additive-shift/` Component Quad**
  - Gronsfeld: integer vector key additions.
- [ ] **Task 11.7: `milestone-stepping-disk/` Component Quad**
  - Alberti Disk: periodic threshold stepping rotor.
- [ ] **Task 11.8: `modular-one-time-pad/` Component Quad**
  - Vernam / OTP: $c_i \equiv (p_i + k_i) \pmod m$ with verified random key.

### Phase 12: Paradigm 5 — Mechanical Rotor, Pin-Wheel & Stepping Machines (FaaC Quads)
- [x] **Task 12.1: `spindle-disks-permutation/` Component Quad**
  - Jefferson Wheel / M-94: 36 independently permuted disks.
- [ ] **Task 12.2: `dual-clockwork-gear-hand/` Component Quad**
  - Wheatstone Cryptograph: coprime gear teeth differential ratios.
- [ ] **Task 12.3: `cam-lug-pin-wheel-stream/` Component Quad**
  - M-209 / Hagelin C-38: 6 pin-wheels with movable drum lugs.
- [ ] **Task 12.4: `multi-wheel-rotation/` Component Quad**
  - Enigma I/M3/M4: rotor permutation conjugation with stepping odometers, reflector involution, and plugboard.
- [ ] **Task 12.5: `pseudo-random-stepping-rotor/` Component Quad**
  - SIGABA / ECM Mark II: 15-rotor non-linear stepping machine.
- [ ] **Task 12.6: `split-pin-wheel-teleprinter/` Component Quad**
  - Lorenz SZ40/42 Tunny: 12-wheel teleprinter 5-bit Vernam stream.
- [x] **Task 12.7: `stepping-switch-permutation/` Component Quad**
  - Japanese Purple / 97-shiki: 4-level telephone stepping switches.
- [ ] **Task 12.8: `dynamic-dual-wheel-permutation/` Component Quad**
  - Chaocipher: dynamic dual-wheel continuous keystroke permutations.

### Phase 13: Paradigm 6 — Fractionating & Coordinate Ciphers (FaaC Quads)
- [ ] **Task 13.1: `tabular-coordinate-projection/` Component Quad**
  - Polybius Square: 1D to 2D row/col coordinate mapping.
- [ ] **Task 13.2: `fractionated-coordinate-split-2d/` Component Quad**
  - Bifid Cipher: 2D coordinate split, stream concatenation, and re-mapping.
- [ ] **Task 13.3: `fractionated-coordinate-split-3d/` Component Quad**
  - Trifid Cipher: 3D cube coordinate fractionation on $3 \times 3 \times 3 = 27$ tensor.
- [ ] **Task 13.4: `digram-matrix-columnar-transposition/` Component Quad**
  - ADFGVX: 6x6 coordinate substitution followed by columnar transposition.
- [ ] **Task 13.5: `two-digit-coordinate-key-addition/` Component Quad**
  - Nihilist Cipher: two-digit Polybius coordinates summed with numerical key.
- [ ] **Task 13.6: `coordinate-pulse-encoding/` Component Quad**
  - Tap Code: converts coordinates into discrete pulse counts.
- [ ] **Task 13.7: `morse-homophonic-fractionation/` Component Quad**
  - Pollux Cipher: Morse symbols to random homophonic digits.
- [ ] **Task 13.8: `morse-digram-transposition/` Component Quad**
  - Morbit Cipher: Morse digrams to digits $1..9$ + transposition.
- [x] **Task 13.9: `prefix-free-fractionating-compression/` Component Quad**
  - Straddling Checkerboard: prefix-free variable digits (frequent=1 digit, rare=2 digits).
- [x] **Task 13.10: `espionage-composite-master/` Component Quad**
  - The VIC Cipher: checkerboard + mod-10 addition + lagged Fibonacci + double disrupted columnar transposition.

### Phase 14: Paradigm 7 — Transposition & Geometric Matrix Rearrangements (FaaC Quads)
- [ ] **Task 14.1: `cylinder-helical-transposition/` Component Quad**
  - Spartan Scytale: helical winding around cylinder of diameter $d$.
- [ ] **Task 14.2: `columnar-matrix-permutation/` Component Quad**
  - Single Columnar Transposition: matrix packing and column sorting by key rank.
- [ ] **Task 14.3: `double-columnar-permutation/` Component Quad**
  - Double Columnar Transposition: sequential composition $P_2 \circ P_1$.
- [ ] **Task 14.4: `keyed-columnar-equal-rank-merging/` Component Quad**
  - Myszkowski Transposition: merges duplicate keyword letters simultaneously.
- [ ] **Task 14.5: `disrupted-matrix-transposition/` Component Quad**
  - Übchi / Rasterschlüssel 44: irregular stepped matrix cutoffs.
- [ ] **Task 14.6: `geometric-route-traversal/` Component Quad**
  - Route Cipher: spiral inward/outward, snake boustrophedon, diagonal zig-zag.
- [ ] **Task 14.7: `triangular-wave-zigzag-transposition/` Component Quad**
  - Rail Fence: depth $D$ triangular wave rail packing.
- [x] **Task 14.8: `turning-grille-mask-rotation/` Component Quad**
  - Cardan Grille: $2N \times 2N$ boolean aperture mask with four $90^\circ$ rotations.

### Phase 15: Paradigm 8 — Hermetic, Steganographic & Kabbalistic Mathematics (FaaC Quads)
- [ ] **Task 15.1: `multi-dimensional-index-reference/` Component Quad**
  - Book / Beale Cipher: 4D coordinate indexing $[page, line, word, char]$ referencing a corpus.
- [x] **Task 15.2: `aperiodic-corpus-stream-addition/` Component Quad**
  - Running Key Cipher: continuous non-repeating literature text stream.
- [x] **Task 15.3: `binary-five-bit-encoding/` Component Quad**
  - Bacon's Cipher: 5-bit binary sequence encoding embedded in dual typography.
- [x] **Task 15.4: `geometric-cell-boundary-slicing/` Component Quad**
  - Pigpen Cipher: geometric cell borders and dot flags exported to Two.js SVG.
- [x] **Task 15.5: `large-grid-coordinate-traversal/` Component Quad**
  - Enochian Tables: 49x49 matrix traversed via Knight jumps and cross paths.
- [x] **Task 15.6: `boustrophedon-triads/` Component Quad**
  - Shem HaMephorash: reverses middle row, transposes, extracts 72 triad columns vertically.
- [ ] **Task 15.7: `expand-fractal-spelling/` Component Quad**
  - Miluy: recursively substitutes each scalar with the vector of its spelled-out name.
- [ ] **Task 15.8: `extract-expansion-residual/` Component Quad**
  - Ne'elam: vector subtraction isolating hidden expansion letters ($\text{Miluy}(w) - w$).
- [x] **Task 15.9: `hadamard-square/` Component Quad**
  - Haka'ah Self: computes element-wise vector square $[v_0^2, v_1^2, \dots]$.
- [x] **Task 15.10: `inner-product/` Component Quad**
  - Haka'ah Dot Product: scalar dot product $\mathbf{u} \cdot \mathbf{v} = \sum u_j v_j$.
- [x] **Task 15.11: `extract-arithmetic-progression/` Component Quad**
  - Dilug / ELS: samples flattened matrix stream along progression $I_n = a + nd$.
- [x] **Task 15.12: `to-modulo-9-chambers/` Component Quad**
  - Aiq Beker: partitions alphabet into 9 equivalence chambers ($v \pmod 9$).

### Phase 16: Magic Squares & Positive-Integer CSP Solver (FaaC Quads)
- [ ] **Task 16.1: `grid/` Component Quad (`src/core/grid/`)**
  - Implement `Grid` base class with `.extract(coords): Option<number[]>`, `.overlay(matrix): [CipherLetter, SquareNumber][]`, and `.multiply(matrix)`.
- [ ] **Task 16.2: `generate-standard-square/` Component Quad (`src/magic-square/generate-standard-square/`)**
  - Implement `cyphersdk.newMagicSquare(size)`: Siamese for odd orders, Dürer diagonal complement for doubly even orders, Strachey for singly even orders.
- [ ] **Task 16.3: `solve-sealed-square/` Component Quad (`src/magic-square/solve-sealed-square/`)**
  - Positive-Integer CSP Backtracking Solver enforcing **strictly positive integers** ($\mathbb{Z}^+, \ge 1$) and **seal length $\equiv n$**.
- [ ] **Task 16.4: `seal-builder/` Component Quad (`src/magic-square/seal-builder/`)**
  - Fluent builder implementing `magicSquare.newSeal(wordString).at(Coordinate[])`.
- [ ] **Task 16.5: `MagicSquare.multiplyBy(cipherMatrix)` Implementation**
  - Standard linear algebra matrix multiplication using `ml-matrix`.
- [ ] **Task 16.6: Magic Square Barrel Export**
  - Re-export all magic square components from `src/magic-square/index.ts`.

### Phase 17: Combinatorics & Lazy Stream Generation (FaaC Quads)
- [ ] **Task 17.1: `unique-permutations/` Component Quad (`src/combinatorics/unique-permutations/`)**
  - Implement `CipherWord.uniquePermutations()` using Heap's Algorithm with duplicate branch pruning (formerly *Gilgul*).
- [x] **Task 17.2: `vowel-interleaving/` Component Quad (`src/combinatorics/vowel-interleaving/`)**
  - Interleaving consonants with Cartesian product vowel tuples (formerly *Niqqud Permutation*).
- [ ] **Task 17.3: `pairwise-combinations-231/` Component Quad (`src/combinatorics/pairwise-combinations-231/`)**
  - Compute $\binom{22}{2} = 231$ pairs (formerly *Rla She'arim*).
- [ ] **Task 17.4: `stream-full-permutations/` Component Quad (`src/combinatorics/stream-full-permutations/`)**
  - Implement `MagicSquare.fullPermutations()` returning `@effect/stream/Stream` lazy generator ($O(1)$ memory).
- [ ] **Task 17.5: `stream-permutations-excluding/` Component Quad (`src/combinatorics/stream-permutations-excluding/`)**
  - Stream permutations for free cells while locking sealed coordinates invariant.

### Phase 18: Hebrew Phonetic Soundex & Local AI Linguistic Filtration (FaaC Quads)
- [ ] **Task 18.1: `phonetic-soundex/` Component Quad (`src/linguistics/phonetic-soundex/`)**
  - Soundex grouping letters by articulation organs (Tet/Tav $\to$ `"T"`, Aleph/Ayin $\to$ `"G"`).
- [ ] **Task 18.2: `lexical-dictionary/` Component Quad (`src/linguistics/lexical-dictionary/`)**
  - `HebrewDictionary` Context.Tag with $O(1)$ `exactMatch` and `phoneticMatch` preloaded with Shoreshim.
- [ ] **Task 18.3: `ai-evaluator/` Component Quad (`src/linguistics/ai-evaluator/`)**
  - `AIEvaluator` Context.Tag with `filterMeaningful` using `Effect.tryPromise` with simulated linguistic prompt evaluation.
- [ ] **Task 18.4: `filter-valid-words/` Component Quad (`src/linguistics/filter-valid-words/`)**
  - Multi-tier filtration pipeline combining dictionary exact match and AI evaluator.
- [ ] **Task 18.5: `WordGroup.filterValid()` Integration**
  - Wire `WordGroup.filterValid()` Effect pipeline returning cleaned WordGroups.

### Phase 19: Negative Selection Engine (Elimination Sieve & Trash Dump)
- [ ] **Task 19.1: `elimination-sieve/` Component Quad (`src/pattern-engine/negative-sieve/elimination-sieve/`)**
  - Implement `loadCandidates(cards)`, `dumpTrash(trashItems)`, and `getSurvivingCards()`.
- [ ] **Task 19.2: `keystone-junction-detector/` Component Quad (`src/pattern-engine/negative-sieve/keystone-junction-detector/`)**
  - Identifies nodal intersection hubs where $D(r, c) \ge 3$ surviving words intersect at the same coordinate.
- [x] **Task 19.3: `circuit-inversion-matcher/` Component Quad (`src/pattern-engine/negative-sieve/circuit-inversion-matcher/`)**
  - Detects 180° anti-parallel ray and diagonal inversion pairs sharing matching gematria sums.
- [ ] **Task 19.4: `pattern-template-matcher/` Component Quad (`src/pattern-engine/negative-sieve/pattern-template-matcher/`)**
  - Exports surviving geometric circuits as `WorkingPatternTemplate` and applies them to evaluate new cipher matrices.

### Phase 20: Positive Pattern Discovery & Invariant Verification Engine
- [ ] **Task 20.1: `algebraic-invariants/` Component Quad (`src/pattern-engine/positive-engine/algebraic-invariants/`)**
  - Tests Grand Total conservation ($S = \mathbf{1}^T M \mathbf{1}$), Main Diagonal ($\text{Tr}$), Anti-Diagonal ($\text{AntiTr}$), and 4 Corners.
  - Verifies Tri-Matrix Pole Rotation Theorem (cycling of 1690 & 92 poles).
  - Tests Temple Architecture shell partitions (outer wall vs inner sanctuary).
  - Tests $SL_n(\mathbb{F}_m)$ modular unimodularity ($\det(M) \equiv 1$).
- [ ] **Task 20.2: `number-theoretic-harmonies/` Component Quad (`src/pattern-engine/positive-engine/number-theoretic-harmonies/`)**
  - Triangular number identification ($T_k = k(k+1)/2$, $3916 = T_{88}$).
  - Fibonacci/Lucas factorizations ($3916 = 44 \times F_{11}$).
  - Sophie Germain / Safe Prime tests ($2459 \to 4919$).
  - Modulo-9 digital root resonance.
- [ ] **Task 20.3: `polygon-symmetry-detector/` Component Quad (`src/pattern-engine/positive-engine/polygon-symmetry-detector/`)**
  - Detects scalene, isosceles, and equilateral Euclidean triangles.
  - Detects 90° orthogonal chevrons via vector dot products ($\mathbf{v}_1 \cdot \mathbf{v}_2 = 0$).
- [x] **Task 20.4: `inversion-pair-detector/` Component Quad (`src/pattern-engine/positive-engine/inversion-pair-detector/`)**
  - Detects reciprocal rays and central inversions with equal gematria values.
- [ ] **Task 20.5: `keystone-junction-analyzer/` Component Quad (`src/pattern-engine/positive-engine/keystone-junction-analyzer/`)**
  - Calculates degree of nodal intersection $D(r, c)$ and flags primary keystone hubs.
- [ ] **Task 20.6: `eulerian-circuit-validator/` Component Quad (`src/pattern-engine/positive-engine/eulerian-circuit-validator/`)**
  - Validates continuous head-to-tail Eulerian graph connectivity across word endpoints.
- [ ] **Task 20.7: `fingerprint-matcher/` Component Quad (`src/pattern-engine/positive-engine/fingerprint-matcher/`)**
  - Synthesizes all positive invariants into a portable `CipherFingerprint` and computes statistical match scores against new ciphers.

### Phase 21: Branching Hypothesis Tree, Event Sourcing & SQLite Persistence (`fork/checkout`)
- [ ] **Task 21.1: `branching-history-engine/` Component Quad (`src/temporal/branching-history/`)**
  - Implement Git-like branch management: `cipher.fork(hypothesisName)`, `cipher.checkout(branchName)`, `cipher.listBranches()`.
- [ ] **Task 21.2: `frobenius-norm/` Component Quad (`src/temporal/frobenius-norm/`)**
  - Implement `calculateRateOfChange(history)` evaluating Frobenius Norm velocity across historical matrices.
- [x] **Task 21.3: `schema.prisma` Branching Modeling**
  - Update `TransformationEventRecord` with `branchName`, `parentEventId`, `stateId`, `sequenceNumber`, and `scopeType`.
- [ ] **Task 21.4: `in-memory-history-repo/` Component Quad with Branching**
  - Implement `HistoryRepo` Layer using atomic `Ref` supporting multiple branch heads and discrete state recovery.
- [ ] **Task 21.5: `prisma-history-repo/` Component Quad with Branching**
  - Implement `HistoryRepo` Layer using Prisma Client with indexed branch queries.
- [ ] **Task 21.6: `libsql-session-provisioner/` Component Quad**
  - Provision dynamic SQLite database (`./data/ciphers/cipher-${id}.db` or `:memory:`) with auto-migrated schema.

### Phase 22: Executable Deciphering Recipes (JSON Serialization & Workflow Runner)
- [ ] **Task 22.1: `deciphering-recipe-schema/` Component Quad (`src/recipes/deciphering-recipe-schema/`)**
  - Define strict `@effect/schema` for `DecipheringRecipe` serializing operational steps into JSON.
- [ ] **Task 22.2: `recipe-executor/` Component Quad (`src/recipes/recipe-executor/`)**
  - Pure pipeline executor: `recipe.execute(newCiphertext)` dynamically applying sequential transformations.
- [ ] **Task 22.3: `recipe-export-import/` Component Quad**
  - Export and load proven deciphering workflows from local JSON recipe files.
- [ ] **Task 22.4: Recipes Facade Barrel**
  - Re-export recipe utilities from `src/recipes/index.ts`.

### Phase 23: Rule-of-Thirds Fractal Pixel Viewer & Standalone Desktop Window Launcher
- [ ] **Task 23.1: `rule-of-thirds-fractal/` Component Quad (`src/visualization/plugins/rule-of-thirds-fractal/`)**
  - Visualizer rendering $3^k \times 3^k$ matrices with **Rule of Thirds grid lines** (at $N/3$ and $2N/3$) and highlighted **Power Point focal nodes**.
- [ ] **Task 23.2: `cymatic-plate/` Component Quad**
  - Headless Plotly.js Chladni sand resonance plate with Chladni wave equation generator.
- [ ] **Task 23.3: `word-polygon/` Component Quad**
  - Two.js normalized vector glyph mandala and headless SVG disk exporter.
- [x] **Task 23.4: `visualizer-registry/` Component Quad**
  - Extensible plugin registry with auto-detection and aliases.
- [x] **Task 23.5: `open-standalone-window/` Component Quad**
  - Frameless desktop app window opener (`--app=file://...`) with inlined offline scripts.
- [x] **Task 23.6: `cipher-show/` Component Quad**
  - High-level `showMatrix()` and `exportMatrixHtml()` API.

### Phase 24: Unified SDK Client (`cyphersdk`), Packaging & Vitest Verification Suite
- [ ] **Task 24.1: Master `CipherSDK` Class & `cyphersdk` Singleton (`src/sdk.ts`, `src/index.ts`)**
  - Expose all 60 operational cipher methods, magic squares, profiling tools, negative sieve, positive pattern engine, recipe runner, and branching rehydration factories.
- [ ] **Task 24.2: Differential Cryptanalysis Strict Hebrew Quad (`src/ciphers/differential/hebrew-differential-key/`)**
  - Wire `CipherWord.diskCypherTo(target: CipherWord)` with strict modulo 22 math.
- [ ] **Task 24.3: Build Configuration & Packaging (`package.json`, `tsup.config.ts`, `prisma/schema.prisma`)**
  - Dual ESM/CJS build with `.d.ts` declaration maps.
- [x] **Task 24.4: Exhaustive Public Seam Test Suite (`test/`)**
  - End-to-end integration tests verifying all 60 historical ciphers under their descriptive operational names across all 8 classical paradigms, all 50 decryption lifecycle steps, and all 5 advanced cryptanalytic subsystems.
- [x] **Task 24.5: Final Quality Gate**
  - Pass `bun test` 100% green with zero errors and zero warnings.

### Phase 25: Hebrew Fractal Matrix Deciphering & Sefer Tzeruf Word Discovery Engine
- [x] **Task 25.1: `canonical-miluy-triad/` Component Quad (`src/ciphers/fractal-tzeruf/canonical-miluy-triad/`)**
  - Pure functional mapping of each Hebrew letter in Ring $\mathbb{Z}/22\mathbb{Z}$ to its canonical 3-letter triad $[t_0, t_1, t_2]$.
- [x] **Task 25.2: `quad-avatar-tetragrammaton/` Component Quad (`src/ciphers/fractal-tzeruf/quad-avatar-tetragrammaton/`)**
  - Generates the 4 Lurianic expansion modes of $\text{יהוה}$ (AV 72, SAG 63, MAH 45, BAN 52).
- [x] **Task 25.3: `recursive-miluy-ifs/` Component Quad (`src/ciphers/fractal-tzeruf/recursive-miluy-ifs/`)**
  - Multi-scale Iterated Function System recursive letter expansion to depth $k$ ($1 \to 3 \to 9 \to 27$).
- [x] **Task 25.4: `dual-word-cross-tensor/` Component Quad (`src/ciphers/fractal-tzeruf/dual-word-cross-tensor/`)**
  - 2D cross-grid matrix generation from two distinct words via modular addition $(a_i + b_j) \pmod{22}$ or subtraction.
- [x] **Task 25.5: `triad-tzeruf-permutation/` Component Quad (`src/ciphers/fractal-tzeruf/triad-tzeruf-permutation/`)**
  - Evaluates all unique permutations of a 3-letter triad ($3! = 6$, or $3!/2! = 3$ for repeated letters).
- [x] **Task 25.6: `cordovero-temurah-transformers/` Component Quad (`src/ciphers/fractal-tzeruf/cordovero-temurah-transformers/`)**
  - 22 reciprocal Temurah phase-shift alphabets from *Pardes Rimonim* (Albam $\Delta = 11$, Atbah, Atbash).
- [x] **Task 25.7: `shem-hamephorash-classifier/` Component Quad (`src/ciphers/fractal-tzeruf/shem-hamephorash-classifier/`)**
  - 72 Divine Names catalog and $4 \times 18$ Tetragrammaton quadrant classifier.
- [x] **Task 25.8: `chiral-boustrophedon-weave/` Component Quad (`src/ciphers/fractal-tzeruf/chiral-boustrophedon-weave/`)**
  - Alternating row/quadrant reversal ($\rightarrow, \leftarrow, \rightarrow$) for chiral symmetry.
- [x] **Task 25.9: `geodesic-ray-extractor/` Component Quad (`src/ciphers/fractal-tzeruf/geodesic-ray-extractor/`)**
  - Extracts 20 continuous linear rays from $9 \times 9$ matrix and partitions into three 3-letter slots.
- [x] **Task 25.10: `notarikon-keystone-slicer/` Component Quad (`src/ciphers/fractal-tzeruf/notarikon-keystone-slicer/`)**
  - Slices multi-word phrases to extract *Rashei Tevot* and *Sofei Tevot* keystone seals.
- [x] **Task 25.11: `geodesic-word-sequence-chainer/` Component Quad (`src/ciphers/fractal-tzeruf/geodesic-word-sequence-chainer/`)**
  - Queries `lexicon.db` for slot permutations and chains consecutive matches into multi-word phrases.
- [x] **Task 25.12: `power-point-sierpinski-sieve/` Component Quad (`src/ciphers/fractal-tzeruf/power-point-sierpinski-sieve/`)**
  - Identifies 4 Rule-of-Thirds power points and isolates the 72 perimeter cells of the $9 \times 9$ Sierpinski carpet.
- [x] **Task 25.13: `fractal-tzeruf-engine-facade/` Component Quad (`src/ciphers/fractal-tzeruf/fractal-tzeruf-engine-facade/`)**
  - Composable builder class orchestrating all standalone methods with `.toSvg()` and `.toRecipe()` bridges.
- [x] **Task 25.14: `generate-fractal-until/` Component Quad (`src/ciphers/fractal-tzeruf/generate-fractal-until/`)**
  - Target-agnostic search loop halting immediately on the first occurrence of a sequence of target keys with fast void parity sieve.
- [x] **Task 25.15: `fractal-history-repo/` Component Quad (`src/ciphers/fractal-tzeruf/fractal-history-repo/`)**
  - Relational SQLite run and branch DAG repository with recursive CTE lineage walk and $O(1)$ memoization pruning.
- [x] **Task 25.16: `vowel-permutation-resolver/` Component Quad (`src/ciphers/fractal-tzeruf/vowel-permutation-resolver/`)**
  - Post-discovery vocalization engine resolving unpointed consonantal branches into pointed Hebrew lemmas with syntactic coherence ranking.
- [x] **Task 25.17: Monorepo Global Build, Typecheck & Verification Gate (`scripts/run-parallel-implementation.mjs --verify-all`)**
  - Iteratively run `bun x tsc -p ./geometry/tsconfig.json --noEmit`, `bun test ./geometry`, and `audit-sdk-plans-devex.mjs` across the entire application until 100% green with 0 errors. All tests must pass.

### Phase 26: 2026 Feature-Based Colocation & Curry-Howard TyDD Refactoring
- [x] **Task 26.1: Shared Mathematical Axioms Scaffolding (`src/shared/`)**
  - Author `src/shared/ring-z22z.ts`, `src/shared/matrix-invariants.ts`, `src/shared/deep-freeze.ts`, and `src/shared/terminal-color.ts`. (Completed via TB-154)
- [x] **Task 26.2: Core Vectors & Ancient Numerals TyDD Migration**
  - Structure `src/features/core-vectors/` and `src/features/ancient-numerals/` into `.models.ts`, `.schema.ts`, `.ports.ts`, `.service.ts`, `.spec.ts`, and `README.md`. (Completed via TB-155)
- [x] **Task 26.3: Historical Ciphers Modularization (Paradigms 1–4)**
  - Decompose Paradigms 1–4 into isolated feature folders with sub-function encapsulation (`monoalphabetic`, `polygraphic`, `polyalphabetic`). (Completed via TB-156)
- [x] **Task 26.4: Historical Ciphers Modularization (Paradigms 5–8) & Recipes/Temporal Migration**
  - Migrate Paradigms 5–8 (`rotor-machine`, `fractionating`, `transposition`, `hermetic-tzeruf`) and `deciphering-recipes`, `temporal-branching`, `geometry-3d-4d`. (Completed via TB-157 & TB-158)
- [ ] **Task 26.5: Giant Test Monolith Decomposition (`geometry/cipher-matrix.test.ts`)**
  - Carve the 7,160-line test suite into colocated `*.spec.ts` files across each respective feature directory.
- [ ] **Task 26.6: CI Quality Gate Verification & Zero-Barrel Compliance**
  - Verify zero barrel files (`index.ts`) in feature directories, exit code 0 on `tsc --noEmit`, and 100% green `bun test`.

### Phase 27: Unrestricted Ancient Semitic Lexicon Integration (Jastrow Part 2)
- [x] **Task 27.1: Jastrow Part 2 Ingestion (`jastrow-part2.jsonl`)**
  - Download and ingest `jastrow-part2.jsonl` into `geometry/data/lexicon.db`, adding missing letters Nun (`נ`) through Tav (`ת`) (16,000+ entries).
- [x] **Task 27.2: Unify Consonantal Semitic Queries in SQLite**
  - Update `lexical-dictionary.ts` and `dictionary.ts` queries from `WHERE language = 'hebrew'` to `WHERE language IN ('hebrew', 'aramaic')`.
- [ ] **Task 27.3: Remove Biblical-Only Filter Restrictions**
  - Lift `era = 'biblical'` and `source = 'strongs'` defaults across `filter-valid-words.ts` and `ai-evaluator.ts` to recognize all ancient Semitic roots.
- [ ] **Task 27.4: Codex Sinaiticus, Vaticanus & Alexandrinus Ingestion**
  - Execute `bun run download-codices` to populate `geometry/data/manuscripts/manuscripts.db` with diplomatic uncial line transcriptions.
- [ ] **Task 27.5: Non-Hebrew Speaker Permutation Table Component**
  - Implement `src/features/lexicon-dictionary/render-word-table.service.ts` showing coordinates, consonants, pronunciation, English definition, and era source.
- [ ] **Task 27.6: Multi-Permutation Anagram Generator ($ABC \to CBA \to CAB$)**
  - Connect `uniquePermutations` to the 32,000+ word database to discover all valid anagrammatic readings of any extracted coordinate path.

### Phase 28: Advanced 24-Bit TrueColor Visualizers & Square Radial Wheel
- [ ] **Task 28.1: 24-Bit TrueColor & ANSI-Safe Width Formatter (`src/shared/terminal-color.ts`)**
  - Implement hex color converter (`\x1b[38;2;R;G;Bm`) and ANSI-width-safe padding preventing border misalignment.
- [x] **Task 28.2: User-Customizable RGB Palette Manager (`theme.config.json`)**
  - Allow user to customize every hex color for matrix cells, active word highlights, borders, and status badges.
- [x] **Task 28.3: Arrow-Free Color-Only Word Selection & Trajectory Renderer**
  - Replace ASCII arrows (`▲`, `──►`) with Emerald Green Start (`①`), Deep Mint Body (`②`), and Teal/Jade End (`③`) color fills.
- [x] **Task 28.4: Luminance-Driven Selective Work Isolation**
  - Spotlight active sub-matrix regions at 100% saturation while dimming contextual/out-of-scope cells to 30% muted slate.
- [ ] **Task 28.5: Square Radial Wheel Cipher Renderer**
  - Map the 22-letter rim of Ring $\mathbb{Z}/22\mathbb{Z}$ around the perimeter of a $5 \times 8$ square ($2(R+C)-4=22$) with central spindle axle bore.
- [ ] **Task 28.6: Jefferson Spindle Cylinder Visualizer**
  - Render horizontal multi-disk spindle axle with plain guide line (Cyan) and cipher offset line (Magenta).
- [ ] **Task 28.7: Hagelin M-209 Pin-Wheel & Drum Lug Engagement Table**
  - Render active pin bank engaging movable drum lugs kicking the print gear train.
- [ ] **Task 28.8: Playfair Rectangle & Hill Dot-Product Visualizers**
  - Render 5x5 corner swap rectangles and modular matrix multiplication dot-product breakdown tables.
- [ ] **Task 28.9: Magic Square Step Fill & CSP State Visualizer**
  - Render Siamese knight's move / Dürer reflection and locked seal cells vs. free cells CSP state.
- [x] **Task 28.10: 3D Cube Slices & 4D Tesseract Temple Partition Visualizers**
  - Render 3 layer slices ($Z=0, 1, 2$) and Inner Sanctuary 153 vs Outer Wall 3763 terminal ASCII seals.

### Phase 29: Complete Monorepo Subsystem Migration (All 1,148 Files & 33 Subsystems)
- [ ] **Task 29.1: Matrix Planar & Tensor Engine Migration (`matrix-2d/` & `matrix-engine/` ➔ `src/features/matrix-planar/`)**
  - Migrate 90 files covering 2D create, extract, segment, mirror, classify, and tensor contraction into TyDD format with root `README.md` and runnable `@example` blocks.
- [ ] **Task 29.2: 2D Ray Tracing & Geometric Optics Migration (`ray-tracing-2d/` ➔ `src/features/ray-tracing-2d/`)**
  - Migrate 56 files covering boustrophedon ribbons, spiral paths, ELS, diamond symmetries, and discrete triangles into TyDD feature format with zero barrel exports.
- [ ] **Task 29.3: Temple Architecture & Keystone Subsystem Migration (`temple/` & `keystone/` ➔ `src/features/temple-keystone/`)**
  - Migrate 42 files covering outer wall, inner sanctuary, keystone radiance, and coordinate filters into TyDD format with Effect schemas.
- [ ] **Task 29.4: Revelation Colophon Pipeline Migration (`colophon/` ➔ `src/features/colophon-cipher/`)**
  - Migrate 46 files covering Greek grid, Hebrew matrix, dual coupling, and decryptograph generation into TyDD feature format.
- [ ] **Task 29.5: Deduplication & Lemma Card Synthesis Migration (`deduplication/` & `synthesis/` ➔ `src/features/lexicon-deduplication/`)**
  - Migrate 67 files covering master lemma cards, path tier classification, and canonical 27 synthesis into TyDD format.
- [ ] **Task 29.6: Phrases & Eulerian Loop Engine Migration (`phrases/` ➔ `src/features/phrases-eulerian/`)**
  - Migrate 36 files covering Eulerian circuit verification, Hamiltonian sentences, and contiguous chains into TyDD feature format.
- [ ] **Task 29.7: Pattern Engine & Elimination Sieve Migration (`pattern-engine/` ➔ `src/features/pattern-discovery/`)**
  - Migrate 57 files covering negative elimination sieve, junction analyzer, circuit inversion, polygon symmetry, and fingerprinting into TyDD format.
- [ ] **Task 29.8: Magic Square Multiplication & D4 Symmetries Migration (`magic-square-multiplication/` ➔ `src/features/magic-squares/d4-symmetries/`)**
  - Migrate 56 files covering D4 magic matrices, modular multiplication, and ray tracing into TyDD feature format.
- [ ] **Task 29.9: Codices Manuscript Query Engine Migration (`codices/` ➔ `src/features/codices-manuscripts/`)**
  - Migrate 21 files covering diplomatic uncial parsing, geometric line filters, and codex verse queries into TyDD format.
- [ ] **Task 29.10: Legacy CLI & Digit Converter Migration (`geometry/cli.ts`, `dict-cli.ts`, `digit-converter.ts` ➔ `src/features/cli/`)**
  - Decompose monolithic CLI scripts into modular TyDD commands with parameter schemas and route handlers.

### Phase 30: Lodash & Effect Library Ergonomics & Zero-Defect Release Certification
- [x] **Task 30.1: Dual-API Function Overloads (`dual(arity, body)`)**
  - Equip all 60 ciphers and matrix functions with dual calling convention supporting Data-First `fn(data, ...args)` and Data-Last `pipe(data, fn(...args))`.
- [ ] **Task 30.2: Branded Nominal Types for Domain Integers**
  - Implement `Brand.Brand<T>` for `RingOrdinal` ($[0, 21]$), `GematriaValue`, `GridCoord` ($[0, 3]$), and `DeterminantResidue`.
- [ ] **Task 30.3: Value Semantics & Fast Structural Equality Protocol**
  - Implement `[Symbol.for("@geometry/equals")]` and `[Symbol.for("@geometry/hash")]` across `Coordinate`, `CipherWord`, and `Grid` for $O(1)$ set and map operations.
- [ ] **Task 30.4: Custom Terminal Pretty-Printing (`[Symbol.for("nodejs.util.inspect.custom")]`)**
  - Implement custom inspect across all domain entities for instant ASCII matrix and visual inspection during REPL and test diffs.
- [x] **Task 30.5: Package Tree-Shaking Discipline & Sub-Path Exports**
  - Set `"sideEffects": false` and configure granular subpath exports in `package.json` and `tsup.config.ts` (`/core`, `/ciphers`, `/recipes`, `/visualization`).
- [x] **Task 30.6: Type-Level Regression Tests (`expectTypeOf` & `attw`)**
  - Author type-level test suite proving nominal brand isolation and verify zero dual-package hazard via `@arethetypeswrong/cli`.
- [ ] **Task 30.7: Monorepo Final Quality Gate & Release Certification**
  - Execute full test suite `bun test` ensuring 100% green passes across all 30 phases with zero compiler errors and zero suppressions.

---

## The 5-Tier Architecture Workflow: Converting Trackers into Autonomous Plans

To replicate the OpenCode Tracker-to-Plan conversion engine deterministically, every tracker item progresses through 5 hierarchical tiers before code is executed:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ TIER 1: MASTER TRACKER (GEOMETRIC_MATRIX_SDK_TRACKER.md)                               │
│ Declares high-level epics, mathematical invariants, and surface checklists.            │
└───────────────────────────────────────────┬────────────────────────────────────────────┘
                                            │ Decomposed by sdk-issue-decomposition-worker
                                            ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ TIER 2: BOUNDED TICKETS (projects/matrix-sdk/tickets/<NN>-<slug>/ticket.md)            │
│ 1 Ticket = 1 Bounded Milestone. Declares target paths, dependencies, review skill & DoD.│
└───────────────────────────────────────────┬────────────────────────────────────────────┘
                                            │ Decomposed into atomic Red-Green cycles
                                            ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ TIER 3: RED-GREEN CYCLE ISSUES (tickets/<slug>/issues/<NN>-<slug>/issue.md)            │
│ 1 Issue = 1 Red-Green Cycle. Enforces Outside-In BDD -> Curry-Howard Types -> Logic.    │
└───────────────────────────────────────────┬────────────────────────────────────────────┘
                                            │ Scaffolds Tri-Artifact directory
                                            ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ TIER 4 & 5: TRACER BULLET DIRECTORY & THE TRI-ARTIFACT SUITE                           │
│ issues/<slug>/tb-<NN>-<slug>/                                                          │
│ ├── plan.md    (4 concrete subagent tasks, Given-When-Then, handoffs, exit criteria)   │
│ ├── context.md (Pre-compiled zero-discovery types, physical schemas, reference paths)   │
│ └── ci.md      (Deterministic terminal gates: tsc exit 0, bun test, zero-defect audit) │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### The 3-Subagent Triad Execution Protocol:
Every Tracer Bullet is executed sequentially by 3 specialized subagents:
1. **Subagent 1: BDD Test Architect (`sdk-bdd-test-architect` | Phase 1 RED)**
   - Ingests acceptance criteria from `context.md`.
   - Authors failing BDD tests (`<fn>.spec.ts`).
   - Verifies test runner asserts predictable RED failure. Never writes implementation code.
2. **Subagent 2: Curry-Howard Type Architect (`sdk-curry-howard-architect` | Phase 2 Skeletons)**
   - Formulates strict types in `<fn>.models.ts` and `<fn>.schema.ts`.
   - Authors compiling function/class skeletons with `Effect.die("Curry-Howard stub")` or typed throws.
   - Embeds `// IMPLEMENTER INSTRUCTIONS:` guiding Subagent 3.
   - Verifies compile-time proof: `bun x tsc --noEmit` exits with code 0 (**FROZEN SIGNATURES**).
3. **Subagent 3: Pure Logic Implementer (`sdk-pure-logic-implementer` | Phase 3 GREEN)**
   - Implements deterministic mathematical algorithms without changing frozen signatures.
   - Drives all Phase 1 tests to 100% GREEN.
   - Evaluates CI gates in `ci.md` (typecheck, tests, static audit).
   - Records verification to journal and commits atomically.

### Automated DevEx Compliance Gate:
Before executing any generated plan, `node scripts/audit-sdk-plans-devex.mjs` audits 100% of generated tri-artifact suites for:
- SDK Context & 50-step lifecycle placement in `context.md`.
- BDD Given-When-Then scenarios & Curry-Howard formalization in `plan.md`.
- Automated Section 2 Definition of Done in `ci.md`.

---

## Verification & Acceptance Criteria

1. **FaaC Quad Compliance:** 100% of functions and classes are structured in dedicated folders with `<fn>.types.ts`, `<fn>.test.ts`, `<fn>.ts`, and `index.ts`.
2. **Complete 60-Cipher Coverage:** All 60 pre-computer historical methods are implemented and tested under descriptive operational names across all 8 classical paradigms.
3. **Complete 50-Step Pipeline Coverage:** Every step from orthographic ingestion to statistical profiling (Frequency $\chi^2$, IoC, Kasiski, Autocorrelation, KL Divergence), key extraction, inversion, and visualization has a dedicated component quad.
4. **All 5 Advanced Cryptanalytic Systems Operational:**
   - *Ktiv Male/Kaser* generates plene/defective variations to solve seal dimension constraints.
   - Turing Crib Dragging slides candidate phrases across ciphertext to recover implied keys.
   - Autocorrelation & KL Divergence automatically rank and score candidate decryptions.
   - Toroidal geometry wraps matrix boundaries seamlessly with full $D_4$ group actions.
   - Branching hypothesis tree (`fork/checkout`) and JSON Deciphering Recipes allow saving, exploring, and applying proven workflows to other ciphers.
5. **100% Offline Capability:** Operates without network connectivity using local LibSQL SQLite and inlined scripts.
