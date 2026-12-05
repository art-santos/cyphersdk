# Issue: [Ticket 26] Historical Ciphers Modularization (Paradigms 5–8 & Monolith Decomposition)

## Parent
- Ticket: `../../ticket.md`
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-157)

## 1. Problem & Context (Why This Matters)
Part of 2026 Feature-Based Colocation & Curry-Howard TyDD Refactoring in the 50-step deciphering lifecycle (Steps 35–38 (Rotor Machines, Fractionating, Transposition, Hermetic)).
Guarantees strict adherence to the 2026 Curry-Howard TyDD standard, zero-barrel files, and mathematical ring preservation in Ring $\mathbb{Z}/22\mathbb{Z}$.

## 2. Outcome & User Value (Survives-Without-You)
Delivers a pure, isolated component satisfying:
1. Strict schema validation and typed models without external side-effects.
2. 100% offline determinism and zero network calls.
3. Full DevEx inspection methods (`.toString()`, `.toJSON()`, `.toDebugTable()`).
4. Zero `: any` types and zero type-checking suppressions.

## 3. The 3-Subagent Phased Handoff Architecture
1. **🔴 Phase 1: BDD Tests First (`sdk-bdd-test-architect` ──► Skill: `/bdd-specification`)**
   - Authors behavioral test suite (`src/features/ciphers/rotor-machine/rotor-machine.spec.ts`) covering valid cases, edge boundaries, and invariant conservation.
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
- [ ] 100% test pass via `bun test src/features/ciphers/rotor-machine/rotor-machine.spec.ts`.
- [ ] Clean typecheck via `tsc --noEmit` with 0 errors.
- [ ] Ring $\mathbb{Z}/22\mathbb{Z}$ invariants strictly preserved.
- [ ] Comprehensive TSDoc annotations on all public functions, classes, and types.
