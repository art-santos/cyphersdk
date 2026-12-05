# Stage Execution Plan: TB-131 Standalone Desktop Window Launcher Quad

- **Parent Cycle Issue**: `../issue.md`
- **Target Workspace**: `@geometry/matrix-sdk` (`src/visualization/open-standalone-window/`)
- **Target Package**: `@geometry/matrix-sdk`
- **Assigned Skill Triad**: `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the `StandaloneWindowLauncher` Function-as-a-Component (FaaC) quad inside `src/visualization/open-standalone-window/`. This component writes self-contained visualization HTML to temporary files, audits the markup to guarantee 100% offline compliance (zero external network URLs), and spawns dedicated, frameless browser windows with clean process teardown.

Boundaries:
- Strict offline security audit rejecting any `https?://` CDN dependencies.
- Cross-platform process spawning (`node:child_process`) with graceful fallback.
- Temporary file management (`os.tmpdir()`, `node:fs/promises`).
- Fulfills the SDK Documentation Law with complete OS command dispatching docs and runnable `@example` blocks.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery context with contracts and DevEx specs).
2. `src/visualization/open-standalone-window/open-standalone-window.types.ts` (Frozen types).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent**: Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill**: `/bdd-specification`
- **Target File**: `src/visualization/open-standalone-window/open-standalone-window.test.ts`
- **Action Requirements**:
  Author an adversarial, outside-in test suite asserting window launcher behaviors across 7 distinct BDD scenarios:
  1. **Strict Offline Assertion Passing Scenario**:
     - Given valid offline HTML with only inline scripts and styles.
     - When calling `assertOfflineHtml(html)`.
     - Then it completes without error.
  2. **External Script CDN Rejection Scenario**:
     - Given HTML containing `<script src="https://cdn.jsdelivr.net/..."></script>`.
     - When calling `assertOfflineHtml(html)`.
     - Then it throws `OfflineViolationError` citing the exact offending URL.
  3. **External Stylesheet Rejection Scenario**:
     - Given HTML containing `<link rel="stylesheet" href="http://example.com/style.css">`.
     - When calling `assertOfflineHtml(html)`.
     - Then it throws `OfflineViolationError`.
  4. **Temp File Creation Scenario**:
     - Given valid offline HTML.
     - When invoking `openStandaloneWindow` (with process mock or headless dry run).
     - Then a temporary `.html` file is written to `os.tmpdir()` with exact HTML content.
  5. **Clean Process Teardown & File Cleanup Scenario**:
     - Given an active `WindowProcessHandle`.
     - When calling `handle.close()`.
     - Then the process is terminated and the temporary file is deleted from disk.
  6. **Frameless Window Flag Formatting Scenario**:
     - Given options `{ frameless: true, width: 800, height: 600 }`.
     - When formatting launcher arguments.
     - Then arguments include `--app=file://...` and `--window-size=800,600`.
  7. **Launch Error Handling Scenario**:
     - Given a simulation where process spawning throws an ENOENT or permission error.
     - When attempting to open window.
     - Then it throws typed `WindowLaunchError`.
- **Verification**: Execute `bun test src/visualization/open-standalone-window/open-standalone-window.test.ts`. Assert runner fails with exit code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent**: Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill**: `/curry-howard`
- **Target Files**:
  - `src/visualization/open-standalone-window/open-standalone-window.types.ts`
  - `src/visualization/open-standalone-window/open-standalone-window.ts`
  - `src/visualization/open-standalone-window/index.ts`
- **Action Requirements**:
  1. **Types (`open-standalone-window.types.ts`)**:
     - Formalize `OfflineViolationError` and `WindowLaunchError` using `Schema.TaggedError`.
     - Define `StandaloneWindowOptions`, `WindowProcessHandle`, and function types.
     - Strict `readonly` modifiers on all properties. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation Law (`open-standalone-window.ts`)**:
     - Scaffold stubbed `assertOfflineHtml` and `openStandaloneWindow` functions.
     - Decorate all functions with exhaustive TSDoc comments explaining offline verification regexes, OS spawning parameters, and runnable `@example` blocks.
     - Stub with throwing typed errors.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` detailing temp file writing and child process management.
  3. **Barrel Export (`index.ts`)**:
     - Re-export functions, types, and errors.
  4. **Compile-Time Proof Gate**:
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent**: Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill**: `/implement`
- **Target File**: `src/visualization/open-standalone-window/open-standalone-window.ts`
- **Action Requirements**:
  1. Ingest frozen signatures and implement launcher logic:
     - Regex scanner checking for `https?://` inside HTML tags, throwing `OfflineViolationError`.
     - Unique temp file path generation in `os.tmpdir()` using crypto random bytes.
     - Writing HTML using `node:fs/promises`.
     - Child process execution: attempts Chrome/Chromium `--app=file://${filePath}`, with fallback to system `open` (macOS), `xdg-open` (Linux), `start` (Windows).
     - Assemble `WindowProcessHandle` with process kill and file unlink cleanup.
  2. Strict preservation of frozen signatures established by Curry-Howard architect.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent**: Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills**: `/diagnosing-bugs`
- **Action Requirements**:
  1. `bun test src/visualization/open-standalone-window/open-standalone-window.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test src/visualization/open-standalone-window/open-standalone-window.test.ts`
- **Expected Exit Code**: `0`
- **Output Assertion**: Clean typecheck and all 7 BDD test scenarios pass green.
