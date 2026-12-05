# Issue 06: [Positive Pattern Engine] Red-Green Cycle: Continuous Eulerian Circuit Graph Validator Quad

## Parent
- Ticket: `../../ticket.md`
- Linear Cycle Issue: [TB-115]

---

## 1. Outcome & User Value (Survives-Without-You)
In authentic geometric matrix decipherments, candidate word paths are not isolated fragments; they link together head-to-tail across common letter nodes to trace continuous closed circuits (Eulerian circuits) traversing the entire matrix. Operating at Step 45 of the 50-step deciphering lifecycle, this issue delivers `validateEulerianCircuit` under `geometry/src/pattern-engine/positive-engine/eulerian-circuit-validator/`, validating graph connectivity and closed-loop continuity.

---

## 2. Blocked By
- Issue 05: Keystone Junction Nodal Degree Analyzer Quad (`../05-keystone-junction-analyzer/issue.md`)

---

## 3. The 3-Subagent Phased Handoff Architecture
Every Tracer Bullet below is executed across 3 distinct subagents in strict chronological sequence:
1. Subagent 1: BDD Test Architect (`/bdd-specification`) ──► Phase 1 RED
2. Subagent 2: Curry-Howard Type Architect (`/curry-howard`) ──► Phase 2 Skeletons (FROZEN SIGNATURES)
3. Subagent 3: Functional Logic Implementer (`/implement`) ──► Phase 3 GREEN

---

## 4. Acceptance Criteria (Decides Done)
- [ ] Validates head-to-tail continuity ($v_{\text{end}, i} = v_{\text{start}, i+1}$) across path segments.
- [ ] Validates closed circuit condition ($v_{\text{end}, k-1} = v_{\text{start}, 0}$).
- [ ] Reassembles unordered path segments into valid Eulerian chains where possible.
- [ ] Identifies disconnected orphan segments.
- [ ] Strict type safety: zero `: any`, zero `@ts-ignore`, 100% test pass via `bun test geometry/src/pattern-engine/positive-engine/eulerian-circuit-validator/eulerian-circuit-validator.test.ts`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: Continuous Eulerian Circuit Graph Validator Quad
Deliver the complete Function-as-a-Component (FaaC) quad under `geometry/src/pattern-engine/positive-engine/eulerian-circuit-validator/`.
- **Focused Context (Agent Reads ONLY These Files)**:
  1. `context.md` (Pre-compiled zero-discovery contracts, types, and DevEx specs)
  2. `geometry/RULES.md` (Geometric path continuity and graph walk criteria)
  3. `geometry/src/core/grid/grid.types.ts` (`Coordinate`)
- **Files to Modify / Create**:
  - `geometry/src/pattern-engine/positive-engine/eulerian-circuit-validator/eulerian-circuit-validator.types.ts`
  - `geometry/src/pattern-engine/positive-engine/eulerian-circuit-validator/eulerian-circuit-validator.test.ts`
  - `geometry/src/pattern-engine/positive-engine/eulerian-circuit-validator/eulerian-circuit-validator.ts`
  - `geometry/src/pattern-engine/positive-engine/eulerian-circuit-validator/index.ts`

#### 🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: /bdd-specification)
- Author `eulerian-circuit-validator.test.ts` specifying:
  - Closed circuit validation.
  - Open continuous trail validation.
  - Disconnected segment reporting.
  - Unordered path reassembly.
  - Output immutability.
- Verify `bun test geometry/src/pattern-engine/positive-engine/eulerian-circuit-validator/eulerian-circuit-validator.test.ts` fails predictably (RED).

#### 📐 Phase 2: Curry-Howard Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: /curry-howard)
- Author `eulerian-circuit-validator.types.ts` defining path, report, and validator function types.
- Author `eulerian-circuit-validator.ts` skeleton with typed function stub satisfying The Documentation Law.
- Author `index.ts` re-exporting function and types.
- Verify `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits 0 (FROZEN).

#### 🟢 Phase 3: Logic Implementation (Subagent 3: Logic Implementer ──► Skill: /implement)
- Implement graph adjacency builder and Eulerian trail reassembly algorithm.
- Deeply freeze report.
- Drive all tests in `eulerian-circuit-validator.test.ts` to GREEN.

#### 🏁 Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/pattern-engine/positive-engine/eulerian-circuit-validator/eulerian-circuit-validator.test.ts`
- **Expected Exit Code**: `0`
