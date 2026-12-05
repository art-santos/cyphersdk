# TICKET-01: Cleanup & Removal of Frontend/Game Artifacts

## Epic & Target Package
- **Epic:** Phase 1 — Infrastructure & Monorepo Decoupling
- **Target Package:** `@geometry/matrix-sdk`
- **Parent Tracker:** `GEOMETRIC_MATRIX_SDK_TRACKER.md` (Phase 1, Tasks 1.1 - 1.3)
- **Spine Reference:** `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-01, TB-02, TB-03)

## Bounded Scope & Objectives
Purge legacy client-side presentation layers, WebGL/Three.js render pipelines, Troika SDF font parsers, browser DOM references, and unneeded statechart orchestrators from the core mathematical repository. Establish a pure headless monorepo baseline capable of running under Node.js / Bun runtime with zero canvas, WebGL, or DOM shims.

### Key Deliverables:
1. **Removal of Game Client Codebase:** Delete `geometry/src/game-client/` directory and standalone browser demo files (`geometry/demo-game-client.ts`, `geometry/cipher_game.html`).
2. **Dependency Pruning & Alignment:** Remove obsolete browser visualization packages (`three`, `@types/three`, `troika-three-text`, `gsap`, `xstate`) from `package.json`. Ensure analytical computation dependencies (`@libsql/client`, `ml-matrix`, `mathjs`, `@prisma/client`) are codified.
3. **Monorepo Baseline Verification:** Guarantee `bun test` executes completely green without WebGL warning emissions, async CJS module failures (`require("three")`), or missing canvas contexts.

## Target File Paths & Scope Boundaries
- **Files/Directories to Delete:**
  - `geometry/src/game-client/**`
  - `geometry/demo-game-client.ts`
  - `geometry/cipher_game.html`
- **Files to Modify:**
  - `package.json` (prune `dependencies` and scripts referencing removed demos)
  - `geometry/package.json` (ensure clean alignment)
- **Out of Scope:**
  - Application logic implementation for core matrix ciphers (deferred to Tickets 02-24).
  - CLI converter tools (`geometry/cli.ts`, `geometry/dict-cli.ts`) which remain intact for CLI testing.

## Acceptance Criteria
- [ ] Directory `geometry/src/game-client/` is completely purged from repository.
- [ ] Browser-specific entry scripts (`geometry/demo-game-client.ts`) and HTML files (`geometry/cipher_game.html`) are deleted.
- [ ] `package.json` contains zero references to `three`, `@types/three`, `troika-three-text`, `gsap`, or `xstate`.
- [ ] `package.json` dependencies include `@libsql/client`, `ml-matrix`, `mathjs`.
- [ ] `bun test` runs across all suites with 0 test failures and zero warnings related to Three.js CJS/ESM deprecation.

## Reviewing Skills
- `clean-architecture` (Enforcing strict decoupling of core domain from presentation/rendering frameworks)
- `effect-best-practices` (Verifying pure environment setup)
- `writing-for-agents` (Ensuring deterministic, machine-verifiable step boundaries)
