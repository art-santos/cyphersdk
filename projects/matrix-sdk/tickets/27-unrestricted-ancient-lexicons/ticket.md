# Ticket 27: Unrestricted Ancient Semitic Lexicon Integration (Jastrow Part 2)

## Parent
- Epic: `@geometry/matrix-sdk: Geometric Matrix SDK Master Epic`
- Phase: Phase 27 — Unrestricted Ancient Semitic Lexicon Integration (Jastrow Part 2)
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (Ticket 27)

## What to build
Expands verified ancient lexicon from 6,033 to 32,000+ lemmas by downloading Jastrow Part 2 (Nun to Tav), unifying Semitic script queries, lifting biblical-only filters, downloading codices, and building the non-Hebrew speaker permutation table.

### Issues & Tracer Bullets:
1. **Jastrow Part 2 Ingestion & Second-Half Alphabet Population (Nun to Tav) (TB-160)**: `issues/01-jastrow-part2-ingestion/tb-01-jastrow-part2-ingestion/plan.md`
2. **Unified Semitic Consonantal SQLite Schema (language IN ('hebrew', 'aramaic')) (TB-161)**: `issues/02-unified-semitic-schema/tb-01-unified-semitic-schema/plan.md`
3. **Removal of Biblical-Only Filter Restrictions across Lexicon Services (TB-162)**: `issues/03-lift-biblical-restrictions/tb-01-lift-biblical-restrictions/plan.md`
4. **Codex Sinaiticus, Vaticanus & Alexandrinus Ingestion into manuscripts.db (TB-163)**: `issues/04-codices-manuscripts-db/tb-01-codices-manuscripts-db/plan.md`
5. **Non-Hebrew Speaker Permutation Table Component (ABC ➔ CBA ➔ CAB) (TB-164)**: `issues/05-non-hebrew-permutation-table/tb-01-non-hebrew-permutation-table/plan.md`
6. **Hebrew Phonetic AI Agent Specification & Evaluator Bridge (TB-165)**: `issues/06-phonetic-ai-agent/tb-01-phonetic-ai-agent/plan.md`

## Status
ready-for-agent

## Reviewing Skill
`clean-architecture` / `bdd-specification` / `curry-howard` / `effect-best-practices`
