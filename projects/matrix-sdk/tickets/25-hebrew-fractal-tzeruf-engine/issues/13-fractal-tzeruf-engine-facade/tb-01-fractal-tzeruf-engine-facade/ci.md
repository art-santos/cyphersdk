# CI Step Gates: TB-150 Hebrew Fractal Tzeruf Engine Facade Quad

- **Target Workspace:** `geometry/src/ciphers/fractal-tzeruf/fractal-tzeruf-engine-facade/`
- **Execution Mode:** In-Tree Workspace Root
- **Governing Package:** `@geometry/matrix-sdk`

---

## 1. Mandatory Automated Step Gates

### Gate 1: Strict TypeScript Compilation
```bash
bun x tsc -p ./geometry/tsconfig.json --noEmit
```
- **Exit Code:** `0`
- **Requirement:** Clean compilation with zero errors.

### Gate 2: BDD Unit & Invariant Test Suite
```bash
bun test geometry/src/ciphers/fractal-tzeruf/fractal-tzeruf-engine-facade/fractal-tzeruf-engine-facade.test.ts
```
- **Exit Code:** `0`
- **Requirement:** All 8 BDD test scenarios pass 100% green.

### Gate 3: Zero-Defect Static Quality Audit
```bash
! grep -E "(: any|as any|<any>|@ts-ignore|@ts-expect-error)" geometry/src/ciphers/fractal-tzeruf/fractal-tzeruf-engine-facade/*.ts
```
- **Exit Code:** `0`
- **Requirement:** Zero type suppressions or untyped symbols.

---

## 2. CI Completion Definition of Done
```bash
bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/ciphers/fractal-tzeruf/fractal-tzeruf-engine-facade/fractal-tzeruf-engine-facade.test.ts
```
