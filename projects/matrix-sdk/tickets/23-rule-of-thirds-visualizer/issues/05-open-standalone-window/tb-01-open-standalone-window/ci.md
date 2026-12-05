# CI Step Gates: TB-131 Standalone Desktop Window Launcher Quad

- **Target Workspace**: `@geometry/matrix-sdk` (`src/visualization/open-standalone-window/`)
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
bun test src/visualization/open-standalone-window/open-standalone-window.test.ts
```
- **Exit Code**: `0`
- **Requirement**: All 7 BDD test scenarios pass 100% green.

### Gate 3: Zero-Defect Static Quality Audit
```bash
! grep -E "(: any|as any|<any>|@ts-ignore|@ts-expect-error)" src/visualization/open-standalone-window/*.ts
```
- **Exit Code**: `0`
- **Requirement**: Exactly zero instances of untyped code or type suppressions.

---

## 2. CI Completion Definition of Done
```bash
bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test src/visualization/open-standalone-window/open-standalone-window.test.ts
```
