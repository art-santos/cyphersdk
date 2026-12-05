# CI Step Gates: TB-134 Strict Hebrew Differential Cryptanalysis Quad

- **Target Workspace**: `@geometry/matrix-sdk` (`src/ciphers/differential/hebrew-differential-key/`)
- **Execution Mode**: In-Tree Workspace Root
- **Governing Package**: `@geometry/matrix-sdk`

---

## 1. Mandatory Automated Step Gates

### Gate 1: Strict TypeScript Compilation
```bash
bun x tsc -p ./geometry/tsconfig.json --noEmit
```
- **Exit Code**: `0`
- **Requirement**: Clean compilation with zero errors or diagnostics.

### Gate 2: BDD Unit & Invariant Test Suite
```bash
bun test src/ciphers/differential/hebrew-differential-key/hebrew-differential-key.test.ts
```
- **Exit Code**: `0`
- **Requirement**: All 7 BDD test scenarios pass 100% green.

### Gate 3: Zero-Defect Static Quality Audit
```bash
! grep -E "(: any|as any|<any>|@ts-ignore|@ts-expect-error)" src/ciphers/differential/hebrew-differential-key/*.ts
```
- **Exit Code**: `0`
- **Requirement**: Exactly zero instances of untyped code or type suppressions.

---

## 2. CI Completion Definition of Done
```bash
bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test src/ciphers/differential/hebrew-differential-key/hebrew-differential-key.test.ts
```
