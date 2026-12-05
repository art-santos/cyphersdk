# Automated CI Step Gates: TB-177 2D Ray Tracing & Geometric Optics Migration (ray-tracing-2d)

## 1. Deterministic Step Gates
- Gate 1: TypeScript compilation (`bun x tsc -p ./geometry/tsconfig.json --noEmit`).
- Gate 2: Test runner (`bun test src/features/ray-tracing-2d/ray-tracing.spec.ts`).
- Gate 3: Zero-defect audit (0 instances of `: any`, `@ts-ignore`).

---

## 2. CI Completion Definition of Done
```bash
bun test src/features/ray-tracing-2d/ray-tracing.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit
```
