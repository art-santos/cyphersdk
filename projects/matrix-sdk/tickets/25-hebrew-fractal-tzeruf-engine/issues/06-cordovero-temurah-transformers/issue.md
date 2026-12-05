# Issue 06: [Ticket 25] Red-Green Cycle: Cordovero Temurah Phase-Shift Transformers Quad

## Parent
- Ticket: `../../ticket.md`
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-143)

## 1. Problem & Context (Why This Matters)
Beyond simple letter anagrams, classical Kabbalistic cryptanalysis (Moses Cordovero, *Pardes Rimonim*, Gate 21) utilizes 22 reciprocal *Temurah* substitution alphabets to reveal hidden dual meanings.
Among these:
- **Albam (אל-בם):** A bipartite phase shift by $\Delta = 11$ ($180^\circ$ inversion in Ring $\mathbb{Z}/22\mathbb{Z}$).
- **Atbah (אט-בח):** Pairs letters summing to 10, 100, or 1000, isolating $\{ה, נ, ך\}$.
- **Atbash (את-בש):** Reciprocal affine reflection ($21 - c$).

Without an isolated Temurah transformer quad, fractal ray tracers cannot evaluate phase-shifted dual trajectories, missing antipodal lexicon matches.

## 2. Outcome & User Value (Survives-Without-You)
Delivers `applyCordoveroTemurah` in `geometry/src/ciphers/fractal-tzeruf/cordovero-temurah-transformers/`:
1. Standalone transformation of vectors or strings under Albam, Atbah, and Atbash.
2. Invariant reciprocity: $T(T(v)) \equiv v$ for all involution alphabets.
3. Safe Ring $\mathbb{Z}/22\mathbb{Z}$ arithmetic and deep immutability.
4. Full DevEx diagnostics and complete Documentation Law compliance.

## 3. The 3-Subagent Phased Handoff Architecture
1. **🔴 Phase 1: BDD Tests First (`sdk-bdd-test-architect` ──► Skill: `/bdd-specification`)**
   - Authors `cordovero-temurah-transformers.test.ts` asserting Albam phase shift $\Delta = 11$, Albam reciprocity ($T(T(c)) = c$), Atbah decimal complements, Atbash reflection, and formatters across 8 scenarios.
2. **📐 Phase 2: Curry-Howard Types & Skeletons (`sdk-curry-howard-architect` ──► Skill: `/curry-howard`)**
   - Authors `cordovero-temurah-transformers.types.ts` defining `TemurahType = "albam" | "atbah" | "atbash"`, `TemurahResult`.
   - Authors function skeleton with typed throwing stubs.
3. **🟢 Phase 3: Pure Logic Implementation (`sdk-pure-logic-implementer` ──► Skill: `/implement`)**
   - Implements the substitution tables and drives tests to 100% GREEN.
4. **🛡️ CI Gatekeeper (`diagnosing-bugs`)**
   - Runs `ci.md` automated step gates.

## 4. Acceptance Criteria
- [ ] Albam satisfies $T(c) \equiv (c + 11) \pmod{22}$.
- [ ] Atbash satisfies $T(c) \equiv (21 - c) \pmod{22}$.
- [ ] Reciprocity verified for all involutions: $T(T(c)) === c$.
- [ ] 100% test pass via `bun test` and zero TypeScript errors.
