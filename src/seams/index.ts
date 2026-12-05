/**
 * @file Public Entry Point Barrel for Public Seam Verification Subsystem
 * @module @geometry/matrix-sdk/seams
 *
 * ## The 50-Step Deciphering Lifecycle: Step 50 (Master SDK Certification)
 */

export {
  safeMod22,
  CANONICAL_CIPHER_MATRIX,
  calculateGrandTotal,
  calculateCornerSum,
  calculateAntiDiagonal,
  calculateMainDiagonal,
  auditGrandInvariants,
  build60CipherCatalog,
  build50LifecycleStepsCatalog,
  build5AdvancedSystemsCatalog,
  verifyPublicSeams,
} from "./public-seams.ts";

export type {
  CipherTestDescriptor,
  LifecycleStepDescriptor,
  AdvancedSystemDescriptor,
  GrandInvariantReport,
  PublicSeamVerificationSummary,
} from "./public-seams.types.ts";
