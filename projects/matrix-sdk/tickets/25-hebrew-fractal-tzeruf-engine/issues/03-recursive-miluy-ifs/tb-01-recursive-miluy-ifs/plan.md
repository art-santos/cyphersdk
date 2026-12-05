# Stage Execution Plan: TB-140 Recursive Miluy d'Miluy IFS Engine Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/ciphers/fractal-tzeruf/recursive-miluy-ifs/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams
Implement `recursiveMiluyIfs` under `geometry/src/ciphers/fractal-tzeruf/recursive-miluy-ifs/`.
In the `@geometry/matrix-sdk` architecture, this component operates at Step 38c of the 50-step deciphering lifecycle, evaluating recursive Iterated Function System letter expansions to arbitrary depth $k$.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. `geometry/src/ciphers/fractal-tzeruf/canonical-miluy-triad/canonical-miluy-triad.types.ts` (Triad expander).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/ciphers/fractal-tzeruf/recursive-miluy-ifs/recursive-miluy-ifs.test.ts`
- **Action Requirements:**
  Author 8 BDD scenarios:
  1. Depth 0 returns identical original vector.
  2. Depth 1 expands 1 letter into 3 letters ($3^1$).
  3. Depth 2 expands 1 letter into 9 letters ($3^2$).
  4. Depth 3 expands 1 letter into 27 letters ($3^3$).
  5. Multi-letter input string `"אב"` at depth 1 yields 6 letters ($2 \times 3$).
  6. Negative depth or depth $> 4$ throws `DomainError`.
  7. Tree structure records parent-child node lineages.
  8. DevEx inspection formatters `toString()` and `toJSON()`.
- **Verification:** Execute `bun test geometry/src/ciphers/fractal-tzeruf/recursive-miluy-ifs/recursive-miluy-ifs.test.ts`. Assert code `1` (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/ciphers/fractal-tzeruf/recursive-miluy-ifs/recursive-miluy-ifs.types.ts`
  - `geometry/src/ciphers/fractal-tzeruf/recursive-miluy-ifs/recursive-miluy-ifs.ts`
  - `geometry/src/ciphers/fractal-tzeruf/recursive-miluy-ifs/index.ts`
- **Action Requirements:**
  1. Define `RecursiveMiluyNode`, `RecursiveMiluyResult`, `RecursiveMiluyOptions`.
  2. Implement function skeleton with throwing stubs and complete TSDoc.
  3. Verify `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0 (FROZEN).

---

### Task 3: Implement Pure Functional Logic (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/ciphers/fractal-tzeruf/recursive-miluy-ifs/recursive-miluy-ifs.ts`
- **Action Requirements:**
  1. Ingest frozen signatures and implement the depth-first recursive expansion using `expandLetterToTriad`.
  2. Drive all Phase 1 BDD tests to 100% GREEN.

---

### Task 4: Verification Gate & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. `bun test geometry/src/ciphers/fractal-tzeruf/recursive-miluy-ifs/recursive-miluy-ifs.test.ts` (100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (0 errors).
  3. Static audit: Zero `: any`, `as any`, `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/ciphers/fractal-tzeruf/recursive-miluy-ifs/recursive-miluy-ifs.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** All 8 BDD test scenarios pass green.
