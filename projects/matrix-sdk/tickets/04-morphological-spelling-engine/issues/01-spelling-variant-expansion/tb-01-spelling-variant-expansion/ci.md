# CI Step Gates: TB-12 Spelling Variant Expansion Quad

- **Target Workspace:** `geometry/src/linguistics/spelling-variant-expansion/`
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

### Gate 2: BDD Unit & Invariant Test Suite
```bash
bun test geometry/src/linguistics/spelling-variant-expansion/spelling-variant-expansion.test.ts
```
- **Exit Code:** `0`
- **Requirement:** All 6 BDD scenarios pass 100% green.

### Gate 3: Zero-Defect Static Quality Audit
```bash
! grep -E "(: any|as any|<any>|@ts-ignore|@ts-expect-error)" geometry/src/linguistics/spelling-variant-expansion/*.ts
```
- **Exit Code:** `0`
- **Requirement:** Exactly zero instances of untyped code or type suppressions.

---

## 2. CI Completion Definition of Done
```bash
bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/linguistics/spelling-variant-expansion/spelling-variant-expansion.test.ts
```
