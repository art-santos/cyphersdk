# Automated CI Step Gates: TB-170 Square Radial Wheel Cipher Renderer (22 sectors around 5x8 perimeter)

## 1. Deterministic Step Gates
- Gate 1: TypeScript compilation (`bun x tsc -p ./geometry/tsconfig.json --noEmit`).
- Gate 2: Test runner (`bun test src/features/visualizers/wheel-cylinder/square-radial-wheel.spec.ts`).
- Gate 3: Zero-defect audit (0 instances of `: any`, `@ts-ignore`).

---

## 2. CI Completion Definition of Done
```bash
bun test src/features/visualizers/wheel-cylinder/square-radial-wheel.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit
```
