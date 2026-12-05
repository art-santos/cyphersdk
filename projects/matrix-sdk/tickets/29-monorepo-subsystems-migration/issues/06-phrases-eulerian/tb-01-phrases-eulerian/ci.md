# Automated CI Step Gates: TB-181 Phrases & Continuous Eulerian Circuit Graph Migration

## 1. Deterministic Step Gates
- Gate 1: TypeScript compilation (`bun x tsc -p ./geometry/tsconfig.json --noEmit`).
- Gate 2: Test runner (`bun test src/features/phrases-eulerian/phrases.spec.ts`).
- Gate 3: Zero-defect audit (0 instances of `: any`, `@ts-ignore`).

---

## 2. CI Completion Definition of Done
```bash
bun test src/features/phrases-eulerian/phrases.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit
```
