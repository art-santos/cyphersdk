# Ticket 26: 2026 Feature-Based Colocation & Curry-Howard TyDD Refactoring

## Parent
- Epic: `@geometry/matrix-sdk: Geometric Matrix SDK Master Epic`
- Phase: Phase 26 — 2026 Feature-Based Colocation & Curry-Howard TyDD Refactoring
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (Ticket 26)

## What to build
Eliminates monolithic files (>400 lines), removes barrel index.ts files in features, and establishes strict Curry-Howard file suffixes (.models.ts, .schema.ts, .ports.ts, .service.ts, .spec.ts, .repo.ts/.route.ts, README.md).

### Issues & Tracer Bullets:
1. **Shared Mathematical Axioms & Terminal Color Primitives (TB-154)**: `issues/01-shared-axioms/tb-01-shared-axioms/plan.md`
2. **Core Vectors & Ancient Numerals Curry-Howard TyDD Migration (TB-155)**: `issues/02-core-vectors-numerals/tb-01-core-vectors-numerals/plan.md`
3. **Historical Ciphers Modularization (Paradigms 1–4) (TB-156)**: `issues/03-ciphers-paradigms-1-to-4/tb-01-ciphers-paradigms-1-to-4/plan.md`
4. **Historical Ciphers Modularization (Paradigms 5–8 & Monolith Decomposition) (TB-157)**: `issues/04-ciphers-paradigms-5-to-8/tb-01-ciphers-paradigms-5-to-8/plan.md`
5. **Recipes, Temporal Branching DAG & Spatial Geometry TyDD Migration (TB-158)**: `issues/05-recipes-temporal-geometry/tb-01-recipes-temporal-geometry/plan.md`
6. **Monolithic Test Decomposition & Zero-Barrel Quality Gate (TB-159)**: `issues/06-test-monolith-ci-gate/tb-01-test-monolith-ci-gate/plan.md`

## Status
ready-for-agent

## Reviewing Skill
`clean-architecture` / `bdd-specification` / `curry-howard` / `effect-best-practices`
