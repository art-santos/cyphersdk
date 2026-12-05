/**
 * Geometric Matrix Cipher Engine — Foundational Matrix Engine Primitives (Phase 1)
 *
 * Provides pure functional implementations for:
 * - Matrix multiplication (A · B)
 * - Matrix-vector multiplication (A · v)
 * - Bilinear sum (1^T · M · 1)
 * - Trace operator Tr(M)
 * - Antitrace operator Tr(M · J)
 * - Permutation exchange (M · J and J · M)
 * - Projection slice (S · vec(M))
 * - Hadamard product (A ⊙ B)
 * - Modular matrix multiplication ((A · B) mod m)
 * - Modular matrix inverse (M^{-1} mod m)
 *
 * Facade module delegating directly to geometry/src/matrix-engine/.
 */

export * from "../src/matrix-engine/index.ts";
export type * from "../src/matrix-engine/index.ts";
