# Polyalphabetic Substitution & Stream Ciphers (Paradigm 4)

> **Domain:** Polyalphabetic Ciphers & Stream Shift Primitives  
> **Lifecycle:** Step 34 (Polyalphabetic / Stream Substitution)  
> **Standard:** Curry-Howard TyDD Specification  

---

## 1. Domain Vocabulary & Mathematical Axioms

Polyalphabetic ciphers defeat frequency analysis by employing multiple substitution alphabets cyclically or progressively:

1. **Periodic Key Shift (Vigenère Cipher):**
   $$c_j \equiv (p_j + k_{j \bmod L}) \pmod m$$
2. **Progressive Index Shift (Trithemius Tabula Recta):**
   $$c_j \equiv (p_j + j + k_0) \pmod m$$
3. **Involutory Key Subtraction (Beaufort Cipher):**
   $$c_j \equiv (k_{j \bmod L} - p_j) \pmod m$$
   Self-inverting involution: $f(f(x)) = x$.
4. **Modular One-Time Pad (Vernam / OTP):**
   $$c_j \equiv (p_j + K_j) \pmod m$$
   Theoretically unbreakable under uniform random key condition.

---

## 2. Invariant Laws & Boundary Conditions

- **Quotient Ring $\mathbb{Z}/22\mathbb{Z}$:** Modular addition and subtraction follow safe Euclidean reduction.
- **Key Dimension Guarantee:** For OTP, $|K| \ge |P|$ is strictly enforced with `RangeError`.
- **Involution Consistency:** Beaufort cipher decryption is identical to its encryption algorithm.
