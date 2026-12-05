# Issue: [Ticket 28] Square Radial Wheel Cipher Renderer (22 sectors around 5x8 perimeter)

## Parent
- Ticket: `../../ticket.md`
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-170)

## 1. Problem & Context (Why This Matters)
Part of Advanced 24-Bit TrueColor Visualizers & Square Radial Wheel in the 50-step deciphering lifecycle (Step 35 (Rotor Machine Dial Geometry)).
Guarantees strict adherence to the 2026 Curry-Howard TyDD standard, zero-barrel files, and mathematical ring preservation in Ring $\mathbb{Z}/22\mathbb{Z}$.

## 2. Outcome & User Value (Survives-Without-You)
Delivers a pure, isolated component satisfying:
1. Strict schema validation and typed models without external side-effects.
2. 100% offline determinism and zero network calls.
3. Full DevEx inspection methods (`.toString()`, `.toJSON()`, `.toDebugTable()`).
4. Zero `: any` types and zero type-checking suppressions.

## 3. The 3-Subagent Phased Handoff Architecture
1. **🔴 Phase 1: BDD Tests First (`sdk-bdd-test-architect` ──► Skill: `/bdd-specification`)**
   - Authors behavioral test suite (`src/features/visualizers/wheel-cylinder/square-radial-wheel.spec.ts`) covering valid cases, edge boundaries, and invariant conservation.
   - Verifies tests fail predictably (RED) with exit code 1.
2. **📐 Phase 2: Curry-Howard Types & Skeletons (`sdk-curry-howard-architect` ──► Skill: `/curry-howard`)**
   - Formulates pure types (`.models.ts`) and Effect schemas (`.schema.ts`).
   - Skeletons compile cleanly with `bun x tsc --noEmit` exit code 0 (**FROZEN SIGNATURES**).
3. **🟢 Phase 3: Pure Logic Implementation & TSDoc (`sdk-pure-logic-implementer` ──► Skill: `/implement`)**
   - Implements deterministic functional logic satisfying all tests without altering frozen signatures.
   - Enforces the Documentation Law: comprehensive TSDocs on all functions and types (mathematical formulas, complexity metrics, `@example` blocks).
4. **🛡️ CI Gatekeeper (Quality Auditor)**
   - Runs `ci.md` verification commands.

## 4. Acceptance Criteria
- [x] 100% test pass via `bun test src/features/visualizers/wheel-cylinder/square-radial-wheel.spec.ts`.
- [x] Clean typecheck via `tsc --noEmit` with 0 errors.
- [x] Ring $\mathbb{Z}/22\mathbb{Z}$ invariants strictly preserved.
- [x] Comprehensive TSDoc annotations on all public functions, classes, and types.
