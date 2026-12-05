import type { Matrix2D } from "../generate-magic-square-matrix/index.ts";
import type { MatrixCoordinate } from "../../ray-tracing-2d/trace-geometric-rays/index.ts";

export type { Matrix2D, MatrixCoordinate };

/**
 * Encapsulates an individual decrypted lemma match discovered along a geometric ray trajectory.
 */
export interface DecryptedLemmaMatch {
  readonly lemma: string;
  readonly vocalization: string;
  readonly strongNumber: string;
  readonly trajectory: string;
  readonly coordinates: readonly MatrixCoordinate[];
  readonly definition: string;
}

/**
 * Parameters for tracing geometric rays across a decrypted character grid.
 */
export interface TraceMagicDecryptedRaysParams {
  readonly characterGrid?: Matrix2D<string>;
  readonly minWordLength?: number;
  readonly maxWordLength?: number;
}

/**
 * Prophetic keyword matches verified within the decrypted matrix.
 */
export interface KeyPropheticWords {
  readonly attah: DecryptedLemmaMatch; // עַתָּה [H6258] - Now (Row 0 RTL)
  readonly padah: DecryptedLemmaMatch; // פָּדָה [H6299] - To Redeem (Col 3 BTT)
  readonly qeset: DecryptedLemmaMatch; // קֶסֶת [H7083] - The Scribe's Inkhorn (Col 1 BTT)
  readonly bad: DecryptedLemmaMatch; // בַּד [H906] - Linen (Row 1 LTR)
  readonly daat: DecryptedLemmaMatch; // דַּעַת [H1847] - Divine Knowledge (Diamond)
  readonly kafas: DecryptedLemmaMatch; // כָּפַס [H3721] - To Rafter/Join (Main Diag)
}

/**
 * Result contract returned by traceMagicDecryptedRays.
 * Encapsulates the character grid, ray counts, match counts,
 * deduplicated lemma matches, and key prophetic lemma cards.
 */
export interface TraceMagicDecryptedRaysResult {
  readonly characterGrid: Matrix2D<string>;
  readonly totalRaysTraced: number; // 3,180 rays
  readonly totalMatches: number; // 607 matches
  readonly uniqueLemmas: readonly DecryptedLemmaMatch[]; // 286 unique lemmas
  readonly keyPropheticWords: {
    readonly attah: DecryptedLemmaMatch; // עַתָּה [H6258] - Now (Row 0 RTL)
    readonly padah: DecryptedLemmaMatch; // פָּדָה [H6299] - To Redeem (Col 3 BTT)
    readonly qeset: DecryptedLemmaMatch; // קֶסֶת [H7083] - The Scribe's Inkhorn (Col 1 BTT)
    readonly bad: DecryptedLemmaMatch; // בַּד [H906] - Linen (Row 1 LTR)
    readonly daat: DecryptedLemmaMatch; // דַּעַת [H1847] - Divine Knowledge (Diamond)
    readonly kafas: DecryptedLemmaMatch; // כָּפַס [H3721] - To Rafter/Join (Main Diag)
  };
}

/**
 * Canonical 4x4 decrypted Hebrew character matrix yielded by multiplying
 * the harmonic magic square (M=33) by the Revelation plaintext matrix mod 23.
 *
 * Matrix representation:
 * [ ה, ת, ע, ה ]
 * [ פ, ס, ב, ד ]
 * [ ק, ק, פ, פ ]
 * [ ז, ג, מ, כ ]
 */
export const CANONICAL_DECRYPTED_GRID_33: Matrix2D<string> = [
  ["ה", "ת", "ע", "ה"],
  ["פ", "ס", "ב", "ד"],
  ["ק", "ק", "פ", "פ"],
  ["ז", "ג", "מ", "כ"]
];
