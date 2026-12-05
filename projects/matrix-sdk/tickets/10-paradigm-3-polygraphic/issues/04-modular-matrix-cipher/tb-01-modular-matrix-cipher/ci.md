# CI Step Gates: TB-43 Modular Matrix Multiplication Block Cipher Quad (Hill Cipher)

- **Target Workspace:** `geometry/src/ciphers/paradigm-3/modular-matrix-multiplication/`
- **Execution Mode:** In-Tree Workspace Root
- **Governing Package:** `@geometry/matrix-sdk`

---

## 1. Mandatory Automated Step Gates

### Gate 1: Strict TypeScript Compilation
```bash
bun x tsc -p ./geometry/tsconfig.json --noEmit
```
- **Exit Code:** `0`
- **Diagnostic Requirement:** Clean zero-output compilation with zero type errors.

### Gate 2: BDD Unit & Invariant Test Suite
```bash
bun test geometry/src/ciphers/paradigm-3/modular-matrix-multiplication/modular-matrix-multiplication.test.ts
```
- **Exit Code:** `0`
- **Requirement:** All 8 BDD test scenarios pass 100% green.

### Gate 3: Zero-Defect Static Quality Audit
```bash
! grep -E "(: any|as any|<any>|@ts-ignore|@ts-expect-error)" geometry/src/ciphers/paradigm-3/modular-matrix-multiplication/*.ts
```
- **Exit Code:** `0`
- **Requirement:** Exactly zero instances of untyped code or type suppressions.

---

## 2. CI Completion Definition of Done
```bash
bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/ciphers/paradigm-3/modular-matrix-multiplication/modular-matrix-multiplication.test.ts
```
