# Stage Execution Plan: TB-141 Dual-Word Cross-Tensor Generator Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/ciphers/fractal-tzeruf/dual-word-cross-tensor/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams
Implement `dualWordCrossTensor` under `geometry/src/ciphers/fractal-tzeruf/dual-word-cross-tensor/`.
In the `@geometry/matrix-sdk` architecture, this component operates at Step 38d of the 50-step deciphering lifecycle, combining two character vectors into a 2D cross-tensor matrix in Ring $\mathbb{Z}/22\mathbb{Z}$.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. `geometry/RULES.md` (Ring $\mathbb{Z}/22\mathbb{Z}$ rules).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/ciphers/fractal-tzeruf/dual-word-cross-tensor/dual-word-cross-tensor.test.ts`
- **Action Requirements:**
  Author 8 BDD scenarios:
  1. Two 3-letter words produce a $3 \times 3$ matrix.
  2. Two 9-letter words produce a $9 \times 9$ matrix.
  3. Operator `"add"` computes $(a_i + b_j) \pmod{22}$.
  4. Operator `"subtract"` computes $(a_i - b_j) \pmod{22}$ without negative outputs.
  5. Operator `"multiply"` computes $(a_i \cdot b_j) \pmod{22}$.
  6. Equal inputs $W_1 = W_2$ with `"add"` yield symmetric matrix ($M = M^T$).
  7. Empty inputs throw `DomainError`.
  8. Returned matrix and rows are deeply frozen via `Object.isFrozen`.
- **Verification:** Execute `bun test geometry/src/ciphers/fractal-tzeruf/dual-word-cross-tensor/dual-word-cross-tensor.test.ts`. Assert code `1` (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/ciphers/fractal-tzeruf/dual-word-cross-tensor/dual-word-cross-tensor.types.ts`
  - `geometry/src/ciphers/fractal-tzeruf/dual-word-cross-tensor/dual-word-cross-tensor.ts`
  - `geometry/src/ciphers/fractal-tzeruf/dual-word-cross-tensor/index.ts`
- **Action Requirements:**
  1. Define `DualWordMatrixOptions`, `DualWordMatrixResult`, `MatrixOperator = "add" | "subtract" | "multiply"`.
  2. Implement function skeleton with throwing stubs and complete TSDoc.
  3. Verify `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0 (FROZEN).

---

### Task 3: Implement Pure Functional Logic (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/ciphers/fractal-tzeruf/dual-word-cross-tensor/dual-word-cross-tensor.ts`
- **Action Requirements:**
  1. Ingest frozen signatures and implement the tensor outer-product logic.
  2. Normalize all cells via `((n % 22) + 22) % 22`.
  3. Drive all Phase 1 BDD tests to 100% GREEN.

---

### Task 4: Verification Gate & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. `bun test geometry/src/ciphers/fractal-tzeruf/dual-word-cross-tensor/dual-word-cross-tensor.test.ts` (100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (0 errors).
  3. Static audit: Zero `: any`, `as any`, `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/ciphers/fractal-tzeruf/dual-word-cross-tensor/dual-word-cross-tensor.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** All 8 BDD test scenarios pass green.
