# Workflow Specification: Tracker-to-Plan Conversion & Autonomy Loop Runner (Tickets 26–28)

> **Document Type:** Systems Engineering & Autonomy Workflow Specification  
> **Target Scope:** Tickets 26, 27 & 28 (22 Tracer Bullets: `TB-154` through `TB-175`)  
> **Framework:** IBM Loop Engineering, Caveman Spend Ledger, Ralph Continuous Autonomy, Curry-Howard TyDD  
> **Execution Mode:** Manual Operator Execution via `node scripts/run-new-phases-loop.mjs`  

---

## 1. Review of the Previous Workflow & Loop Build

The previous implementation engine (`scripts/run-parallel-implementation.mjs` and `SDK_IMPLEMENTATION_PARALLEL_WORKFLOW.md`) successfully completed **Phases 1 through 25 (153 Tracer Bullets)** with 100% green verification.

### Key Architectural Strengths of the Previous Loop:
1. **The 5-Tier Decomposition:** Master Tracker $\to$ Bounded Tickets $\to$ Red-Green Issues $\to$ Tracer Bullets $\to$ Tri-Artifact Suite (`plan.md`, `context.md`, `ci.md`).
2. **The 3-Subagent Triad:**
   - *Phase 1 RED:* Outside-In BDD test harness authored before types exist.
   - *Phase 2 Skeletons:* Curry-Howard compiling stubs verifying compile-time proof (`tsc --noEmit` exits 0 with frozen signatures).
   - *Phase 3 GREEN:* Pure functional implementation satisfying all tests without signature alterations.
3. **Caveman Durable Journaling:** Progress and receipts are recorded in `.caveman/journal.sqlite`, allowing zero-spend restarts on crash.
4. **Automated DevEx Auditing:** `scripts/audit-sdk-plans-devex.mjs` guarantees that 100% of generated tri-artifacts contain deep SDK context, canonical usage examples, BDD criteria, and automated Definition of Done commands.

### The New Requirements for Tickets 26–28:
1. **Curry-Howard File Suffixes:** Suffixes must strictly adhere to `.models.ts`, `.schema.ts`, `.ports.ts`, `.service.ts`, `.spec.ts`, `.repo.ts`/`.route.ts`, and `README.md`.
2. **Zero Barrel Files:** No re-export `index.ts` files inside feature folders.
3. **Unrestricted Ancient Lexicon Scope:** Integrating `jastrow-part2.jsonl` (Nun to Tav) and lifting all biblical-only filters across SQLite queries.
4. **Arrow-Free Color Visualizers:** Replacing all ASCII arrows with 24-bit TrueColor fills (`①` $\to$ `②` $\to$ `③`), luminance masking, and the Square Radial Wheel.

---

## 2. The 3 New Waves & Batch Partitioning

The 22 new Tracer Bullets are organized into 3 sequential waves:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ WAVE 4: 2026 FEATURE COLOCATION & CURRY-HOWARD TYDD (Ticket 26 | TB-154 to TB-159)     │
│ • TB-154: Shared Mathematical Axioms Scaffolding (ring-z22z, invariants, terminal-color)│
│ • TB-155: Core Vectors & Ancient Numerals TyDD Migration                               │
│ • TB-156: Historical Ciphers Deconstruction (Paradigms 1–4)                            │
│ • TB-157: Historical Ciphers Deconstruction (Paradigms 5–8)                            │
│ • TB-158: Recipes, Temporal Branching & Spatial Geometry TyDD Migration                │
│ • TB-159: Giant Test Monolith Decomposition (7,160-line cipher-matrix.test.ts)         │
└───────────────────────────────────────────┬────────────────────────────────────────────┘
                                            │ Architecture Modularized
                                            ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ WAVE 5: UNRESTRICTED ANCIENT LEXICONS & MULTI-ERA PERMUTATIONS (Ticket 27 | TB-160..165)│
│ • TB-160: Jastrow Part 2 Ingestion (Adding missing letters Nun through Tav: +16,000 w)  │
│ • TB-161: Unified Semitic Consonantal SQLite Schema (language IN ('hebrew', 'aramaic')) │
│ • TB-162: Removal of Biblical-Only Filter Restrictions across all pipeline services    │
│ • TB-163: Codex Sinaiticus, Vaticanus & Alexandrinus Ingestion into manuscripts.db     │
│ • TB-164: Non-Hebrew Speaker Permutation Table Component (ABC ➔ CBA ➔ CAB)             │
│ • TB-165: Hebrew Phonetic AI Agent Specification & Evaluator Bridge                    │
└───────────────────────────────────────────┬────────────────────────────────────────────┘
                                            │ Lexicon & Dictionaries Complete
                                            ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ WAVE 6: ADVANCED 24-BIT TRUECOLOR VISUALIZERS & SQUARE RADIAL WHEEL (Ticket 28 | ..175) │
│ • TB-166: 24-Bit TrueColor Hex Parser & ANSI-Safe Width Padding Formatter              │
│ • TB-167: Customizable User RGB Palette Manager (theme.config.json)                    │
│ • TB-168: Arrow-Free Color Trajectory Renderer (Emerald ① ➔ Mint ② ➔ Jade ③)          │
│ • TB-169: Luminance-Driven Work Isolation (100% Active Spotlight vs 30% Dimmed Slate)   │
│ • TB-170: Square Radial Wheel Cipher Renderer (22 sectors around 5x8 matrix perimeter) │
│ • TB-171: Jefferson Spindle Multi-Disk Cylinder Visualizer with Cyan/Magenta Bands     │
│ • TB-172: Hagelin M-209 Pin-Wheel Bank & Drum Lug Engagement Table                     │
│ • TB-173: Playfair Rectangle Corner Swap & Hill Modular Dot-Product Visualizers        │
│ • TB-174: Magic Square Step Fill & CSP Backtracking State Visualizer                   │
│ • TB-175: 3D Cube Slices & 4D Tesseract Temple Partition Visualizers                   │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Manual Operator Execution Guide

The unified runner script `scripts/run-new-phases-loop.mjs` handles scaffolding, auditing, and execution.

### Step 1: Check Current Status
```bash
node scripts/run-new-phases-loop.mjs --status
```
Outputs the completion percentage, pending tracer bullets, and active waves.

### Step 2: Scaffold All 22 Tri-Artifact Suites
```bash
node scripts/run-new-phases-loop.mjs --scaffold
```
Autonomously creates:
- 3 Ticket Directories (`projects/matrix-sdk/tickets/26-*`, `27-*`, `28-*`)
- 22 Issue Specifications (`issues/*/issue.md`)
- 22 Tri-Artifact Suites (`plan.md`, `context.md`, `ci.md`)
- Appends `TB-154` through `TB-175` to `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md`.

### Step 3: Run the DevEx Compliance Audit
```bash
node scripts/run-new-phases-loop.mjs --audit
```
Verifies that all 175 suites achieve **100.0% compliance** across SDK context, DevEx examples, BDD Given-When-Then criteria, and automated CI completion gates.

### Step 4: Dry-Run Inspection
```bash
node scripts/run-new-phases-loop.mjs --dry-run
```
Prints the exact execution commands and target files without running tests or modifying state.

### Step 5: Execute by Wave or Ticket
```bash
# Execute Wave 4 (Ticket 26: Feature Colocation)
node scripts/run-new-phases-loop.mjs --wave 4

# Execute Wave 5 (Ticket 27: Ancient Lexicons & Jastrow Part 2)
node scripts/run-new-phases-loop.mjs --wave 5

# Execute Wave 6 (Ticket 28: TrueColor Visualizers & Square Radial Wheel)
node scripts/run-new-phases-loop.mjs --wave 6

# Or execute an individual ticket
node scripts/run-new-phases-loop.mjs --ticket 26-feature-colocation-tydd
```

### Step 6: Full Autonomous Sequential Run
```bash
node scripts/run-new-phases-loop.mjs --run-all
```
Runs each tracer bullet through its Section 2 Definition of Done command until all 22 new tracer bullets are verified and passed.
