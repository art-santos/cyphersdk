# CI Step Gates: TB-02 Prune Frontend Dependencies

- **Target Workspace:** Monorepo Root (`package.json`, `bun.lock`)
- **Execution Mode:** In-Tree Monorepo Root
- **Governing Package:** `@geometry/matrix-sdk`

---

## 1. Mandatory Automated Step Gates

### Gate 1: Strict TypeScript Compilation
```bash
bun x tsc -p ./geometry/tsconfig.json --noEmit
```
- **Exit Code:** `0`
- **Requirement:** Clean compilation across the repository.

### Gate 2: Headless Baseline Test Execution
```bash
bun test geometry/calculator.test.ts
```
- **Exit Code:** `0`
- **Requirement:** Core unit test suite runs completely green.

### Gate 3: Manifest Pruning & Required Dependency Audit
```bash
! grep -E '"(three|troika-three-text|gsap|xstate)"' package.json && grep -q '"@libsql/client"' package.json && grep -q '"ml-matrix"' package.json && grep -q '"mathjs"' package.json
```
- **Exit Code:** `0`
- **Requirement:** Obsolete frontend dependencies are purged and core computational libraries are present.

---

## 2. CI Completion Definition of Done
```bash
bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/calculator.test.ts
```
