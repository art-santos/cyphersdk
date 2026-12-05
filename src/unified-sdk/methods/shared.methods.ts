/**
 * @file Shared Primitives & Domain Axioms SDK Method Record
 * @module @geometry/matrix-sdk/unified-sdk/methods
 *
 * Exposes the canonical shared service layer (Ring Z/22Z arithmetic, branded
 * domain integers, dual/pipe combinators, structural equality, matrix grand
 * invariants, terminal color optics) plus domain error classes and axiom
 * verifiers as unified `CipherSDK` instance properties.
 */

import { safeMod22, safeModM } from "../../shared/ring-z22z.ts";
import {
  toRingOrdinal,
  makeRingOrdinal,
  isRingOrdinal,
  toGematriaValue,
  makeGematriaValue,
  isGematriaValue,
  toMatrixDimension,
  makeMatrixDimension,
  isMatrixDimension,
  addRingOrdinals,
  subRingOrdinals,
  mulRingOrdinals,
  negateRingOrdinal,
  invRingOrdinal,
  powRingOrdinal,
  addGematriaValues,
  gematriaToRingOrdinal,
  inspectDomainInteger,
  inspectRingOrdinal,
  inspectGematriaValue,
} from "../../shared/brands.service.ts";
import { deepFreeze } from "../../shared/deep-freeze.ts";
import { dual, pipe, inspectDual } from "../../shared/dual.service.ts";
import {
  hash,
  ringHash,
  structuralEquals,
  equals,
  ringEquals,
  createValueRecord,
  inspectEquality,
  inspectHash,
} from "../../shared/equality.service.ts";
import {
  calculateGrandTotal,
  calculateCornerSum,
  calculateAntiDiagonal,
  calculateMainDiagonal,
  auditGrandInvariants,
} from "../../shared/matrix-invariants.ts";
import {
  hexToRgb,
  rgbFg,
  rgbBg,
  visibleWidth,
  padRightAnsi,
  inspectTerminalColor,
} from "../../shared/terminal-color.service.ts";
import {
  MatrixDimensionError,
  VectorDimensionMismatchError,
  SingularMatrixError,
  UnmappedNumberError,
  InvalidModulusError,
  ConstraintUnsatisfiableError,
  AIEvaluationError,
  EntityNotFoundError,
  HistoryError,
} from "../../domain/errors/domain-errors.ts";
import { verifyAlphabetAxiom } from "../../domain/axioms/verify-alphabet-axiom/verify-alphabet-axiom.ts";
import { verifyMatrixAxiom } from "../../domain/axioms/verify-matrix-axiom/verify-matrix-axiom.ts";

export const sharedSdkMethods = {
  safeMod22,
  safeModM,
  toRingOrdinal,
  makeRingOrdinal,
  isRingOrdinal,
  toGematriaValue,
  makeGematriaValue,
  isGematriaValue,
  toMatrixDimension,
  makeMatrixDimension,
  isMatrixDimension,
  addRingOrdinals,
  subRingOrdinals,
  mulRingOrdinals,
  negateRingOrdinal,
  invRingOrdinal,
  powRingOrdinal,
  addGematriaValues,
  gematriaToRingOrdinal,
  inspectDomainInteger,
  inspectRingOrdinal,
  inspectGematriaValue,
  deepFreeze,
  dual,
  pipe,
  inspectDual,
  hash,
  ringHash,
  structuralEquals,
  equals,
  ringEquals,
  createValueRecord,
  inspectEquality,
  inspectHash,
  calculateGrandTotal,
  calculateCornerSum,
  calculateAntiDiagonal,
  calculateMainDiagonal,
  auditGrandInvariants,
  hexToRgb,
  rgbFg,
  rgbBg,
  visibleWidth,
  padRightAnsi,
  inspectTerminalColor,
  MatrixDimensionError,
  VectorDimensionMismatchError,
  SingularMatrixError,
  UnmappedNumberError,
  InvalidModulusError,
  ConstraintUnsatisfiableError,
  AIEvaluationError,
  EntityNotFoundError,
  HistoryError,
  verifyAlphabetAxiom,
  verifyMatrixAxiom,
} as const;

export type SharedSdkMethods = typeof sharedSdkMethods;
