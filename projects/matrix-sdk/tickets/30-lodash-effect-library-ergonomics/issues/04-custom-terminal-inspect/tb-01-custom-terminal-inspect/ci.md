# Automated CI Step Gates: TB-189 Custom Terminal Pretty-Printing ([util.inspect.custom]) Across Entities

## 1. Deterministic Step Gates
- Gate 1: TypeScript compilation (`bun x tsc -p ./geometry/tsconfig.json --noEmit`).
- Gate 2: Test runner (`bun test src/shared/inspect.spec.ts`).
- Gate 3: Zero-defect audit (0 instances of `: any`, `@ts-ignore`).

---

## 2. CI Completion Definition of Done
```bash
bun test src/shared/inspect.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit
```
