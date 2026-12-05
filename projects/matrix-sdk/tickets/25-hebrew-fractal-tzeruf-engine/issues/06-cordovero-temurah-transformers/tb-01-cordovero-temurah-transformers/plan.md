# Stage Execution Plan: TB-143 Cordovero Temurah Phase-Shift Transformers Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/ciphers/fractal-tzeruf/cordovero-temurah-transformers/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams
Implement `cordoveroTemurahTransformers` under `geometry/src/ciphers/fractal-tzeruf/cordovero-temurah-transformers/`.
In the `@geometry/matrix-sdk` architecture, this component operates at Step 38f of the 50-step deciphering lifecycle, performing systematic Temurah substitution transformations across character vectors.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. `geometry/RULES.md` (Atbash and Ring $\mathbb{Z}/22\mathbb{Z}$ rules).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/ciphers/fractal-tzeruf/cordovero-temurah-transformers/cordovero-temurah-transformers.test.ts`
- **Action Requirements:**
  Author 8 BDD scenarios:
  1. Albam transforms index 0 (`א`) to 11 (`ל`).
  2. Albam transforms index 11 (`ל`) to 0 (`א`).
  3. Albam satisfies general formula $T(c) = (c + 11) \pmod{22}$.
  4. Atbash transforms 0 (`א`) to 21 (`ת`).
  5. Atbash satisfies $T(c) = 21 - c$.
  6. Reciprocal involution invariant holds: $T(T(v)) === v$ for Albam and Atbash.
  7. Atbah transforms unit complements summing to 10.
  8. Output records are deeply frozen with `toString()` and `toJSON()`.
- **Verification:** Execute `bun test geometry/src/ciphers/fractal-tzeruf/cordovero-temurah-transformers/cordovero-temurah-transformers.test.ts`. Assert code `1` (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/ciphers/fractal-tzeruf/cordovero-temurah-transformers/cordovero-temurah-transformers.types.ts`
  - `geometry/src/ciphers/fractal-tzeruf/cordovero-temurah-transformers/cordovero-temurah-transformers.ts`
  - `geometry/src/ciphers/fractal-tzeruf/cordovero-temurah-transformers/index.ts`
- **Action Requirements:**
  1. Define `TemurahType`, `TemurahResult`.
  2. Implement skeleton function with throwing stubs and complete TSDoc.
  3. Verify `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0 (FROZEN).

---

### Task 3: Implement Pure Functional Logic (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/ciphers/fractal-tzeruf/cordovero-temurah-transformers/cordovero-temurah-transformers.ts`
- **Action Requirements:**
  1. Ingest frozen signatures and implement the Albam, Atbah, and Atbash lookup tables.
  2. Drive all Phase 1 BDD tests to 100% GREEN.

---

### Task 4: Verification Gate & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. `bun test geometry/src/ciphers/fractal-tzeruf/cordovero-temurah-transformers/cordovero-temurah-transformers.test.ts` (100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (0 errors).
  3. Static audit: Zero `: any`, `as any`, `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/ciphers/fractal-tzeruf/cordovero-temurah-transformers/cordovero-temurah-transformers.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** All 8 BDD test scenarios pass green.
