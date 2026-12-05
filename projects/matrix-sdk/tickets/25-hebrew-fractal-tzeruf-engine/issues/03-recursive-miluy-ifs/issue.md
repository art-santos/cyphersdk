# Issue 03: [Ticket 25] Red-Green Cycle: Recursive Miluy d'Miluy IFS Engine Quad

## Parent
- Ticket: `../../ticket.md`
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-140)

## 1. Problem & Context (Why This Matters)
In fractal geometry and Cordovero's *Pardes Rimonim*, self-similarity requires arbitrary recursive depth. Applying plene spelling once expands 1 letter into 3 letters ($3^1$). Applying *Miluy d'Miluy* (recursive expansion) expands each of those 3 letters into 9 letters ($3^2$), and again into 27 letters ($3^3$), generating an Iterated Function System (IFS) tree.
Without a dedicated recursive IFS engine:
- Downstream fractal grids cannot scale past depth 1.
- Provenance between parent letters and child triads is lost.
- Tree depth validation is unprotected against infinite recursion or memory exhaustion.

This issue delivers `recursiveMiluyIfs` under `geometry/src/ciphers/fractal-tzeruf/recursive-miluy-ifs/`.

## 2. Outcome & User Value (Survives-Without-You)
Delivers `expandMiluyRecursive` in `geometry/src/ciphers/fractal-tzeruf/recursive-miluy-ifs/`:
1. Recursively expands character sequences to configurable depth $k \in [0..4]$.
2. Exact scale invariance: $L(k) = L_0 \times 3^k$.
3. Preserves hierarchical tree structure allowing inspection of parent-child lineages.
4. Deep immutability and complete Documentation Law compliance.

## 3. The 3-Subagent Phased Handoff Architecture
1. **🔴 Phase 1: BDD Tests First (`sdk-bdd-test-architect` ──► Skill: `/bdd-specification`)**
   - Authors `recursive-miluy-ifs.test.ts` asserting length $3^k$, depth 0 identity, depth 1 triad, depth 2 (9 letters), depth 3 (27 letters), lineage tree, and bounds protection across 8 scenarios.
2. **📐 Phase 2: Curry-Howard Types & Skeletons (`sdk-curry-howard-architect` ──► Skill: `/curry-howard`)**
   - Authors `recursive-miluy-ifs.types.ts` defining `RecursiveMiluyNode`, `RecursiveMiluyResult`.
   - Authors skeleton function with throwing stubs and complete TSDoc.
3. **🟢 Phase 3: Pure Logic Implementation (`sdk-pure-logic-implementer` ──► Skill: `/implement`)**
   - Implements pure recursive substitution algorithm and drives tests to 100% GREEN.
4. **🛡️ CI Gatekeeper (`diagnosing-bugs`)**
   - Runs `ci.md` automated step gates.

## 4. Acceptance Criteria
- [x] Recursion depth $k$ yields exact vector length $L_0 \times 3^k$.
- [x] Depth 0 returns identical copy of input.
- [x] Bounded to maximum safe depth $k \le 4$.
- [x] 100% test pass via `bun test` and zero TypeScript errors.
