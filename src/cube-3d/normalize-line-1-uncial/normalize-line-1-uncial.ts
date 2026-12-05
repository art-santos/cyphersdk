/**
 * Universal Linguistic Matrix Model (ULMM) - Line 1 Uncial Greek Normalization
 *
 * Normalizes raw Greek text into uppercase uncial scriptio continua for Revelation 22:21 Line 1,
 * delegating low-level phonetic and orthographic decomposition to `normalizeUncialGreek`.
 * Pure mathematical mapping: identical inputs produce identical outputs with zero side-effects.
 */

import { normalizeUncialGreek } from "../../matrix-2d/normalize-uncial-greek/index.ts";
import {
  LINE_1_CANONICAL_UNCIAL,
  type NormalizeLine1UncialInput,
  type NormalizeLine1UncialParams,
  type NormalizeLine1UncialResult,
} from "./normalize-line-1-uncial.types.ts";

export { LINE_1_CANONICAL_UNCIAL };

function isNormalizeLine1UncialParams(
  input: NormalizeLine1UncialInput
): input is NormalizeLine1UncialParams {
  return typeof input === "object" && input !== null && "raw" in input;
}

/**
 * Cleans and normalizes raw Greek text into uppercase uncial characters for Line 1.
 * Supports dual calling conventions: scalar string or `{ raw: string }` parameter object.
 */
export function normalizeLine1Uncial(
  raw: string
): NormalizeLine1UncialResult;
export function normalizeLine1Uncial(
  params: NormalizeLine1UncialParams
): NormalizeLine1UncialResult;
export function normalizeLine1Uncial(
  input: NormalizeLine1UncialInput
): NormalizeLine1UncialResult;
export function normalizeLine1Uncial(
  input: NormalizeLine1UncialInput
): NormalizeLine1UncialResult {
  const rawText = isNormalizeLine1UncialParams(input) ? input.raw : input;
  return normalizeUncialGreek(rawText);
}
