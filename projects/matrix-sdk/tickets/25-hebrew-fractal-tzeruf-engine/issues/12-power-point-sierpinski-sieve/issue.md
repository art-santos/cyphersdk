# Issue 12: [Ticket 25] Red-Green Cycle: Rule-of-Thirds Power Point & Sierpinski 72-Sieve Quad

## Parent
- Ticket: `../../ticket.md`
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-149)

## 1. Problem & Context (Why This Matters)
In a $9 \times 9$ fractal matrix ($81$ cells), the central $3 \times 3$ quadrant ($9$ cells) represents the inner sanctuary void, leaving exactly **72 outer perimeter cells** in accordance with the classical **Sierpinski Carpet** construction.
Furthermore, the Rule-of-Thirds partitions place 4 focal power points at coordinates $(3, 3), (3, 6), (6, 3), (6, 6)$.
Without an isolated Power Point & Sierpinski sieve:
- Geometric correlation between the 72 perimeter cells and the 72 Names of God cannot be calculated.
- Phrases traversing the 4 focal power points cannot be dynamically isolated as keystone anchors.

This issue delivers `powerPointSierpinskiSieve` under `geometry/src/ciphers/fractal-tzeruf/power-point-sierpinski-sieve/`.

## 2. Outcome & User Value (Survives-Without-You)
Delivers `applySierpinski72Sieve` in `geometry/src/ciphers/fractal-tzeruf/power-point-sierpinski-sieve/`:
1. Identifies the 4 primary Rule-of-Thirds power points: $(3, 3), (3, 6), (6, 3), (6, 6)$.
2. Quenches/isolates the central $3 \times 3$ macro-quadrant, returning the exactly 72 perimeter cells.
3. Maps the 72 cells onto the 8 outer macro-quadrants (each containing 9 cells).
4. Evaluates whether candidate phrases intersect focal power points.
5. Complete DevEx inspection formatters and Documentation Law compliance.

## 3. The 3-Subagent Phased Handoff Architecture
1. **🔴 Phase 1: BDD Tests First (`sdk-bdd-test-architect` ──► Skill: `/bdd-specification`)**
   - Authors `power-point-sierpinski-sieve.test.ts` asserting 4 power points, 72 perimeter cells, 9 central cells quenched, 8 outer quadrants, ray intersection tagging, and formatters across 8 scenarios.
2. **📐 Phase 2: Curry-Howard Types & Skeletons (`sdk-curry-howard-architect` ──► Skill: `/curry-howard`)**
   - Authors `power-point-sierpinski-sieve.types.ts` defining `Sierpinski72Result`, `PowerPointCoordinate`.
   - Authors function skeleton with typed throwing stubs.
3. **🟢 Phase 3: Pure Logic Implementation (`sdk-pure-logic-implementer` ──► Skill: `/implement`)**
   - Implements the geometric partitioning logic.
4. **🛡️ CI Gatekeeper (`diagnosing-bugs`)**
   - Runs `ci.md` automated step gates.

## 4. Acceptance Criteria
- [ ] Exactly 4 power points returned for any $9 \times 9$ matrix.
- [ ] Exactly 72 perimeter cells isolated outside the central $3 \times 3$ quadrant.
- [ ] 100% test pass via `bun test` and zero TypeScript errors.
