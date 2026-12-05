# Issue 03: [Ticket 22] Red-Green Cycle: Deciphering Recipe Export and Rehydration Quad

## Parent
- Ticket: `../../ticket.md`
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-125)
- Task Reference: `GEOMETRIC_MATRIX_SDK_TRACKER.md` (Task 22.3)

---

## 1. Problem & Context (Why This Matters)
When researchers publish or share proven deciphering workflows, JSON files exchanged across the network or stored in repositories can be corrupted by formatting differences, character encoding anomalies, or accidental parameter alterations.

Without cryptographic checksums and deterministic serialization:
- **Silent Parameter Drift**: A single modified shift key or matrix angle alters all downstream decryptions without warning.
- **Inconsistent Hashes**: Different JSON serializers output object keys in non-deterministic orders, resulting in false hash mismatches for identical recipes.
- **Friction in Workflow Sharing**: Cryptanalysts lack a clean file export/import API to archive recipes locally.

The `@geometry/matrix-sdk` requires a pure, robust `RecipeExportImport` component that normalizes JSON serialization, calculates canonical SHA-256 integrity digests, and provides file read/write operations with instant tamper detection.

---

## 2. Outcome & User Value (Survives-Without-You)
A complete Function-as-a-Component (FaaC) quad (`recipe-export-import.types.ts`, `recipe-export-import.test.ts`, `recipe-export-import.ts`, `index.ts`) is delivered at `src/recipes/recipe-export-import/`.

It delivers:
1. **Canonical JSON Normalization**: Deterministic object key ordering guaranteeing hash stability.
2. **Cryptographic SHA-256 Envelope**: Wraps recipes into `ExportedRecipeEnvelope` with cryptographic checksums.
3. **Automated Tamper Detection**: Rehydration recalculates hashes and rejects corrupt envelopes with `RecipeIntegrityError`.
4. **Filesystem Utilities**: `exportRecipeToFile` and `importRecipeFromFile` for seamless disk workflows.
5. **Rigorous Documentation**: Comprehensive TSDoc on every method satisfying the SDK Documentation Law with runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture
This issue is executed across 3 specialized subagents in strict sequence:

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `recipe-export-import.test.ts` asserting 7 BDD scenarios: canonical envelope creation, hash stability across key ordering permutations, envelope rehydration, tamper rejection, file roundtrip persistence, missing file errors, and corrupt file detection.
   - Verifies tests fail predictably (RED) with exit code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Ingests Phase 1 tests as mathematical theorems.
   - Authors `recipe-export-import.types.ts` defining `ExportedRecipeEnvelope`, function types, and `RecipeIntegrityError` using `Schema.TaggedError`.
   - Authors compiling function skeletons in `recipe-export-import.ts` with comprehensive TSDoc comments and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements recursive canonical JSON stringifier, SHA-256 hasher, envelope packing/unpacking, and filesystem I/O in `recipe-export-import.ts`.
   - Authors public barrel in `index.ts`.
   - Drives all Phase 1 BDD tests to 100% GREEN without altering frozen signatures.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun x tsc`, `bun test`, and zero-defect static checks.
   - Verifies completion command passes cleanly.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] `exportRecipeToEnvelope` generates `ExportedRecipeEnvelope` with valid 64-character SHA-256 hex string.
- [ ] Recipes with identical contents but different property orders produce identical SHA-256 hashes.
- [ ] `importRecipeFromEnvelope` returns frozen recipe if hash is valid.
- [ ] Modifying any part of the recipe in an envelope causes `importRecipeFromEnvelope` to throw `RecipeIntegrityError`.
- [ ] `exportRecipeToFile` and `importRecipeFromFile` roundtrip flawlessly on disk.
- [ ] Missing file paths reject with descriptive errors.
- [ ] Every method decorated with exhaustive TSDoc comments adhering to the SDK Documentation Law.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test src/recipes/recipe-export-import/recipe-export-import.test.ts` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: `tb-01-recipe-export-import`
*Path: `issues/03-recipe-export-import/tb-01-recipe-export-import/`*
- **Tri-Artifact Suite**:
  - `plan.md`: Stage execution plan specifying tasks, subagents, and verification commands.
  - `context.md`: Pre-compiled zero-discovery context with complete types and SDK architecture.
  - `ci.md`: Deterministic automated step gates.
