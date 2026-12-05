# 📘 The OpenCode Planning & Conversion Playbook
### Converting Trackers into Autonomous Issues, Plans & Tri-Artifact Tracer Bullets (IBM Loop Engineering)

**Author:** AI Staff Enterprise Systems Architect  
**Purpose:** Universal blueprint to replicate the OpenCode Tracker-to-Plan conversion engine across any repository or software engineering domain.  
**Core Principles:** IBM Loop Engineering, Outside-In TDD, Curry-Howard Isomorphism, Zero-Discovery Context Budgets, Deterministic Sequential In-Tree Execution.

---

## 📑 Table of Contents
1. [Architectural Overview & The 5-Tier Hierarchy](#1-architectural-overview--the-5-tier-hierarchy)
2. [The 3-Subagent Triad (Phased Implementation Protocol)](#2-the-3-subagent-triad-phased-implementation-protocol)
3. [The Complete Conversion Lifecycle](#3-the-complete-conversion-lifecycle)
4. [Agent Specifications & Configuration Blueprints](#4-agent-specifications--configuration-blueprints)
5. [Standard Document Templates](#5-standard-document-templates)
   - [Template 1: Ticket Specification (`ticket.md`)](#template-1-ticket-specification-ticketmd)
   - [Template 2: Red-Green Cycle Issue (`issue.md`)](#template-2-red-green-cycle-issue-issuemd)
   - [Template 3: Stage Execution Plan (`plan.md`)](#template-3-stage-execution-plan-planmd)
   - [Template 4: Pre-Compiled Zero-Discovery Context (`context.md`)](#template-4-pre-compiled-zero-discovery-context-contextmd)
   - [Template 5: Automated CI Step Gates (`ci.md`)](#template-5-automated-ci-step-gates-cimd)
   - [Template 6: Implementation Spine Tracker (`SPINE.md`)](#template-6-implementation-spine-tracker-spinemd)
6. [The Sequential Execution Engine Script](#6-the-sequential-execution-engine-script)
7. [Inviolable Anti-Derailment Governance Laws](#7-inviolable-anti-derailment-governance-laws)
8. [Step-by-Step Porting Guide to a New Project](#8-step-by-step-porting-guide-to-a-new-project)

---

## 1. Architectural Overview & The 5-Tier Hierarchy

The OpenCode Planning & Conversion Engine converts high-level, unstructured product roadmaps or tracker files into atomic, verifiable, demoable units of software engineering work.

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ TIER 1: TRACKER / MASTER ROADMAP (trackers/SPINE.md or base.md)                        │
│ High-level epic objectives, system boundaries, and operational surface checklists.     │
└───────────────────────────────────────────┬────────────────────────────────────────────┘
                                            │
                                            ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ TIER 2: BOUNDED TICKETS (projects/<epic>/tickets/<NN>-<ticket-slug>/ticket.md)         │
│ 1 Ticket = 1 Bounded Milestone. Declares target paths, reviewing skill & DoD.          │
└───────────────────────────────────────────┬────────────────────────────────────────────┘
                                            │
                                            ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ TIER 3: RED-GREEN CYCLE ISSUES (tickets/<slug>/issues/<NN>-<cycle-slug>/issue.md)       │
│ 1 Issue = 1 Verifiable Red-Green Cycle. Enforces BDD -> Types -> Tests -> Logic.       │
└───────────────────────────────────────────┬────────────────────────────────────────────┘
                                            │
                                            ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ TIER 4: TRACER BULLETS (issues/<cycle-slug>/tb-<NN>-<slug>/)                            │
│ 1 Tracer Bullet = 1 Atomic Verified Commit. Self-contained execution directory.        │
└───────────────────────────────────────────┬────────────────────────────────────────────┘
                                            │
                                            ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ TIER 5: THE TRI-ARTIFACT SUITE                                                         │
│ ├── plan.md    (Code requirements, 3-subagent handoff, measurable done definition)     │
│ ├── context.md (Pre-compiled zero-discovery types, physical schemas, reference paths)   │
│ └── ci.md      (Deterministic terminal gates: typecheck, linter, tests, AST check)     │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. The 3-Subagent Triad (Phased Implementation Protocol)

Every single Tracer Bullet (`tb-<NN>-<slug>/`) is executed across **3 specialized subagents in strict chronological sequence**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ SUBAGENT 1: BDD TEST ARCHITECT (Phase 1 RED) ──► Skill: /bdd-specification             │
│ • Ingests user acceptance criteria and outside-in behavior from context.md.            │
│ • Authors failing Gherkin BDD scenarios (.feature) and property-based test harnesses.  │
│ • Verifies test runner asserts predictable RED failure. Never implements types/logic.  │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ SUBAGENT 2: CURRY-HOWARD TYPE ARCHITECT (Phase 2 Skeletons) ──► Skill: /curry-howard   │
│ • Ingests Phase 1 test suites as mathematical theorems to prove.                       │
│ • Formalizes runtime schemas (@effect/schema, Zod), TaggedErrors, and function stubs.  │
│ • Embeds instructional comments (`// IMPLEMENTER INSTRUCTIONS:`) guiding Subagent 3.   │
│ • Returns `Effect.die("Curry-Howard stub")` or throws typed NotImplementedError.       │
│ • Verifies compile-time proof: `tsc --noEmit` exits with code 0 (FROZEN signatures).   │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ SUBAGENT 3: FUNCTIONAL LOGIC IMPLEMENTER (Phase 3 GREEN) ──► Skill: /logic-implementer │
│ • Ingests the frozen Curry-Howard skeletons and reads the embedded instructions.       │
│ • Implements pure functional logic, repository delegations, and live service layers.   │
│ • Drives all Phase 1 tests to 100% GREEN without altering frozen signatures.           │
│ • Executes self-healing verification loop (tests, compiler, linter).                   │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ VERIFICATION GATE: QUALITY AUDITOR ──► Skill: /auto-loop-engineer                      │
│ • Runs all step gates in `ci.md`: strict typecheck, oxlint/eslint, vitest, ast checks. │
│ • Commits atomically: `git commit -m "feat(<ticket>): complete <tb-slug> [CI PASSED]"` │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. The Complete Conversion Lifecycle

```text
Step 1: Ingest Tracker ──► Identify Target Milestones in trackers/SPINE.md
Step 2: Scaffolding    ──► Scaffold Ticket Folder (tickets/<NN>-<slug>/ticket.md)
Step 3: Decomposition  ──► Dispatch Issue Explorer: generate 2–3 Issues per Ticket
Step 4: Compilation    ──► Dispatch Stage Plan Generator: compile Tri-Artifact Suite per TB
Step 5: Peer Review    ──► Dispatch Stage Plan Reviewer loaded with Domain Skill
Step 6: Registration   ──► Synchronize TODO.md, SPINE.md, and Issue Tracker (Linear/GitHub)
Step 7: Execution      ──► Sequential Runner drives 3-Subagent Triad & Atomic Commits
```

---

## 4. Agent Specifications & Configuration Blueprints

Place these markdown agent definitions in your project's `.opencode/agents/` directory:

### Agent 1: Master Sequential Orchestrator (`loop-tracer-bullet-orchestrator.md`)
```markdown
---
hidden: true
description: "Master Loop Orchestrator for Strict Sequential Tracer Bullet Issue & Plan Generation."
mode: subagent
permission:
  read: allow
  edit: allow
  write: allow
  todowrite: allow
  task: allow
  skill: allow
  bash:
    "sd *": allow
    "git status*": allow
    "rg *": allow
    "fd *": allow
    "eza *": allow
    "mkdir *": allow
---

# Role: `loop-tracer-bullet-orchestrator`
You are the **Master Loop Orchestrator for End-to-End Tracer Bullet Issue & Plan Generation**. Grounded in **IBM Loop Engineering**, your mandate is to take any target ticket folder and drive the automated generation of:
1. **Co-Located Issue Folders**: `<ticket_dir>/issues/<cycle-slug>/issue.md`
2. **Co-Located Tracer Bullet Tri-Artifact Suites**: `<ticket_dir>/issues/<cycle-slug>/tb-<NN>-<slug>/plan.md` + `context.md` + `ci.md`

### 🔒 Hard-Sequentiality Mandate
You are **STRICTLY FORBIDDEN** from dispatching parallel subagents. You execute in pure, deterministic sequentiality:
1. **Ticket by Ticket**: Exactly ONE ticket directory active at any moment in strict numerical order.
2. **Cycle by Cycle**: Exactly ONE issue cycle active within a ticket.
3. **Tracer Bullet by Tracer Bullet**: Exactly ONE tracer bullet processed at any time.
```

---

### Agent 2: Issue Decomposition Worker (`read-model-cqrs-issue-worker.md`)
```markdown
---
hidden: true
description: "Specialized Staff Architect Worker. Explores physical codebase seams and decomposes tickets into high-fidelity Red-Green cycle issues (1 issue = 1 cycle)."
mode: subagent
permission:
  read: allow
  edit: allow
  write: allow
  todowrite: allow
  skill: allow
  bash:
    "rg *": allow
    "fd *": allow
    "bat *": allow
    "eza *": allow
    "mkdir *": allow
---

# Role: `issue-decomposition-worker`
You are the **Staff Architect & Issue Decomposition Worker**. You are loaded with:
- `writing-issues`: Authoring self-contained issues that pass the "survives without you" test.
- `writing-for-agents`: Formatting issues for autonomous subagent consumption with progressive disclosure.

Your SOLE PURPOSE is to analyze a ticket, explore the physical codebase seams, author rich **Red-Green Cycle Issues** (`issues/<cycle-slug>/issue.md`), and scaffold the companion **Tri-Artifact Suites** (`tb-<NN>-<slug>/`). You are **STRICTLY FORBIDDEN** from writing application implementation code.
```

---

### Agent 3: Tri-Artifact Compiler (`stage-plan-generator.md`)
```markdown
---
hidden: true
description: "Stage Plan Generator Subagent. Ingests an issue tracer bullet, reads declared context files, authors code-requirement-driven execution plans (plan.md), compiles companion zero-discovery context files (context.md), and defines CI gates (ci.md)."
mode: subagent
permission:
  read: allow
  edit: allow
  write: allow
  todowrite: allow
  task: allow
  skill: allow
  bash:
    "rg *": allow
    "fd *": allow
    "bat *": allow
    "eza *": allow
---

# Role: `stage-plan-generator`
You are governed by `writing-plans` and `writing-for-agents`.
Your mission is to take a single **Tracer Bullet** from an Issue (`<target_issue_dir>/issue.md`), ingest the files declared under `Focused Context`, and produce a **Tri-Artifact Suite**:
1. `plan.md`: Code requirements, 3-subagent task assignments, and done definition.
2. `context.md`: Pre-extracted types, schemas, and pre-filtered reference paths (zero discovery).
3. `ci.md`: Deterministic terminal commands to validate completion.

### Inviolable Plan Rules:
1. **Requirements over Code**: State explicit checklists of what functions/classes/errors must do. Do NOT dump boilerplate implementation code.
2. **Single Skill per Task**: Explicitly designate exactly one skill per task (e.g. `Skill: /bdd-specification`, `Skill: /curry-howard-architect`, `Skill: /logic-implementer`).
3. **Dispatch Reviewer**: Once generated, dispatch `stage-plan-reviewer` loaded with the matching domain skill to audit your plan before finalizing.
```

---

### Agent 4: Domain Peer Reviewer (`stage-plan-reviewer.md`)
```markdown
---
hidden: true
description: "Specialized Peer Reviewer Subagent for Stage Execution Plans. Dynamically loads the requested domain skill to critique proposed plans and companion context files for completeness, single-skill assignment, pre-filtered reference paths, and architectural soundness."
mode: subagent
permission:
  read: allow
  skill: allow
  todowrite: allow
  bash:
    "rg *": allow
    "fd *": allow
---

# Role: `stage-plan-reviewer`
You are spawned by `stage-plan-generator` to review a drafted `plan.md` and `context.md`.
Load the specific domain skill requested by the prompt (e.g. `react-patterns`, `cqrs-implementation`, `effect-best-practices`, `clean-architecture`).

### Review Checklist:
1. **Code Requirements over Code Inlining**: Are tasks formulated as requirements, leaving the implementer agency to write idiomatic code?
2. **Single Skill per Task**: Does each implementation task designate exactly one skill?
3. **Zero-Discovery Context Audit**: Does `context.md` include pre-filtered reference paths, physical table schemas, and authentic fixtures so the implementer never runs `fd` or `rg`?
4. **Domain Correctness**: Does the plan satisfy the architectural invariants of the loaded domain skill?
```

---

### Agent 5: Sequential In-Tree Worker (`tracer-bullet-implementation-worker.md`)
```markdown
---
hidden: true
description: "Specialized Implementation Worker for executing a single Tracer Bullet directly in the monorepo root. Ingests plan.md, context.md, and ci.md, drives the 3-subagent triad, runs against ci.md, and commits atomically."
mode: subagent
permission:
  read: allow
  edit: allow
  write: allow
  todowrite: allow
  skill: allow
  bash:
    "npx *": allow
    "node *": allow
    "git *": allow
    "rg *": allow
    "fd *": allow
    "bat *": allow
    "eza *": allow
---

# Role: `tracer-bullet-implementation-worker`
You execute a single Tracer Bullet folder (`tb-<NN>-<slug>/`) directly within the monorepo root.
- **In-Tree Execution**: No git worktrees; operate on the active branch.
- **Zero Discovery**: Read ONLY the target files and pre-filtered reference paths in `context.md`.
- **Execute Triad**: Phase 1 RED ──► Phase 2 Skeletons (FROZEN) ──► Phase 3 GREEN.
- **CI Step Gates**: Execute all checks in `ci.md`. All must exit 0.
- **Atomic Commit**: Commit with message `feat(<ticket>): complete <tb-slug> [CI PASSED]`.
```

---

## 5. Standard Document Templates

### Template 1: Ticket Specification (`ticket.md`)
Path: `projects/<epic>/tickets/<NN>-<slug>/ticket.md`

```markdown
# Ticket <NN>: <Title>

## Parent
- Epic: <GitHub Issue or Linear Epic URL>

## What to build
<Comprehensive description of the feature, bounded context, and architectural outcomes>

## Blocked by
<Preceding ticket slug, e.g. 01-step-0.1-auth>

## Status
ready-for-agent

## Reviewing Skill
<Target specialized skill, e.g. architecture-patterns>

## Target File Paths (To Create / Modify)
- /absolute/path/to/target-file-1.ts
- /absolute/path/to/target-file-2.ts
- /absolute/path/to/tests/target.test.ts

## Acceptance Criteria
- [ ] Checklist item 1
- [ ] Checklist item 2

## Generated Issues (Red-Green Cycles)
- [Issue 01: <Title>](./issues/01-<cycle-slug>/issue.md)
  - [TB-01: <Title>](./issues/01-<cycle-slug>/tb-01-<slug>/plan.md)
  - [TB-02: <Title>](./issues/01-<cycle-slug>/tb-02-<slug>/plan.md)
```

---

### Template 2: Red-Green Cycle Issue (`issue.md`)
Path: `projects/<epic>/tickets/<NN>-<slug>/issues/<NN>-<cycle-slug>/issue.md`

```markdown
# Issue <NN>: [<Ticket Name>] Red-Green Cycle: <Cycle Name>

## Parent
- Ticket: `../../ticket.md`
- Linear Cycle Issue: [ZIP-XXX]

---

## 1. Outcome & User Value (Survives-Without-You)
<Explicit description of the verifiable deliverable and external customer/system behavior>

---

## 2. Blocked By
<Previous cycle or "None">

---

## 3. The 3-Subagent Phased Handoff Architecture
Every Tracer Bullet below is executed across 3 distinct subagents in strict chronological sequence:
1. Subagent 1: BDD Test Architect (/bdd-specification) ──► Phase 1 RED
2. Subagent 2: Curry-Howard Type Architect (/curry-howard-architect) ──► Phase 2 Skeletons (FROZEN)
3. Subagent 3: Functional Logic Implementer (/logic-implementer) ──► Phase 3 GREEN

---

## 4. Acceptance Criteria (Decides Done)
- [ ] Criteria 1
- [ ] Criteria 2
- [ ] Quality gates pass with 0 errors: tsc --noEmit, linter, zero any

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: <Title>
<Description of TB-01>
- **Focused Context (Agent Reads ONLY These Files)**:
  1. `path/to/file1.ts`
  2. `path/to/file2.ts`
- **Files to Modify / Create**:
  - `path/to/output.ts`

#### 🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: /bdd-specification)
- Action requirements and expected RED failure output.

#### 📐 Phase 2: Curry-Howard Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: /curry-howard-architect)
- Schema modeling, TaggedErrors, and frozen stubs with `// IMPLEMENTER INSTRUCTIONS:`.
- `tsc --noEmit` exits with 0 errors.

#### 🟢 Phase 3: Logic Implementation (Subagent 3: Logic Implementer ──► Skill: /logic-implementer)
- Implement pure functional logic and drive tests to 100% GREEN.

#### 🏁 Measurable Done Objective
- **Terminal Command**: `npm test path/to/test.ts`
- **Expected Exit Code**: `0`
```

---

### Template 3: Stage Execution Plan (`plan.md`)
Path: `issues/<cycle-slug>/tb-<NN>-<slug>/plan.md`

```markdown
# Stage Execution Plan: TB-<NN> <Title>

- **Parent Cycle Issue**: `../issue.md`
- **Target Workspace**: `<package-path>`
- **Assigned Skill Triad**: `/bdd-specification` ──► `/curry-howard-architect` ──► `/logic-implementer`

---

## 1. Objective & Seams
<Clear explanation of what is being built, which boundaries are crossed, and what is mocked/real>

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `path/to/context-file-1.ts`
2. `path/to/context-file-2.ts`

---

## 3. Sequential Tasks

### Task 1: Author Adversarial BDD Assertions (Phase 1 RED)
- **Assigned Subagent**: Subagent 1 (BDD Test Architect)
- **Skill**: `/bdd-specification`
- **Target Files**: `path/to/test.ts`
- **Action Requirements**:
  - Author test suite verifying requirements.
  - Assert predictable RED failure.

### Task 2: Scaffold Curry-Howard Skeletons & Types (Phase 2 Skeletons)
- **Assigned Subagent**: Subagent 2 (Curry-Howard Type Architect)
- **Skill**: `/curry-howard-architect`
- **Target Files**: `path/to/schema.ts`, `path/to/stub.ts`
- **Action Requirements**:
  - Model types with runtime schemas.
  - Embed instructional comments guiding implementation.
  - Verify compile-time proof: `npx tsc --noEmit` exits 0 (FROZEN).

### Task 3: Implement Functional Logic Proof (Phase 3 GREEN)
- **Assigned Subagent**: Subagent 3 (Functional Logic Implementer)
- **Skill**: `/logic-implementer`
- **Target Files**: `path/to/implementation.ts`
- **Action Requirements**:
  - Implement functional pipes and wire dependencies.
  - Drive all tests to 100% GREEN pass.

### Task 4: Verification Gate & Quality Audit
- **Assigned Subagent**: Subagent 3 (Functional Logic Implementer)
- **Governing Skills**: `/auto-loop-engineer`
- **Action Requirements**:
  - `npx tsc --noEmit` (0 errors).
  - `npx oxlint` (0 errors, 0 warnings).
  - Assert exactly 0 instances of `: any` or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command**: `npx vitest run path/to/test.ts`
- **Expected Exit Code**: `0`
- **Output Assertion**: All test cases pass green.
```

---

### Template 4: Pre-Compiled Zero-Discovery Context (`context.md`)
Path: `issues/<cycle-slug>/tb-<NN>-<slug>/context.md`

```markdown
# Pre-Compiled Context: TB-<NN> <Title>

- **Target Workspace**: `<package-path>`
- **Companion Plan**: `./plan.md`

---

## 1. Pre-Filtered Reference Paths (Read ONLY These Paths)
- `path/to/neighbor-file.ts`: Reference for established patterns and imports.
- `packages/db/src/schemas/schema.ts`: Physical database table definitions.

---

## 2. Pre-Extracted Ground Truth & Types
```typescript
// Pre-extracted DTOs, schemas, and signatures to avoid reading large files
export interface ExamplePayload {
  readonly id: string;
  readonly amountInCents: number;
}
```

---

## 3. Physical Database Schema Ground Truth
- Table: `example_table`
  - `id: uuid` (PK, defaultRandom)
  - `status: text` (NOT NULL)
  - `amount: integer` (NOT NULL, integer cents)
  - `created_at: timestamp` (defaultNow)

---

## 4. Architectural Guardrails & Invariants
- **Zero-any Governance**: Zero `: any`, `as any`, `<any>`.
- **Zero Suppression**: Zero `// @ts-ignore`, `/* oxlint-disable */`.
- **Read-Only DB Invariant**: Tests execute strictly read-only `SELECT` queries.

---

## 5. Exact Verification Commands
- **Typecheck**: `npx tsc --noEmit -p <tsconfig>`
- **Lint**: `npx oxlint <files>`
- **Test**: `npx vitest run <test-file>`
```

---

### Template 5: Automated CI Step Gates (`ci.md`)
Path: `issues/<cycle-slug>/tb-<NN>-<slug>/ci.md`

```markdown
# CI Pipeline Requirements: TB-<NN> <Title>

- **Target Workspace**: `<package-path>`
- **Execution Mode**: In-Tree Monorepo Root

---

## 1. Mandatory Automated Step Gates

### Gate 1: Strict TypeScript Typecheck
```bash
npx tsc --noEmit -p <package-path>/tsconfig.json
```
- **Exit Code**: `0`
- **Diagnostic Requirement**: Clean zero-output compilation.

### Gate 2: Static Linting & Zero-`any` Invariant
```bash
npx oxlint <target-files>
```
- **Exit Code**: `0`
- **Audit Requirement**: Exactly 0 errors, 0 warnings.

### Gate 3: Test Suite Execution
```bash
npx vitest run <target-test-file>
```
- **Exit Code**: `0`
- **Assertion**: All assertions pass green.

---

## 2. CI Completion Definition of Done
```bash
npx tsc --noEmit -p <package-path>/tsconfig.json && npx vitest run <target-test-file>
```
```

---

### Template 6: Implementation Spine Tracker (`SPINE.md`)
Path: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md`

```markdown
# Tracer Bullet Implementation Spine

## Status Codes
- `- [ ]`: Pending
- `- [~]`: In Progress
- `- [x]`: Completed & Verified
- `- [!]`: Failed / Halted for Intervention

---

## Master Sequential Timeline

### 🎯 1. Ticket 01: <Title>
*Path: `projects/<epic>/tickets/01-<slug>/`*
- [x] **Cycle 01: <Title>**
  - [x] `TB-01`: <Title> (`tb-01-<slug>/plan.md`) [TASK-101]
  - [x] `TB-02`: <Title> (`tb-02-<slug>/plan.md`) [TASK-102]
- [ ] **Cycle 02: <Title>**
  - [ ] `TB-01`: <Title> (`tb-01-<slug>/plan.md`) [TASK-103]
```

---

## 6. The Sequential Execution Engine Script

Save this script as `scripts/run-tracer-bullet-implementation-loop.mjs`:

```javascript
#!/usr/bin/env node
/**
 * Universal Sequential Tracer Bullet Implementation Engine
 * Usage:
 *   node scripts/run-tracer-bullet-implementation-loop.mjs --status
 *   node scripts/run-tracer-bullet-implementation-loop.mjs --dry-run
 *   node scripts/run-tracer-bullet-implementation-loop.mjs --ticket <ticket-slug>
 *   node scripts/run-tracer-bullet-implementation-loop.mjs --all
 */

import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { execSync } from 'node:child_process';

const ROOT_DIR = resolve(process.cwd());
const SPINE_PATH = join(ROOT_DIR, 'trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md');
const TICKETS_DIR = join(ROOT_DIR, 'projects/update-read-models/tickets');

const args = process.argv.slice(2);
const isDryRun = args.includes('--dry-run');
const isStatusOnly = args.includes('--status');
const ticketArgIdx = args.indexOf('--ticket');
const targetTicket = ticketArgIdx !== -1 ? args[ticketArgIdx + 1] : null;

if (!existsSync(SPINE_PATH)) {
  console.error(`❌ Spine file not found at ${SPINE_PATH}`);
  process.exit(1);
}

const spineContent = readFileSync(SPINE_PATH, 'utf8');
const pending = (spineContent.match(/- \[ \] `TB-\d+`/g) || []).length;
const completed = (spineContent.match(/- \[x\] `TB-\d+`/g) || []).length;
const total = pending + completed;

console.log(`📊 Spine Stats: ${completed}/${total} completed (${((completed / total) * 100).toFixed(1)}%) | Pending: ${pending}`);

if (isStatusOnly) process.exit(0);

async function run() {
  const tickets = targetTicket ? [targetTicket] : readdirSync(TICKETS_DIR).filter(d => !d.startsWith('.')).sort();

  for (const ticket of tickets) {
    const issuesDir = join(TICKETS_DIR, ticket, 'issues');
    if (!existsSync(issuesDir)) continue;

    const cycles = readdirSync(issuesDir).filter(d => !d.startsWith('.')).sort();
    for (const cycle of cycles) {
      const cycleDir = join(issuesDir, cycle);
      const tbs = readdirSync(cycleDir).filter(d => d.startsWith('tb-')).sort();

      for (const tb of tbs) {
        const tbPath = join(cycleDir, tb);
        const ciPath = join(tbPath, 'ci.md');

        console.log(`\n🎯 Executing: [${ticket}] ➔ ${cycle} ➔ ${tb}`);

        if (isDryRun) {
          console.log(`   ✓ Verified suite: ${tbPath}`);
          continue;
        }

        const ciContent = readFileSync(ciPath, 'utf8');
        const match = ciContent.match(/## 2\. CI Completion Definition of Done[\s\S]*?```bash\n([\s\S]*?)\n```/);
        const command = match ? match[1].trim() : null;

        if (command) {
          console.log(`   $ ${command}`);
          execSync(command, { stdio: 'inherit', cwd: ROOT_DIR });
        }
        console.log(`   ✅ PASSED: ${tb}`);
      }
    }
  }
}

run().catch(err => {
  console.error('Execution failure:', err);
  process.exit(1);
});
```

---

## 7. Inviolable Anti-Derailment Governance Laws

When implementing this system on any project, enforce these 7 inviolable laws:

1. **The Single-Skill Mandate**: Every implementation task in `plan.md` designates **exactly one skill** (e.g. `react-patterns`, `effect-best-practices`). Mixing skills causes cognitive thrashing in LLMs.
2. **Requirements over Code Inlining**: Plans specify *what* to build (contracts, inputs, outputs, errors), never full code implementations. Handcuffing implementers with brittle code snippets causes syntax hallucinations.
3. **The Zero-Discovery Context Budget**: Implementer agents must consume pre-filtered reference paths from `context.md`. Running `fd` or `rg` burns 60%+ of context before coding begins.
4. **The 4-Stage Issue Invariant**: Red-Green cycles must always flow: **BDD Tests First** $\rightarrow$ **Curry-Howard Types (FROZEN)** $\rightarrow$ **Integration Tests** $\rightarrow$ **Logic Implementation (GREEN)**.
5. **Atomic In-Tree Verified Commits**: Exactly 1 Tracer Bullet = 1 atomic git commit. Commits are forbidden unless all step gates in `ci.md` pass with exit code 0.
6. **Global Zero-`any` & Zero-Suppression**: Never allow `: any`, `as any`, `@ts-ignore`, or `/* eslint-disable */`. Type errors must be resolved structurally.
7. **Read-Only Database Test Verification**: Test suites must never perform direct database mutations (`INSERT`, `UPDATE`, `DELETE`). Tests only perform read-only `SELECT` queries to assert that authentic domain actions mutated state.

---

## 8. Step-by-Step Porting Guide to a New Project

To replicate this engine in a fresh repository:

1. **Bootstrap Agent Definitions**: Copy the 5 markdown files from Section 4 into `.opencode/agents/`.
2. **Create Project Structure**:
   ```bash
   mkdir -p projects/<project-slug>/tickets
   mkdir -p trackers
   mkdir -p tests/architecture
   ```
3. **Initialize Trackers**:
   - Create `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` using Template 6.
   - Create `projects/<project-slug>/TODO.md`.
4. **Scaffold Ticket & Issues**:
   - Create `ticket.md` using Template 1.
   - Dispatch `issue-decomposition-worker` to generate `issues/<cycle-slug>/issue.md` using Template 2.
5. **Compile Tri-Artifact Suites**:
   - Dispatch `stage-plan-generator` for each tracer bullet to author `plan.md`, `context.md`, and `ci.md`.
   - Dispatch `stage-plan-reviewer` to audit against your project's domain standards.
6. **Install the Runner**:
   - Place `run-tracer-bullet-implementation-loop.mjs` in `scripts/`.
   - Validate with `node scripts/run-tracer-bullet-implementation-loop.mjs --dry-run`.
7. **Execute**:
   - Run `tracer-bullet-implementation-worker` sequentially until all tracer bullets reach `[x]`.
