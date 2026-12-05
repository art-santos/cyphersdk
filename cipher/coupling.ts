/**
 * Dual-Seal Interlock Coupling Tensor.
 * Couples Revelation 22:21 Line 1 (3D Cube of Grace, 27 letters) with
 * Line 2 (4x4 Keystone Matrix, 16 letters).
 * Part of Geometric Matrix Cipher Pipeline (Phase 2 / Saga 2).
 * Backwards compatibility facade delegating to geometry/src/coupling/.
 */

export {
  calculateDualSealCoupling,
  DUAL_SEAL_COMBINED_INVARIANT,
  RECIPROCAL_ENERGY_SQUARE,
  INTERLOCK_ENERGY_DAAT,
  DEFAULT_CUBE_TEXT,
  DEFAULT_MATRIX_TEXT,
} from "../src/coupling/index.ts";

export type {
  DualSealCentroidNode,
  DualSealKeystoneNode,
  DualSealCouplingVector,
  DualSealCouplingResult,
  CalculateDualSealCouplingParams,
  CalculateDualSealCouplingResult,
  CalculateDualSealCouplingInput,
} from "../src/coupling/index.ts";
