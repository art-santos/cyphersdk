# Automated CI Step Gates: TB-183 Magic Square Multiplication & D4 Symmetries Migration

## 1. Deterministic Step Gates
- Gate 1: TypeScript compilation (`bun x tsc -p ./geometry/tsconfig.json --noEmit`).
- Gate 2: Test runner (`bun test src/features/magic-squares/d4-symmetries.spec.ts`).
- Gate 3: Zero-defect audit (0 instances of `: any`, `@ts-ignore`).

---

## 2. CI Completion Definition of Done
```bash
bun test src/features/magic-squares/d4-symmetries.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit
```
