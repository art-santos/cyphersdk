# Issue 03: [Ticket 24] Red-Green Cycle: Build Packaging & Tsup Declaration Dual Output

## Parent
- Ticket: `../../ticket.md`
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-135)
- Task Reference: `GEOMETRIC_MATRIX_SDK_TRACKER.md` (Task 24.3)

---

## 1. Problem & Context (Why This Matters)
Modern JavaScript and TypeScript ecosystems are divided between legacy CommonJS (`require()`) and modern ECMAScript Modules (`import`). A cryptographic SDK that only supports ESM breaks legacy backend services, while one that only supports CJS breaks modern bundlers, Vite setups, and Bun environments.

Without a properly configured dual-build packaging setup:
- **Module Format Incompatibilities**: Node.js throws `ERR_REQUIRE_ESM` or bundlers fail to resolve imports.
- **Missing TypeScript Definitions**: Consuming projects lose autocomplete, type inference, and inline TSDoc annotations.
- **Leaked Native Drivers**: Bundling native SQLite drivers like `@libsql/client` inside bundle files corrupts native binaries.

The `@geometry/matrix-sdk` requires a robust `tsup` configuration emitting dual ESM/CJS outputs, `.d.ts` declaration maps, and modern conditional export maps in `package.json`.

---

## 2. Outcome & User Value (Survives-Without-You)
A complete packaging configuration in `tsup.config.ts` and `package.json` verified by an automated test suite at `test/build/packaging.test.ts`.

It delivers:
1. **Dual ESM/CJS Output**: Generates both `.js` and `.cjs` bundles for all public entrypoints.
2. **TypeScript `.d.ts` Maps**: Emits declaration files ensuring full autocomplete in IDEs.
3. **Multi-Entry Architecture**: Distinct sub-path entrypoints for `.`, `./recipes`, and `./visualization`.
4. **Externalized Native Drivers**: Safely marks `@libsql/client` and `effect` as external.
5. **Rigorous Documentation**: Header TSDoc on configuration files satisfying the SDK Documentation Law with runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `test/build/packaging.test.ts` asserting 6 BDD scenarios: `package.json` conditional exports, `tsup.config.ts` entrypoints, external dependency exclusion, emitted file structure, `.d.ts` generation, and syntax validity.
   - Verifies tests fail predictably (RED) with exit code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Authors `tsup.config.ts` declaring typed build options with header TSDoc comments.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Updates `package.json` with conditional export maps and build scripts.
   - Configures `tsup.config.ts` with entrypoints and formats.
   - Drives all Phase 1 BDD tests to 100% GREEN without altering frozen signatures.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun x tsc`, `bun test`, and zero-defect static checks.
   - Verifies completion command passes cleanly.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] `tsup.config.ts` defines entries for `index`, `recipes`, and `visualization`.
- [ ] Builds both `esm` and `cjs` formats with `dts: true` and `sourcemap: true`.
- [ ] `@libsql/client` and `effect` marked as external dependencies.
- [ ] `package.json` contains complete conditional `exports` map for `.`, `./recipes`, and `./visualization`.
- [ ] Every configuration file contains comprehensive TSDoc comments adhering to the SDK Documentation Law.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test test/build/packaging.test.ts` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: `tb-01-build-packaging`
*Path: `issues/03-build-packaging/tb-01-build-packaging/`*
- **Tri-Artifact Suite**:
  - `plan.md`: Stage execution plan specifying tasks, subagents, and verification commands.
  - `context.md`: Pre-compiled zero-discovery context with complete types and SDK architecture.
  - `ci.md`: Deterministic automated step gates.
