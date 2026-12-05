# Issue 05: [Matrix Optics] Red-Green Cycle: Toroidal Matrix Geometry & D4 Group Actions

## Parent
- Ticket: `../../ticket.md`
- Tracker Task: `GEOMETRIC_MATRIX_SDK_TRACKER.md` Task 5.5
- Spine Reference: `trackers/TRACER_BULLET_IMPLEMENTATION_SPINE.md` TB-20

---

## 1. Problem & Context (Why This Matters)
In matrix ciphers and magic square ray tracing, geometric ray paths extend beyond the rigid Cartesian borders of an $n \times n$ or $m \times n$ grid. In standard Cartesian geometry, out-of-bounds coordinates cause array access crashes. Under toroidal topology, rays wrap cyclically around the torus ($\mathbb{T}^2 = S^1 \times S^1$):
$$(r', c') = (((r \pmod m) + m) \pmod m, ((c \pmod n) + n) \pmod n)$$

Furthermore, planar square matrices possess natural symmetries isomorphic to the Dihedral Group $D_4$ of order 8 ($\{I, R_{90}, R_{180}, R_{270}, H, V, D, D'\}$). Cryptanalytic algorithms must be able to rotate and reflect matrices to test all 8 spatial orientations without mutating inputs. The `@geometry/matrix-sdk` requires a dedicated toroidal geometry component and master optics facade to power Steps 15–18 of the **50-step deciphering lifecycle**.

---

## 2. Outcome & User Value (Survives-Without-You)
A pure Function-as-a-Component quad (`toroidal-matrix-geometry.types.ts`, `toroidal-matrix-geometry.test.ts`, `toroidal-matrix-geometry.ts`, `index.ts`) is created under `geometry/src/core/optics/toroidal-matrix-geometry/`, and `geometry/src/core/optics/index.ts` is established as the master optics facade.

It delivers:
1. **Toroidal Coordinate Wrapping:** Wraps arbitrary signed indices $((r \pmod m + m) \pmod m, (c \pmod n + n) \pmod n)$.
2. **Dihedral Group $D_4$ Operators:** All 8 automorphisms (`rotate90`, `rotate180`, `rotate270`, `reflectHorizontal`, `reflectVertical`, `reflectDiagonal`, `reflectAntiDiagonal`).
3. **Master Optics Facade:** Re-exports all optics primitives (`isolateFirstLetter`, `isolateLastLetter`, `isolateCenterLetter`, `transformIsolatedWord`, `wrapToroidalCoordinate`, and $D_4$ group actions).
4. **Ring Arithmetic Integrity:** Hebrew character matrix indices adhere to Ring $\mathbb{Z}/22\mathbb{Z}$: `((n % 22) + 22) % 22`.
5. **The Documentation Law:** Exhaustive TSDoc annotations detailing toroidal topology, $D_4$ group axioms, and runnable `@example` blocks.

---

## 3. The 3-Subagent Phased Handoff Architecture

1. **🔴 Phase 1: BDD Tests First (Subagent 1: BDD Test Architect ──► Skill: `/bdd-specification`)**
   - Authors `toroidal-matrix-geometry.test.ts` covering 7 scenarios: toroidal coordinate wrap-around with positive and negative offsets, $D_4$ rotations ($90^\circ, 180^\circ, 270^\circ$), $D_4$ axial reflections (horizontal, vertical), $D_4$ diagonal reflections (main, anti-diagonal), $D_4$ group invariants ($R_{90}^4 = I, H^2 = I, H R_{90} = R_{270} H$), deep immutability, and safe modulo ring arithmetic.
   - Verifies tests fail predictably (RED) with code `1`. Never touches types or logic.

2. **📐 Phase 2: Curry-Howard Types & Skeletons (Subagent 2: Curry-Howard Architect ──► Skill: `/curry-howard`)**
   - Formalizes `ToroidalCoordinate`, `WrapToroidalCoordinateFn`, and `MatrixTransformFn` in `toroidal-matrix-geometry.types.ts` with strict `readonly`. Zero `: any`, zero `@ts-ignore`.
   - Authors compiling function skeletons in `toroidal-matrix-geometry.ts` and optics barrel in `geometry/src/core/optics/index.ts` with comprehensive TSDoc and `// IMPLEMENTER INSTRUCTIONS:`.
   - Verifies compile-time gate: `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with `0` (FROZEN SIGNATURES).

3. **🟢 Phase 3: Pure Logic Implementation (Subagent 3: Pure Logic Implementer ──► Skill: `/implement`)**
   - Implements coordinate wrap and all $7$ $D_4$ group actions with `Object.freeze()`.
   - Drives all Phase 1 BDD tests to 100% GREEN without altering frozen signatures.
   - Authors barrel export in `index.ts` and updates `geometry/src/core/optics/index.ts`.

4. **🛡️ CI Gatekeeper (Quality Auditor ──► Skill: `/diagnosing-bugs`)**
   - Executes `ci.md`: `bun test`, `bun x tsc`, and zero-defect static checks.

---

## 4. Acceptance Criteria (Decides Done)
- [ ] `wrapToroidalCoordinate` maps arbitrary signed coordinates into $[0, m-1] \times [0, n-1]$.
- [ ] Four successive calls to `rotate90` return the original matrix ($R_{90}^4 = I$).
- [ ] Two successive reflections return the original matrix ($H^2 = I$).
- [ ] Semidirect product identity holds: $H \circ R_{90} = R_{270} \circ H$.
- [ ] `geometry/src/core/optics/index.ts` re-exports all optics and toroidal functions.
- [ ] Returned matrices are deeply frozen against mutation.
- [ ] Every method contains comprehensive TSDoc comments with `@example` blocks.
- [ ] `bun test geometry/src/core/optics/toroidal-matrix-geometry/toroidal-matrix-geometry.test.ts` exits with code `0`.
- [ ] `bun x tsc -p ./geometry/tsconfig.json --noEmit` exits with code `0`.
- [ ] Exactly 0 instances of `: any`, `as any`, or `@ts-ignore`.

---

## 5. Sequential Tracer Bullets

### 🎯 Tracer Bullet 1: `tb-01-toroidal-matrix-geometry`
*Path: `issues/05-toroidal-matrix-geometry/tb-01-toroidal-matrix-geometry/`*
- **Tri-Artifact Suite:**
  - `plan.md`: Stage execution plan specifying tasks, subagents, and verification commands.
  - `context.md`: Pre-compiled zero-discovery context with toroidal formulas and $D_4$ group actions.
  - `ci.md`: Deterministic automated step gates.
