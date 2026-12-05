# 🚀 Master Porting & Installation Guide
## Replicating the Parallel Autonomous Implementation Engine on Any Codebase
### Powered by Caveman Session Kernel, Ralph Continuous Autonomy, and Multi-Worker Wave Concurrency

**Author:** AI Staff Systems Architect  
**Scope:** Universal blueprint to port the OpenCode 5-Tier Decomposition, Ralph Autonomy Loop, Caveman Spend Ledger, and Parallel Implementation Engine into any repository.

---

## 📑 Table of Contents
1. [System Architecture Overview](#1-system-architecture-overview)
2. [Prerequisites & Dependencies](#2-prerequisites--dependencies)
3. [Step 1: Workspace Directory Scaffolding](#step-1-workspace-directory-scaffolding)
4. [Step 2: Caveman Stack Setup & Durable Store](#step-2-caveman-stack-setup--durable-store)
5. [Step 3: OpenCode Subagent Definitions](#step-3-opencode-subagent-definitions)
6. [Step 4: The 5-Tier Tri-Artifact Standards](#step-4-the-5-tier-tri-artifact-standards)
7. [Step 5: The Advisory Git Commit Mutex Engine](#step-5-the-advisory-git-commit-mutex-engine)
8. [Step 6: CLI Runner & Audit Scripts](#step-6-cli-runner--audit-scripts)
9. [Step 7: The 3-Wave Execution Runbook](#step-7-the-3-wave-execution-runbook)
10. [Anti-Derailment Governance Laws](#anti-derailment-governance-laws)

---

## 1. System Architecture Overview

The system bridges **five foundational paradigms**:
1. **IBM Loop Engineering (5-Tier Hierarchy):** Roadmaps ➔ Bounded Tickets ➔ Red-Green Issues ➔ Tracer Bullets ➔ Tri-Artifact Suites (`plan.md`, `context.md`, `ci.md`).
2. **Caveman Session Kernel (`@caveman-ai/agent`):** Spend receipts, SQLite durable store (`journal.sqlite`), budget caps (max 5 iterations), and zero-waste crash resumption.
3. **Caveman Token Compression (`/caveman full`):** Eliminates tool-call narration, pleasantries, articles, and filler, slashing prompt/completion tokens by 60–80%.
4. **Ralph Continuous Autonomy Loop (`vercel-labs/ralph-loop-agent`):** Two-tier nested loop where code is continually evaluated against real terminal gates, injecting exact errors for self-healing until 100% green.
5. **Multi-Worker Wave Concurrency:** Partitioning the work into 5 disjoint filesystem batches running in parallel, synchronized via an advisory filesystem commit mutex (`.git/opencode-commit.lock`).

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        PARALLEL AUTONOMOUS ENGINE ARCHITECTURE                         │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ 1. WAVE 0: FOUNDATIONS BARRIER                                                         │
│    Worker 1 Solo ──► Purge / Clean Baseline / Core Primitives / Domain Errors          │
│                                                                                        │
│ 2. WAVE 1: 5 CONCURRENT WORKERS (Mutually Exclusive Subsystems)                        │
│    ├── Worker 1 (Batch 1): Core Models & Optics                                        │
│    ├── Worker 2 (Batch 2): Ingestion & Analysis Subsystems                             │
│    ├── Worker 3 (Batch 3): Algorithmic Transformation Engines                          │
│    ├── Worker 4 (Batch 4): Search, Sieve & Invariant Systems                           │
│    └── Worker 5 (Batch 5): Persistence, Workflows & Visualizers                        │
│                                                                                        │
│ 3. PER TRACER BULLET: RALPH AUTONOMY + CAVEMAN KERNEL                                  │
│    ├── Check .caveman/journal.sqlite (if VERIFIED ➔ SKIP, zero cost)                   │
│    ├── Phase 1 RED: Author failing BDD test suite                                      │
│    ├── Phase 2 Skeletons: Compile-time proof (FROZEN signatures)                       │
│    ├── Phase 3 GREEN: Pure functional logic & documentation                            │
│    ├── Ralph Evaluation: Gates 1, 2, 3 (self-healing loop, max 5 turns)                │
│    └── Mutex Commit: Acquire lock ➔ Commit `feat(...): ... [CI PASSED]` ➔ Settle receipt│
│                                                                                        │
│ 4. WAVE 2: UNIFIED CONVERGENCE & RELEASE CERTIFICATION                                │
│    Worker 5 Solo ──► Master Client / E2E Seams / Packaging / Zero-Defect Gate          │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Prerequisites & Dependencies

### Required Runtime & Tools:
- **Node.js:** v20+ or **Bun:** v1.1+
- **Git:** 2.40+
- **Package Dependencies:**
  ```bash
  # In your target project:
  npm install --save-dev @libsql/client typescript
  # or
  bun add -d @libsql/client typescript
  ```

---

## Step 1: Workspace Directory Scaffolding

Run this setup script in the root of your target project:

```bash
#!/usr/bin/env bash
set -euo pipefail

# 1. Scaffolding directory tree
mkdir -p .caveman
mkdir -p .opencode/agents
mkdir -p trackers
mkdir -p projects/target-project/tickets
mkdir -p scripts

echo "✅ Directories scaffolded."
```

---

## Step 2: Caveman Stack Setup & Durable Store

### A. Create Configuration: `.caveman/config.json`
```json
{
  "name": "target-project-engine",
  "version": "1.0.0",
  "mode": "direct",
  "journal": {
    "engine": "sqlite",
    "path": ".caveman/journal.sqlite"
  },
  "budget": {
    "maxIterationsPerTracerBullet": 5,
    "onExhausted": "halt-for-intervention"
  },
  "concurrency": {
    "maxParallelBatches": 5,
    "mutexLockFile": ".git/opencode-commit.lock",
    "mutexRetryLimit": 20,
    "mutexRetryDelayMs": 250
  },
  "commit": {
    "standard": "caveman-commit",
    "pattern": "feat({ticketSlug}): complete {tbSlug} [CI PASSED]"
  }
}
```

### B. Create Relational Ledger Schema: `.caveman/schema.sql`
```sql
CREATE TABLE IF NOT EXISTS tracer_bullet_journal (
  tb_id TEXT PRIMARY KEY,
  ticket_slug TEXT NOT NULL,
  cycle_slug TEXT NOT NULL,
  tb_slug TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('PENDING', 'RUNNING', 'VERIFIED', 'FAILED')),
  iterations_count INTEGER DEFAULT 0,
  duration_ms INTEGER DEFAULT 0,
  commit_hash TEXT,
  command TEXT,
  receipt_json TEXT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_tb_ticket ON tracer_bullet_journal (ticket_slug);
CREATE INDEX IF NOT EXISTS idx_tb_status ON tracer_bullet_journal (status);
```

---

## Step 3: OpenCode Subagent Definitions

Install the two core agent manifests under `.opencode/agents/`:

### A. The Master Orchestrator: `.opencode/agents/sdk-implementation-parallel-orchestrator.md`
```markdown
---
hidden: true
description: "Master Parallel Implementation Orchestrator driving 3 waves and 5 batch workers."
mode: primary
permission:
  read: allow
  write: allow
  edit: allow
  todowrite: allow
  task:
    "sdk-batch-implementation-worker": allow
  skill: allow
  bash:
    "node *": allow
    "git status*": allow
    "git diff*": allow
    "git commit*": allow
---

# Role: `sdk-implementation-parallel-orchestrator`

You govern the automated execution of all tickets and tracer bullets in accordance with `SDK_IMPLEMENTATION_PARALLEL_WORKFLOW.md`.

## Execution Protocol:
1. **Wave 0 (Foundations Barrier):** Spawn Worker 1 on Tickets 01-03. Wait until complete.
2. **Wave 1 (5-Worker Parallel Engine):** Concurrently spawn 5 parallel `sdk-batch-implementation-worker` instances across Batches 1 to 5 in a single turn.
3. **Wave 2 (Release Gatekeeper):** Spawn Worker 5 on final convergence ticket (E2E & Packaging).
```

### B. The Batch Worker: `.opencode/agents/sdk-batch-implementation-worker.md`
```markdown
---
hidden: true
description: "Staff Systems Implementer driving the Ralph Continuous Autonomy Loop under strict Caveman token compression."
mode: subagent
permission:
  read: allow
  write: allow
  edit: allow
  todowrite: allow
  skill: allow
  bash:
    "bun test*": allow
    "npm test*": allow
    "bun x tsc*": allow
    "npx tsc*": allow
    "git status*": allow
    "git diff*": allow
    "git commit*": allow
    "git add*": allow
    "mkdir *": allow
    "rm *": allow
    "test *": allow
    "node *": allow
---

# Role: `sdk-batch-implementation-worker`

## 🪨 Caveman Mode Enforcement (Active / Full)
- Drop articles, filler (just/really/basically), pleasantries, hedging.
- **Zero tool-call narration:** Never announce tool calls. Fire tools direct.
- **Terse Pattern:** `[TB-ID] [action] [status]. [next step].`
- **Errors:** Quote shortest decisive failure line only. Never dump multi-page raw logs.
- **Commit messages:** Strict `caveman-commit` format (`feat(<scope>): complete <tb> [CI PASSED]`).

## Dual-Path Execution Model:
- **Infrastructure / Purge Tasks:** Verify baseline ➔ audit references ➔ execute filesystem deletion ➔ verify static gate.
- **Code Quads:** Phase 1 RED (`<fn>.test.ts`) ➔ Phase 2 Skeletons (`<fn>.types.ts`, compile exit 0) ➔ Phase 3 GREEN (`<fn>.ts`, `index.ts`) ➔ Phase 4 CI Gate.

## Ralph Continuous Evaluation & Mutex Commit:
1. Execute `ci.md` Definition of Done command.
2. If failed: Extract decisive error, heal code without touching frozen signatures, re-evaluate (max 5 turns).
3. If passed:
   - Mark `- [x]` in `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md`.
   - Acquire mutex lock `.git/opencode-commit.lock`.
   - Commit: `git commit -m "feat(<ticket>): complete <tb> [CI PASSED]"`.
   - Release mutex lock.
   - Record receipt in `.caveman/journal.sqlite`.
```

---

## Step 4: The 5-Tier Tri-Artifact Standards

Every Tracer Bullet folder (`tb-01-<slug>/`) must contain three standardized artifacts:

### 1. `context.md` (Zero-Discovery Budget)
```markdown
# Context: TB-01 <Component Name>
## 1. Architectural Position & System Role
<Explain what subsystem this belongs to, upstream producers, downstream consumers>

## 2. DevEx Specification
<Runnable canonical TypeScript example showing construction overloads, fluent chaining>

## 3. The Documentation Law
<Requirement for TSDoc on every method: formulas, $O(n)$ complexity, @example>

## 4. Pre-Extracted Target Files & Contracts
- Types: `path/to/<fn>.types.ts`
- Tests: `path/to/<fn>.test.ts`
- Implementation: `path/to/<fn>.ts`
- Barrel: `path/to/index.ts`
```

### 2. `plan.md` (Stage Execution Plan)
```markdown
# Plan: TB-01 <Component Name>
## 4-Task Implementation Sequence:
- **Task 1: BDD Tests First (Phase 1 RED):**
  Author Given-When-Then test cases. Run test and verify exit code 1.
- **Task 2: Curry-Howard Skeletons (Phase 2 Skeletons):**
  Formalize strict readonly types. Author compiling stub. Assert compile exit code 0 (FROZEN).
- **Task 3: Pure Logic Implementation (Phase 3 GREEN):**
  Implement pure deterministic logic. Re-export in index.ts.
- **Task 4: CI Gatekeeper & Quality Audit:**
  Execute Gates 1, 2, 3 in ci.md.
```

### 3. `ci.md` (Automated Step Gates & Definition of Done)
```markdown
# CI Gates: TB-01 <Component Name>
## 1. Mandatory Automated Step Gates
### Gate 1: Typecheck
`bun x tsc -p ./tsconfig.json --noEmit`
### Gate 2: Test Runner
`bun test path/to/<fn>.test.ts`
### Gate 3: Static Audit
`! grep -E "(: any|as any|@ts-ignore)" path/to/*.ts`

## 2. CI Completion Definition of Done
```bash
bun x tsc -p ./tsconfig.json --noEmit && bun test path/to/<fn>.test.ts
```
```

---

## Step 5: The Advisory Git Commit Mutex Engine

When multiple workers execute in parallel, they will collide on `.git/index.lock`. We solve this by wrapping `git commit` in an advisory filesystem lock:

```javascript
// Mutex Lock Algorithm
function acquireCommitMutex(lockFile, maxRetries = 20, retryDelayMs = 250) {
  let attempts = 0;
  while (existsSync(lockFile)) {
    if (attempts >= maxRetries) {
      unlinkSync(lockFile); // Break stale lock
      break;
    }
    const jitter = Math.floor(Math.random() * 100);
    // Micro-sleep using Atomics.wait
    execSync(`node -e 'Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ${retryDelayMs + jitter})'`);
    attempts++;
  }
  writeFileSync(lockFile, `${process.pid} ${Date.now()}`);
}

function releaseCommitMutex(lockFile) {
  if (existsSync(lockFile)) unlinkSync(lockFile);
}
```

---

## Step 6: CLI Runner & Audit Scripts

Save the universal runner as `scripts/run-parallel-implementation.mjs`:
```bash
chmod +x scripts/run-parallel-implementation.mjs
```

### Capabilities:
- `--status`: Renders real-time dashboard combining spine checkboxes and `.caveman/journal.sqlite` receipts.
- `--dry-run`: Validates command resolution across all tickets.
- `--wave <0|1|2>`: Runs a specific wave.
- `--batch <1-5>`: Runs an isolated single batch worker.
- `--all-parallel`: Spawns 5 parallel child processes with isolated stdout/stderr streams.

---

## Step 7: The 3-Wave Execution Runbook

To repeat this setup on a new repository:

1. **Scaffold Tracker & Tri-Artifacts:**
   Run the planning orchestrator to generate `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` and all `plan.md`, `context.md`, `ci.md` files.
2. **Audit Plans:**
   ```bash
   node scripts/audit-sdk-plans-devex.mjs
   ```
   Assert 100% compliance before starting implementation.
3. **Run Wave 0 (Foundations):**
   ```bash
   node scripts/run-parallel-implementation.mjs --wave 0
   ```
   Verifies cleanup, global errors, and core primitives.
4. **Launch Wave 1 (5-Way Parallel Engine):**
   ```bash
   node scripts/run-parallel-implementation.mjs --all-parallel
   ```
   All 5 workers execute simultaneously across their disjoint directories.
5. **Launch Wave 2 (Final Release Gate):**
   ```bash
   node scripts/run-parallel-implementation.mjs --wave 2
   ```
   Runs E2E verification, packaging, and final monorepo audit.

---

## Anti-Derailment Governance Laws

1. **Zero Ambient Discovery:** Workers must NEVER run broad exploratory searches (`grep -r`, `find`). Everything needed must be in `context.md`.
2. **Frozen Signature Invariant:** Once Phase 2 skeletons compile (`tsc --noEmit` exits 0), downstream logic implementers are STRICTLY FORBIDDEN from altering function signatures.
3. **Caveman Token Discipline:** Zero tool narration in agent chat. Chat is for concise status signals only.
4. **Crash Resumption Proof:** Every completed tracer bullet must be journaled in SQLite. If a process dies, restarting it skips all verified bullets with zero token waste.
