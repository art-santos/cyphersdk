# Automated CI Step Gates: TB-160 Jastrow Part 2 Ingestion & Second-Half Alphabet Population (Nun to Tav)

## 1. Deterministic Step Gates
- Gate 1: TypeScript compilation (`bun x tsc -p ./geometry/tsconfig.json --noEmit`).
- Gate 2: Test runner (`bun test geometry/scripts/jastrow-ingestion.spec.ts`).
- Gate 3: Zero-defect audit (0 instances of `: any`, `@ts-ignore`).

---

## 2. CI Completion Definition of Done
```bash
bun test geometry/scripts/jastrow-ingestion.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit
```
