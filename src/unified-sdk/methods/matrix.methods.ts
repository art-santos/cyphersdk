/**
 * @file Matrix Planar Algebra, Magic Squares & Hill Cipher SDK Method Record
 * @module @geometry/matrix-sdk/unified-sdk/methods
 *
 * Exposes the matrix-planar feature (2D planar algebra, Greek uncial
 * normalization, Atbash transforms, numerical grids, framed ASCII rendering,
 * PlanarTensor facade), the matrix-engine exchange operator, D4 magic square
 * dihedral symmetries, magic-square multiplication cipher operators, and the
 * Hill cipher toolkit as unified `CipherSDK` instance properties.
 */

import {
  mod22,
  classifyDimensionGeometry,
  normalizeUncialGreek,
  extractSquareSegment,
  createSquareMatrix,
  greekAtbashChar,
  applyGreekAtbashMatrix,
  greekCharToIsopsephy,
  mirrorMatrix,
  matrixToNumericalGrid,
  valueToMisparGadolChar,
  numericalGridToHebrewMatrix,
  formatFramedMatrix,
  matrixMultiply,
  matrixVectorMultiply,
  bilinearSum,
  traceOperator,
  antitraceOperator,
  permutationExchange,
  projectionSlice,
  hadamardProduct,
  modularMatrixMultiply,
  modularMatrixInverse,
  createPlanarTensor,
} from "../../features/matrix-planar/matrix-planar.service.ts";
import { createExchangeMatrix } from "../../matrix-engine/permutation-exchange/permutation-exchange.ts";
import {
  computeDeterminant,
  isMagicSquare,
  generateMagicSquareMatrix,
  transformMatrix,
  generateD4MagicMatrices,
  composeD4Symmetries,
  invertD4Symmetry,
  getD4CayleyTable,
  multiplyMatrixModular,
  decryptMatrixByMagicSquare,
  verifyRingInvariants,
  MagicSquareD4System,
  createMagicSquareD4System,
} from "../../features/magic-squares/d4-symmetries.service.ts";
import {
  computeMagicConstant,
  classifySquareOrder,
  generateStandardSquare,
} from "../../magic-square/generate-standard-square/generate-standard-square.ts";
import { SealBuilder } from "../../magic-square/seal-builder/seal-builder.ts";
import {
  applyCardanStencilRotation,
} from "../../magic-square-multiplication/apply-cardan-stencil-rotation/apply-cardan-stencil-rotation.ts";
import {
  applyGolemCryptographSwitch,
} from "../../magic-square-multiplication/apply-golem-cryptograph-switch/apply-golem-cryptograph-switch.ts";
import {
  batchMultiplyMatrixD4,
} from "../../magic-square-multiplication/batch-multiply-matrix-d4/batch-multiply-matrix-d4.ts";
import {
  catalogAllD4Lemmas,
} from "../../magic-square-multiplication/catalog-all-d4-lemmas/catalog-all-d4-lemmas.ts";
import {
  computeMatrixProductInvariant,
} from "../../magic-square-multiplication/compute-matrix-product-invariant/compute-matrix-product-invariant.ts";
import {
  traceMagicDecryptedRays,
} from "../../magic-square-multiplication/trace-magic-decrypted-rays/trace-magic-decrypted-rays.ts";
import {
  verifyEmetModularChecksum,
} from "../../magic-square-multiplication/verify-emet-modular-checksum/verify-emet-modular-checksum.ts";
import { applyAffineHillCipher } from "../../hill-cipher/apply-affine-hill-cipher/apply-affine-hill-cipher.ts";
import { computeModularMatrixInverse } from "../../hill-cipher/compute-modular-matrix-inverse/compute-modular-matrix-inverse.ts";
import { measureAvalancheDiffusion } from "../../hill-cipher/measure-avalanche-diffusion/measure-avalanche-diffusion.ts";
import { recoverHillKey } from "../../hill-cipher/recover-hill-key/recover-hill-key.ts";
import { testHillInvertibility } from "../../hill-cipher/test-hill-invertibility/test-hill-invertibility.ts";
import { verifyAffineHillEquivalence } from "../../hill-cipher/verify-affine-hill-equivalence/verify-affine-hill-equivalence.ts";
import { isolateWord } from "../../matrix-engine/isolate-word/isolate-word.ts";
import {
  hebrewToSamaritan,
  samaritanToHebrew,
  hebrewMatrixToSamaritanMatrix,
  convertHebrewToSamaritanDetailed,
  SAMARITAN_ALPHABET_22,
} from "../../features/samaritan-alphabet/samaritan.service.ts";

export const matrixSdkMethods = {
  isolateWord,
  hebrewToSamaritan,
  samaritanToHebrew,
  hebrewMatrixToSamaritanMatrix,
  convertHebrewToSamaritanDetailed,
  SAMARITAN_ALPHABET_22,
  mod22,
  classifyDimensionGeometry,
  normalizeUncialGreek,
  extractSquareSegment,
  createSquareMatrix,
  greekAtbashChar,
  applyGreekAtbashMatrix,
  greekCharToIsopsephy,
  mirrorMatrix,
  matrixToNumericalGrid,
  valueToMisparGadolChar,
  numericalGridToHebrewMatrix,
  formatFramedMatrix,
  matrixMultiply,
  matrixVectorMultiply,
  bilinearSum,
  traceOperator,
  antitraceOperator,
  permutationExchange,
  createExchangeMatrix,
  projectionSlice,
  hadamardProduct,
  modularMatrixMultiply,
  modularMatrixInverse,
  createPlanarTensor,
  computeDeterminant,
  isMagicSquare,
  generateMagicSquareMatrix,
  transformMatrix,
  generateD4MagicMatrices,
  composeD4Symmetries,
  invertD4Symmetry,
  getD4CayleyTable,
  multiplyMatrixModular,
  decryptMatrixByMagicSquare,
  verifyRingInvariants,
  MagicSquareD4System,
  createMagicSquareD4System,
  computeMagicConstant,
  classifySquareOrder,
  generateStandardSquare,
  SealBuilder,
  applyCardanStencilRotation,
  applyGolemCryptographSwitch,
  batchMultiplyMatrixD4,
  catalogAllD4Lemmas,
  computeMatrixProductInvariant,
  traceMagicDecryptedRays,
  verifyEmetModularChecksum,
  applyAffineHillCipher,
  computeModularMatrixInverse,
  measureAvalancheDiffusion,
  recoverHillKey,
  testHillInvertibility,
  verifyAffineHillEquivalence,
} as const;

export type MatrixSdkMethods = typeof matrixSdkMethods;
