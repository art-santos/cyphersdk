/**
 * 4D Tesseract (2^4 = 16 Vertices) Hypercube Engine & Projection Module.
 * Part of Geometric Matrix Cipher Pipeline (Phase 7 / Saga 7).
 *
 * Implements 4D hypercube topology, 6-plane SO(4) rotation engine,
 * stereographic / perspective 4D -> 3D projection, Keystone Tav (0,0,1,0) hyper-cross,
 * 4D Gray code Hamiltonian ribbon (Invariance 3916), Temple facet partition,
 * and Dual 16-matrix invariant coupling (6717).
 *
 * Facade module: delegates all pure operations to geometry/src/tesseract-4d/ components.
 */

export * from "../src/tesseract-4d/index.ts";
export type * from "../src/tesseract-4d/index.ts";
