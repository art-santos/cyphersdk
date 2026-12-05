# Feature: Mechanical Rotor, Pin-Wheel & Stepping Machines (Paradigm 5)

## 1. Domain Specification & Overview
Implements mechanical rotor and stepping machine ciphers under the Curry-Howard Isomorphism:
1. **Spindle Disks Permutation (Jefferson Wheel / M-94)**:
   - Physical rim permutation disks mounted along a central spindle axle.
   - Rotational row offset $\delta$:
     $$c_j = \pi_k((\pi_k^{-1}(p_j) + \delta) \pmod m)$$
2. **Cam Lug Pin-Wheel Stream (Hagelin M-209 / C-38)**:
   - Bank of rotating pin wheels with coprime periods.
   - Movable lug bars actuating on active pins to generate keystream $s_t$.
   - Reciprocal Beaufort modular subtraction:
     $$c_t \equiv (s_t - p_t + m) \pmod m$$
3. **Multi-Wheel Rotation & Reflector (Enigma I / M3 / M4)**:
   - Polyalphabetic electromechanical stepping with middle-rotor double-stepping anomaly.
   - Involutory reflector $U$ and reciprocal plugboard $S$:
     $$E_t = S \circ P_1(t) \circ \dots \circ P_K(t) \circ U \circ P_K^{-1}(t) \circ \dots \circ P_1^{-1}(t) \circ S$$

## 2. Invariants & Rules
- **Quotient Ring $\mathbb{Z}/22\mathbb{Z}$**: Euclidean safe modulo reduction:
  $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
- **Involutory Decryption**:
  - Beaufort and Enigma encryption functions are self-inverting with identical initial state.
- **Zero Suppression / Zero Any**: 100% strict TypeScript types and zero type assertions.
