# Phrases & Continuous Eulerian Circuit Graph Migration

> **Curry-Howard Role:** Informal Domain Specification  
> **Package:** `@geometry/matrix-sdk` / `geometry`  
> **Lifecycle Position:** Steps 7–8 (Continuous Phrasal Trajectories)  
> **Invariants:** Ring $\mathbb{Z}/22\mathbb{Z}$ Euclidean reduction, 100% offline determinism, zero barrel files.

---

## 1. Domain Overview & Vocabulary

The Phrases & Continuous Eulerian Circuit subsystem models unbroken, physically contiguous phrasal trajectories across the $4 \times 4$ Hebrew Atbash matrix $\mathcal{M}_{4 \times 4}$.

### Core Vocabulary
- **Eulerian Closed-Loop Circuit:** A directed graph traversing 10 Hebrew word nodes across 14 cell transitions, originating and terminating strictly at coordinate $(0, 3)$ holding letter `נ`.
- **Chebyshev Distance ($L_\infty$ Metric):** The discrete chessboard metric governing spatial adjacency between cell coordinates $c_1, c_2 \in \mathbb{Z}^2$:
  $$d_\infty(c_1, c_2) = \max(|r_1 - r_2|, |c_1 - c_2|)$$
- **King-Contiguity:** Two cells are physically contiguous if and only if $d_\infty(c_1, c_2) \le 1$ (orthogonal or diagonal neighbors). Handoffs are classified as `EXACT` ($d = 0$) or `ADJACENT` ($d = 1$).
- **Hamiltonian Serpent Ribbon:** An unbroken single-line serpentine traversal of all 16 cells (or 8 cells for central core) leaving zero orphan cells behind.
- **Canonical 46 Chained Phrases:** An exhaustive catalog of 46 distinct 2-word biblical phrases formed by physical cell coordinate links on $\mathcal{M}_{4 \times 4}$.

---

## 2. Mathematical Invariants & Ring $\mathbb{Z}/22\mathbb{Z}$

All modular calculations strictly satisfy safe Euclidean reduction:
$$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$

| Invariant | Value | Formula / Factors | Residue $\pmod{22}$ |
| :--- | :--- | :--- | :--- |
| **Eulerian Circuit Sum** | $4144$ | $16 \times 7 \times 37$ | $4144 \equiv 8 \pmod{22}$ |
| **Fibonacci 19** | $4181$ | $113 \times 37$ | $4181 \equiv 1 \pmod{22}$ |
| **Fibonacci Delta** | $37$ | $F_{19} - 4144 = 37$ | $37 \equiv 15 \pmod{22}$ |
| **Grand Total Sum** | $3916$ | $44 \times F_{11} = T_{88}$ | $3916 \equiv 0 \pmod{22}$ |
| **Corner Diagonal Coupling** | $1690$ | $M_{0,0} + M_{0,3} + M_{3,0} + M_{3,3}$ | $1690 \equiv 18 \pmod{22}$ |
| **Main Diagonal Trace** | $1720$ | $\text{Tr}(M)$ | $1720 \equiv 4 \pmod{22}$ |
| **Anti-Diagonal Trace** | $92$ | $\text{AntiTr}(M)$ (`נאם`) | $92 \equiv 4 \pmod{22}$ |

---

## 3. The 10-Node Master Eulerian Circuit

```text
(0,3) נ ──[Anti-Diagonal]──► (3,0) מ ──[Row 3]──► (3,2) נ
   ▲                                                 │
   │ [Triangle]                                      ▼ [Adjacent d=1]
 (1,1) מ ◄──[Chevron]── (2,1) א ◄──[Serpent]── (0,2) ת ◄──[Scalene]── (2,2) פ
   │                                                 ▲
   └──► (0,2) ת ──[Apex Loop]──► (1,1) מ ───────────┘
```

1. **נְאֻם** ($92$): $(0,3) \to (1,2) \to (2,1) \to (3,0)$ (Anti-diagonal)
2. **מָרָן** ($290$): $(3,0) \to (3,1) \to (3,2)$ (Row 3 straight)
3. **פָּתַר** ($680$): $(2,2) \to (0,2) \to (3,1)$ (Scalene triangle)
4. **רֶמֶז** ($248$): $(3,1) \to (2,1) \to (1,1) \to (0,1)$ (Col 1 straight)
5. **רָפָא** ($281$): $(3,1) \to (1,2) \to (2,2)$ (Knight's leap triangle)
6. **תִּרְפָּא** ($681$): $(0,2) \to (3,1) \to (2,2) \to (2,1)$ (Serpent base ribbon)
7. **נָתַן** ($500$): $(0,3) \to (0,2) \to (3,2)$ (Keystone triangle)
8. **מַתָּת** ($840$): $(1,1) \to (0,2) \to (0,2)$ (Upper apex loop)
9. **בֶּאֱמֶת** ($441$): $(2,1) \to (0,2) \to (1,1)$ (Chevron triangle)
10. **אָמֵן** ($91$): $(1,1) \to (1,2) \to (0,3)$ (Triangle to corner)

Total Gematria Sum: $\mathbf{4144}$  
Status: $100\%$ Closed Loop (origin $(0,3) \to$ terminal $(0,3)$).

---

## 4. The 4 Continuous Hamiltonian Serpent Sentences

1. **Reverse Row Serpent (`reverseRow`, 16 cells):**
   - Letters: `מרנףםפאמףמאזנתזף`
   - Hebrew: `מָרָן מֵאָז בְּפֻם נָתַז [דָּם]`
2. **Reverse Column Serpent (`reverseCol`, 16 cells):**
   - Letters: `נזםףנפאתזמארממףף`
   - Hebrew: `נֶזֶם פְּאַת זָמָר מַמְרֵא`
3. **Forward Column Serpent (`forwardCol`, 16 cells):**
   - Letters: `ףףממראמזתאפנףםזנ`
   - Hebrew: `מַמְרֵא רֶמֶז נֹפֶת זְמָן`
4. **Central Core Snake Ribbon (`centralCore`, 8 cells):**
   - Letters: `זמארנפאת`
   - Hebrew: `זָמָר אֹרֶן פְּאַת`

---

## 5. The Curry-Howard File Roles

| File | Proof Role | Description |
| :--- | :--- | :--- |
| `phrases.models.ts` | **The Axioms** | Pure TypeScript interfaces (`MatrixCoordinate`, `EulerianCircuitNode`, `HamiltonianSentence`). Zero runtime dependencies. |
| `phrases.schema.ts` | **The I/O Propositions** | Effect Schemas for boundary validation. Exports inferred types. |
| `phrases.service.ts` | **The Constructive Proof** | Deterministic algorithms satisfying tests and types. Rich TSDoc comments and DevEx inspection class. |
| `phrases.spec.ts` | **The Empirical Proofs** | 10 BDD test scenarios verifying mathematical invariants, circuit closure, and contiguity bounds. |

---

## 6. Developer Experience (DevEx) & Inspection

```typescript
import { createPhrasesEulerianSystem } from "./phrases.service.ts";

const system = createPhrasesEulerianSystem();
console.log(system.toString());
// PhrasesEulerianSystem(nodes=10, gematria=4144, closed=true, canonical46=46)

console.log(system.toJSON());
// { circuit: { ... }, hamiltonian: { ... }, canonical46Count: 46, ... }

console.log(system.toDebugTable());
// +----------------------------------------------------------------+
// |         PHRASES & CONTINUOUS EULERIAN CIRCUIT SUBSYSTEM         |
// +------------------------------------+---------------------------+
// | PROPERTY                           | VALUE                     |
// +------------------------------------+---------------------------+
// | EULERIAN_TOTAL_GEMATRIA            | 4144                      |
// | EULERIAN_NODE_COUNT                | 10                        |
// | EULERIAN_CLOSED_LOOP               | true                      |
// ...
```
