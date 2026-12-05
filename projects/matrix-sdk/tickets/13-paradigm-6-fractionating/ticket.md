# Ticket 13: Paradigm 6 — Fractionating & Coordinate Ciphers

## Parent
- Epic: `@geometry/matrix-sdk: Geometric Matrix SDK Master Epic`
- Phase: Phase 13 — Paradigm 6: Fractionating & Coordinate Ciphers (10 methods)

## What to build
Implement fractionating and coordinate-based cryptographic systems in @geometry/matrix-sdk. Decomposes plaintext characters into multidimensional coordinate projections (2D grids, 3D cubes, Morse elements, prefix-free checkerboards) followed by transposition, modular addition, or homophonic digit assignment.

### Key Mathematical Deliverables:
1. **Tabular Coordinate Projection Quad (Polybius Square) (Polybius Square):** Bijective projection between 1D character space and 2D grid coordinates (row, col) over an R x C coordinate table.
2. **Fractionated Coordinate Split 2D Quad (Bifid Cipher) (Bifid Cipher):** 2D coordinate fractionation decomposing letters into row/col components, grouping by period blocks, serializing, and re-pairing.
3. **Fractionated Coordinate Split 3D Quad (Trifid Cipher) (Trifid Cipher):** 3D coordinate fractionation over a 3 x 3 x 3 cube (27 cells) decomposing letters into layer, row, and col components.
4. **Digram Matrix Columnar Transposition Quad (ADFGVX) (ADFGVX Cipher):** Fractionation into coordinate header digrams followed by keyed columnar transposition.
5. **Two Digit Coordinate Key Addition Quad (Nihilist Cipher) (Nihilist Cipher):** Polybius two-digit numerical coordinates (10*r + c) added arithmetically to repeating keyword coordinates.
6. **Coordinate Pulse Encoding Quad (Tap Code) (Tap Code (Prison Polybius)):** Converts 2D coordinate pairs into discrete acoustic/visual pulse sequences separated by pause tokens.
7. **Morse Homophonic Fractionation Quad (Pollux Cipher) (Pollux Cipher):** Morse stream fractionation mapping dots, dashes, and separators to stochastic homophonic digit partitions.
8. **Morse Digram Transposition Quad (Morbit Cipher) (Morbit Cipher):** Encodes Morse symbols into digram pairs mapped to keyed digits 1..9 with transposition.
9. **Prefix Free Fractionating Compression Quad (Straddling Checkerboard) (Straddling Checkerboard):** Prefix-free variable-length digit encoding where frequent characters encode in 1 digit and others encode in 2 digits via escape prefixes.
10. **Espionage Composite Master Quad (The VIC Cipher) (The VIC Cipher):** Multi-stage espionage composite combining straddling checkerboard, non-carrying mod-10 addition, lagged Fibonacci PRNG, and double disrupted columnar transposition.

## Blocked by
- Ticket 12: Mechanical Rotor, Pin-Wheel & Stepping Machines (`projects/matrix-sdk/tickets/12-paradigm-5-mechanical-rotors`)

## Status
ready-for-agent

## Reviewing Skill
`clean-architecture` / `effect-best-practices` / `bdd-specification` / `curry-howard`

## Target File Paths (To Create / Modify)
- `src/ciphers/paradigm-6/tabular-coordinate-projection/tabular-coordinate-projection.types.ts`
- `src/ciphers/paradigm-6/tabular-coordinate-projection/tabular-coordinate-projection.test.ts`
- `src/ciphers/paradigm-6/tabular-coordinate-projection/tabular-coordinate-projection.ts`
- `src/ciphers/paradigm-6/tabular-coordinate-projection/index.ts`
- `src/ciphers/paradigm-6/fractionated-coordinate-split-2d/fractionated-coordinate-split-2d.types.ts`
- `src/ciphers/paradigm-6/fractionated-coordinate-split-2d/fractionated-coordinate-split-2d.test.ts`
- `src/ciphers/paradigm-6/fractionated-coordinate-split-2d/fractionated-coordinate-split-2d.ts`
- `src/ciphers/paradigm-6/fractionated-coordinate-split-2d/index.ts`
- `src/ciphers/paradigm-6/fractionated-coordinate-split-3d/fractionated-coordinate-split-3d.types.ts`
- `src/ciphers/paradigm-6/fractionated-coordinate-split-3d/fractionated-coordinate-split-3d.test.ts`
- `src/ciphers/paradigm-6/fractionated-coordinate-split-3d/fractionated-coordinate-split-3d.ts`
- `src/ciphers/paradigm-6/fractionated-coordinate-split-3d/index.ts`
- `src/ciphers/paradigm-6/digram-matrix-columnar-transposition/digram-matrix-columnar-transposition.types.ts`
- `src/ciphers/paradigm-6/digram-matrix-columnar-transposition/digram-matrix-columnar-transposition.test.ts`
- `src/ciphers/paradigm-6/digram-matrix-columnar-transposition/digram-matrix-columnar-transposition.ts`
- `src/ciphers/paradigm-6/digram-matrix-columnar-transposition/index.ts`
- `src/ciphers/paradigm-6/two-digit-coordinate-key-addition/two-digit-coordinate-key-addition.types.ts`
- `src/ciphers/paradigm-6/two-digit-coordinate-key-addition/two-digit-coordinate-key-addition.test.ts`
- `src/ciphers/paradigm-6/two-digit-coordinate-key-addition/two-digit-coordinate-key-addition.ts`
- `src/ciphers/paradigm-6/two-digit-coordinate-key-addition/index.ts`
- `src/ciphers/paradigm-6/coordinate-pulse-encoding/coordinate-pulse-encoding.types.ts`
- `src/ciphers/paradigm-6/coordinate-pulse-encoding/coordinate-pulse-encoding.test.ts`
- `src/ciphers/paradigm-6/coordinate-pulse-encoding/coordinate-pulse-encoding.ts`
- `src/ciphers/paradigm-6/coordinate-pulse-encoding/index.ts`
- `src/ciphers/paradigm-6/morse-homophonic-fractionation/morse-homophonic-fractionation.types.ts`
- `src/ciphers/paradigm-6/morse-homophonic-fractionation/morse-homophonic-fractionation.test.ts`
- `src/ciphers/paradigm-6/morse-homophonic-fractionation/morse-homophonic-fractionation.ts`
- `src/ciphers/paradigm-6/morse-homophonic-fractionation/index.ts`
- `src/ciphers/paradigm-6/morse-digram-transposition/morse-digram-transposition.types.ts`
- `src/ciphers/paradigm-6/morse-digram-transposition/morse-digram-transposition.test.ts`
- `src/ciphers/paradigm-6/morse-digram-transposition/morse-digram-transposition.ts`
- `src/ciphers/paradigm-6/morse-digram-transposition/index.ts`
- `src/ciphers/paradigm-6/prefix-free-fractionating-compression/prefix-free-fractionating-compression.types.ts`
- `src/ciphers/paradigm-6/prefix-free-fractionating-compression/prefix-free-fractionating-compression.test.ts`
- `src/ciphers/paradigm-6/prefix-free-fractionating-compression/prefix-free-fractionating-compression.ts`
- `src/ciphers/paradigm-6/prefix-free-fractionating-compression/index.ts`
- `src/ciphers/paradigm-6/espionage-composite-master/espionage-composite-master.types.ts`
- `src/ciphers/paradigm-6/espionage-composite-master/espionage-composite-master.test.ts`
- `src/ciphers/paradigm-6/espionage-composite-master/espionage-composite-master.ts`
- `src/ciphers/paradigm-6/espionage-composite-master/index.ts`

## Acceptance Criteria
- [ ] `Tabular Coordinate Projection Quad (Polybius Square)` satisfies mathematical contract: $p \leftrightarrow (r, c) \quad \text{where } p = \text{Grid}[r, c], \quad r \in [0..R-1], c \in [0..C-1]$, passes 100% unit tests with zero `: any`, zero `@ts-ignore`.
- [x] `Fractionated Coordinate Split 2D Quad (Bifid Cipher)` satisfies mathematical contract: $[p_1..p_P] \to \begin{pmatrix} r_1 & \dots & r_P \\ c_1 & \dots & c_P \end{pmatrix} \to [r_1..r_P, c_1..c_P] \to [p'_1..p'_P]$, passes 100% unit tests with zero `: any`, zero `@ts-ignore`.
- [ ] `Fractionated Coordinate Split 3D Quad (Trifid Cipher)` satisfies mathematical contract: $p \leftrightarrow (l, r, c) \in [0..2]^3, \quad \text{Serialize } [l_1..l_P, r_1..r_P, c_1..c_P] \to \text{Re-triplet}$, passes 100% unit tests with zero `: any`, zero `@ts-ignore`.
- [ ] `Digram Matrix Columnar Transposition Quad (ADFGVX)` satisfies mathematical contract: $p_i \to (H_{r_i}, H_{c_i}) \to \text{ColumnarTransposition}(\text{Digrams}, \mathbf{k})$, passes 100% unit tests with zero `: any`, zero `@ts-ignore`.
- [ ] `Two Digit Coordinate Key Addition Quad (Nihilist Cipher)` satisfies mathematical contract: $C_i = (10 \cdot r_{p_i} + c_{p_i}) + (10 \cdot r_{k_{i \pmod L}} + c_{k_{i \pmod L}})$, passes 100% unit tests with zero `: any`, zero `@ts-ignore`.
- [ ] `Coordinate Pulse Encoding Quad (Tap Code)` satisfies mathematical contract: $p \to (r, c) \to (r+1) \text{ pulses} \mathbin{\Vert} \text{PAUSE} \mathbin{\Vert} (c+1) \text{ pulses}$, passes 100% unit tests with zero `: any`, zero `@ts-ignore`.
- [x] `Morse Homophonic Fractionation Quad (Pollux Cipher)` satisfies mathematical contract: $s \in \{\cdot, -, \times\} \to d \in D_s, \quad D_{\cdot} \cup D_- \cup D_\times = \{0, 1, \dots, 9\}$, passes 100% unit tests with zero `: any`, zero `@ts-ignore`.
- [ ] `Morse Digram Transposition Quad (Morbit Cipher)` satisfies mathematical contract: $(s_{2i}, s_{2i+1}) \in \{\cdot, -, \times\}^2 \leftrightarrow d \in \{1, 2, \dots, 9\}$, passes 100% unit tests with zero `: any`, zero `@ts-ignore`.
- [x] `Prefix Free Fractionating Compression Quad (Straddling Checkerboard)` satisfies mathematical contract: $p \to \begin{cases} c & \text{if } p \in \text{Row 0} \\ (r_{\text{label}}, c) & \text{if } p \in \text{Row } r \end{cases}$, passes 100% unit tests with zero `: any`, zero `@ts-ignore`.
- [x] `Espionage Composite Master Quad (The VIC Cipher)` satisfies mathematical contract: $C = T_2 \circ T_1(\text{Mod10Add}(\text{Checkerboard}(P), \text{LaggedFib}(K)))$, passes 100% unit tests with zero `: any`, zero `@ts-ignore`.
- [ ] 100% strict TypeScript compilation proof (`bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0).
- [ ] Safe Hebrew Ring $\mathbb{Z}/22\mathbb{Z}$ modulo invariant maintained across all additive operations: `((n % 22) + 22) % 22`.
- [ ] Zero external network calls, zero browser canvas/DOM dependencies, 100% offline pure deterministic functions.

## Generated Issues (Red-Green Cycles)
- [Issue 01: Tabular Coordinate Projection Quad (Polybius Square)](./issues/01-tabular-coordinate/issue.md)
  - [TB-60: Tabular Coordinate Projection Quad (Polybius Square)](./issues/01-tabular-coordinate/tb-01-tabular-coordinate/plan.md)
- [Issue 02: Fractionated Coordinate Split 2D Quad (Bifid Cipher)](./issues/02-fractionated-2d/issue.md)
  - [TB-61: Fractionated Coordinate Split 2D Quad (Bifid Cipher)](./issues/02-fractionated-2d/tb-01-fractionated-2d/plan.md)
- [Issue 03: Fractionated Coordinate Split 3D Quad (Trifid Cipher)](./issues/03-fractionated-3d/issue.md)
  - [TB-62: Fractionated Coordinate Split 3D Quad (Trifid Cipher)](./issues/03-fractionated-3d/tb-01-fractionated-3d/plan.md)
- [Issue 04: Digram Matrix Columnar Transposition Quad (ADFGVX)](./issues/04-digram-matrix-columnar/issue.md)
  - [TB-63: Digram Matrix Columnar Transposition Quad (ADFGVX)](./issues/04-digram-matrix-columnar/tb-01-digram-matrix-columnar/plan.md)
- [Issue 05: Two Digit Coordinate Key Addition Quad (Nihilist Cipher)](./issues/05-two-digit-coordinate/issue.md)
  - [TB-64: Two Digit Coordinate Key Addition Quad (Nihilist Cipher)](./issues/05-two-digit-coordinate/tb-01-two-digit-coordinate/plan.md)
- [Issue 06: Coordinate Pulse Encoding Quad (Tap Code)](./issues/06-coordinate-pulse/issue.md)
  - [TB-65: Coordinate Pulse Encoding Quad (Tap Code)](./issues/06-coordinate-pulse/tb-01-coordinate-pulse/plan.md)
- [Issue 07: Morse Homophonic Fractionation Quad (Pollux Cipher)](./issues/07-morse-homophonic/issue.md)
  - [TB-66: Morse Homophonic Fractionation Quad (Pollux Cipher)](./issues/07-morse-homophonic/tb-01-morse-homophonic/plan.md)
- [Issue 08: Morse Digram Transposition Quad (Morbit Cipher)](./issues/08-morse-digram/issue.md)
  - [TB-67: Morse Digram Transposition Quad (Morbit Cipher)](./issues/08-morse-digram/tb-01-morse-digram/plan.md)
- [Issue 09: Prefix Free Fractionating Compression Quad (Straddling Checkerboard)](./issues/09-prefix-free-compression/issue.md)
  - [TB-68: Prefix Free Fractionating Compression Quad (Straddling Checkerboard)](./issues/09-prefix-free-compression/tb-01-prefix-free-compression/plan.md)
- [Issue 10: Espionage Composite Master Quad (The VIC Cipher)](./issues/10-espionage-composite/issue.md)
  - [TB-69: Espionage Composite Master Quad (The VIC Cipher)](./issues/10-espionage-composite/tb-01-espionage-composite/plan.md)
