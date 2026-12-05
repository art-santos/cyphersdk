# Issue 04: [Ticket 24] Red-Green Cycle: Exhaustive Public Seam End-to-End Suite

## Parent
- Ticket: `../../ticket.md`
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-136)
- Task Reference: `GEOMETRIC_MATRIX_SDK_TRACKER.md` (Task 24.4)

---

## 1. Problem & Context (Why This Matters)
Unit tests verify components in isolation, but isolated components can pass in isolation while failing to integrate as a cohesive system. If consumers encounter broken imports, mismatched types across module boundaries, missing re-exports, or discrepancies in the 4 fundamental mathematical invariants (Grand Total 3916, Corner 1690, Anti-Diagonal 92, Ring $\mathbb{Z}/22\mathbb{Z}$), the SDK cannot be certified for release.

The `@geometry/matrix-sdk` requires an exhaustive public seam end-to-end integration suite that tests the entire library exclusively through its published public entrypoints (`src/index.ts`, `src/recipes/index.ts`, `src/visualization/index.ts`), covering all 60 historical ciphers across all 8 classical paradigms, all 50 lifecycle steps, and all 5 advanced systems.

---

## 2. Outcome & User Value (Survives-Without-You)
A comprehensive integration test suite delivered across `test/seams/public-seams.test.ts` and `test/e2e/`.

It delivers:
1. **Public Seam Certification**: Verifies that all domain entities, ciphers, and algorithms are accessible without deep internal imports.
2. **Complete 60-Cipher Verification**: Executes all 60 pre-computer cipher methods under their canonical descriptive operational names.
3. **50-Step Pipeline Verification**: Chains operations from text ingestion to final visualization.
4. **5 Advanced Systems Verification**: Asserts functionality of Ktiv Male/Kaser, Turing Crib Dragging, Autocorrelation/KL Divergence, Toroidal D4 Group, and Branching DAG with SQLite.
5. **Invariant Proofs**: Confirms that the Grand Total is 3916, Corner Sum is 1690, and Anti-Diagonal Sum is 92 in Ring $\mathbb{Z}/22\mathbb{Z}$.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `test/seams/public-seams.test.ts` and `test/e2e/` asserting 8 BDD scenarios: public import purity, 60-cipher coverage, 50 lifecycle steps, 5 advanced systems, grand total invariant (3916), corner sum invariant (1690), anti-diagonal sum invariant (92), and Ring $\mathbb{Z}/22\mathbb{Z}$ modulo safety.
   - Verifies tests fail predictably (RED) with exit code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Ingests Phase 1 tests as mathematical theorems.
   - Authors `test/seams/public-seams.types.ts` defining test descriptors, verification summaries, and invariant assertions.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements full end-to-end integration flows against public package exports.
   - Drives all Phase 1 BDD tests to 100% GREEN without altering frozen signatures.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun x tsc`, `bun test`, and zero-defect static checks.
   - Verifies completion command passes cleanly.

---

## 4. Acceptance Criteria (Decides Done)
- [x] Tests import exclusively through `@geometry/matrix-sdk` public barrels.
- [x] All 60 historical ciphers are tested under their descriptive operational names across all 8 paradigms.
- [x] All 50 deciphering lifecycle steps are executed sequentially.
- [x] All 5 advanced cryptanalytic subsystems are verified operational.
- [x] Master cipher invariants verified: Grand Total $3916$, Corner Sum $1690$, Anti-Diagonal Sum $92$.
- [x] Ring $\mathbb{Z}/22\mathbb{Z}$ preserves safe non-negative residues.
- [x] `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test test/seams/public-seams.test.ts` exits with code `0`.
- [x] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: `tb-01-exhaustive-public-seams`
*Path: `issues/04-exhaustive-public-seams/tb-01-exhaustive-public-seams/`*
- **Tri-Artifact Suite**:
  - `plan.md`: Stage execution plan specifying tasks, subagents, and verification commands.
  - `context.md`: Pre-compiled zero-discovery context with complete types and SDK architecture.
  - `ci.md`: Deterministic automated step gates.
