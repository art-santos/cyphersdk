# Ticket 30: Lodash & Effect Library Ergonomics & Zero-Defect Release Certification

## Parent
- Epic: `@geometry/matrix-sdk: Geometric Matrix SDK Master Epic`
- Phase: Phase 30 — Lodash & Effect Library Ergonomics & Zero-Defect Release Certification
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (Ticket 30)

## What to build
Equips all 60 ciphers and matrix functions with dual calling conventions (Data-First & Data-Last pipe), nominal type branding (RingOrdinal, GematriaValue), value semantics, custom terminal pretty-printing, and package tree-shaking.

### Issues & Tracer Bullets:
1. **Dual-API Function Overloads (dual(arity, body) for pipeable pipelines) (TB-186)**: `issues/01-dual-api-overloads/tb-01-dual-api-overloads/plan.md`
2. **Branded Nominal Types for Domain Integers (RingOrdinal, GematriaValue) (TB-187)**: `issues/02-branded-nominal-types/tb-01-branded-nominal-types/plan.md`
3. **Value Semantics & Fast Structural Equality Protocol (TB-188)**: `issues/03-value-semantics-protocol/tb-01-value-semantics-protocol/plan.md`
4. **Custom Terminal Pretty-Printing ([util.inspect.custom]) Across Entities (TB-189)**: `issues/04-custom-terminal-inspect/tb-01-custom-terminal-inspect/plan.md`
5. **Package Tree-Shaking Discipline & Sub-Path Exports (sideEffects: false) (TB-190)**: `issues/05-tree-shaking-subpaths/tb-01-tree-shaking-subpaths/plan.md`
6. **Type-Level Regression Tests (expectTypeOf & Typecheck Gates) (TB-191)**: `issues/06-type-level-regression/tb-01-type-level-regression/plan.md`
7. **Monorepo Final Quality Gate & Zero-Defect Release Certification (TB-192)**: `issues/07-release-certification/tb-01-release-certification/plan.md`

## Status
ready-for-agent

## Reviewing Skill
`clean-architecture` / `bdd-specification` / `curry-howard` / `effect-best-practices`
