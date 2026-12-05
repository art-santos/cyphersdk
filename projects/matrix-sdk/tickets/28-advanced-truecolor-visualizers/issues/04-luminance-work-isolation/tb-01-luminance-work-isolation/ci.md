# Automated CI Step Gates: TB-169 Luminance-Driven Work Isolation (100% Active Spotlight vs 30% Dimmed Slate)

## 1. Deterministic Step Gates
- Gate 1: TypeScript compilation (`bun x tsc -p ./geometry/tsconfig.json --noEmit`).
- Gate 2: Test runner (`bun test src/features/visualizers/render-work-isolation.spec.ts`).
- Gate 3: Zero-defect audit (0 instances of `: any`, `@ts-ignore`).

---

## 2. CI Completion Definition of Done
```bash
bun test src/features/visualizers/render-work-isolation.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit
```
