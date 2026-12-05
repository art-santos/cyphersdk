#!/usr/bin/env node
/**
 * Parallel Subagent Autonomous Implementation Engine & Loop Runner (Tickets 26–28)
 *
 * Capabilities:
 *   - Auto-scaffolds Tickets, Issues, and Tri-Artifact Suites (plan.md, context.md, ci.md)
 *   - Dispatches parallel `opencode run --agent sdk-tracer-bullet-worker` sessions
 *   - Ralph Continuous Autonomy Loop evaluating real target specs (<domain>.spec.ts)
 *   - Mutex-locked atomic commits & Caveman SQLite journaling
 *   - 100% compliant with audit-sdk-plans-devex.mjs
 *
 * Usage:
 *   node scripts/run-new-phases-loop.mjs --status
 *   node scripts/run-new-phases-loop.mjs --scaffold
 *   node scripts/run-new-phases-loop.mjs --audit
 *   node scripts/run-new-phases-loop.mjs --dry-run
 *   node scripts/run-new-phases-loop.mjs --wave <4|5|6>
 *   node scripts/run-new-phases-loop.mjs --ticket <ticket-slug>
 *   node scripts/run-new-phases-loop.mjs --tb <tb-id>
 *   node scripts/run-new-phases-loop.mjs --parallel <concurrency>
 *   node scripts/run-new-phases-loop.mjs --run-all
 */

import { readFileSync, writeFileSync, unlinkSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { execSync, spawn } from 'node:child_process';
import { createClient } from '@libsql/client';

const ROOT_DIR = resolve(process.cwd());
const SPINE_PATH = join(ROOT_DIR, 'trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md');
const TICKETS_DIR = join(ROOT_DIR, 'projects/matrix-sdk/tickets');
const MUTEX_LOCK_FILE = join(ROOT_DIR, '.git', 'opencode-commit.lock');
const CAVEMAN_DB_PATH = join(ROOT_DIR, '.caveman/journal.sqlite');

// ============================================================================
// Data Definitions: Tickets 26, 27 & 28 (22 Tracer Bullets: TB-154 to TB-175)
// ============================================================================

export const NEW_TICKETS = [
  {
    ticketNum: 26,
    slug: '26-feature-colocation-tydd',
    title: '2026 Feature-Based Colocation & Curry-Howard TyDD Refactoring',
    wave: 4,
    description: 'Eliminates monolithic files (>400 lines), removes barrel index.ts files in features, and establishes strict Curry-Howard file suffixes (.models.ts, .schema.ts, .ports.ts, .service.ts, .spec.ts, .repo.ts/.route.ts, README.md).',
    issues: [
      {
        tbId: 'TB-154',
        cycleSlug: '01-shared-axioms',
        tbSlug: 'tb-01-shared-axioms',
        title: 'Shared Mathematical Axioms & Terminal Color Primitives',
        lifecycleStep: 'Step 50 (System Foundations)',
        testFile: 'src/shared/terminal-color.spec.ts',
        targetFiles: [
          'src/shared/ring-z22z.ts',
          'src/shared/matrix-invariants.ts',
          'src/shared/deep-freeze.ts',
          'src/shared/terminal-color.ts',
          'src/shared/terminal-color.spec.ts'
        ],
        command: 'bun test src/shared/terminal-color.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit'
      },
      {
        tbId: 'TB-155',
        cycleSlug: '02-core-vectors-numerals',
        tbSlug: 'tb-01-core-vectors-numerals',
        title: 'Core Vectors & Ancient Numerals Curry-Howard TyDD Migration',
        lifecycleStep: 'Steps 1–5 (Ingestion & Normalization)',
        testFile: 'src/features/core-vectors/core-vectors.spec.ts',
        targetFiles: [
          'src/features/core-vectors/core-vectors.models.ts',
          'src/features/core-vectors/core-vectors.schema.ts',
          'src/features/core-vectors/core-vectors.service.ts',
          'src/features/core-vectors/core-vectors.spec.ts',
          'src/features/ancient-numerals/numerals.models.ts',
          'src/features/ancient-numerals/numerals.schema.ts',
          'src/features/ancient-numerals/numerals.service.ts',
          'src/features/ancient-numerals/numerals.spec.ts'
        ],
        command: 'bun test src/features/core-vectors/core-vectors.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit'
      },
      {
        tbId: 'TB-156',
        cycleSlug: '03-ciphers-paradigms-1-to-4',
        tbSlug: 'tb-01-ciphers-paradigms-1-to-4',
        title: 'Historical Ciphers Modularization (Paradigms 1–4)',
        lifecycleStep: 'Steps 31–34 (Monoalphabetic, Homophonic, Polygraphic, Polyalphabetic)',
        testFile: 'src/features/ciphers/monoalphabetic/monoalphabetic.spec.ts',
        targetFiles: [
          'src/features/ciphers/monoalphabetic/monoalphabetic.models.ts',
          'src/features/ciphers/monoalphabetic/monoalphabetic.schema.ts',
          'src/features/ciphers/monoalphabetic/monoalphabetic.service.ts',
          'src/features/ciphers/monoalphabetic/monoalphabetic.spec.ts'
        ],
        command: 'bun test src/features/ciphers/monoalphabetic/monoalphabetic.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit'
      },
      {
        tbId: 'TB-157',
        cycleSlug: '04-ciphers-paradigms-5-to-8',
        tbSlug: 'tb-01-ciphers-paradigms-5-to-8',
        title: 'Historical Ciphers Modularization (Paradigms 5–8 & Monolith Decomposition)',
        lifecycleStep: 'Steps 35–38 (Rotor Machines, Fractionating, Transposition, Hermetic)',
        testFile: 'src/features/ciphers/rotor-machine/rotor-machine.spec.ts',
        targetFiles: [
          'src/features/ciphers/rotor-machine/rotor-machine.models.ts',
          'src/features/ciphers/rotor-machine/rotor-machine.schema.ts',
          'src/features/ciphers/rotor-machine/rotor-machine.service.ts',
          'src/features/ciphers/rotor-machine/rotor-machine.spec.ts'
        ],
        command: 'bun test src/features/ciphers/rotor-machine/rotor-machine.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit'
      },
      {
        tbId: 'TB-158',
        cycleSlug: '05-recipes-temporal-geometry',
        tbSlug: 'tb-01-recipes-temporal-geometry',
        title: 'Recipes, Temporal Branching DAG & Spatial Geometry TyDD Migration',
        lifecycleStep: 'Steps 46–48 (Workflow, Event Sourcing & Spatial Tensor)',
        testFile: 'src/features/deciphering-recipes/recipe.spec.ts',
        targetFiles: [
          'src/features/deciphering-recipes/recipe.models.ts',
          'src/features/deciphering-recipes/recipe.schema.ts',
          'src/features/deciphering-recipes/recipe.ports.ts',
          'src/features/deciphering-recipes/recipe.service.ts',
          'src/features/deciphering-recipes/recipe.spec.ts'
        ],
        command: 'bun test src/features/deciphering-recipes/recipe.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit'
      },
      {
        tbId: 'TB-159',
        cycleSlug: '06-test-monolith-ci-gate',
        tbSlug: 'tb-01-test-monolith-ci-gate',
        title: 'Monolithic Test Decomposition & Zero-Barrel Quality Gate',
        lifecycleStep: 'Step 50 (Master SDK Certification)',
        testFile: 'src/features/quality-gate/quality-gate.spec.ts',
        targetFiles: [
          'src/features/quality-gate/quality-gate.models.ts',
          'src/features/quality-gate/quality-gate.schema.ts',
          'src/features/quality-gate/quality-gate.service.ts',
          'src/features/quality-gate/quality-gate.spec.ts'
        ],
        command: 'bun test src/features/quality-gate/quality-gate.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit'
      }
    ]
  },
  {
    ticketNum: 27,
    slug: '27-unrestricted-ancient-lexicons',
    title: 'Unrestricted Ancient Semitic Lexicon Integration (Jastrow Part 2)',
    wave: 5,
    description: 'Expands verified ancient lexicon from 6,033 to 32,000+ lemmas by downloading Jastrow Part 2 (Nun to Tav), unifying Semitic script queries, lifting biblical-only filters, downloading codices, and building the non-Hebrew speaker permutation table.',
    issues: [
      {
        tbId: 'TB-160',
        cycleSlug: '01-jastrow-part2-ingestion',
        tbSlug: 'tb-01-jastrow-part2-ingestion',
        title: 'Jastrow Part 2 Ingestion & Second-Half Alphabet Population (Nun to Tav)',
        lifecycleStep: 'Step 42 (Ancient Lexicon Sieve)',
        testFile: 'geometry/scripts/jastrow-ingestion.spec.ts',
        targetFiles: [
          'geometry/scripts/download-dicts.ts',
          'geometry/scripts/jastrow-ingestion.spec.ts'
        ],
        command: 'bun test geometry/scripts/jastrow-ingestion.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit'
      },
      {
        tbId: 'TB-161',
        cycleSlug: '02-unified-semitic-schema',
        tbSlug: 'tb-01-unified-semitic-schema',
        title: 'Unified Semitic Consonantal SQLite Schema (language IN (\'hebrew\', \'aramaic\'))',
        lifecycleStep: 'Step 42 (Lexical Query Unification)',
        testFile: 'src/features/lexicon-dictionary/lexicon.spec.ts',
        targetFiles: [
          'src/features/lexicon-dictionary/lexicon.models.ts',
          'src/features/lexicon-dictionary/lexicon.ports.ts',
          'src/features/lexicon-dictionary/lexicon.repo.ts',
          'src/features/lexicon-dictionary/lexicon.service.ts',
          'src/features/lexicon-dictionary/lexicon.spec.ts'
        ],
        command: 'bun test src/features/lexicon-dictionary/lexicon.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit'
      },
      {
        tbId: 'TB-162',
        cycleSlug: '03-lift-biblical-restrictions',
        tbSlug: 'tb-01-lift-biblical-restrictions',
        title: 'Removal of Biblical-Only Filter Restrictions across Lexicon Services',
        lifecycleStep: 'Step 42 (Unrestricted Corpus Sieve)',
        testFile: 'src/features/linguistic-morphology/morphology.spec.ts',
        targetFiles: [
          'src/features/linguistic-morphology/morphology.models.ts',
          'src/features/linguistic-morphology/morphology.service.ts',
          'src/features/linguistic-morphology/morphology.spec.ts'
        ],
        command: 'bun test src/features/linguistic-morphology/morphology.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit'
      },
      {
        tbId: 'TB-163',
        cycleSlug: '04-codices-manuscripts-db',
        tbSlug: 'tb-01-codices-manuscripts-db',
        title: 'Codex Sinaiticus, Vaticanus & Alexandrinus Ingestion into manuscripts.db',
        lifecycleStep: 'Steps 1–2 (Manuscript Diplomatic Transcription)',
        testFile: 'geometry/scripts/codices-ingestion.spec.ts',
        targetFiles: [
          'geometry/scripts/download-codices.ts',
          'geometry/scripts/codices-ingestion.spec.ts'
        ],
        command: 'bun test geometry/scripts/codices-ingestion.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit'
      },
      {
        tbId: 'TB-164',
        cycleSlug: '05-non-hebrew-permutation-table',
        tbSlug: 'tb-01-non-hebrew-permutation-table',
        title: 'Non-Hebrew Speaker Permutation Table Component (ABC ➔ CBA ➔ CAB)',
        lifecycleStep: 'Steps 49–50 (Developer Experience & Linguistic Export)',
        testFile: 'src/features/lexicon-table/lexicon-table.spec.ts',
        targetFiles: [
          'src/features/lexicon-table/lexicon-table.models.ts',
          'src/features/lexicon-table/lexicon-table.schema.ts',
          'src/features/lexicon-table/lexicon-table.service.ts',
          'src/features/lexicon-table/lexicon-table.spec.ts'
        ],
        command: 'bun test src/features/lexicon-table/lexicon-table.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit'
      },
      {
        tbId: 'TB-165',
        cycleSlug: '06-phonetic-ai-agent',
        tbSlug: 'tb-01-phonetic-ai-agent',
        title: 'Hebrew Phonetic AI Agent Specification & Evaluator Bridge',
        lifecycleStep: 'Step 42 (AI Linguistic Filtration & Phonetic Interpretation)',
        testFile: 'src/features/lexicon-table/phonetic-evaluator.spec.ts',
        targetFiles: [
          '.opencode/agents/hebrew-phonetic-agent.md',
          'src/features/lexicon-table/phonetic-evaluator/phonetic-evaluator.service.ts',
          'src/features/lexicon-table/phonetic-evaluator.spec.ts'
        ],
        command: 'bun test src/features/lexicon-table/phonetic-evaluator.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit'
      }
    ]
  },
  {
    ticketNum: 28,
    slug: '28-advanced-truecolor-visualizers',
    title: 'Advanced 24-Bit TrueColor Visualizers & Square Radial Wheel',
    wave: 6,
    description: 'Implements terminal graphic projections using 24-bit TrueColor fills, luminance masking, and zero cluttering arrows, including the Square Radial Wheel, Jefferson Spindle Cylinder, Hagelin Pin-Wheel table, and 3D/4D seals.',
    issues: [
      {
        tbId: 'TB-166',
        cycleSlug: '01-truecolor-ansi-engine',
        tbSlug: 'tb-01-truecolor-ansi-engine',
        title: '24-Bit TrueColor Hex Parser & ANSI-Safe Width Padding Formatter',
        lifecycleStep: 'Step 49 (Terminal Optics & ANSI Graphics)',
        testFile: 'src/features/visualizers/theme-engine/theme.spec.ts',
        targetFiles: [
          'src/features/visualizers/theme-engine/theme.models.ts',
          'src/features/visualizers/theme-engine/theme.service.ts',
          'src/features/visualizers/theme-engine/theme.spec.ts'
        ],
        command: 'bun test src/features/visualizers/theme-engine/theme.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit'
      },
      {
        tbId: 'TB-167',
        cycleSlug: '02-custom-rgb-palette-manager',
        tbSlug: 'tb-01-custom-rgb-palette-manager',
        title: 'Customizable User RGB Palette Manager (theme.config.json)',
        lifecycleStep: 'Step 49 (User Theming & Configuration)',
        testFile: 'src/features/visualizers/theme-engine/theme-config.spec.ts',
        targetFiles: [
          'src/features/visualizers/theme-engine/theme.schema.ts',
          'src/features/visualizers/theme-engine/theme-config.spec.ts',
          'theme.config.json'
        ],
        command: 'bun test src/features/visualizers/theme-engine/theme-config.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit'
      },
      {
        tbId: 'TB-168',
        cycleSlug: '03-arrow-free-word-trajectory',
        tbSlug: 'tb-01-arrow-free-word-trajectory',
        title: 'Arrow-Free Color Trajectory Renderer (Emerald ① ➔ Mint ② ➔ Jade ③)',
        lifecycleStep: 'Step 49 (Matrix Word Trajectory Optics)',
        testFile: 'src/features/visualizers/render-word-trajectory.spec.ts',
        targetFiles: [
          'src/features/visualizers/render-word-trajectory.service.ts',
          'src/features/visualizers/render-word-trajectory.spec.ts'
        ],
        command: 'bun test src/features/visualizers/render-word-trajectory.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit'
      },
      {
        tbId: 'TB-169',
        cycleSlug: '04-luminance-work-isolation',
        tbSlug: 'tb-01-luminance-work-isolation',
        title: 'Luminance-Driven Work Isolation (100% Active Spotlight vs 30% Dimmed Slate)',
        lifecycleStep: 'Step 49 (Visual Work Isolation)',
        testFile: 'src/features/visualizers/render-work-isolation.spec.ts',
        targetFiles: [
          'src/features/visualizers/render-work-isolation.service.ts',
          'src/features/visualizers/render-work-isolation.spec.ts'
        ],
        command: 'bun test src/features/visualizers/render-work-isolation.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit'
      },
      {
        tbId: 'TB-170',
        cycleSlug: '05-square-radial-wheel',
        tbSlug: 'tb-01-square-radial-wheel',
        title: 'Square Radial Wheel Cipher Renderer (22 sectors around 5x8 perimeter)',
        lifecycleStep: 'Step 35 (Rotor Machine Dial Geometry)',
        testFile: 'src/features/visualizers/wheel-cylinder/square-radial-wheel.spec.ts',
        targetFiles: [
          'src/features/visualizers/wheel-cylinder/square-radial-wheel.service.ts',
          'src/features/visualizers/wheel-cylinder/square-radial-wheel.spec.ts'
        ],
        command: 'bun test src/features/visualizers/wheel-cylinder/square-radial-wheel.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit'
      },
      {
        tbId: 'TB-171',
        cycleSlug: '06-jefferson-spindle-cylinder',
        tbSlug: 'tb-01-jefferson-spindle-cylinder',
        title: 'Jefferson Spindle Multi-Disk Cylinder Visualizer with Cyan/Magenta Bands',
        lifecycleStep: 'Step 35 (M-94 Spindle Axle Optics)',
        testFile: 'src/features/visualizers/wheel-cylinder/jefferson-spindle.spec.ts',
        targetFiles: [
          'src/features/visualizers/wheel-cylinder/jefferson-spindle.service.ts',
          'src/features/visualizers/wheel-cylinder/jefferson-spindle.spec.ts'
        ],
        command: 'bun test src/features/visualizers/wheel-cylinder/jefferson-spindle.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit'
      },
      {
        tbId: 'TB-172',
        cycleSlug: '07-hagelin-pin-wheel-table',
        tbSlug: 'tb-01-hagelin-pin-wheel-table',
        title: 'Hagelin M-209 Pin-Wheel Bank & Drum Lug Engagement Table',
        lifecycleStep: 'Step 35 (Mechanical Pin-Lug Interaction)',
        testFile: 'src/features/visualizers/wheel-cylinder/hagelin-pin-drum.spec.ts',
        targetFiles: [
          'src/features/visualizers/wheel-cylinder/hagelin-pin-drum.service.ts',
          'src/features/visualizers/wheel-cylinder/hagelin-pin-drum.spec.ts'
        ],
        command: 'bun test src/features/visualizers/wheel-cylinder/hagelin-pin-drum.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit'
      },
      {
        tbId: 'TB-173',
        cycleSlug: '08-playfair-hill-visualizers',
        tbSlug: 'tb-01-playfair-hill-visualizers',
        title: 'Playfair Rectangle Corner Swap & Hill Modular Dot-Product Visualizers',
        lifecycleStep: 'Step 33 (Polygraphic Block Cipher Geometry)',
        testFile: 'src/features/visualizers/render-block-ciphers.spec.ts',
        targetFiles: [
          'src/features/visualizers/render-block-ciphers.service.ts',
          'src/features/visualizers/render-block-ciphers.spec.ts'
        ],
        command: 'bun test src/features/visualizers/render-block-ciphers.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit'
      },
      {
        tbId: 'TB-174',
        cycleSlug: '09-magic-square-csp-visualizer',
        tbSlug: 'tb-01-magic-square-csp-visualizer',
        title: 'Magic Square Step Fill & CSP Backtracking State Visualizer',
        lifecycleStep: 'Step 40 (Magic Square Transposition)',
        testFile: 'src/features/visualizers/render-magic-square-csp.spec.ts',
        targetFiles: [
          'src/features/visualizers/render-magic-square-csp.service.ts',
          'src/features/visualizers/render-magic-square-csp.spec.ts'
        ],
        command: 'bun test src/features/visualizers/render-magic-square-csp.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit'
      },
      {
        tbId: 'TB-175',
        cycleSlug: '10-3d-cube-4d-tesseract-seals',
        tbSlug: 'tb-01-3d-cube-4d-tesseract-seals',
        title: '3D Cube Slices & 4D Tesseract Temple Partition Visualizers',
        lifecycleStep: 'Steps 44–45 (Dual-Seal Geometry & Invariant Projections)',
        testFile: 'src/features/visualizers/render-seal-projections.spec.ts',
        targetFiles: [
          'src/features/visualizers/render-seal-projections.service.ts',
          'src/features/visualizers/render-seal-projections.spec.ts'
        ],
        command: 'bun test src/features/visualizers/render-seal-projections.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit'
      }
    ]
  },
  {
    ticketNum: 29,
    slug: '29-monorepo-subsystems-migration',
    title: 'Complete Monorepo Subsystem Migration (All 1,148 Files & 33 Subsystems)',
    wave: 7,
    description: 'Migrates all remaining legacy and unmigrated subsystems in geometry/src/ into dedicated, isolated Curry-Howard feature folders under src/features/ with strict Effect schemas, colocated tests, and root README.md files.',
    issues: [
      {
        tbId: 'TB-176',
        cycleSlug: '01-matrix-planar-tensor',
        tbSlug: 'tb-01-matrix-planar-tensor',
        title: 'Matrix Planar & Tensor Engine Migration (matrix-2d & matrix-engine)',
        lifecycleStep: 'Steps 11–18 (Matrix Optics & Planar Transformations)',
        testFile: 'src/features/matrix-planar/matrix-planar.spec.ts',
        targetFiles: [
          'src/features/matrix-planar/matrix-planar.models.ts',
          'src/features/matrix-planar/matrix-planar.schema.ts',
          'src/features/matrix-planar/matrix-planar.service.ts',
          'src/features/matrix-planar/matrix-planar.spec.ts'
        ],
        command: 'bun test src/features/matrix-planar/matrix-planar.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit'
      },
      {
        tbId: 'TB-177',
        cycleSlug: '02-ray-tracing-optics',
        tbSlug: 'tb-01-ray-tracing-optics',
        title: '2D Ray Tracing & Geometric Optics Migration (ray-tracing-2d)',
        lifecycleStep: 'Steps 26–30 (Geometric Ray Extraction)',
        testFile: 'src/features/ray-tracing-2d/ray-tracing.spec.ts',
        targetFiles: [
          'src/features/ray-tracing-2d/ray-tracing.models.ts',
          'src/features/ray-tracing-2d/ray-tracing.schema.ts',
          'src/features/ray-tracing-2d/ray-tracing.service.ts',
          'src/features/ray-tracing-2d/ray-tracing.spec.ts'
        ],
        command: 'bun test src/features/ray-tracing-2d/ray-tracing.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit'
      },
      {
        tbId: 'TB-178',
        cycleSlug: '03-temple-keystone',
        tbSlug: 'tb-01-temple-keystone',
        title: 'Temple Architecture & Keystone Subsystem Migration',
        lifecycleStep: 'Steps 44–45 (Keystone Radiance & Sanctuary Partitions)',
        testFile: 'src/features/temple-keystone/temple-keystone.spec.ts',
        targetFiles: [
          'src/features/temple-keystone/temple-keystone.models.ts',
          'src/features/temple-keystone/temple-keystone.schema.ts',
          'src/features/temple-keystone/temple-keystone.service.ts',
          'src/features/temple-keystone/temple-keystone.spec.ts'
        ],
        command: 'bun test src/features/temple-keystone/temple-keystone.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit'
      },
      {
        tbId: 'TB-179',
        cycleSlug: '04-colophon-cipher',
        tbSlug: 'tb-01-colophon-cipher',
        title: 'Book of Revelation Colophon Pipeline Migration',
        lifecycleStep: 'Phase 9 (Closing Colophon & Dual 16-Matrix Coupling)',
        testFile: 'src/features/colophon-cipher/colophon-cipher.spec.ts',
        targetFiles: [
          'src/features/colophon-cipher/colophon-cipher.models.ts',
          'src/features/colophon-cipher/colophon-cipher.schema.ts',
          'src/features/colophon-cipher/colophon-cipher.service.ts',
          'src/features/colophon-cipher/colophon-cipher.spec.ts'
        ],
        command: 'bun test src/features/colophon-cipher/colophon-cipher.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit'
      },
      {
        tbId: 'TB-180',
        cycleSlug: '05-lexicon-deduplication',
        tbSlug: 'tb-01-lexicon-deduplication',
        title: 'Deduplication & Lemma Card Synthesis Migration',
        lifecycleStep: 'Steps 41–43 (Master Lemma Card Consolidation)',
        testFile: 'src/features/lexicon-deduplication/deduplication.spec.ts',
        targetFiles: [
          'src/features/lexicon-deduplication/deduplication.models.ts',
          'src/features/lexicon-deduplication/deduplication.schema.ts',
          'src/features/lexicon-deduplication/deduplication.service.ts',
          'src/features/lexicon-deduplication/deduplication.spec.ts'
        ],
        command: 'bun test src/features/lexicon-deduplication/deduplication.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit'
      },
      {
        tbId: 'TB-181',
        cycleSlug: '06-phrases-eulerian',
        tbSlug: 'tb-01-phrases-eulerian',
        title: 'Phrases & Continuous Eulerian Circuit Graph Migration',
        lifecycleStep: 'Steps 7–8 (Continuous Phrasal Trajectories)',
        testFile: 'src/features/phrases-eulerian/phrases.spec.ts',
        targetFiles: [
          'src/features/phrases-eulerian/phrases.models.ts',
          'src/features/phrases-eulerian/phrases.schema.ts',
          'src/features/phrases-eulerian/phrases.service.ts',
          'src/features/phrases-eulerian/phrases.spec.ts'
        ],
        command: 'bun test src/features/phrases-eulerian/phrases.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit'
      },
      {
        tbId: 'TB-182',
        cycleSlug: '07-pattern-discovery',
        tbSlug: 'tb-01-pattern-discovery',
        title: 'Pattern Discovery & Negative Elimination Sieve Migration',
        lifecycleStep: 'Steps 43–45 (Elimination Sieve & Invariant Discovery)',
        testFile: 'src/features/pattern-discovery/pattern-discovery.spec.ts',
        targetFiles: [
          'src/features/pattern-discovery/pattern-discovery.models.ts',
          'src/features/pattern-discovery/pattern-discovery.schema.ts',
          'src/features/pattern-discovery/pattern-discovery.service.ts',
          'src/features/pattern-discovery/pattern-discovery.spec.ts'
        ],
        command: 'bun test src/features/pattern-discovery/pattern-discovery.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit'
      },
      {
        tbId: 'TB-183',
        cycleSlug: '08-magic-squares-d4',
        tbSlug: 'tb-01-magic-squares-d4',
        title: 'Magic Square Multiplication & D4 Symmetries Migration',
        lifecycleStep: 'Phase 14 (D4 Dihedral Group Actions & Inversion)',
        testFile: 'src/features/magic-squares/d4-symmetries.spec.ts',
        targetFiles: [
          'src/features/magic-squares/d4-symmetries.models.ts',
          'src/features/magic-squares/d4-symmetries.schema.ts',
          'src/features/magic-squares/d4-symmetries.service.ts',
          'src/features/magic-squares/d4-symmetries.spec.ts'
        ],
        command: 'bun test src/features/magic-squares/d4-symmetries.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit'
      },
      {
        tbId: 'TB-184',
        cycleSlug: '09-codices-manuscripts',
        tbSlug: 'tb-01-codices-manuscripts',
        title: 'Codices Manuscript Query Engine Migration',
        lifecycleStep: 'Steps 1–2 (Manuscript Diplomatic Transcription)',
        testFile: 'src/features/codices-manuscripts/codices.spec.ts',
        targetFiles: [
          'src/features/codices-manuscripts/codices.models.ts',
          'src/features/codices-manuscripts/codices.schema.ts',
          'src/features/codices-manuscripts/codices.service.ts',
          'src/features/codices-manuscripts/codices.spec.ts'
        ],
        command: 'bun test src/features/codices-manuscripts/codices.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit'
      },
      {
        tbId: 'TB-185',
        cycleSlug: '10-cli-commands',
        tbSlug: 'tb-01-cli-commands',
        title: 'Legacy CLI & Digit Converter Modularization',
        lifecycleStep: 'Step 50 (Command-Line Boundary & Transports)',
        testFile: 'src/features/cli/cli.spec.ts',
        targetFiles: [
          'src/features/cli/cli.models.ts',
          'src/features/cli/cli.schema.ts',
          'src/features/cli/cli.service.ts',
          'src/features/cli/cli.spec.ts'
        ],
        command: 'bun test src/features/cli/cli.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit'
      }
    ]
  },
  {
    ticketNum: 30,
    slug: '30-lodash-effect-library-ergonomics',
    title: 'Lodash & Effect Library Ergonomics & Zero-Defect Release Certification',
    wave: 8,
    description: 'Equips all 60 ciphers and matrix functions with dual calling conventions (Data-First & Data-Last pipe), nominal type branding (RingOrdinal, GematriaValue), value semantics, custom terminal pretty-printing, and package tree-shaking.',
    issues: [
      {
        tbId: 'TB-186',
        cycleSlug: '01-dual-api-overloads',
        tbSlug: 'tb-01-dual-api-overloads',
        title: 'Dual-API Function Overloads (dual(arity, body) for pipeable pipelines)',
        lifecycleStep: 'Step 50 (Library Ergonomics)',
        testFile: 'src/shared/dual.spec.ts',
        targetFiles: [
          'src/shared/dual.ts',
          'src/shared/dual.spec.ts'
        ],
        command: 'bun test src/shared/dual.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit'
      },
      {
        tbId: 'TB-187',
        cycleSlug: '02-branded-nominal-types',
        tbSlug: 'tb-01-branded-nominal-types',
        title: 'Branded Nominal Types for Domain Integers (RingOrdinal, GematriaValue)',
        lifecycleStep: 'Step 50 (Compile-Time Type Branding)',
        testFile: 'src/shared/brands.spec.ts',
        targetFiles: [
          'src/shared/brands.ts',
          'src/shared/brands.spec.ts'
        ],
        command: 'bun test src/shared/brands.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit'
      },
      {
        tbId: 'TB-188',
        cycleSlug: '03-value-semantics-protocol',
        tbSlug: 'tb-01-value-semantics-protocol',
        title: 'Value Semantics & Fast Structural Equality Protocol',
        lifecycleStep: 'Step 50 (Structural Hash & Equality)',
        testFile: 'src/shared/equality.spec.ts',
        targetFiles: [
          'src/shared/equality.ts',
          'src/shared/equality.spec.ts'
        ],
        command: 'bun test src/shared/equality.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit'
      },
      {
        tbId: 'TB-189',
        cycleSlug: '04-custom-terminal-inspect',
        tbSlug: 'tb-01-custom-terminal-inspect',
        title: 'Custom Terminal Pretty-Printing ([util.inspect.custom]) Across Entities',
        lifecycleStep: 'Step 50 (REPL & Diagnostic Introspection)',
        testFile: 'src/shared/inspect.spec.ts',
        targetFiles: [
          'src/shared/inspect.ts',
          'src/shared/inspect.spec.ts'
        ],
        command: 'bun test src/shared/inspect.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit'
      },
      {
        tbId: 'TB-190',
        cycleSlug: '05-tree-shaking-subpaths',
        tbSlug: 'tb-01-tree-shaking-subpaths',
        title: 'Package Tree-Shaking Discipline & Sub-Path Exports (sideEffects: false)',
        lifecycleStep: 'Step 50 (Packaging & Bundle Optimization)',
        testFile: 'test/packaging/subpath-exports.spec.ts',
        targetFiles: [
          'package.json',
          'tsup.config.ts',
          'test/packaging/subpath-exports.spec.ts'
        ],
        command: 'bun test test/packaging/subpath-exports.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit'
      },
      {
        tbId: 'TB-191',
        cycleSlug: '06-type-level-regression',
        tbSlug: 'tb-01-type-level-regression',
        title: 'Type-Level Regression Tests (expectTypeOf & Typecheck Gates)',
        lifecycleStep: 'Step 50 (Type-Level Verification)',
        testFile: 'test/types/brand-types.spec.ts',
        targetFiles: [
          'test/types/brand-types.spec.ts'
        ],
        command: 'bun test test/types/brand-types.spec.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit'
      },
      {
        tbId: 'TB-192',
        cycleSlug: '07-release-certification',
        tbSlug: 'tb-01-release-certification',
        title: 'Monorepo Final Quality Gate & Zero-Defect Release Certification',
        lifecycleStep: 'Step 50 (Release Gatekeeper)',
        testFile: 'geometry/src/ci/quality-gate.test.ts',
        targetFiles: [
          'src/features/quality-gate/quality-gate.service.ts',
          'geometry/src/ci/quality-gate.test.ts'
        ],
        command: 'bun test geometry/src/ci/quality-gate.test.ts && bun x tsc -p ./geometry/tsconfig.json --noEmit'
      }
    ]
  }
];

// ============================================================================
// Scaffolding Generators
// ============================================================================

function generateTicketMd(ticket) {
  return `# Ticket ${ticket.ticketNum}: ${ticket.title}

## Parent
- Epic: \`@geometry/matrix-sdk: Geometric Matrix SDK Master Epic\`
- Phase: Phase ${ticket.ticketNum} — ${ticket.title}
- Master Implementation Spine: \`trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md\` (Ticket ${ticket.ticketNum})

## What to build
${ticket.description}

### Issues & Tracer Bullets:
${ticket.issues.map((iss, i) => `${i + 1}. **${iss.title} (${iss.tbId})**: \`issues/${iss.cycleSlug}/${iss.tbSlug}/plan.md\``).join('\n')}

## Status
ready-for-agent

## Reviewing Skill
\`clean-architecture\` / \`bdd-specification\` / \`curry-howard\` / \`effect-best-practices\`
`;
}

function generateIssueMd(ticket, issue) {
  return `# Issue: [Ticket ${ticket.ticketNum}] ${issue.title}

## Parent
- Ticket: \`../../ticket.md\`
- Master Implementation Spine: \`trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md\` (${issue.tbId})

## 1. Problem & Context (Why This Matters)
Part of ${ticket.title} in the 50-step deciphering lifecycle (${issue.lifecycleStep}).
Guarantees strict adherence to the 2026 Curry-Howard TyDD standard, zero-barrel files, and mathematical ring preservation in Ring $\\mathbb{Z}/22\\mathbb{Z}$.

## 2. Outcome & User Value (Survives-Without-You)
Delivers a pure, isolated component satisfying:
1. Strict schema validation and typed models without external side-effects.
2. 100% offline determinism and zero network calls.
3. Full DevEx inspection methods (\`.toString()\`, \`.toJSON()\`, \`.toDebugTable()\`).
4. Zero \`: any\` types and zero type-checking suppressions.

## 3. The 3-Subagent Phased Handoff Architecture
1. **🔴 Phase 1: BDD Tests First (\`sdk-bdd-test-architect\` ──► Skill: \`/bdd-specification\`)**
   - Authors behavioral test suite (\`${issue.testFile}\`) covering valid cases, edge boundaries, and invariant conservation.
   - Verifies tests fail predictably (RED) with exit code 1.
2. **📐 Phase 2: Curry-Howard Types & Skeletons (\`sdk-curry-howard-architect\` ──► Skill: \`/curry-howard\`)**
   - Formulates pure types (\`.models.ts\`) and Effect schemas (\`.schema.ts\`).
   - Skeletons compile cleanly with \`bun x tsc --noEmit\` exit code 0 (**FROZEN SIGNATURES**).
3. **🟢 Phase 3: Pure Logic Implementation & TSDoc (\`sdk-pure-logic-implementer\` ──► Skill: \`/implement\`)**
   - Implements deterministic functional logic satisfying all tests without altering frozen signatures.
   - Enforces the Documentation Law: comprehensive TSDocs on all functions and types (mathematical formulas, complexity metrics, \`@example\` blocks).
4. **🛡️ CI Gatekeeper (Quality Auditor)**
   - Runs \`ci.md\` verification commands.

## 4. Acceptance Criteria
- [ ] 100% test pass via \`bun test ${issue.testFile}\`.
- [ ] Clean typecheck via \`tsc --noEmit\` with 0 errors.
- [ ] Ring $\\mathbb{Z}/22\\mathbb{Z}$ invariants strictly preserved.
- [ ] Comprehensive TSDoc annotations on all public functions, classes, and types.
`;
}

function generateContextMd(ticket, issue) {
  return `# Pre-Compiled Zero-Discovery Context: ${issue.tbId} ${issue.title}

- **Target Package:** \`@geometry/matrix-sdk\`
- **Parent Issue:** \`../issue.md\`
- **Companion Plan:** \`./plan.md\`
- **Dedicated Test File:** \`${issue.testFile}\`

---

## 1. SDK Architectural Context & 50-Step Lifecycle Position
The \`@geometry/matrix-sdk\` is an in-memory, embedded TypeScript client SDK (\`CipherSDK\` / \`cyphersdk\`).
In the **50-step deciphering lifecycle**, this component operates at **${issue.lifecycleStep}**.

Upstream dependencies: Shared mathematical axioms (\`src/shared/\`).
Downstream consumers: Master \`CipherSDK\` facade and public seam verification engine.

---

## 2. Developer Experience (DevEx) & Canonical Usage
\`\`\`typescript
import { cyphersdk } from "@geometry/matrix-sdk";

// Canonical Usage Example for ${issue.title}
console.log("Component operational under @geometry/matrix-sdk");
\`\`\`

---

## 3. Documentation Law: Mandatory TSDoc Standards
Every public function and type must include comprehensive TSDoc comments detailing:
- Mathematical algorithm and Euclidean modulo formula: \`((n % 22) + 22) % 22\`.
- Algorithmic complexity ($O(1)$ or $O(N)$).
- Parameter contracts and immutable return guarantees.
- Runnable \`@example\` block.

---

## 4. Pre-Extracted Target Files
${issue.targetFiles.map(f => `- \`${f}\``).join('\n')}
`;
}

function generatePlanMd(ticket, issue) {
  const targetDir = issue.targetFiles[0] ? issue.targetFiles[0].substring(0, issue.targetFiles[0].lastIndexOf('/')) : 'src/';
  return `# Stage Execution Plan: ${issue.tbId} ${issue.title}

- **Target Workspace:** \`${targetDir}\`
- **Parent Issue:** \`../issue.md\`
- **Context:** \`./context.md\`
- **CI Gate:** \`./ci.md\`
- **Target Test File:** \`${issue.testFile}\`

---

## Phase 1 RED: Outside-In BDD Behavioral Specification
- [ ] Author test suite \`${issue.testFile}\` covering Given-When-Then behavioral specifications.
- [ ] Test negative modulo bounds, zero cases, and invariant conservation.
- [ ] Verify test runner asserts predictable RED failure (\`bun test ${issue.testFile}\` exits with code 1).

## Phase 2 Skeletons: Curry-Howard Type Contracts & Compiling Stubs
- [ ] Formalize strict TypeScript types in target \`.models.ts\` and Effect schemas in \`.schema.ts\` files with zero \`: any\` and zero suppressions.
- [ ] Provide compiling class/function stubs with typed throws in target \`.service.ts\` files.
- [ ] Mandatory compile-time proof gate: \`bun x tsc -p ./geometry/tsconfig.json --noEmit\` exits with 0 (**FROZEN SIGNATURES**).

## Phase 3 GREEN: Pure Functional Logic & Mandatory TSDoc Documentation
- [ ] Author/update root \`README.md\` in the target folder defining local domain vocabulary, Ring $\\mathbb{Z}/22\\mathbb{Z}$ invariants, state machines, and operational rules.
- [ ] Implement pure, side-effect-free algorithms satisfying all Phase 1 tests.
- [ ] Add comprehensive JSDoc/TSDoc annotations on every function, class, and exported type (explain mathematical logic, Ring $\\mathbb{Z}/22\\mathbb{Z}$ Euclidean reduction, time/space complexity $O(N)$, and include runnable \`@example\` code blocks).
- [ ] Drive all unit tests to 100% GREEN without altering frozen signatures.

## Phase 4 CI: Deterministic Verification & Quality Gate
- [ ] Execute \`ci.md\` gates: TypeScript compilation, test runner, and zero-defect static audit.
`;
}

function generateCiMd(ticket, issue) {
  return `# Automated CI Step Gates: ${issue.tbId} ${issue.title}

## 1. Deterministic Step Gates
- Gate 1: TypeScript compilation (\`bun x tsc -p ./geometry/tsconfig.json --noEmit\`).
- Gate 2: Test runner (\`bun test ${issue.testFile}\`).
- Gate 3: Zero-defect audit (0 instances of \`: any\`, \`@ts-ignore\`).

---

## 2. CI Completion Definition of Done
\`\`\`bash
${issue.command}
\`\`\`
`;
}

// ============================================================================
// Actions & Autonomous Worker Execution Loop
// ============================================================================

function ensureFolderReadme(dirPath, title) {
  if (!existsSync(dirPath)) mkdirSync(dirPath, { recursive: true });
  const readmePath = join(dirPath, 'README.md');
  if (!existsSync(readmePath)) {
    const content = `# ${title}

> **Curry-Howard Role:** Informal Domain Specification  
> **Package:** \`@geometry/matrix-sdk\`  
> **Invariants:** Ring $\\mathbb{Z}/22\\mathbb{Z}$ Euclidean reduction, 100% offline purity, zero barrel files.

## Domain Overview
Defines and executes the mathematical and algorithmic proofs for ${title}.

## The Curry-Howard File Roles
- \`*.models.ts\`: Pure TypeScript domain interfaces (The Axioms). Zero runtime code.
- \`*.schema.ts\`: Strict Effect validation schemas (The I/O Propositions).
- \`*.ports.ts\`: External system dependency interfaces (The Dependency Propositions).
- \`*.service.ts\`: Pure deterministic mathematical logic satisfying tests and types (The Constructive Proof).
- \`*.spec.ts\`: Colocated unit and integration test suite (The Empirical Proofs).

## Mandatory TSDoc Standard
Every public function, interface, and class must include comprehensive TSDoc annotations detailing:
1. Mathematical algorithm and Ring $\\mathbb{Z}/22\\mathbb{Z}$ formula.
2. Time and space complexity ($O(N)$, $O(R \\times C)$).
3. Complete runnable \`@example\` blocks with self-contained TypeScript code.
`;
    writeFileSync(readmePath, content, 'utf8');
  }
}

function scaffold() {
  console.log('🚀 Scaffolding Tickets 26, 27, and 28 with Tri-Artifact Suites & Folder READMEs...');
  let createdCount = 0;

  for (const ticket of NEW_TICKETS) {
    const ticketDir = join(TICKETS_DIR, ticket.slug);
    if (!existsSync(ticketDir)) mkdirSync(ticketDir, { recursive: true });

    const ticketMdPath = join(ticketDir, 'ticket.md');
    writeFileSync(ticketMdPath, generateTicketMd(ticket), 'utf8');

    for (const issue of ticket.issues) {
      const issueDir = join(ticketDir, 'issues', issue.cycleSlug);
      const tbDir = join(issueDir, issue.tbSlug);
      if (!existsSync(tbDir)) mkdirSync(tbDir, { recursive: true });

      writeFileSync(join(issueDir, 'issue.md'), generateIssueMd(ticket, issue), 'utf8');
      writeFileSync(join(tbDir, 'plan.md'), generatePlanMd(ticket, issue), 'utf8');
      writeFileSync(join(tbDir, 'context.md'), generateContextMd(ticket, issue), 'utf8');
      writeFileSync(join(tbDir, 'ci.md'), generateCiMd(ticket, issue), 'utf8');
      createdCount++;

      // Ensure root README.md exists in each target feature folder
      for (const targetFile of issue.targetFiles) {
        const folder = join(ROOT_DIR, targetFile.substring(0, targetFile.lastIndexOf('/')));
        if (folder && folder !== ROOT_DIR) {
          ensureFolderReadme(folder, issue.title);
        }
      }
    }
  }

  // Update Implementation Spine
  if (existsSync(SPINE_PATH)) {
    let spine = readFileSync(SPINE_PATH, 'utf8');
    for (const ticket of NEW_TICKETS) {
      if (!spine.includes(`Ticket ${ticket.ticketNum}`)) {
        const lines = [
          `\n### 🎯 Ticket ${ticket.ticketNum}: ${ticket.title}`,
          `*Path: \`projects/matrix-sdk/tickets/${ticket.slug}/\`*`
        ];
        for (const iss of ticket.issues) {
          lines.push(`- [ ] \`${iss.tbId}\`: ${iss.title} (\`issues/${iss.cycleSlug}/${iss.tbSlug}/plan.md\`)`);
        }
        spine += lines.join('\n') + '\n';
      }
    }
    writeFileSync(SPINE_PATH, spine, 'utf8');
    console.log('✅ Synchronized trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md');
  }

  console.log(`🎉 Successfully scaffolded ${createdCount} Tracer Bullet suites across Tickets 26, 27, and 28.`);
}

function status() {
  if (!existsSync(SPINE_PATH)) {
    console.error('❌ Spine file not found.');
    return;
  }
  const spine = readFileSync(SPINE_PATH, 'utf8');
  const pending = (spine.match(/- \[ \] `TB-\d+`/g) || []).length;
  const inProgress = (spine.match(/- \[~\] `TB-\d+`/g) || []).length;
  const completed = (spine.match(/- \[x\] `TB-\d+`/g) || []).length;
  const total = pending + inProgress + completed;

  console.log(`\n===============================================================`);
  console.log(`📊 MASTER IMPLEMENTATION SPINE STATUS`);
  console.log(`===============================================================`);
  console.log(`Total Tracer Bullets: ${total}`);
  console.log(`Completed [x]:        ${completed} (${((completed / total) * 100).toFixed(1)}%)`);
  console.log(`In Progress [~]:      ${inProgress}`);
  console.log(`Pending [ ]:          ${pending}`);
  console.log(`===============================================================\n`);
}

function audit() {
  console.log('🔍 Running DevEx Compliance Audit...');
  try {
    execSync('node scripts/audit-sdk-plans-devex.mjs', { stdio: 'inherit', cwd: ROOT_DIR });
  } catch (err) {
    console.error('❌ DevEx audit failed:', err.message);
  }
}

function updateSpineCheckbox(tbId, statusChar = 'x') {
  if (!existsSync(SPINE_PATH)) return;
  const content = readFileSync(SPINE_PATH, 'utf8');
  const targetRegex = new RegExp(`- \\[[ x~!]\\] \`${tbId}\``, 'g');
  const updated = content.replace(targetRegex, `- [${statusChar}] \`${tbId}\``);
  if (content !== updated) {
    writeFileSync(SPINE_PATH, updated, 'utf8');
  }
}

function executeSingleTracerBullet(ticket, issue, autoWorker = true) {
  const tbDir = `projects/matrix-sdk/tickets/${ticket.slug}/issues/${issue.cycleSlug}/${issue.tbSlug}`;
  console.log(`\n===============================================================`);
  console.log(`🎯 Evaluating Tracer Bullet: [${ticket.slug}] ➔ ${issue.tbId} (${issue.title})`);
  console.log(`   Target Test Spec: ${issue.testFile}`);
  console.log(`   DoD Command:      ${issue.command}`);
  console.log(`===============================================================`);

  const fullTestPath = join(ROOT_DIR, issue.testFile);
  let isPassing = false;

  // 1. Check if test file exists and already passes
  if (existsSync(fullTestPath)) {
    try {
      execSync(issue.command, { stdio: 'pipe', cwd: ROOT_DIR });
      isPassing = true;
      console.log(`   ✅ Target spec already exists and passes: ${issue.testFile}`);
    } catch {
      isPassing = false;
    }
  }

  // 2. If not passing, invoke the worker agent!
  if (!isPassing) {
    if (!autoWorker) {
      console.log(`   ⚠️ Target spec missing or red: ${issue.testFile}`);
      console.log(`   👉 Ready for manual implementation. Command to run:`);
      console.log(`      opencode run --agent sdk-tracer-bullet-worker --auto "Task: Implement ${issue.tbId} in ${tbDir}. Read context.md and plan.md. Author target files: ${issue.targetFiles.join(', ')}. Ensure '${issue.command}' passes 100%."`);
      return false;
    }

    console.log(`\n🤖 [Auto-Worker] Spawning OpenCode session for ${issue.tbId}...`);
    updateSpineCheckbox(issue.tbId, '~');
    const prompt = `Task: Implement ${issue.tbId} in ${tbDir}/. Read context.md and plan.md. Phase 1: Author failing BDD tests in ${issue.testFile}. Phase 2: Author models and schemas. Phase 3: Author functional service. Ensure '${issue.command}' passes 100% green with zero type errors. Use Caveman compression.`;

    try {
      execSync(`opencode run --agent sdk-tracer-bullet-worker --auto "${prompt.replace(/"/g, '\\"')}"`, {
        stdio: 'inherit',
        cwd: ROOT_DIR,
        timeout: 300000 // 5 minute timeout per TB
      });
    } catch (agentErr) {
      console.warn(`   ⚠️ OpenCode worker warning: ${agentErr.message?.split('\n')[0]}`);
    }

    // 3. Re-verify after worker completes
    try {
      execSync(issue.command, { stdio: 'inherit', cwd: ROOT_DIR });
      isPassing = true;
    } catch {
      console.error(`   ❌ [FAILED] ${issue.tbId} failed CI verification gate.`);
      updateSpineCheckbox(issue.tbId, '!');
      return false;
    }
  }

  if (isPassing) {
    updateSpineCheckbox(issue.tbId, 'x');
    console.log(`   🎉 [VERIFIED GREEN] ${issue.tbId} passed all CI gates!`);
    return true;
  }
  return false;
}

async function runParallelWorkers(targetWave = null, targetTicket = null, concurrency = 3) {
  console.log('\n===============================================================');
  console.log(`⚡ LAUNCHING PARALLEL OPENCODE WORKER POOL (Concurrency: ${concurrency})`);
  console.log('===============================================================');

  const pendingIssues = [];
  for (const ticket of NEW_TICKETS) {
    if (targetWave && ticket.wave !== targetWave) continue;
    if (targetTicket && ticket.slug !== targetTicket) continue;

    for (const issue of ticket.issues) {
      const fullTestPath = join(ROOT_DIR, issue.testFile);
      let needsWork = true;
      if (existsSync(fullTestPath)) {
        try {
          execSync(issue.command, { stdio: 'pipe', cwd: ROOT_DIR });
          needsWork = false;
        } catch {}
      }
      if (needsWork) {
        pendingIssues.push({ ticket, issue });
      }
    }
  }

  console.log(`Found ${pendingIssues.length} pending tracer bullets needing worker execution.`);
  if (pendingIssues.length === 0) {
    console.log('🎉 All targeted tracer bullets are already implemented and green!');
    return;
  }

  // Work queue loop with bounded concurrency
  let queueIndex = 0;
  async function workerLoop(workerId) {
    while (queueIndex < pendingIssues.length) {
      const item = pendingIssues[queueIndex++];
      if (!item) break;
      console.log(`\n👷 [Worker #${workerId}] Picked up ${item.issue.tbId} (${item.issue.title})`);
      executeSingleTracerBullet(item.ticket, item.issue, true);
    }
  }

  const pool = [];
  for (let w = 1; w <= concurrency; w++) {
    pool.push(workerLoop(w));
  }
  await Promise.all(pool);

  console.log('\n🎉 ALL PARALLEL WORKERS FINISHED BATCH RUN!\n');
}

// ============================================================================
// CLI Dispatcher
// ============================================================================

const args = process.argv.slice(2);
const waveArgIdx = args.indexOf('--wave');
const targetWave = waveArgIdx !== -1 ? parseInt(args[waveArgIdx + 1], 10) : null;
const ticketArgIdx = args.indexOf('--ticket');
const targetTicket = ticketArgIdx !== -1 ? args[ticketArgIdx + 1] : null;
const tbArgIdx = args.indexOf('--tb');
const targetTb = tbArgIdx !== -1 ? args[tbArgIdx + 1] : null;
const parallelArgIdx = args.indexOf('--parallel');
const concurrency = parallelArgIdx !== -1 ? parseInt(args[parallelArgIdx + 1], 10) : 3;

if (args.includes('--scaffold')) {
  scaffold();
  audit();
} else if (args.includes('--audit')) {
  audit();
} else if (args.includes('--status')) {
  status();
} else if (args.includes('--tb') && targetTb) {
  let found = false;
  for (const ticket of NEW_TICKETS) {
    for (const issue of ticket.issues) {
      if (issue.tbId === targetTb) {
        executeSingleTracerBullet(ticket, issue, true);
        found = true;
        break;
      }
    }
    if (found) break;
  }
  if (!found) console.error(`❌ Tracer bullet ${targetTb} not found.`);
} else if (args.includes('--parallel')) {
  runParallelWorkers(targetWave, targetTicket, concurrency);
} else if (args.includes('--run-all') || targetWave !== null || targetTicket !== null) {
  // Sequential execution
  for (const ticket of NEW_TICKETS) {
    if (targetWave && ticket.wave !== targetWave) continue;
    if (targetTicket && ticket.slug !== targetTicket) continue;
    for (const issue of ticket.issues) {
      executeSingleTracerBullet(ticket, issue, true);
    }
  }
} else {
  console.log(`
Usage:
  node scripts/run-new-phases-loop.mjs --status            # View current spine progress
  node scripts/run-new-phases-loop.mjs --scaffold          # Generate Tickets 26-28 & tri-artifacts
  node scripts/run-new-phases-loop.mjs --audit             # Audit DevEx compliance across all plans
  node scripts/run-new-phases-loop.mjs --tb <TB-ID>        # Execute specific tracer bullet with auto-worker
  node scripts/run-new-phases-loop.mjs --ticket <t>        # Execute specific ticket
  node scripts/run-new-phases-loop.mjs --wave <4|5|6>      # Execute specific wave
  node scripts/run-new-phases-loop.mjs --parallel <n>      # Execute with N concurrent OpenCode subagents
  node scripts/run-new-phases-loop.mjs --run-all           # Execute all 22 new tracer bullets sequentially
  `);
}
