# Ticket 29: Complete Monorepo Subsystem Migration (All 1,148 Files & 33 Subsystems)

## Parent
- Epic: `@geometry/matrix-sdk: Geometric Matrix SDK Master Epic`
- Phase: Phase 29 — Complete Monorepo Subsystem Migration (All 1,148 Files & 33 Subsystems)
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (Ticket 29)

## What to build
Migrates all remaining legacy and unmigrated subsystems in geometry/src/ into dedicated, isolated Curry-Howard feature folders under src/features/ with strict Effect schemas, colocated tests, and root README.md files.

### Issues & Tracer Bullets:
1. **Matrix Planar & Tensor Engine Migration (matrix-2d & matrix-engine) (TB-176)**: `issues/01-matrix-planar-tensor/tb-01-matrix-planar-tensor/plan.md`
2. **2D Ray Tracing & Geometric Optics Migration (ray-tracing-2d) (TB-177)**: `issues/02-ray-tracing-optics/tb-01-ray-tracing-optics/plan.md`
3. **Temple Architecture & Keystone Subsystem Migration (TB-178)**: `issues/03-temple-keystone/tb-01-temple-keystone/plan.md`
4. **Book of Revelation Colophon Pipeline Migration (TB-179)**: `issues/04-colophon-cipher/tb-01-colophon-cipher/plan.md`
5. **Deduplication & Lemma Card Synthesis Migration (TB-180)**: `issues/05-lexicon-deduplication/tb-01-lexicon-deduplication/plan.md`
6. **Phrases & Continuous Eulerian Circuit Graph Migration (TB-181)**: `issues/06-phrases-eulerian/tb-01-phrases-eulerian/plan.md`
7. **Pattern Discovery & Negative Elimination Sieve Migration (TB-182)**: `issues/07-pattern-discovery/tb-01-pattern-discovery/plan.md`
8. **Magic Square Multiplication & D4 Symmetries Migration (TB-183)**: `issues/08-magic-squares-d4/tb-01-magic-squares-d4/plan.md`
9. **Codices Manuscript Query Engine Migration (TB-184)**: `issues/09-codices-manuscripts/tb-01-codices-manuscripts/plan.md`
10. **Legacy CLI & Digit Converter Modularization (TB-185)**: `issues/10-cli-commands/tb-01-cli-commands/plan.md`

## Status
ready-for-agent

## Reviewing Skill
`clean-architecture` / `bdd-specification` / `curry-howard` / `effect-best-practices`
