# Specification: Parallel SDK Implementation Workflow (Caveman Stack + Ralph Continuous Autonomy Loop)

## 1. Executive Summary & Architectural Mandate

This workflow governs the parallel, automated implementation of all **24 Bounded Tickets, 130+ Issues, and 137 Tracer Bullets** for `@geometry/matrix-sdk` across `geometry/src/`.

It combines two state-of-the-art agent engineering methodologies:
1. **The Caveman Session Kernel & Spend Ledger** ([Caveman Agent SDK](https://caveman.so/products/caveman-agent) / [JuliusBrussee/agent-sdk](https://github.com/JuliusBrussee/agent-sdk)):
   - **Durable Journaling (`SqlDurableStore`):** Intent and progress are journaled in `.caveman/journal.sqlite` before operations, making crashes cost-free and enabling zero-waste, instant resumption.
   - **Run Receipts:** Every Tracer Bullet produces a verifiable receipt recording iterations, runtime duration, CI exit codes, and git commit SHA.
   - **Budget Ceiling:** Hard iteration limit (max 5 Ralph self-healing iterations per TB) preventing runaway token burn.
   - **`caveman-commit` Standard:** Terse Conventional Commits without AI attribution or conversational filler.
2. **The Ralph Continuous Autonomy Loop** ([vercel-labs/ralph-loop-agent](https://github.com/vercel-labs/ralph-loop-agent)):
   - Implementation does not stop at initial code emission.
   - The automated evaluator (`verifyCompletion`) continuously tests code against strict TypeScript compilation, BDD test runners, and static audits.
   - Failed gates inject exact compiler diagnostics and stack traces into the next iteration prompt for surgical healing.

---

## 2. The Ralph + Caveman Continuous Autonomy Loop Architecture

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│             RALPH + CAVEMAN CONTINUOUS AUTONOMY RUNNER (Per Tracer Bullet)              │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ 1. Caveman Kernel Check & Journaling:                                                  │
│    ├── Check .caveman/journal.sqlite: if status == 'VERIFIED', SKIP (zero spend)       │
│    ├── Journal intent: status = 'RUNNING', start_timestamp                             │
│    └── Enforce Caveman budget ceiling: max 5 Ralph iterations                          │
│                                                                                        │
│ 2. Inner Implementation Triad:                                                         │
│    ├── Phase 1 RED:       Author failing BDD test suite (<fn>.test.ts)                 │
│    ├── Phase 2 Skeletons: Formalize frozen types (<fn>.types.ts) & compiling stubs     │
│    └── Phase 3 GREEN:     Pure functional logic (<fn>.ts) & exports (index.ts)         │
│                                                                                        │
│ 3. Automated Evaluator (`verifyCompletion`):                                           │
│    ├── Gate 1: Strict typecheck (`bun x tsc -p ./geometry/tsconfig.json --noEmit`)     │
│    ├── Gate 2: BDD test runner (`bun test <target-test-file>`)                          │
│    └── Gate 3: Zero-defect audit (0 instances of `: any`, `as any`, `@ts-ignore`)      │
│                                                                                        │
│ 4. Caveman Self-Healing or Receipt Settlement:                                         │
│    ├── ❌ Failed? ──► Inject compiler/test diagnostics into turn N+1                   │
│    │                  (up to Caveman budget ceiling of 5 iterations)                   │
│    └── ✅ Passed? ──► Settle Caveman Run Receipt                                       │
│                   ──► Acquire Git Commit Mutex (.git/opencode-commit.lock)             │
│                   ──► Update Spine Tracker (- [ ] ➔ - [x])                             │
│                   ──► Atomic Git Commit via `caveman-commit`:                          │
│                       feat(sdk-<ticket>): complete <tb-slug> [CI PASSED]               │
│                   ──► Release Mutex ──► Record to SQLite Journal ──► Next TB           │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. The 4-Wave Concurrency Model

To eliminate circular dependencies and ensure foundational primitives are frozen before dependent ciphers and pattern engines run, implementation is structured into four chronological waves:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ WAVE 0: FOUNDATIONAL BARRIER (Worker 1 Solo)                                           │
│ • Ticket 01: Cleanup Frontend/Game Artifacts (unblocks monorepo test baseline)         │
│ • Ticket 02: Global Axioms & Domain Errors (MatrixDimensionError, 9 TaggedErrors)      │
│ • Ticket 03: Core Domain Vectors (CipherWord, WordGroup, Phrase, newPhrase)            │
│ ➔ 11 Tracer Bullets verified & committed atomically with Caveman receipts              │
└───────────────────────────────────────────┬────────────────────────────────────────────┘
                                            │ Core Primitives Frozen
                                            ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ WAVE 1: FULL 5-WORKER PARALLEL ENGINE (Simultaneous Concurrent Ralph Loops)            │
├─────────────────┬─────────────────┬──────────────────┬─────────────────┬───────────────┤
│ BATCH 1         │ BATCH 2         │ BATCH 3          │ BATCH 4         │ BATCH 5       │
│ Worker 1        │ Worker 2        │ Worker 3         │ Worker 4        │ Worker 5      │
│ Tickets 04–05   │ Tickets 06–10   │ Tickets 11–15    │ Tickets 16–20   │ Tickets 21–23 │
│ (9 TBs)         │ (23 TBs)        │ (46 TBs)         │ (27 TBs)        │ (16 TBs)      │
│ • Morphology    │ • Profiling     │ • Polyalphabetic │ • Magic Squares │ • Branching   │
│ • Matrix Optics │ • Turing Cribs  │ • Mechanical     │ • Combinatorics │   DAG         │
│ • Toroidal D4   │ • Paradigms 1–3 │ • Fractionating  │ • Soundex & AI  │ • Deciphering │
│                 │   (Caesar,      │ • Transposition  │ • Negative      │   Recipes     │
│                 │    Atbash,      │ • Hermetic Grids │   Sieve         │ • Fractal     │
│                 │    Playfair,    │   (Miluy, ELS,   │ • Positive      │   Visualizers │
│                 │    Hill)        │    Aiq Beker)    │   Patterns      │               │
└─────────────────┴─────────────────┴──────────────────┴─────────────────┴───────────────┘
                                            │ All 121 Component TBs Verified Green
                                            ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ WAVE 2: UNIFIED CONVERGENCE & RELEASE CERTIFICATION (Worker 5 Capstone)               │
│ • Ticket 24 (TB-133 to TB-137):                                                        │
│   - Master CipherSDK class & cyphersdk singleton                                       │
│   - Strict Hebrew Differential Cryptanalysis Quad                                      │
│   - Dual ESM/CJS build & packaging via tsup                                            │
│   - 60-Cipher Public Seam E2E Integration Suite                                        │
│   - Final Zero-Defect Quality Gate (100% green monorepo baseline)                      │
└───────────────────────────────────────────┬────────────────────────────────────────────┘
                                            │ Unified Client & Seams Certified
                                            ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ WAVE 3: POST-CONVERGENCE FRACTAL DECIPHERING & TZERUF ENGINE (Worker 6)                │
│ • Ticket 25 (TB-138 to TB-153 - 16 Tracer Bullets):                                    │
│   - Canonical Miluy Triad Expander & Quad-Avatar Tetragrammaton Generator              │
│   - Recursive Miluy d'Miluy IFS Engine & Dual-Word Cross-Tensor Matrix Generator       │
│   - Triad Tzeruf Permutation Engine & Cordovero Temurah Phase-Shift Transformers       │
│   - Shem HaMephorash 72-Triad Classifier & Chiral Boustrophedon Weave Operator         │
│   - Multi-Scale Geodesic Ray Extractor & Notarikon Acrostic Keystone Slicer            │
│   - Geodesic Word Sequence Chainer & Rule-of-Thirds Power Point Sierpinski 72-Sieve    │
│   - Target Sequence Convergence Generator (`generateFractalUntil`) with Void Sieve     │
│   - SQLite Fractal Run & Branch DAG History Repository (Recursive CTE Lineage Walks)   │
│   - Vocalized Branch Permutation Resolver (Niqqud Permutations & Coherence Scoring)    │
│   - Master Fractal Tzeruf Engine Facade (`FractalTzerufEngine` with SVG & Recipe hooks)│
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 4. Filesystem Partitioning (Zero File Collisions)

Each batch operates in mutually exclusive workspace directories under `geometry/src/`:

| Batch | Target Subsystem Directories | Invariant Guarantee |
| :--- | :--- | :---: |
| **Batch 1** | `geometry/src/core/`, `geometry/src/linguistics/`, `geometry/src/domain/errors/` | 100% Disjoint |
| **Batch 2** | `geometry/src/ciphers/profiling/`, `geometry/src/ciphers/crib-dragging/`, `geometry/src/ciphers/paradigm-1..3/` | 100% Disjoint |
| **Batch 3** | `geometry/src/ciphers/paradigm-4..8/` | 100% Disjoint |
| **Batch 4** | `geometry/src/core/grid/`, `geometry/src/magic-square/`, `geometry/src/combinatorics/`, `geometry/src/pattern-engine/` | 100% Disjoint |
| **Batch 5** | `geometry/src/temporal/`, `geometry/src/recipes/`, `geometry/src/visualization/`, `geometry/src/unified-sdk/` | 100% Disjoint |
| **Batch 6** | `geometry/src/ciphers/fractal-tzeruf/` | 100% Disjoint |

Every component quad lives in its own dedicated directory containing `<fn>.types.ts`, `<fn>.test.ts`, `<fn>.ts`, and `index.ts`.

---

## 5. Advisory Git Commit Mutex Protocol

To eliminate `.git/index.lock` contention while enabling 5 workers to commit after every completed Tracer Bullet:

1. **Lock Acquisition:** Before staging or committing, the worker attempts to create an atomic lockfile at `.git/opencode-commit.lock`.
2. **Exponential Backoff:** If the lock is held by another worker, wait $100\text{ms} \times 2^{\text{attempt}} + \text{jitter}$ (up to 20 retries, max 10 seconds).
3. **Atomic Commit Execution:**
   ```bash
   git add <target-quad-files> trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md
   git commit -m "feat(sdk-<ticket-slug>): complete <tb-slug> [CI PASSED]"
   ```
4. **Lock Release:** Remove `.git/opencode-commit.lock` unconditionally in a `finally` block.

---

## 6. Execution CLI Commands

```bash
# Check real-time status and Caveman receipts across all 6 batches
node scripts/run-parallel-implementation.mjs --status

# Execute Wave 0 foundational barrier (Tickets 01-03)
node scripts/run-parallel-implementation.mjs --wave 0

# Execute a single batch sequentially (e.g. Batch 6: Fractal Tzeruf Engine)
node scripts/run-parallel-implementation.mjs --batch 6

# Execute Wave 3 post-convergence fractal deciphering
node scripts/run-parallel-implementation.mjs --wave 3

# Execute all 6 batches in parallel
node scripts/run-parallel-implementation.mjs --all-parallel

# Final full-app verification (Typecheck + all 6,400+ tests)
node scripts/run-parallel-implementation.mjs --verify-all

# Dry-run validation of all 153 commands
node scripts/run-parallel-implementation.mjs --dry-run
```

---

## 7. Global Application Verification & Healing Gate

Following the completion of any implementation wave or batch, the orchestrator executes the final global quality gate across the entire application:

1. **Strict Monorepo Typecheck:**
   ```bash
   bun x tsc -p ./geometry/tsconfig.json --noEmit
   ```
   *Requirement:* Clean zero-output compilation with 0 diagnostics across all packages and components.

2. **Full Subsystem Test Suite:**
   ```bash
   bun test ./geometry
   ```
   *Requirement:* All 6,400+ unit, integration, and geometry verification test cases pass 100% green with zero failures.

3. **DevEx & CI Specification Compliance:**
   ```bash
   bun scripts/audit-sdk-plans-devex.mjs
   ```
   *Requirement:* 100% compliance across all 153 tracer bullet suites.

4. **Iterative Auto-Healing Protocol:**
   If any regression or type mismatch is detected, the `component-healing-verifier` or `sdk-pure-logic-implementer` subagent applies surgical repairs preserving frozen signatures until 100% green without stopping.

5. **Single-Command Global Runner:**
   ```bash
   node scripts/run-parallel-implementation.mjs --verify-all
   ```
