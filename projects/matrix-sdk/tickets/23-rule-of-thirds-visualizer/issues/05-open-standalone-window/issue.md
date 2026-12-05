# Issue 05: [Ticket 23] Red-Green Cycle: Standalone Desktop Window Launcher Quad

## Parent
- Ticket: `../../ticket.md`
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-131)
- Task Reference: `GEOMETRIC_MATRIX_SDK_TRACKER.md` (Task 23.5)

---

## 1. Problem & Context (Why This Matters)
When analyzing visual representations of ancient ciphers (such as Chladni nodal curves or 22-node letter mandalas), developers frequently need to view them in interactive, high-resolution desktop windows. 

Typical web-based visualization tools require spinning up long-running HTTP servers, managing port collisions, or loading external scripts from CDNs (e.g. `cdn.jsdelivr.net`), which:
- **Violates 100% Offline Mandate**: Fails completely in air-gapped or offline cryptanalytic research environments.
- **Port Contention**: Opening multiple simultaneous visualizer instances causes localhost port collisions.
- **UI Distractions**: Opening in general-purpose browsers clutters the screen with browser address bars, bookmarks, and tabs.

The `@geometry/matrix-sdk` requires a lightweight `StandaloneWindowLauncher` that audits HTML for strict offline compliance, writes to local temp files, and launches dedicated, frameless desktop windows using `--app=file://...`.

---

## 2. Outcome & User Value (Survives-Without-You)
A complete Function-as-a-Component (FaaC) quad (`open-standalone-window.types.ts`, `open-standalone-window.test.ts`, `open-standalone-window.ts`, `index.ts`) is delivered at `src/visualization/open-standalone-window/`.

It delivers:
1. **Dedicated Frameless Desktop Window**: Spawns isolated windows via `--app=file://...` for an uncluttered application feel.
2. **Strict Offline Security Audit**: `assertOfflineHtml(html)` verifies that zero `https?://` URLs exist in script/link tags, preventing silent network leaks.
3. **Cross-Platform OS Fallback**: Supports Chromium flags with graceful fallback to `open` (macOS), `xdg-open` (Linux), and `start` (Windows).
4. **Lifecycle & Temp File Cleanup**: `WindowProcessHandle` provides a clean `.close()` method to kill processes and remove temporary files.
5. **Rigorous Documentation**: Comprehensive TSDoc on every method satisfying the SDK Documentation Law with runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `open-standalone-window.test.ts` asserting 7 BDD scenarios: offline assertion passing, script CDN rejection, stylesheet CDN rejection, temp file creation, clean teardown/file cleanup, frameless window flag formatting, and launch error handling.
   - Verifies tests fail predictably (RED) with exit code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Ingests Phase 1 tests as mathematical theorems.
   - Authors `open-standalone-window.types.ts` defining `StandaloneWindowOptions`, `WindowProcessHandle`, and `OfflineViolationError` / `WindowLaunchError` using `Schema.TaggedError`.
   - Authors compiling function skeletons in `open-standalone-window.ts` with comprehensive TSDoc comments and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements offline URL validation, temp file writing, child process spawning, and cleanup hooks in `open-standalone-window.ts`.
   - Authors public barrel in `index.ts`.
   - Drives all Phase 1 BDD tests to 100% GREEN without altering frozen signatures.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun x tsc`, `bun test`, and zero-defect static checks.
   - Verifies completion command passes cleanly.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] `assertOfflineHtml` rejects HTML containing external `http://` or `https://` URLs with `OfflineViolationError`.
- [ ] `openStandaloneWindow` creates a temporary HTML file in `os.tmpdir()`.
- [ ] Spawns frameless desktop window using `--app=file://${tempPath}` or platform fallback.
- [ ] Returns `WindowProcessHandle` with process PID and `filePath`.
- [ ] Calling `handle.close()` terminates the child process and unlinks the temporary file.
- [ ] Every function decorated with exhaustive TSDoc comments adhering to the SDK Documentation Law.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test src/visualization/open-standalone-window/open-standalone-window.test.ts` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: `tb-01-open-standalone-window`
*Path: `issues/05-open-standalone-window/tb-01-open-standalone-window/`*
- **Tri-Artifact Suite**:
  - `plan.md`: Stage execution plan specifying tasks, subagents, and verification commands.
  - `context.md`: Pre-compiled zero-discovery context with complete types and SDK architecture.
  - `ci.md`: Deterministic automated step gates.
