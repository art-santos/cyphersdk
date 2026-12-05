# Automated CI Step Gates: TB-162 Removal of Biblical-Only Filter Restrictions across Lexicon Services

## 1. Deterministic Step Gates
- Gate 1: TypeScript compilation (`bun x tsc -p ./geometry/tsconfig.json --noEmit`).
- Gate 2: Test runner (`bun test src/features/linguistic-morphology/morphology.spec.ts`).
- Gate 3: Zero-defect audit (0 instances of `: any`, `@ts-ignore`).

---

## 2. CI Completion Definition of Done
```bash
bun test src/features/linguistic-morphology/morphology.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit
```
