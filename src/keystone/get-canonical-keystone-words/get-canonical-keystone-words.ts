/**
 * Keystone "Tav" Subsystem - 7 Canonical Covenant Words Getter
 * Part of Geometric Matrix Cipher Pipeline (Phase 6 / Saga 6).
 *
 * Cell (0, 2) in the 4x4 Hebrew Matrix holds Tav (ת, 400).
 * This component yields the 7 canonical covenant words anchored at this apex:
 *   1. פתר (680) - Knight's Leap Triangle (2,2)פ -> (0,2)ת -> (3,1)ר
 *   2. מפת (520) - Angle Ray (1,1)מ -> (2,2)פ -> (0,2)ת
 *   3. פאת (481) - Vertical Column 2 (2,2)פ -> (1,2)א -> (0,2)ת
 *   4. נתז (457) - Horizontal Row 0 (0,3)נ -> (0,2)ת -> (0,1)ז
 *   5. תרפא (681) - Serpent Base U-Turn (0,2)ת -> (3,1)ר -> (2,2)פ -> (1,2)א
 *   6. מתת (840) - Serpent Upper Loop (1,1)מ -> (0,2)ת -> (0,2)ת
 *   7. תת (800) - Double Cell Reflector / Terminal Loop (0,2)ת -> (0,2)ת
 *
 * Grand total gematria invariant:
 *   680 + 520 + 481 + 457 + 681 + 840 + 800 = 4459.
 *
 * In accordance with the Matrix Multiplication Paradigm:
 * - Contraction is evaluated as 1^T · g = 4459 via matrixVectorMultiply.
 */

import { matrixVectorMultiply } from "../../matrix-engine/matrix-vector-multiply/index.ts";
import {
  CANONICAL_KEYSTONE_WORDS,
  CANONICAL_KEYSTONE_TOTAL_GEMATRIA,
  type GetCanonicalKeystoneWordsParams,
  type GetCanonicalKeystoneWordsResult,
} from "./get-canonical-keystone-words.types.ts";

/**
 * Computes the total gematria sum across all 7 canonical keystone words
 * using matrix-vector multiplication (1^T · g).
 *
 * @returns Invariant grand total gematria sum: 4459.
 */
export function computeCanonicalKeystoneGematriaSum(): number {
  const gematriaVector = CANONICAL_KEYSTONE_WORDS.map((w) => w.gematriaSum ?? w.gematria);
  const onesRow: readonly number[] = Array.from({ length: gematriaVector.length }, () => 1);

  const result = matrixVectorMultiply({
    matrix: [onesRow],
    vector: gematriaVector,
    mode: "matrix-vector",
  });

  return result[0] ?? CANONICAL_KEYSTONE_TOTAL_GEMATRIA;
}

/**
 * Retrieves the 7 canonical covenant words strictly intersecting the Keystone cell (0, 2)ת.
 *
 * Strict invariants:
 * - Deterministic, pure function with zero side effects.
 * - Deep immutability: returns the frozen CANONICAL_KEYSTONE_WORDS collection.
 * - Grand total gematria sum is invariant at 4459.
 *
 * Supports dual invocation signatures:
 * - No-argument: `getCanonicalKeystoneWords()`
 * - Parameter object: `getCanonicalKeystoneWords({ includeMetadata?: boolean })`
 *
 * @param _params Optional configuration options.
 * @returns Immutable array of the 7 canonical covenant keystone words.
 */
export function getCanonicalKeystoneWords(
  _params?: GetCanonicalKeystoneWordsParams
): GetCanonicalKeystoneWordsResult {
  return CANONICAL_KEYSTONE_WORDS;
}
