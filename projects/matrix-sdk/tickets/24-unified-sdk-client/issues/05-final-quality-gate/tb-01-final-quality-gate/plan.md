# Stage Execution Plan: TB-137 Final Quality Gate & Zero-Defect Audit

- **Parent Cycle Issue**: `../issue.md`
- **Target Workspace**: `@geometry/matrix-sdk` (`ci/`)
- **Target Package**: `@geometry/matrix-sdk`
- **Assigned Skill Triad**: `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the automated `QualityGate` gatekeeper script and component quad inside `ci/`. This component enforces zero-defect quality across the entire codebase by running strict TypeScript typechecking, scanning for forbidden type suppressions (`: any`, `@ts-ignore`), executing the test suite, and formatting structured CI audit reports.

Boundaries:
- Static regex and file scanning across `src/` and `test/`.
- Spawns and monitors `tsc --noEmit` and `bun test` subprocesses.
- Deterministic non-zero exit codes upon any violation.
- Fulfills the SDK Documentation Law with complete audit protocols and runnable `@example` blocks.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery context with contracts and DevEx specs).
2. `ci/quality-gate.types.ts` (Frozen types).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent**: Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill**: `/bdd-specification`
- **Target File**: `ci/quality-gate.test.ts`
- **Action Requirements**:
  Author an adversarial, outside-in test suite asserting gatekeeper behaviors across 7 distinct BDD scenarios:
  1. **Clean Codebase Audit Passing Scenario**:
     - Given a mock directory containing clean TypeScript files with zero `: any` and zero suppressions.
     - When calling `auditStaticQuality(cleanDir)`.
     - Then `anyCount === 0`, `suppressionCount === 0`, and `violations.length === 0`.
  2. **Untyped `: any` Detection Scenario**:
     - Given a mock file containing `const x: any = 1;`.
     - When running static audit.
     - Then `anyCount === 1` and `violations` contains file and line details.
  3. **Type Suppression Comment Detection Scenario**:
     - Given a mock file containing `// @ts-ignore` or `// @ts-expect-error`.
     - When running static audit.
     - Then `suppressionCount === 1` and the violation is recorded.
  4. **TypeScript Typecheck Gate Execution Scenario**:
     - Given `runQualityGate({ strictTypeCheck: true, runTests: false })`.
     - When executed against a compiling project.
     - Then `report.steps` includes "TypeScript Typecheck" with status `"PASSED"`.
  5. **Deterministic Failure Exit Code Scenario**:
     - Given detected violations.
     - When `haltOnViolation: true`.
     - Then the runner fails the gate step and returns overall status `"FAILED"`.
  6. **Complete Monorepo Test Runner Gate Scenario**:
     - Given `runQualityGate({ runTests: true })`.
     - When all tests pass.
     - Then "Test Suite Runner" step status is `"PASSED"`.
  7. **DevEx Inspection Methods Scenario**:
     - Given `QualityGateReport`.
     - When calling `.toString()` and `.toJSON()`.
     - Then clean ASCII formatted reports and structured JSON snapshots are produced.
- **Verification**: Execute `bun test ci/quality-gate.test.ts`. Assert runner fails with exit code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent**: Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill**: `/curry-howard`
- **Target Files**:
  - `ci/quality-gate.types.ts`
  - `ci/quality-gate.ts`
  - `ci/index.ts`
- **Action Requirements**:
  1. **Types (`ci/quality-gate.types.ts`)**:
     - Define `GateStepStatus`, `StepResult`, `QualityGateReport`, `QualityGateOptions`, `StaticAuditResult`, and function types.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation Law (`ci/quality-gate.ts`)**:
     - Scaffold stubbed `runQualityGate` and `auditStaticQuality` functions.
     - Decorate all functions with exhaustive TSDoc comments explaining audit algorithms, gate criteria, and runnable `@example` blocks.
     - Stub with throwing typed errors.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` detailing regex file scanning and process spawning.
  3. **Barrel Export (`ci/index.ts`)**:
     - Re-export functions and types.
  4. **Compile-Time Proof Gate**:
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent**: Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill**: `/implement`
- **Target File**: `ci/quality-gate.ts`
- **Action Requirements**:
  1. Ingest frozen signatures and implement quality gate logic:
     - Recursive file traversal finding all `.ts` files.
     - Line-by-line regex scanning for `(: any|as any|<any>|@ts-ignore|@ts-expect-error|eslint-disable)`.
     - Child process execution for `tsc --noEmit` and `bun test`.
     - Summary aggregation into frozen `QualityGateReport`.
     - Terminal ASCII reporting format with ANSI colors.
  2. Strict preservation of frozen signatures established by Curry-Howard architect.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent**: Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills**: `/diagnosing-bugs`
- **Action Requirements**:
  1. `bun test ci/quality-gate.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test ci/quality-gate.test.ts`
- **Expected Exit Code**: `0`
- **Output Assertion**: Clean typecheck and all 7 BDD test scenarios pass green.
