# Issue 09: [Ticket 25] Red-Green Cycle: Multi-Scale Geodesic Ray Extractor Quad

## Parent
- Ticket: `../../ticket.md`
- Master Implementation Spine: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` (TB-146)

## 1. Problem & Context (Why This Matters)
Extracting continuous multi-word phrases across a fractal grid requires tracing linear trajectories across multiple scales without losing coordinate provenance.
In a $9 \times 9$ fractal grid, there exist 20 continuous linear rays:
- 9 horizontal rows
- 9 vertical columns
- 2 main diagonals ($\searrow, \swarrow$)
Each 9-letter ray naturally segments into three 3-letter slots $[S_0, S_1, S_2]$ corresponding to the three macro-quadrants it pierces.
Without an isolated ray extractor:
- Trajectory coordinates are fabricated or mismatched between rows and columns.
- Triad slot segmentation is inconsistent.

This issue delivers `geodesicRayExtractor` under `geometry/src/ciphers/fractal-tzeruf/geodesic-ray-extractor/`.

## 2. Outcome & User Value (Survives-Without-You)
Delivers `extractGeodesicRays` in `geometry/src/ciphers/fractal-tzeruf/geodesic-ray-extractor/`:
1. Extracts all 20 linear rays from any $9 \times 9$ matrix.
2. Partitions each 9-element ray into three contiguous 3-letter slots $[S_0, S_1, S_2]$.
3. Attaches exact Cartesian coordinate paths $(r_i, c_i)$ to every ray.
4. Identifies whether rays intersect the Rule-of-Thirds power points.
5. Complete DevEx inspection formatters and Documentation Law compliance.

## 3. The 3-Subagent Phased Handoff Architecture
1. **🔴 Phase 1: BDD Tests First (`sdk-bdd-test-architect` ──► Skill: `/bdd-specification`)**
   - Authors `geodesic-ray-extractor.test.ts` asserting exactly 20 rays for $9 \times 9$, 3 slots per ray, accurate slot partitioning, coordinate correctness, Power Point intersections, non-square errors, and formatters across 8 scenarios.
2. **📐 Phase 2: Curry-Howard Types & Skeletons (`sdk-curry-howard-architect` ──► Skill: `/curry-howard`)**
   - Authors `geodesic-ray-extractor.types.ts` defining `GeodesicRaySlot`, `GeodesicRay`, `ExtractGeodesicRaysResult`.
   - Authors function skeleton with typed throwing stubs.
3. **🟢 Phase 3: Pure Logic Implementation (`sdk-pure-logic-implementer` ──► Skill: `/implement`)**
   - Implements 20-ray extraction and slot partitioning.
4. **🛡️ CI Gatekeeper (`diagnosing-bugs`)**
   - Runs `ci.md` automated step gates.

## 4. Acceptance Criteria
- [ ] Exactly 20 rays extracted for any $9 \times 9$ matrix (9 H, 9 V, 2 D).
- [ ] Every ray cleanly divides into 3 slots of length 3 without dropped elements.
- [ ] 100% test pass via `bun test` and zero TypeScript errors.
