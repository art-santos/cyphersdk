# Monoalphabetic Ciphers (Paradigm 1)

> **Domain:** Historical Cryptography & Classical Hebrew Temurah  
> **Lifecycle:** Steps 31–34 (Monoalphabetic Substitution)  
> **Standard:** Curry-Howard TyDD Specification  

---

## 1. Domain Vocabulary & Mathematical Axioms

Monoalphabetic ciphers perform deterministic 1-to-1 symbol substitutions over the alphabet residue ring $\mathbb{Z}/m\mathbb{Z}$.
For Classical Hebrew, $m = 22$ (22 consonants א through ת):

1. **Single Step Shift (Caesar / Avgad):**
   $$c_j \equiv (p_j + k) \pmod m$$
2. **Reciprocal Affine Reflection (Atbash / אתב״ש):**
   $$c_j \equiv (m - 1 - p_j) \pmod m$$
   An involution: $f(f(x)) = x$.
3. **Bipartite Block Shift (Albam / אלב״ם):**
   $$c_j \equiv (p_j + m/2) \pmod m$$
   An involution when $m$ is even ($m = 22 \implies m/2 = 11$).
4. **Complementary Tens Equivalence (Atbah / אטב״ח):**
   Talmudic temurah pairing units to 10 ($x + y = 10$), tens to 100 ($x + y = 100$), and hundreds to 500 ($x + y = 500$), with invariant fixed points ה (4) and נ (13).
5. **General Modular Affine Mapping:**
   $$c_j \equiv (a \cdot p_j + b) \pmod m, \quad \gcd(a, m) = 1$$
   Decryption requires the modular multiplicative inverse $a^{-1} \pmod m$.

---

## 2. Invariant Laws & Boundary Conditions

- **Quotient Ring $\mathbb{Z}/22\mathbb{Z}$:** All residues must strictly satisfy Euclidean modular reduction:
  $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
- **Sofit Invariance:** Final Hebrew forms (ך, ם, ן, ף, ץ) normalize to base consonants (כ, מ, נ, פ, צ).
- **Invertibility Guarantee:** Every cipher maintains a bijective inverse over the residue domain.
- **Zero-Side-Effects:** Pure functional transformations only.
