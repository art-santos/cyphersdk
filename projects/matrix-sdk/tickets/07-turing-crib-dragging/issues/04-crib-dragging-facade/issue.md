# Issue 04: [Ticket 07] Red-Green Cycle: Crib Dragging Facade Barrel Export

## Parent
- Ticket: `../../ticket.md`
- Tracker Task: `GEOMETRIC_MATRIX_SDK_TRACKER.md` Task 7.4
- Spine Reference: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` TB-29

---

## 1. Problem & Context (Why This Matters)
The Banburismus crib dragging suite consists of three specialized components: the sliding window differential key extractor (TB-26), the implied key regularity scorer (TB-27), and the automated dictionary crib solver (TB-28). 

Without a high-level facade and cohesive barrel export at `geometry/src/ciphers/crib-dragging/index.ts`, external consumers (such as the main `CipherSDK` client and downstream historical cipher solvers) would have to manually import and wire together these distinct subcomponents. A unified facade provides an ergonomic one-stop API (`runCribAnalysis`, `CribAnalysisFacade`) for end-to-end key recovery.

---

## 2. Outcome & User Value (Survives-Without-You)
A standalone, pure mathematical component quad (`crib-dragging-facade.types.ts`, `crib-dragging.test.ts`, `crib-dragging-facade.ts`, `index.ts`) is implemented under `geometry/src/ciphers/crib-dragging/`.

It delivers `CribAnalysisFacade`, `runCribAnalysis`, and a clean barrel export, providing:
1. **Unified Re-exports:** Re-exports all crib dragging tools, types, and the `CANONICAL_HEBREW_CRIBS` dictionary.
2. **One-Call Analysis:** Ingests ciphertext and returns complete analysis reports containing top key hypotheses and tentative plaintext reconstructions.
3. **DevEx & Ergonomics:** Fluent query helpers (`.hasKeyWithConfidence()`, `.topHypothesis`), native iterability (`for...of`, `[...analysis]`), and diagnostic formatters (`.toString()`, `.toDebugTable()`, `.toJSON()`).
4. **The Documentation Law:** Exhaustive TSDoc annotations on all types, methods, and mathematical formulas with complexity metrics and runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `crib-dragging.test.ts` covering all 8 developer scenarios: barrel re-exports, end-to-end key recovery, plaintext reconstruction preview, fluent confidence checks, native iterable ergonomics, safe Ring $\mathbb{Z}/22\mathbb{Z}$ modulo, empty input safety, and diagnostic formatting.
   - Verifies tests fail predictably (RED) with code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Formalizes `CribAnalysisReportInterface` and `CribAnalysisOptions` with strict `readonly` modifiers. Zero `: any`, zero `@ts-ignore`.
   - Authors compiling class skeleton and factory function in `crib-dragging-facade.ts` with comprehensive TSDoc comments and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements facade logic connecting automated solver to plaintext reconstruction.
   - Drives all Phase 1 BDD unit tests to 100% GREEN without altering frozen signatures.
   - Authors clean public barrel in `index.ts`.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun test`, `bun x tsc`, and zero-defect static checks.
   - Verifies completion command: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test geometry/src/ciphers/crib-dragging/crib-dragging.test.ts`.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] `geometry/src/ciphers/crib-dragging/index.ts` re-exports all primitives and types without circular references.
- [ ] `runCribAnalysis` accepts `readonly number[]` or `string` alongside optional options.
- [ ] Safe Ring $\mathbb{Z}/22\mathbb{Z}$ modulo arithmetic `((n % 22) + 22) % 22` strictly preserved.
- [ ] Correctly identifies keys on known polyalphabetic test vectors.
- [ ] Generates probable plaintext preview when confident key is identified.
- [ ] Native iterability (`for...of`, spread) supported.
- [ ] Diagnostic formatters (`toString()`, `toDebugTable()`, `toJSON()`) produce accurate output.
- [ ] Every method contains comprehensive TSDoc comments with `@example` blocks.
- [ ] `bun test geometry/src/ciphers/crib-dragging/crib-dragging.test.ts` exits with code `0`.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: TB-29 Crib Dragging Facade Barrel Export
- **Directory:** `tb-01-crib-dragging-facade/`
- **Target Workspace:** `geometry/src/ciphers/crib-dragging/`
- **Target Files:**
  - `geometry/src/ciphers/crib-dragging/crib-dragging-facade.types.ts`
  - `geometry/src/ciphers/crib-dragging/crib-dragging.test.ts`
  - `geometry/src/ciphers/crib-dragging/crib-dragging-facade.ts`
  - `geometry/src/ciphers/crib-dragging/index.ts`
