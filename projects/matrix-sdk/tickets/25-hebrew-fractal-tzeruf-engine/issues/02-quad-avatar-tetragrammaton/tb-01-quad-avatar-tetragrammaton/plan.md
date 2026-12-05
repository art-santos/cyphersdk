# Stage Execution Plan: TB-139 Quad-Avatar Tetragrammaton Generator Quad

- **Parent Cycle Issue:** `../issue.md`
- **Target Workspace:** `geometry/src/ciphers/fractal-tzeruf/quad-avatar-tetragrammaton/`
- **Target Package:** `@geometry/matrix-sdk`
- **Assigned Skill Triad:** `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams
Implement `quadAvatarTetragrammaton` under `geometry/src/ciphers/fractal-tzeruf/quad-avatar-tetragrammaton/`.
In the `@geometry/matrix-sdk` architecture, this component operates at Step 38b of the 50-step deciphering lifecycle, generating the 4 canonical Lurianic expansion vectors of $\text{יהוה}$ (AV 72, SAG 63, MAH 45, BAN 52).

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs).
2. `geometry/RULES.md` (Ring $\mathbb{Z}/22\mathbb{Z}$ rules).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent:** Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill:** `/bdd-specification`
- **Target File:** `geometry/src/ciphers/fractal-tzeruf/quad-avatar-tetragrammaton/quad-avatar-tetragrammaton.test.ts`
- **Action Requirements:**
  Author 8 BDD scenarios:
  1. Generate "AV" $\to$ Gematria strictly 72.
  2. Generate "SAG" $\to$ Gematria strictly 63.
  3. Generate "MAH" $\to$ Gematria strictly 45.
  4. Generate "BAN" $\to$ Gematria strictly 52.
  5. Letter vectors correspond to canonical spellings in Ring $\mathbb{Z}/22\mathbb{Z}$.
  6. Invalid avatar mode throws `DomainError`.
  7. Returned records and arrays are deeply frozen.
  8. DevEx inspection methods `toString()` and `toJSON()`.
- **Verification:** Execute `bun test geometry/src/ciphers/fractal-tzeruf/quad-avatar-tetragrammaton/quad-avatar-tetragrammaton.test.ts`. Assert code `1` (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent:** Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill:** `/curry-howard`
- **Target Files:**
  - `geometry/src/ciphers/fractal-tzeruf/quad-avatar-tetragrammaton/quad-avatar-tetragrammaton.types.ts`
  - `geometry/src/ciphers/fractal-tzeruf/quad-avatar-tetragrammaton/quad-avatar-tetragrammaton.ts`
  - `geometry/src/ciphers/fractal-tzeruf/quad-avatar-tetragrammaton/index.ts`
- **Action Requirements:**
  1. Define `TetragrammatonAvatarType = "AV" | "SAG" | "MAH" | "BAN"`, `AvatarRecord`.
  2. Skeleton with throwing stubs and complete TSDoc with `@example`.
  3. Verify `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0 (FROZEN).

---

### Task 3: Implement Pure Functional Logic (Phase 3 GREEN)
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill:** `/implement`
- **Target File:** `geometry/src/ciphers/fractal-tzeruf/quad-avatar-tetragrammaton/quad-avatar-tetragrammaton.ts`
- **Action Requirements:**
  1. Ingest frozen signatures and implement the 4 avatar spelling tables and gematria calculators.
  2. Drive all Phase 1 BDD tests to 100% GREEN.

---

### Task 4: Verification Gate & Quality Audit
- **Assigned Subagent:** Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills:** `/diagnosing-bugs`
- **Action Requirements:**
  1. `bun test geometry/src/ciphers/fractal-tzeruf/quad-avatar-tetragrammaton/quad-avatar-tetragrammaton.test.ts` (100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (0 errors).
  3. Static audit: Zero `: any`, `as any`, `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command:** `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/ciphers/fractal-tzeruf/quad-avatar-tetragrammaton/quad-avatar-tetragrammaton.test.ts`
- **Expected Exit Code:** `0`
- **Output Assertion:** All 8 BDD test scenarios pass green.
