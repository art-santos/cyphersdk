# CI Step Gates: TB-03 Clean Monorepo Test Baseline

- **Target Workspace:** Monorepo Test Suite (`geometry/**/*.test.ts`)
- **Execution Mode:** In-Tree Monorepo Root
- **Governing Package:** `@geometry/matrix-sdk`

---

## 1. Mandatory Automated Step Gates

### Gate 1: Strict TypeScript Compilation
```bash
bun x tsc -p ./geometry/tsconfig.json --noEmit
```
- **Exit Code:** `0`
- **Requirement:** Clean compilation with zero diagnostic errors.

### Gate 2: Core Baseline Test Suite Execution
```bash
bun test geometry/calculator.test.ts
```
- **Exit Code:** `0`
- **Requirement:** Baseline test passes with 0 failures and 0 errors.

### Gate 3: Warning Output Audit
```bash
! bun test geometry/calculator.test.ts 2>&1 | grep -i "THREE_CJS_DEPRECATED"
```
- **Exit Code:** `0`
- **Requirement:** Zero Three.js deprecation or async module warnings.

---

## 2. CI Completion Definition of Done
```bash
bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/calculator.test.ts
```
