# Polygraphic Substitution Ciphers (Paradigm 3)

> **Domain:** Polygraphic & Linear Matrix Block Ciphers  
> **Lifecycle:** Step 33 (Polygraphic / Block Substitution)  
> **Standard:** Curry-Howard TyDD Specification  

---

## 1. Domain Vocabulary & Mathematical Axioms

Polygraphic ciphers operate on groups of symbols (typically digrams or vectors) simultaneously to defeat single-letter frequency analysis:

1. **Digram Rectangle Substitution (Playfair 5x5):**
   - Characters arranged in a 5x5 key matrix (I/J merged).
   - Digrams $(p_1, p_2)$ mapped via geometric rules:
     - Same row: shift columns right.
     - Same column: shift rows down.
     - Opposite corners of rectangle: swap column indices.
2. **Dual Grid Digram Substitution (Two-Square Cipher):**
   - Two 5x5 grids $G_1, G_2$.
   - $p_1 \in G_1$ at $(r_1, c_1)$ and $p_2 \in G_2$ at $(r_2, c_2)$.
   - Different rows ($r_1 \ne r_2$): $c_1' = G_1(r_1, c_2)$ and $c_2' = G_2(r_2, c_1)$.
   - Same row ($r_1 = r_2$): identity invariant $c_1' = p_1, c_2' = p_2$.
   - Involution property: self-inverting.
3. **Modular Matrix Multiplication Block Cipher (Hill Cipher):**
   - For block $\mathbf{p} \in (\mathbb{Z}/m\mathbb{Z})^k$ and invertible key matrix $K \in (\mathbb{Z}/m\mathbb{Z})^{k \times k}$:
     $$\mathbf{c} \equiv (\mathbf{p} \cdot K) \pmod m$$
   - Invertibility condition: $\gcd(\det(K), m) = 1$.
   - Decryption: $\mathbf{p} \equiv (\mathbf{c} \cdot K^{-1}) \pmod m$.

---

## 2. Invariant Laws & Boundary Conditions

- **Determinant Invariance:** Key matrix determinant must be non-zero and coprime with the modulus.
- **Quotient Ring $\mathbb{Z}/22\mathbb{Z}$ & $\mathbb{Z}/26\mathbb{Z}$:** Preserves Euclidean residue properties.
- **Bijective Decryption:** All polygraphic transformations invert to the exact original input.
