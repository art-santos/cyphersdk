# CI Step Gates: TB-63 `Digram Matrix Columnar Transposition Quad (ADFGVX)`

- **Target Workspace:** `src/ciphers/paradigm-6/digram-matrix-columnar-transposition/`
- **Execution Mode:** In-Tree Monorepo Root
- **Governing Package:** `@geometry/matrix-sdk`

---

## 1. Mandatory Automated Step Gates

### Gate 1: Strict TypeScript Compilation
```bash
bun x tsc -p ./geometry/tsconfig.json --noEmit
```
- **Exit Code:** `0`
- **Requirement:** Clean compilation with zero errors or diagnostics.

### Gate 2: BDD Unit & Invariant Test Suite
```bash
bun test src/ciphers/paradigm-6/digram-matrix-columnar-transposition/digram-matrix-columnar-transposition.test.ts
```
- **Exit Code:** `0`
- **Requirement:** All BDD test scenarios pass 100% green.

### Gate 3: Zero-Defect Static Quality Audit
```bash
! grep -E "(: any|as any|<any>|@ts-ignore|@ts-expect-error)" src/ciphers/paradigm-6/digram-matrix-columnar-transposition/*.ts
```
- **Exit Code:** `0`
- **Requirement:** Exactly zero instances of untyped code or type suppressions.

---

## 2. CI Completion Definition of Done
```bash
bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test src/ciphers/paradigm-6/digram-matrix-columnar-transposition/digram-matrix-columnar-transposition.test.ts
```
