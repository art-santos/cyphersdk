# Issue 01: [Cleanup Frontend Artifacts] Red-Green Cycle: Remove Game Client & HTML Artifacts

## Parent
- Ticket: `../../ticket.md`
- Tracker Task: `GEOMETRIC_MATRIX_SDK_TRACKER.md` Task 1.1
- Spine Reference: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` TB-01

---

## 1. Problem & Context (Why This Matters)
The `@geometry/matrix-sdk` repository contains legacy game client components, WebGL renderers, Three.js bindings, Troika SDF text renderers, and HTML harnesses located in `geometry/src/game-client/`, `geometry/demo-game-client.ts`, and `geometry/cipher_game.html`.

When executing `bun test`, the test runner attempts to load `geometry/src/game-client/components-2d/matrix-2d-view.test.ts`, which invokes `require("three")` asynchronously, crashing test discovery with:
`TypeError: require() async module ... is unsupported`
and emitting WebGL SDF canvas and font XMLHttpRequest warnings.

These frontend artifacts violate the headless mathematical architecture of `@geometry/matrix-sdk`, which is designed as an offline in-memory embedded SDK (`CipherSDK`). To support the 50-step deciphering lifecycle, all frontend visualizer code must be decoupled from the core library.

---

## 2. Outcome & User Value (Survives-Without-You)
The repository is completely purged of `geometry/src/game-client/`, `geometry/demo-game-client.ts`, and `geometry/cipher_game.html`. Running `git status` confirms the clean deletion of all frontend game files, and test runs execute headlessly in Bun with zero Three.js warnings or async module import crashes.

Key Deliverables:
1. **Headless Execution:** Pure CLI / Bun / Node.js test execution without canvas or WebGL DOM dependencies.
2. **Deterministic Baseline:** Zero async CommonJS module crashes or unhandled promise rejections.
3. **The Documentation Law:** Purge manifests, scripts, and architectural invariants are exhaustively documented with explicit mathematical bounds and step-by-step verification commands.

---

## 3. The 3-Subagent Phased Handoff Architecture

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Verifies existing failure mode by executing `bun test geometry/src/game-client/components-2d/matrix-2d-view.test.ts` to capture the exact failure signature (`THREE_CJS_DEPRECATED` / async module unsupported).
   - Verifies the presence of `"demo:game"` script in `package.json`.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Audits all references across `package.json`, `geometry/index.ts`, and `geometry/tsconfig.json` to guarantee zero dangling imports upon deletion.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Deletes `geometry/src/game-client/` recursively.
   - Deletes `geometry/demo-game-client.ts` and `geometry/cipher_game.html`.
   - Removes `"demo:game"` script from `package.json`.
   - Verifies clean test baseline using `bun test geometry/calculator.test.ts`.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: strict TypeScript compilation and static filesystem purge verification.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] Directory `geometry/src/game-client/` does not exist on disk (`test ! -d geometry/src/game-client`).
- [ ] File `geometry/demo-game-client.ts` does not exist on disk (`test ! -f geometry/demo-game-client.ts`).
- [ ] File `geometry/cipher_game.html` does not exist on disk (`test ! -f geometry/cipher_game.html`).
- [ ] Script `"demo:game"` is removed from `package.json`.
- [ ] Residual import audit passes: zero occurrences of `game-client` in `geometry/index.ts`, `geometry/cli.ts`, `geometry/server.ts`.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with code `0`.
- [ ] `bun test geometry/calculator.test.ts` exits with code `0`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: `tb-01-remove-game-artifacts`
*Path: `issues/01-remove-game-artifacts/tb-01-remove-game-artifacts/`*
- **Tri-Artifact Suite:**
  - `plan.md`: Stage execution plan specifying tasks, subagents, and verification commands.
  - `context.md`: Pre-compiled zero-discovery context with purge manifests and SDK architecture.
  - `ci.md`: Deterministic automated step gates.
