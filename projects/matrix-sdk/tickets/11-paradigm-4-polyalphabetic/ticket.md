# Ticket 11: Paradigm 4 — Polyalphabetic Substitution & Stream Ciphers

## Parent
- Epic: `@geometry/matrix-sdk: Geometric Matrix SDK Master Epic`
- Phase: Phase 11 — Paradigm 4: Polyalphabetic Substitution & Stream Ciphers (8 methods)

## What to build
Implement the exhaustive suite of historical polyalphabetic substitution and stream ciphers for @geometry/matrix-sdk, operating over Ring Z/22Z and canonical multi-alphabet spaces. Every cipher implements deterministic encryption and decryption algorithms, strict parameter interfaces, and rigorous mathematical invariants.

### Key Mathematical Deliverables:
1. **Progressive Index Shift Quad (Trithemius) (Trithemius Tabula Recta):** Progressive polyalphabetic shift where the shift amount increases monotonically by 1 with each character index i across Ring Z/22Z.
2. **Periodic Key Shift Quad (Vigenère) (Vigenère Cipher):** Periodic polyalphabetic key shift using a repeating numerical key vector k of length L over Ring Z/22Z.
3. **Involutory Key Subtraction Quad (Beaufort) (Beaufort Cipher):** Involutory polyalphabetic key subtraction where encryption and decryption are mathematically identical reciprocal involutions.
4. **Two Letter Table Involution Quad (Porta) (Porta Cipher):** Reciprocal semi-alphabetic involution keyed in pairs of letters across two partitioned 11-letter halves in Ring Z/22Z.
5. **Plaintext Extended Key Shift Quad (Autokey) (Autokey Cipher):** Autokey polyalphabetic shift extending a primer key with the plaintext sequence itself to eliminate periodic Kasiski weaknesses.
6. **Numeric Vector Additive Shift Quad (Gronsfeld) (Gronsfeld Cipher):** Polyalphabetic shift keyed by an explicit sequence of decimal integer digits [0..9] acting as additive shifts.
7. **Milestone Stepping Disk Quad (Alberti Disk) (Alberti Cipher Disk):** Concentric stepped disk polyalphabetic cipher with movable inner rotor advancing at periodic milestone intervals or token markers.
8. **Modular One Time Pad Quad (Vernam / OTP) (Vernam One-Time Pad):** Information-theoretically secure modular additive stream cipher requiring key length greater than or equal to message length.

## Blocked by
- Ticket 10: Polygraphic & Linear Matrix Block Ciphers (`projects/matrix-sdk/tickets/10-paradigm-3-polygraphic`)

## Status
ready-for-agent

## Reviewing Skill
`clean-architecture` / `effect-best-practices` / `bdd-specification` / `curry-howard`

## Target File Paths (To Create / Modify)
- `src/ciphers/paradigm-4/progressive-index-shift/progressive-index-shift.types.ts`
- `src/ciphers/paradigm-4/progressive-index-shift/progressive-index-shift.test.ts`
- `src/ciphers/paradigm-4/progressive-index-shift/progressive-index-shift.ts`
- `src/ciphers/paradigm-4/progressive-index-shift/index.ts`
- `src/ciphers/paradigm-4/periodic-key-shift/periodic-key-shift.types.ts`
- `src/ciphers/paradigm-4/periodic-key-shift/periodic-key-shift.test.ts`
- `src/ciphers/paradigm-4/periodic-key-shift/periodic-key-shift.ts`
- `src/ciphers/paradigm-4/periodic-key-shift/index.ts`
- `src/ciphers/paradigm-4/involutory-key-subtraction/involutory-key-subtraction.types.ts`
- `src/ciphers/paradigm-4/involutory-key-subtraction/involutory-key-subtraction.test.ts`
- `src/ciphers/paradigm-4/involutory-key-subtraction/involutory-key-subtraction.ts`
- `src/ciphers/paradigm-4/involutory-key-subtraction/index.ts`
- `src/ciphers/paradigm-4/two-letter-table-involution/two-letter-table-involution.types.ts`
- `src/ciphers/paradigm-4/two-letter-table-involution/two-letter-table-involution.test.ts`
- `src/ciphers/paradigm-4/two-letter-table-involution/two-letter-table-involution.ts`
- `src/ciphers/paradigm-4/two-letter-table-involution/index.ts`
- `src/ciphers/paradigm-4/plaintext-extended-key-shift/plaintext-extended-key-shift.types.ts`
- `src/ciphers/paradigm-4/plaintext-extended-key-shift/plaintext-extended-key-shift.test.ts`
- `src/ciphers/paradigm-4/plaintext-extended-key-shift/plaintext-extended-key-shift.ts`
- `src/ciphers/paradigm-4/plaintext-extended-key-shift/index.ts`
- `src/ciphers/paradigm-4/numeric-vector-additive-shift/numeric-vector-additive-shift.types.ts`
- `src/ciphers/paradigm-4/numeric-vector-additive-shift/numeric-vector-additive-shift.test.ts`
- `src/ciphers/paradigm-4/numeric-vector-additive-shift/numeric-vector-additive-shift.ts`
- `src/ciphers/paradigm-4/numeric-vector-additive-shift/index.ts`
- `src/ciphers/paradigm-4/milestone-stepping-disk/milestone-stepping-disk.types.ts`
- `src/ciphers/paradigm-4/milestone-stepping-disk/milestone-stepping-disk.test.ts`
- `src/ciphers/paradigm-4/milestone-stepping-disk/milestone-stepping-disk.ts`
- `src/ciphers/paradigm-4/milestone-stepping-disk/index.ts`
- `src/ciphers/paradigm-4/modular-one-time-pad/modular-one-time-pad.types.ts`
- `src/ciphers/paradigm-4/modular-one-time-pad/modular-one-time-pad.test.ts`
- `src/ciphers/paradigm-4/modular-one-time-pad/modular-one-time-pad.ts`
- `src/ciphers/paradigm-4/modular-one-time-pad/index.ts`

## Acceptance Criteria
- [ ] `Progressive Index Shift Quad (Trithemius)` satisfies mathematical contract: $c_i \equiv (p_i + i) \pmod{22}, \quad p_i \equiv (c_i - i + 22) \pmod{22}$, passes 100% unit tests with zero `: any`, zero `@ts-ignore`.
- [ ] `Periodic Key Shift Quad (Vigenère)` satisfies mathematical contract: $c_i \equiv (p_i + k_{i \pmod L}) \pmod{22}, \quad p_i \equiv (c_i - k_{i \pmod L} + 22) \pmod{22}$, passes 100% unit tests with zero `: any`, zero `@ts-ignore`.
- [ ] `Involutory Key Subtraction Quad (Beaufort)` satisfies mathematical contract: $c_i \equiv (k_{i \pmod L} - p_i + 22) \pmod{22}$, passes 100% unit tests with zero `: any`, zero `@ts-ignore`.
- [ ] `Two Letter Table Involution Quad (Porta)` satisfies mathematical contract: $c_i = \begin{cases} 11 + ((p_i - s) \pmod{11} + 11) \pmod{11} & \text{if } p_i < 11 \\ ((p_i - 11 + s) \pmod{11} + 11) \pmod{11} & \text{if } p_i \ge 11 \end{cases}$, passes 100% unit tests with zero `: any`, zero `@ts-ignore`.
- [x] `Plaintext Extended Key Shift Quad (Autokey)` satisfies mathematical contract: $K = \mathbf{k} \mathbin{\Vert} \mathbf{p}, \quad c_i \equiv (p_i + K_i) \pmod{22}$, passes 100% unit tests with zero `: any`, zero `@ts-ignore`.
- [ ] `Numeric Vector Additive Shift Quad (Gronsfeld)` satisfies mathematical contract: $c_i \equiv (p_i + d_{i \pmod L}) \pmod{22}, \quad d_j \in \{0, 1, \dots, 9\}$, passes 100% unit tests with zero `: any`, zero `@ts-ignore`.
- [ ] `Milestone Stepping Disk Quad (Alberti Disk)` satisfies mathematical contract: $c_i \equiv (p_i + \theta(i)) \pmod{22}, \quad \theta(i) = \text{offset}_0 + \lfloor i / \text{period} \rfloor \cdot \Delta \pmod{22}$, passes 100% unit tests with zero `: any`, zero `@ts-ignore`.
- [ ] `Modular One Time Pad Quad (Vernam / OTP)` satisfies mathematical contract: $c_i \equiv (p_i + k_i) \pmod{22}, \quad p_i \equiv (c_i - k_i + 22) \pmod{22}$, passes 100% unit tests with zero `: any`, zero `@ts-ignore`.
- [ ] 100% strict TypeScript compilation proof (`bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0).
- [ ] Safe Hebrew Ring $\mathbb{Z}/22\mathbb{Z}$ modulo invariant maintained across all additive operations: `((n % 22) + 22) % 22`.
- [ ] Zero external network calls, zero browser canvas/DOM dependencies, 100% offline pure deterministic functions.

## Generated Issues (Red-Green Cycles)
- [Issue 01: Progressive Index Shift Quad (Trithemius)](./issues/01-progressive-index-shift/issue.md)
  - [TB-44: Progressive Index Shift Quad (Trithemius)](./issues/01-progressive-index-shift/tb-01-progressive-index-shift/plan.md)
- [Issue 02: Periodic Key Shift Quad (Vigenère)](./issues/02-periodic-key-shift/issue.md)
  - [TB-45: Periodic Key Shift Quad (Vigenère)](./issues/02-periodic-key-shift/tb-01-periodic-key-shift/plan.md)
- [Issue 03: Involutory Key Subtraction Quad (Beaufort)](./issues/03-involutory-key-subtraction/issue.md)
  - [TB-46: Involutory Key Subtraction Quad (Beaufort)](./issues/03-involutory-key-subtraction/tb-01-involutory-key-subtraction/plan.md)
- [Issue 04: Two Letter Table Involution Quad (Porta)](./issues/04-two-letter-table-involution/issue.md)
  - [TB-47: Two Letter Table Involution Quad (Porta)](./issues/04-two-letter-table-involution/tb-01-two-letter-table-involution/plan.md)
- [Issue 05: Plaintext Extended Key Shift Quad (Autokey)](./issues/05-plaintext-extended-key/issue.md)
  - [TB-48: Plaintext Extended Key Shift Quad (Autokey)](./issues/05-plaintext-extended-key/tb-01-plaintext-extended-key/plan.md)
- [Issue 06: Numeric Vector Additive Shift Quad (Gronsfeld)](./issues/06-numeric-vector-shift/issue.md)
  - [TB-49: Numeric Vector Additive Shift Quad (Gronsfeld)](./issues/06-numeric-vector-shift/tb-01-numeric-vector-shift/plan.md)
- [Issue 07: Milestone Stepping Disk Quad (Alberti Disk)](./issues/07-milestone-stepping-disk/issue.md)
  - [TB-50: Milestone Stepping Disk Quad (Alberti Disk)](./issues/07-milestone-stepping-disk/tb-01-milestone-stepping-disk/plan.md)
- [Issue 08: Modular One Time Pad Quad (Vernam / OTP)](./issues/08-modular-one-time-pad/issue.md)
  - [TB-51: Modular One Time Pad Quad (Vernam / OTP)](./issues/08-modular-one-time-pad/tb-01-modular-one-time-pad/plan.md)
