# Issue 02: [Ticket 25] Red-Green Cycle: Quad-Avatar Tetragrammaton Generator Quad

## Parent
- Ticket: `../../ticket.md`
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-139)

## 1. Problem & Context (Why This Matters)
In Lurianic Kabbalistic cosmology, the four-letter Divine Name $\text{יהוה}$ does not expand into a single static spelling. Instead, it manifests across four canonical multi-scale avatars corresponding to the Four Worlds (*Atzilut, Beriah, Yetzirah, Assiyah*):
- **AV ($\text{ע״ב} = 72$):** $\text{יוד הי ויו הי}$ (All Yods, Atzilut)
- **SAG ($\text{ס״ג} = 63$):** $\text{יוד הי ואו הי}$ (Yod in Vav, Beriah)
- **MAH ($\text{מ״ה} = 45$):** $\text{יוד הא ואו הא}$ (All Alephs, Yetzirah)
- **BAN ($\text{ב״ן} = 52$):** $\text{יוד הה וו הה}$ (All Hes, Assiyah)

A unified fractal deciphering engine requires an independent generator that constructs each avatar as an immutable numerical vector in Ring $\mathbb{Z}/22\mathbb{Z}$ with its exact gematria and cosmological metadata.

## 2. Outcome & User Value (Survives-Without-You)
Delivers `generateTetragrammatonAvatar` under `geometry/src/ciphers/fractal-tzeruf/quad-avatar-tetragrammaton/`:
1. Standalone generation of each of the 4 Lurianic avatars.
2. Verified invariant sums: AV=72, SAG=63, MAH=45, BAN=52.
3. Decoupled invocation allowing the user to select which avatar seeds the fractal matrix.
4. Rich DevEx inspection formatters and complete Documentation Law compliance.

## 3. The 3-Subagent Phased Handoff Architecture
1. **🔴 Phase 1: BDD Tests First (`sdk-bdd-test-architect` ──► Skill: `/bdd-specification`)**
   - Authors `quad-avatar-tetragrammaton.test.ts` asserting exact letter vectors, gematria sums, invalid avatar errors, deep immutability, and formatters across 8 scenarios.
2. **📐 Phase 2: Curry-Howard Types & Skeletons (`sdk-curry-howard-architect` ──► Skill: `/curry-howard`)**
   - Authors `quad-avatar-tetragrammaton.types.ts` defining `TetragrammatonAvatarType`, `AvatarRecord`.
   - Authors compiling function skeleton in `quad-avatar-tetragrammaton.ts` with TSDoc comments.
3. **🟢 Phase 3: Pure Logic Implementation (`sdk-pure-logic-implementer` ──► Skill: `/implement`)**
   - Implements avatar generation and drives all tests to 100% GREEN.
4. **🛡️ CI Gatekeeper (`diagnosing-bugs`)**
   - Runs `ci.md` automated step gates.

## 4. Acceptance Criteria
- [ ] Correctly constructs all 4 avatars with exact character counts and gematria totals.
- [ ] All vectors normalized to non-negative Ring $\mathbb{Z}/22\mathbb{Z}$ residues.
- [ ] 100% test pass via `bun test` and zero TypeScript errors.
