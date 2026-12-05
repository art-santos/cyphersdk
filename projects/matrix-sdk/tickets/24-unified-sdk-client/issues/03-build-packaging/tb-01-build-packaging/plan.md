# Stage Execution Plan: TB-135 Build Packaging & Tsup Declaration Dual Output

- **Parent Cycle Issue**: `../issue.md`
- **Target Workspace**: `@geometry/matrix-sdk` (`.`)
- **Target Package**: `@geometry/matrix-sdk`
- **Assigned Skill Triad**: `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Configure and verify dual ESM/CJS build packaging and TypeScript `.d.ts` declaration maps using `tsup` across three primary entrypoints (`index`, `recipes`, `visualization`), and validate conditional exports in `package.json`.

Boundaries:
- Multi-entry bundler configuration (`tsup.config.ts`).
- Standard `package.json` package manifest exports mapping.
- Automated packaging verification test suite under `test/build/packaging.test.ts`.
- Fulfills the SDK Documentation Law with complete packaging and export commentary and runnable `@example` blocks.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery context with contracts and DevEx specs).
2. `package.json` (Package manifest).
3. `tsup.config.ts` (Target bundler configuration).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent**: Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill**: `/bdd-specification`
- **Target File**: `test/build/packaging.test.ts`
- **Action Requirements**:
  Author an adversarial, outside-in test suite asserting packaging correctness across 6 distinct BDD scenarios:
  1. **Package.json Conditional Exports Map Scenario**:
     - Given `package.json`.
     - When inspecting `.exports` field.
     - Then keys `"."`, `"./recipes"`, and `"./visualization"` are defined with `types`, `import`, and `require` fields pointing to `dist/`.
  2. **Tsup Entry Points Configuration Scenario**:
     - Given `tsup.config.ts`.
     - When inspecting entry configurations.
     - Then entries for `index`, `recipes`, and `visualization` are configured with `format: ["esm", "cjs"]`.
  3. **External Dependencies Exclusion Scenario**:
     - Given `tsup.config.ts`.
     - When verifying externalized modules.
     - Then native drivers `@libsql/client` and runtime `effect` are listed in `external`.
  4. **Emitted File Structure Scenario**:
     - Given a simulation or dry run of the build.
     - When checking dist artifact paths.
     - Then `dist/index.js`, `dist/index.cjs`, `dist/index.d.ts`, etc., are declared.
  5. **TypeScript Declaration Emit Scenario**:
     - Given `tsup.config.ts`.
     - When inspecting options.
     - Then `dts: true` and `sourcemap: true` are enabled.
  6. **ESM and CJS Syntax Validity Scenario**:
     - Given exported artifacts.
     - When asserting module formats.
     - Then ESM files use `export` syntax and CJS files use `module.exports` syntax.
- **Verification**: Execute `bun test test/build/packaging.test.ts`. Assert runner fails with exit code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent**: Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill**: `/curry-howard`
- **Target Files**:
  - `tsup.config.ts`
- **Action Requirements**:
  1. **Configuration Skeleton & Documentation Law (`tsup.config.ts`)**:
     - Declare explicit `tsup` configuration with header TSDoc documentation detailing build outputs and IDE type hint support.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` detailing dual ESM/CJS build matrices and declaration map generation.
     - Cleanly type `defineConfig` call with zero `: any`, zero `@ts-ignore`.
  2. **Compile-Time Proof Gate**:
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent**: Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill**: `/implement`
- **Target Files**:
  - `tsup.config.ts`
  - `package.json`
- **Action Requirements**:
  1. Ingest frozen signatures and finalize packaging:
     - Populate `tsup.config.ts` with entry points, formats, dts generation, and external packages.
     - Update `package.json` with conditional exports map and build scripts (`"build": "tsup"`).
  2. Strict preservation of frozen signatures established by Curry-Howard architect.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent**: Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills**: `/diagnosing-bugs`
- **Action Requirements**:
  1. `bun test test/build/packaging.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test test/build/packaging.test.ts`
- **Expected Exit Code**: `0`
- **Output Assertion**: Clean typecheck and all 6 BDD test scenarios pass green.
