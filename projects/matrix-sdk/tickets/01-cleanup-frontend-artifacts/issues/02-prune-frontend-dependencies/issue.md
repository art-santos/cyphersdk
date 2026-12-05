# Issue 02: [Cleanup Frontend Artifacts] Red-Green Cycle: Prune Frontend Dependencies

## Parent
- Ticket: `../../ticket.md`
- Tracker Task: `GEOMETRIC_MATRIX_SDK_TRACKER.md` Task 1.2
- Spine Reference: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` TB-02

---

## 1. Problem & Context (Why This Matters)
The monorepo manifest `package.json` contains legacy dependencies tied exclusively to browser rendering, WebGL scenes, and DOM animations:
- `three`
- `@types/three`
- `troika-three-text`
- `gsap`
- `xstate`

At the same time, `@geometry/matrix-sdk` is an offline mathematical SDK that requires foundational linear algebra and offline database libraries:
- `@libsql/client` (offline embedded SQLite for hypothesis tracking)
- `ml-matrix` (matrix linear algebra and decomposition)
- `mathjs` (symbolic and matrix determinants)
- `@prisma/client` (cryptanalytic event storage)

Retaining frontend dependencies causes unnecessary bundle weight, type definition conflicts, and risks accidental browser DOM coupling in pure mathematical algorithms.

---

## 2. Outcome & User Value (Survives-Without-You)
All frontend-only dependencies (`three`, `@types/three`, `troika-three-text`, `gsap`, `xstate`) are pruned from `package.json`. Computational dependencies (`@libsql/client`, `ml-matrix`, `mathjs`, `@prisma/client`) are codified, and `bun.lock` is cleanly synchronized.

Key Deliverables:
1. **Lean Package Footprint:** Completely decouples headless mathematical computation from browser rendering engines.
2. **Deterministic Algebra Support:** Explicitly locks linear algebra (`ml-matrix`, `mathjs`) and SQLite persistence (`@libsql/client`).
3. **The Documentation Law:** Dependency architectures, manifest configurations, and ring arithmetic utilities feature exhaustive TSDoc explanations and complexity specifications.

---

## 3. The 3-Subagent Phased Handoff Architecture

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Asserts the presence of obsolete packages in `package.json` and verifies that the check fails (RED) until pruned.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Models the manifest dependencies without frontend libraries.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Runs `bun remove three @types/three troika-three-text gsap xstate`.
   - Runs `bun add @prisma/client`.
   - Confirms `bun pm ls` resolves cleanly.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun x tsc`, `bun test`, and manifest checks.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] `package.json` does NOT contain `"three"`, `"@types/three"`, `"troika-three-text"`, `"gsap"`, or `"xstate"`.
- [ ] `package.json` contains `"@libsql/client"`, `"ml-matrix"`, `"mathjs"`.
- [ ] `bun pm ls` resolves dependencies without errors.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with code `0`.
- [ ] `bun test geometry/calculator.test.ts` exits with code `0`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: `tb-01-prune-frontend-dependencies`
*Path: `issues/02-prune-frontend-dependencies/tb-01-prune-frontend-dependencies/`*
- **Tri-Artifact Suite:**
  - `plan.md`: Stage execution plan specifying tasks, subagents, and verification commands.
  - `context.md`: Pre-compiled zero-discovery context with dependency contracts.
  - `ci.md`: Deterministic automated step gates.
