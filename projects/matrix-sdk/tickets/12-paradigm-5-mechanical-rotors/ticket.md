# Ticket 12: Paradigm 5 — Mechanical Rotor, Pin-Wheel & Stepping Machines

## Parent
- Epic: `@geometry/matrix-sdk: Geometric Matrix SDK Master Epic`
- Phase: Phase 12 — Paradigm 5: Mechanical Rotor, Pin-Wheel & Stepping Machines (8 methods)

## What to build
Implement the complete historical collection of mechanical rotor, pin-wheel, teleprinter, and stepping machine ciphers in pure deterministic TypeScript. Covers Jefferson Wheel, Wheatstone clockwork gears, Hagelin M-209 cam-lug wheels, Enigma I/M3/M4 rotor conjugation, SIGABA pseudo-random rotors, Lorenz SZ40/42 teleprinter, Japanese Purple stepping switches, and Chaocipher dynamic wheels.

### Key Mathematical Deliverables:
1. **Spindle Disks Permutation Quad (Jefferson Wheel / M-94) (Jefferson Wheel Cipher (M-94)):** Spindle-mounted independent permutation disks aligned with plaintext letters, with ciphertext extracted at a uniform rotational row offset.
2. **Dual Clockwork Gear Hand Quad (Wheatstone) (Wheatstone Cryptograph):** Dual concentric clockwork dials with coprime gear ratios where moving the plaintext hand advances the ciphertext hand differentially.
3. **Cam Lug Pin Wheel Stream Quad (M-209 / Hagelin) (M-209 / Hagelin C-38):** Six pin-wheels of mutually coprime cycle lengths interacting with movable drum lugs to generate keystream shift values.
4. **Multi Wheel Rotation & Reflector Quad (Enigma I/M3/M4) (Enigma Machine (I / M3 / M4)):** Multi-rotor permutation machine with rotor wiring conjugation, odometer stepping with turnover notches, middle-rotor double stepping, and involutory reflector.
5. **Pseudo Random Stepping Rotor Quad (SIGABA / ECM) (SIGABA / ECM Mark II):** Fifteen-rotor cryptograph with 5 cipher rotors, 5 control rotors, and 5 index rotors generating pseudo-random non-linear stepping motion.
6. **Split Pin Wheel Teleprinter Quad (Lorenz SZ40/42) (Lorenz SZ40/42 Tunny):** Twelve-wheel stream cipher generating keystream from 5 Chi wheels and 5 Psi wheels with 2 Motor wheels governing irregular stepping.
7. **Stepping Switch Permutation Quad (Japanese Purple / 97-shiki) (97-shiki O-bun In-jiki (Purple)):** Multi-level telephone stepping switch cipher separating alphabet into sixes and twenties with fast, medium, and slow cascading switches.
8. **Dynamic Dual Wheel Permutation Quad (Chaocipher) (Chaocipher):** Dual dynamic alphabetic cylinders undergoing continuous mechanical permutation after each enciphered character via nadir extraction and insertion.

## Blocked by
- Ticket 11: Polyalphabetic Substitution & Stream Ciphers (`projects/matrix-sdk/tickets/11-paradigm-4-polyalphabetic`)

## Status
ready-for-agent

## Reviewing Skill
`clean-architecture` / `effect-best-practices` / `bdd-specification` / `curry-howard`

## Target File Paths (To Create / Modify)
- `src/ciphers/paradigm-5/spindle-disks-permutation/spindle-disks-permutation.types.ts`
- `src/ciphers/paradigm-5/spindle-disks-permutation/spindle-disks-permutation.test.ts`
- `src/ciphers/paradigm-5/spindle-disks-permutation/spindle-disks-permutation.ts`
- `src/ciphers/paradigm-5/spindle-disks-permutation/index.ts`
- `src/ciphers/paradigm-5/dual-clockwork-gear-hand/dual-clockwork-gear-hand.types.ts`
- `src/ciphers/paradigm-5/dual-clockwork-gear-hand/dual-clockwork-gear-hand.test.ts`
- `src/ciphers/paradigm-5/dual-clockwork-gear-hand/dual-clockwork-gear-hand.ts`
- `src/ciphers/paradigm-5/dual-clockwork-gear-hand/index.ts`
- `src/ciphers/paradigm-5/cam-lug-pin-wheel-stream/cam-lug-pin-wheel-stream.types.ts`
- `src/ciphers/paradigm-5/cam-lug-pin-wheel-stream/cam-lug-pin-wheel-stream.test.ts`
- `src/ciphers/paradigm-5/cam-lug-pin-wheel-stream/cam-lug-pin-wheel-stream.ts`
- `src/ciphers/paradigm-5/cam-lug-pin-wheel-stream/index.ts`
- `src/ciphers/paradigm-5/multi-wheel-rotation/multi-wheel-rotation.types.ts`
- `src/ciphers/paradigm-5/multi-wheel-rotation/multi-wheel-rotation.test.ts`
- `src/ciphers/paradigm-5/multi-wheel-rotation/multi-wheel-rotation.ts`
- `src/ciphers/paradigm-5/multi-wheel-rotation/index.ts`
- `src/ciphers/paradigm-5/pseudo-random-stepping-rotor/pseudo-random-stepping-rotor.types.ts`
- `src/ciphers/paradigm-5/pseudo-random-stepping-rotor/pseudo-random-stepping-rotor.test.ts`
- `src/ciphers/paradigm-5/pseudo-random-stepping-rotor/pseudo-random-stepping-rotor.ts`
- `src/ciphers/paradigm-5/pseudo-random-stepping-rotor/index.ts`
- `src/ciphers/paradigm-5/split-pin-wheel-teleprinter/split-pin-wheel-teleprinter.types.ts`
- `src/ciphers/paradigm-5/split-pin-wheel-teleprinter/split-pin-wheel-teleprinter.test.ts`
- `src/ciphers/paradigm-5/split-pin-wheel-teleprinter/split-pin-wheel-teleprinter.ts`
- `src/ciphers/paradigm-5/split-pin-wheel-teleprinter/index.ts`
- `src/ciphers/paradigm-5/stepping-switch-permutation/stepping-switch-permutation.types.ts`
- `src/ciphers/paradigm-5/stepping-switch-permutation/stepping-switch-permutation.test.ts`
- `src/ciphers/paradigm-5/stepping-switch-permutation/stepping-switch-permutation.ts`
- `src/ciphers/paradigm-5/stepping-switch-permutation/index.ts`
- `src/ciphers/paradigm-5/dynamic-dual-wheel-permutation/dynamic-dual-wheel-permutation.types.ts`
- `src/ciphers/paradigm-5/dynamic-dual-wheel-permutation/dynamic-dual-wheel-permutation.test.ts`
- `src/ciphers/paradigm-5/dynamic-dual-wheel-permutation/dynamic-dual-wheel-permutation.ts`
- `src/ciphers/paradigm-5/dynamic-dual-wheel-permutation/index.ts`

## Acceptance Criteria
- [x] `Spindle Disks Permutation Quad (Jefferson Wheel / M-94)` satisfies mathematical contract: $c_j = \pi_j((\pi_j^{-1}(p_j) + \delta) \pmod{22})$, passes 100% unit tests with zero `: any`, zero `@ts-ignore`.
- [ ] `Dual Clockwork Gear Hand Quad (Wheatstone)` satisfies mathematical contract: $\theta_{\text{inner}}(t) = \left(\theta_{\text{inner}}(t-1) + \Delta \theta_{\text{outer}} \cdot \frac{T_{\text{outer}}}{T_{\text{inner}}}\right) \pmod{T_{\text{inner}}}$, passes 100% unit tests with zero `: any`, zero `@ts-ignore`.
- [x] `Cam Lug Pin Wheel Stream Quad (M-209 / Hagelin)` satisfies mathematical contract: $c_t \equiv (s_t - p_t + 22) \pmod{22}, \quad s_t = \sum_{k=1}^B \mathbb{I}(\text{bar } k \text{ actuated at step } t)$, passes 100% unit tests with zero `: any`, zero `@ts-ignore`.
- [ ] `Multi Wheel Rotation & Reflector Quad (Enigma I/M3/M4)` satisfies mathematical contract: $E = S \circ P_1 \circ P_2 \circ P_3 \circ U \circ P_3^{-1} \circ P_2^{-1} \circ P_1^{-1} \circ S$, passes 100% unit tests with zero `: any`, zero `@ts-ignore`.
- [x] `Pseudo Random Stepping Rotor Quad (SIGABA / ECM)` satisfies mathematical contract: $\mathbf{\sigma}_{cipher}(t) = f(\mathbf{R}_{control}(t), \mathbf{R}_{index}(t))$, passes 100% unit tests with zero `: any`, zero `@ts-ignore`.
- [ ] `Split Pin Wheel Teleprinter Quad (Lorenz SZ40/42)` satisfies mathematical contract: $K_t = \mathbf{\chi}_t \oplus \mathbf{\psi}_t, \quad c_t = p_t \oplus K_t$, passes 100% unit tests with zero `: any`, zero `@ts-ignore`.
- [x] `Stepping Switch Permutation Quad (Japanese Purple / 97-shiki)` satisfies mathematical contract: $E(p) = \begin{cases} \text{Switch}_{six}(p, t) & \text{if } p \in \text{Sixes} \\ \text{Switch}_{twenty}(p, t) & \text{if } p \in \text{Twenties} \end{cases}$, passes 100% unit tests with zero `: any`, zero `@ts-ignore`.
- [x] `Dynamic Dual Wheel Permutation Quad (Chaocipher)` satisfies mathematical contract: $\pi_{R, t+1} = \text{Permute}(\pi_{R, t}, p_t), \quad \pi_{L, t+1} = \text{Permute}(\pi_{L, t}, c_t)$, passes 100% unit tests with zero `: any`, zero `@ts-ignore`.
- [ ] 100% strict TypeScript compilation proof (`bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0).
- [ ] Safe Hebrew Ring $\mathbb{Z}/22\mathbb{Z}$ modulo invariant maintained across all additive operations: `((n % 22) + 22) % 22`.
- [ ] Zero external network calls, zero browser canvas/DOM dependencies, 100% offline pure deterministic functions.

## Generated Issues (Red-Green Cycles)
- [Issue 01: Spindle Disks Permutation Quad (Jefferson Wheel / M-94)](./issues/01-spindle-disks/issue.md)
  - [TB-52: Spindle Disks Permutation Quad (Jefferson Wheel / M-94)](./issues/01-spindle-disks/tb-01-spindle-disks/plan.md)
- [Issue 02: Dual Clockwork Gear Hand Quad (Wheatstone)](./issues/02-dual-clockwork-gears/issue.md)
  - [TB-53: Dual Clockwork Gear Hand Quad (Wheatstone)](./issues/02-dual-clockwork-gears/tb-01-dual-clockwork-gears/plan.md)
- [Issue 03: Cam Lug Pin Wheel Stream Quad (M-209 / Hagelin)](./issues/03-cam-lug-pin-wheels/issue.md)
  - [TB-54: Cam Lug Pin Wheel Stream Quad (M-209 / Hagelin)](./issues/03-cam-lug-pin-wheels/tb-01-cam-lug-pin-wheels/plan.md)
- [Issue 04: Multi Wheel Rotation & Reflector Quad (Enigma I/M3/M4)](./issues/04-multi-wheel-rotation/issue.md)
  - [TB-55: Multi Wheel Rotation & Reflector Quad (Enigma I/M3/M4)](./issues/04-multi-wheel-rotation/tb-01-multi-wheel-rotation/plan.md)
- [Issue 05: Pseudo Random Stepping Rotor Quad (SIGABA / ECM)](./issues/05-pseudo-random-rotors/issue.md)
  - [TB-56: Pseudo Random Stepping Rotor Quad (SIGABA / ECM)](./issues/05-pseudo-random-rotors/tb-01-pseudo-random-rotors/plan.md)
- [Issue 06: Split Pin Wheel Teleprinter Quad (Lorenz SZ40/42)](./issues/06-split-pin-teleprinter/issue.md)
  - [TB-57: Split Pin Wheel Teleprinter Quad (Lorenz SZ40/42)](./issues/06-split-pin-teleprinter/tb-01-split-pin-teleprinter/plan.md)
- [Issue 07: Stepping Switch Permutation Quad (Japanese Purple / 97-shiki)](./issues/07-stepping-switch/issue.md)
  - [TB-58: Stepping Switch Permutation Quad (Japanese Purple / 97-shiki)](./issues/07-stepping-switch/tb-01-stepping-switch/plan.md)
- [Issue 08: Dynamic Dual Wheel Permutation Quad (Chaocipher)](./issues/08-dynamic-dual-wheels/issue.md)
  - [TB-59: Dynamic Dual Wheel Permutation Quad (Chaocipher)](./issues/08-dynamic-dual-wheels/tb-01-dynamic-dual-wheels/plan.md)
