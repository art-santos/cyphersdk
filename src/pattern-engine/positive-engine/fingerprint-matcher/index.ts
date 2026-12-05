/**
 * @file Public Entry Point Barrel for Cipher Fingerprint Matcher Quad
 * @module @geometry/matrix-sdk/pattern-engine/positive-engine/fingerprint-matcher
 *
 * ## The 50-Step Deciphering Lifecycle: Step 45
 * Positive Pattern Discovery & Unified Cryptanalytic Fingerprint Synthesis
 *
 * Re-exports public functions and type contracts for composite cipher fingerprint
 * generation and multi-vector statistical congruence comparison.
 */

export {
  generateCipherFingerprint,
  compareFingerprints,
} from "./fingerprint-matcher.ts";

export type {
  CipherFingerprint,
  FingerprintComparison,
  FingerprintGenerationInput,
  GenerateCipherFingerprintFn,
  CompareFingerprintsFn,
} from "./fingerprint-matcher.types.ts";
