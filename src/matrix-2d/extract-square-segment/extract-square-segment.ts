/**
 * Universal Linguistic Matrix Model (ULMM) - Square Segment Extraction
 *
 * Extracts an isometric square sub-vector w_{0..d²-1} ∈ ℳ_{1 × d²}(Σ)
 * Pure mathematical mapping: identical inputs produce identical outputs with zero side-effects.
 */

import type {
  ExtractSquareSegmentParams,
  ExtractSquareSegmentResult,
} from "./extract-square-segment.types.ts";

export function extractSquareSegment(
  text: string,
  dimension?: number
): ExtractSquareSegmentResult;
export function extractSquareSegment(
  params: ExtractSquareSegmentParams
): ExtractSquareSegmentResult;
export function extractSquareSegment(
  textOrParams: string | ExtractSquareSegmentParams,
  dimension?: number
): ExtractSquareSegmentResult {
  let text: string;
  let dim = 4;

  if (typeof textOrParams === "string") {
    text = textOrParams;
    if (dimension !== undefined) {
      dim = dimension;
    }
  } else {
    text = textOrParams.text;
    if (textOrParams.dimension !== undefined) {
      dim = textOrParams.dimension;
    }
  }

  const targetLength = dim * dim;
  if (text.length < targetLength) {
    throw new Error(
      `Text length (${text.length}) is shorter than required square dimension ${dim}x${dim} (${targetLength} characters)`
    );
  }

  const segment = text.slice(0, targetLength);
  return {
    text: segment,
    length: segment.length,
    dimension: dim,
    isExactSquare: true,
  };
}
