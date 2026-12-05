# Stage Execution Plan: TB-138 Canonical Miluy Triad Expander Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/ciphers/fractal-tzeruf/canonical-miluy-triad/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams
Implement the `canonicalMiluyTriadExpander` component quad under `geometry/src/ciphers/fractal-tzeruf/canonical-miluy-triad/`.
In the `@geometry/matrix-sdk` architecture, this component operates at Step 38a of the 50-step deciphering lifecycle, mapping any Hebrew letter in Ring $\mathbb{Z}/22\mathbb{Z}$ to its canonical 3-letter spelled triad $[t_0, t_1, t_2]$.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. `geometry/RULES.md` (Ring $\mathbb{Z}/22\mathbb{Z}$ conventions).
3. `geometry/src/domain/errors/index.ts` (Domain error hierarchy).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/ciphers/fractal-tzeruf/canonical-miluy-triad/canonical-miluy-triad.test.ts`
- **Action Requirements:**
  Author 8 BDD scenarios:
  1. Expand 0 (`א`) $\to$ `[0, 11, 16]` (`אלף`).
  2. Expand 1 (`ב`) $\to$ `[1, 9, 21]` (`בית`).
  3. Expand all 22 letters producing exactly 3-element tuples.
  4. String glyph input (`"א"`) equivalent to ordinal `0`.
  5. Safe negative modulo normalization: `-1` normalizes to `21` (`ת` $\to$ `[21, 9, 5]`).
  6. Out-of-alphabet characters throw domain error.
  7. Deep immutability and `Object.isFrozen` on returned tuples.
  8. DevEx formatters `toString()` and `toJSON()`.
- **Verification:** Execute `bun test geometry/src/ciphers/fractal-tzeruf/canonical-miluy-triad/canonical-miluy-triad.test.ts`. Assert code `1` (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/ciphers/fractal-tzeruf/canonical-miluy-triad/canonical-miluy-triad.types.ts`
  - `geometry/src/ciphers/fractal-tzeruf/canonical-miluy-triad/canonical-miluy-triad.ts`
  - `geometry/src/ciphers/fractal-tzeruf/canonical-miluy-triad/index.ts`
- **Action Requirements:**
  1. Define `MiluyTriadTuple`, `MiluyTriadRecord`, `ExpandMiluyTriadOptions`.
  2. Implement skeleton functions with throwing stubs and complete TSDoc with `@example`.
  3. Re-export cleanly in `index.ts`.
  4. Verify: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0 (FROZEN SIGNATURES).

---

### Task 3: Implement Pure Functional Logic (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/ciphers/fractal-tzeruf/canonical-miluy-triad/canonical-miluy-triad.ts`
- **Action Requirements:**
  1. Ingest frozen signatures and implement the canonical 22-letter triad mapping table.
  2. Enforce `((n % 22) + 22) % 22` ring arithmetic.
  3. Freeze all return values via `Object.freeze()`.
  4. Drive tests in `canonical-miluy-triad.test.ts` to 100% GREEN.

---

### Task 4: Verification Gate & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. `bun test geometry/src/ciphers/fractal-tzeruf/canonical-miluy-triad/canonical-miluy-triad.test.ts` (100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (0 errors).
  3. Static audit: Zero `: any`, `as any`, `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/ciphers/fractal-tzeruf/canonical-miluy-triad/canonical-miluy-triad.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** All 8 BDD test scenarios pass green.
