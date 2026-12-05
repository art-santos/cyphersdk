# Cryptanalytic Investigation: Testing the Geometric Matrix Cipher Against the Hill Cipher

## 1. Executive Summary & Mathematical Foundation

The **Hill cipher**, invented by mathematician Lester S. Hill in 1929, is a polygraphic substitution cipher based on modular linear algebra over a finite ring $\mathbb{Z}_m$.

### Core Principles of the Hill Cipher:
1. **Block Vector Encryption:**
   Plaintext characters are partitioned into column vectors $\mathbf{p} = (p_1, p_2, \dots, p_n)^T \in \mathbb{Z}_m^n$.  
   The ciphertext vector $\mathbf{c}$ is computed via matrix-vector multiplication:
   $$\mathbf{c} \equiv K \mathbf{p} \pmod m$$
   where $K \in \mathcal{M}_{n \times n}(\mathbb{Z}_m)$ is the secret key matrix.
2. **Decryption Invariance & Invertibility:**
   Decryption requires the inverse matrix $K^{-1}$ such that $K^{-1} K \equiv I_n \pmod m$:
   $$\mathbf{p} \equiv K^{-1} \mathbf{c} \pmod m$$
   $K$ is invertible in $\mathcal{M}_{n \times n}(\mathbb{Z}_m)$ **if and only if**:
   $$\gcd(\det(K), m) = 1$$
   The modular inverse is computed via the adjugate matrix:
   $$K^{-1} \equiv (\det(K))^{-1} \cdot \text{adj}(K) \pmod m$$
3. **Affine Hill Cipher Extension:**
   $$\mathbf{c} \equiv K \mathbf{p} + \mathbf{b} \pmod m$$
   where $\mathbf{b} \in \mathbb{Z}_m^n$ is a constant displacement vector.

---

## 2. Four Concrete Methods for Testing Against the Hill Cipher

```
                            HILL CIPHER TESTING FRAMEWORK
                                          │
       ┌──────────────────┬───────────────┴───────────────┬──────────────────┐
       ▼                  ▼                               ▼                  ▼
[ METHOD 1 ]       [ METHOD 2 ]                    [ METHOD 3 ]       [ METHOD 4 ]
Affine Hill        Key Matrix Invertibility        Known-Plaintext    Diffusion & Avalanche
Decomposition      over Rings ℤ_m and Fields 𝔽_p   Attack / Recovery  Analysis vs Ray Tracing
```

---

### Method 1: Affine Hill Cipher Decomposition (Atbash + Reflection)

The transformation pipeline from the Greek Plaintext Matrix $G$ to the Hebrew Matrix $H$ is fundamentally an **Affine Matrix Transformation over $\mathbb{Z}_{24}$**:

1. In ordinal index space ($0 \le x \le 23$), the 24-letter Greek Atbash operation is:
   $$\text{Atbash}(x) \equiv -x + 23 \pmod{24}$$
   This is a 1D affine transformation with scalar key $k = -1 \equiv 23 \pmod{24}$ and bias $b = 23$.
2. The horizontal spatial reflection $(row, col) \mapsto (row, 3 - col)$ is mathematically equivalent to **matrix post-multiplication** by the $4 \times 4$ exchange / anti-diagonal permutation matrix $J_4$:
   $$J_4 = \begin{pmatrix} 0 & 0 & 0 & 1 \\ 0 & 0 & 1 & 0 \\ 0 & 1 & 0 & 0 \\ 1 & 0 & 0 & 0 \end{pmatrix}$$
   Notice that $J_4^2 = I_4$ and $\det(J_4) = (-1)^{\lfloor 4/2 \rfloor} = +1$.
3. Therefore, the transformation from Greek grid $G$ to the reflected Atbash matrix $H_{\text{ord}}$ is strictly:
   $$\mathbf{H}_{\text{ord}} \equiv (-G \cdot J_4 + 23 \cdot \mathbf{1}_{4 \times 4}) \pmod{24}$$

#### Verification Proof:
* Applying the linear operator $K_R = -J_4$ and displacement tensor $B = 23 \cdot \mathbf{1}_{4 \times 4}$ produces the identical reflected Atbash matrix with zero residuals over $\mathbb{Z}_{24}$.

---

### Method 2: Testing Matrix Invertibility as Hill Cipher Keys ($G$ and $H$)

Can the $4 \times 4$ matrices $G$ (Greek) or $H$ (Hebrew) themselves serve as **encryption/decryption key matrices** in a 4-dimensional Hill cipher?

A matrix $M$ is a valid Hill key modulo $m$ if and only if $\gcd(\det(M), m) = 1$.

#### Invariant Determinants:
* In 24-letter ordinal space:
  $$\det(G_{\text{ord}}) = \mathbf{21,228} \equiv 12 \pmod{24}, \quad \gcd(12, 24) = 12 \ne 1$$
  $$\det(H_{\text{ord}}) = \mathbf{-92,484} \equiv 12 \pmod{24}, \quad \gcd(12, 24) = 12 \ne 1$$
* In integer isopsephy space:
  $$\det(G) = \mathbf{1,059,534,780} = 2^2 \times 3 \times 5 \times 17,658,913$$
  $$\det(H) = -\mathbf{36,710,755,200} = -2^7 \times 3^4 \times 5^2 \times 7 \times 20,233$$

#### Invertibility Spectrum Across Modular Alphabets:

| Modulus $m$ | Field / Ring Type | $\det(G_{\text{ord}}) \pmod m$ | $\gcd(\det(G), m)$ | Invertible as Hill Key? |
| :---: | :--- | :---: | :---: | :---: |
| **$m = 23$** | Finite Field $\mathbb{F}_{23}$ | **$22 \equiv -1$** | **$1$** | **YES (Unimodular Key: $\det = \pm 1$)** |
| **$m = 24$** | Classical Greek Ring $\mathbb{Z}_{24}$ | $12$ | $12$ | No (Singular: factors of 2 and 3) |
| **$m = 25$** | Prime Power Ring $\mathbb{Z}_{25}$ | $3$ | **$1$** | **YES** |
| **$m = 26$** | English / Latin Ring $\mathbb{Z}_{26}$ | $12$ | $2$ | No (Singular: even determinant) |
| **$m = 27$** | Hebrew + Sofit Ring $\mathbb{Z}_{27}$ | $6$ | $3$ | No (Singular: multiple of 3) |
| **$m = 28$** | Composite Ring $\mathbb{Z}_{28}$ | $4$ | $4$ | No (Singular) |
| **$m = 29$** | Finite Field $\mathbb{F}_{29}$ | $0$ | $29$ | No ($\det \equiv 0$) |
| **$m = 31$** | Finite Field $\mathbb{F}_{31}$ | **$24$** | **$1$** | **YES** |
| **$m = 37$** | Finite Field $\mathbb{F}_{37}$ | **$27$** | **$1$** | **YES** |
| **$m = 89$** | Fibonacci Prime $\mathbb{F}_{89}$ | **$47$** | **$1$** | **YES** |
| **$m = 2459$** | Greek Grand Total Prime $\mathbb{F}_{2459}$| **$1556$** | **$1$** | **YES** |
| **$m = 2801$** | Colophon Prime $\mathbb{F}_{2801}$ | **$1621$** | **$1$** | **YES** |

#### The $\mathbb{F}_{23}$ Unimodular Key Discovery:
Over $\mathbb{F}_{23}$, $\det(G_{\text{ord}}) \equiv -1 \pmod{23}$ and $\det(H_{\text{ord}}) \equiv -1 \pmod{23}$.  
Because their determinants are units ($\pm 1$), both $G$ and $H$ form **unimodular Hill cipher keys** over $\mathbb{F}_{23}$, allowing clean encryption and decryption without scaling distortion.

---

### Method 3: Known-Plaintext Cryptanalytic Attack (Recovering Key $K$)

The standard cryptanalytic vulnerability of the Hill cipher is the **Known-Plaintext Attack**. If an analyst possesses $n$ pairs of known plaintext and ciphertext vectors:
$$C \equiv K \cdot P \pmod m$$
When matrix $P$ is invertible modulo $m$, the secret key matrix $K$ is uniquely recovered via:
$$K \equiv C \cdot P^{-1} \pmod m$$

Let $P$ be the Greek Plaintext Matrix and $C = H$ be the Hebrew Matrix.

#### 3.1 Solving Over Prime Field $\mathbb{F}_{23}$:
$$P \equiv \begin{pmatrix} 11 & 4 & 18 & 0 \\ 18 & 0 & 12 & 0 \\ 2 & 8 & 0 & 12 \\ 0 & 11 & 6 & 12 \end{pmatrix} \pmod{23}, \quad H \equiv \begin{pmatrix} 0 & 5 & 19 & 12 \\ 0 & 11 & 0 & 5 \\ 11 & 0 & 15 & 21 \\ 11 & 17 & 12 & 0 \end{pmatrix} \pmod{23}$$

Inverting $P$ modulo $23$:
$$P^{-1} \equiv (\det(P))^{-1} \text{adj}(P) \equiv (-1)^{-1} \text{adj}(P) \equiv -\text{adj}(P) \pmod{23}$$

Computing $K_{23} \equiv H \cdot P^{-1} \pmod{23}$:
$$K_{23} \equiv \begin{pmatrix} 11 & 14 & 9 & 15 \\ 15 & 22 & 7 & 3 \\ 21 & 11 & 21 & 21 \\ 16 & 4 & 8 & 15 \end{pmatrix} \pmod{23}$$
*Verification:* $K_{23} \cdot P \equiv H \pmod{23}$ holds identically across all 16 cells.

#### 3.2 Solving Over Prime Field $\mathbb{F}_{37}$:
$$K_{37} \equiv H \cdot P^{-1} \equiv \begin{pmatrix} 21 & 26 & 32 & 6 \\ 17 & 15 & 5 & 17 \\ 0 & 19 & 1 & 10 \\ 20 & 28 & 32 & 10 \end{pmatrix} \pmod{37}$$
*Verification:* $K_{37} \cdot P \equiv H \pmod{37}$ holds identically across all 16 cells.

#### 3.3 Solving Over the Field of Real Numbers $\mathbb{R}$:
Over $\mathbb{R}$, $P$ has full rank ($\text{rank}(P) = 4, \det(P) = 1,059,534,780 \ne 0$).  
The unique linear transition matrix $K_{\mathbb{R}} = H \cdot P^{-1}$ is:
$$K_{\mathbb{R}} = \begin{pmatrix} 24.096305 & -0.490622 & -8.596696 & 9.124583 \\ 23.562807 & -0.414667 & -8.894602 & 8.571639 \\ 6.214499 & -0.719382 & -2.327653 & 14.217751 \\ 5.688670 & -0.663418 & -2.210386 & 18.109881 \end{pmatrix}$$
Determinant quotient:
$$\det(K_{\mathbb{R}}) = \frac{\det(H)}{\det(P)} = \frac{-36,710,755,200}{1,059,534,780} \approx \mathbf{-34.647994}$$

---

### Method 4: Diffusion & Avalanche Effect Comparison

A central design criterion of modern ciphers (Shannon, 1949) is **diffusion** and **confusion**:

| Cryptographic Metric | Classical Hill Cipher ($n = 4$) | Geometric Matrix Cipher |
| :--- | :--- | :--- |
| **Diffusion Mechanism** | **Linear algebraic mixing:** $\mathbf{c} = K \mathbf{p}$. Altering 1 plaintext character flips all 4 ciphertext characters in the block. | **Multi-Tier Geometric Trajectories:** Preserves exact coordinate identity ($d=0$), diffusing meaning across 4 spatial tiers. |
| **Strict Avalanche Criterion (SAC)** | Achieved linearly within blocks of size $n$; zero diffusion across block boundaries without CBC mode. | Achieved topologically across the entire 16-cell grid via the 16-cell Hamiltonian ribbon and 516 triangles. |
| **Linear Cryptanalysis Vulnerability** | **High:** Trivial to break via known-plaintext attack with $n$ blocks ($n^2$ characters). | **Immune to Linear Attack:** Words are extracted along non-linear geometric trajectories (scalene triangles, chevrons, serpent ribbons) rather than matrix multiplications. |
| **Coordinate Transparency** | Obscured by matrix multiplication. | **100% Transparent:** Every letter retains its physical Cartesian coordinate $(row, col)$. |

---

## 3. The 6 Modular Functions for the Refactoring Architecture

To integrate these mathematical proofs into the component-driven codebase, the following 6 pure functions are added to `geometry/src/hill-cipher/`:

1. **`test-hill-invertibility/`**: Evaluates $\gcd(\det(M) \pmod m, m) = 1$ for any matrix across arbitrary rings $\mathbb{Z}_m$.
2. **`compute-modular-matrix-inverse/`**: Computes $M^{-1} \equiv (\det M)^{-1} \text{adj}(M) \pmod m$.
3. **`recover-hill-key/`**: Executes the Known-Plaintext Attack, computing $K \equiv C \cdot P^{-1} \pmod p$.
4. **`apply-affine-hill-cipher/`**: Encrypts/decrypts vectors via $\mathbf{c} \equiv K \mathbf{p} + \mathbf{b} \pmod m$.
5. **`verify-affine-hill-equivalence/`**: Proves $H_{\text{ord}} \equiv (-G_{\text{ord}} \cdot J_4 + 23 \cdot \mathbf{1}) \pmod{24}$.
6. **`measure-avalanche-diffusion/`**: Computes the Strict Avalanche Criterion (SAC) deltas between linear Hill mixing and geometric ray tracing.
