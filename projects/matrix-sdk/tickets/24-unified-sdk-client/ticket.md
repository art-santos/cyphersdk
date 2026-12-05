# Ticket 24: Unified SDK Client (cyphersdk), Packaging & Vitest Verification Suite

## Parent
- Epic: `@geometry/matrix-sdk` Cryptographic Matrix SDK
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (Ticket 24)
- Tracker Reference: `GEOMETRIC_MATRIX_SDK_TRACKER.md` (Phase 24: Tasks 24.1–24.5)

## What to build
The unified developer-facing master SDK client (`CipherSDK`), global singleton `cyphersdk`, dual ESM/CJS build packaging via `tsup`, differential cryptanalysis engine, and end-to-end verification suite for `@geometry/matrix-sdk`.

This ticket synthesizes the entire codebase into a polished, production-grade embedded SDK:
1. **Master CipherSDK Class & Singleton**: The central entry point exposing all 60 operational ciphers, magic square CSP solvers, statistical profiling, negative elimination sieve, positive pattern engine, recipe execution, and branching history management.
2. **Strict Hebrew Differential Cryptanalysis Quad**: Implements differential key vector extraction $\mathbf{k} = ((\mathbf{w} - \mathbf{p}) \pmod{22} + 22) \pmod{22}$ for automated crib dragging.
3. **Build Packaging & Tsup Declaration Dual Output**: Configures `tsup.config.ts` and `package.json` for dual ESM/CommonJS distribution with complete TypeScript `.d.ts` declaration maps.
4. **Exhaustive Public Seam End-to-End Suite**: Comprehensive integration tests under `test/e2e/` verifying all 60 historical ciphers under their descriptive operational names across all 8 paradigms.
5. **Final Quality Gate & Zero-Defect Audit**: Automated CI gatekeeper script (`ci/quality-gate.ts`) enforcing zero `: any`, zero `@ts-ignore`, clean typecheck, and 100% green test execution.

## Blocked by
- Ticket 23: Rule-of-Thirds Fractal Pixel Viewer & Standalone Desktop Window Launcher

## Status
ready-for-agent

## Reviewing Skill
- `clean-architecture`
- `bdd-specification`
- `effect-best-practices`

## Target File Paths (To Create / Modify)
- `src/sdk.ts`
- `src/index.ts`
- `src/sdk.test.ts`
- `src/ciphers/differential/hebrew-differential-key/hebrew-differential-key.types.ts`
- `src/ciphers/differential/hebrew-differential-key/hebrew-differential-key.test.ts`
- `src/ciphers/differential/hebrew-differential-key/hebrew-differential-key.ts`
- `src/ciphers/differential/hebrew-differential-key/index.ts`
- `tsup.config.ts`
- `package.json`
- `test/e2e/ciphers-60-paradigms.test.ts`
- `test/e2e/lifecycle-50-steps.test.ts`
- `test/e2e/advanced-systems.test.ts`
- `ci/quality-gate.ts`

## Acceptance Criteria
- [x] `CipherSDK` exposes all 60 historical cipher operations under descriptive operational names.
- [x] `cyphersdk` exported as convenient pre-instantiated singleton.
- [x] Differential cryptanalysis correctly computes cyclic differences in Ring $\mathbb{Z}/22\mathbb{Z}$.
- [x] `tsup` generates dual ESM/CJS bundles with `.d.ts` declaration maps.
- [x] E2E integration test suite validates all 60 ciphers, 50 lifecycle steps, and 5 advanced subsystems.
- [x] Final quality gate script verifies 0 TypeScript errors, zero `: any`, zero `@ts-ignore`, and 100% test pass.

## Generated Issues (Red-Green Cycles)
- [Issue 01: Master CipherSDK Class & cyphersdk Singleton](./issues/01-master-ciphersdk-class/issue.md)
  - [TB-133: Master CipherSDK Class & cyphersdk Singleton](./issues/01-master-ciphersdk-class/tb-01-master-ciphersdk-class/plan.md)
- [Issue 02: Strict Hebrew Differential Cryptanalysis Quad](./issues/02-differential-cryptanalysis/issue.md)
  - [TB-134: Strict Hebrew Differential Cryptanalysis Quad](./issues/02-differential-cryptanalysis/tb-01-differential-cryptanalysis/plan.md)
- [Issue 03: Build Packaging & Tsup Declaration Dual Output](./issues/03-build-packaging/issue.md)
  - [TB-135: Build Packaging & Tsup Declaration Dual Output](./issues/03-build-packaging/tb-01-build-packaging/plan.md)
- [Issue 04: Exhaustive Public Seam End-to-End Suite](./issues/04-exhaustive-public-seams/issue.md)
  - [TB-136: Exhaustive Public Seam End-to-End Suite](./issues/04-exhaustive-public-seams/tb-01-exhaustive-public-seams/plan.md)
- [Issue 05: Final Quality Gate & Zero-Defect Audit](./issues/05-final-quality-gate/issue.md)
  - [TB-137: Final Quality Gate & Zero-Defect Audit](./issues/05-final-quality-gate/tb-01-final-quality-gate/plan.md)
