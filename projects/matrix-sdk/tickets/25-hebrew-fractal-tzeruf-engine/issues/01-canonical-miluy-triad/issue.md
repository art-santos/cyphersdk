# Issue 01: [Ticket 25] Red-Green Cycle: Canonical Miluy Triad Expander Quad

## Parent
- Ticket: `../../ticket.md`
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-138)

## 1. Problem & Context (Why This Matters)
In Hebrew Kabbalistic cryptanalysis, the letters of the 22-character consonantal alphabet do not exist as static scalars; each letter expands into a full triliteral phonetic spelled name (*Miluy* / Plene Spelling).
Without an isolated, canonical triad expander:
- Fractal subdivision components duplicate hard-coded spelling tables or produce inconsistent lengths.
- Downstream permutation and ray-tracing engines lack a unified triliteral contract.
- Modulo normalization in Ring $\mathbb{Z}/22\mathbb{Z}$ is violated when converting between character glyphs and 0-indexed integer vectors.

This issue delivers `canonicalMiluyTriadExpander` under `geometry/src/ciphers/fractal-tzeruf/canonical-miluy-triad/`.

## 2. Outcome & User Value (Survives-Without-You)
A pure Function-as-a-Component (FaaC) quad (`canonical-miluy-triad.types.ts`, `canonical-miluy-triad.test.ts`, `canonical-miluy-triad.ts`, `index.ts`) providing:
1. Pure functional mapping from any Hebrew letter $x \in [0..21]$ (or Hebrew glyph `"א".."ת"`) to its canonical 3-letter triad vector $[t_0, t_1, t_2]$.
2. Zero-indexed Ring $\mathbb{Z}/22\mathbb{Z}$ preservation: `((n % 22) + 22) % 22`.
3. Standalone invocation and full DevEx inspection formatters (`toString()`, `toJSON()`).
4. Strict TypeScript typing with zero `: any` and zero type suppressions.

## 3. The 3-Subagent Phased Handoff Architecture
1. **🔴 Phase 1: BDD Tests First (`sdk-bdd-test-architect` ──► Skill: `/bdd-specification`)**
   - Authors `canonical-miluy-triad.test.ts` covering 8 scenarios: all 22 letters, glyph strings vs numbers, out-of-range inputs, ring boundaries, defensive immutability, formatters, and batch mappings.
   - Verifies tests fail predictably (RED) with code `1`.
2. **📐 Phase 2: Curry-Howard Types & Skeletons (`sdk-curry-howard-architect` ──► Skill: `/curry-howard`)**
   - Ingests Phase 1 tests as theorems.
   - Authors `canonical-miluy-triad.types.ts` and stubbed implementation in `canonical-miluy-triad.ts`.
   - Satisfies Documentation Law with exhaustive TSDoc comments and runnable `@example` blocks.
   - Verifies compile-time proof: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with 0 (FROZEN).
3. **🟢 Phase 3: Pure Logic Implementation (`sdk-pure-logic-implementer` ──► Skill: `/implement`)**
   - Implements full canonical 22-triad table lookup and conversion logic.
   - Drives all BDD tests to 100% GREEN without altering frozen signatures.
4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `tsc`, `bun test`, static audit.

## 4. Acceptance Criteria
- [x] Maps every letter $0..21$ (`א`..`ת`) to an exact 3-element tuple `readonly [number, number, number]`.
- [x] Safe modulo reduction guarantees all outputs $\in [0..21]$.
- [x] All returned objects are frozen with `Object.freeze()`.
- [x] 100% test pass and zero compiler errors.
