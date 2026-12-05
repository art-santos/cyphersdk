/**
 * @file recursive-miluy-ifs.types.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/recursive-miluy-ifs
 * @description
 * Type contracts and interfaces for the Recursive Miluy d'Miluy IFS Engine Quad,
 * operating at Step 38c of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic, Steganographic & Kabbalistic Mathematics).
 *
 * Mathematical Foundations:
 * Implements Barnsley's Iterated Function System (IFS) substitution rules across
 * Hebrew consonant sequences in Ring $\mathbb{Z}/22\mathbb{Z}$, scaling length
 * exponentially according to:
 * $$L(k) = L_0 \times 3^k$$
 * where $L_0$ is the initial sequence length and $k \in [0..4]$ is the recursion depth.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(L_0 \times 3^k)$ deterministic tree expansion.
 * - Space Complexity: $O(L_0 \times 3^k)$ deeply frozen ternary tree allocation.
 *
 * Invariant Constraints:
 * - Depth bounded strictly within $[0..4]$ to prevent memory exhaustion.
 * - Negative depth or depth $> 4$ raises `RangeError`.
 */

import type { MiluyTriadTuple } from "../canonical-miluy-triad/canonical-miluy-triad.types.ts";

/**
 * Node in the recursive Miluy d'Miluy Iterated Function System (IFS) tree.
 * Preserves parent-child lineage across fractal substitution generations.
 */
export interface RecursiveMiluyNode {
  /**
   * 0-indexed consonant scalar in Ring $\mathbb{Z}/22\mathbb{Z}$ ($0..21$).
   */
  readonly char: number;

  /**
   * Character glyph representation of the letter in the alphabet.
   */
  readonly glyph: string;

  /**
   * Generation depth level of this node within the recursive tree ($0 \dots k$).
   */
  readonly depth: number;

  /**
   * Child nodes produced by triliteral Miluy expansion of this node.
   * Empty array if this node is an unexpanded leaf at target recursion depth.
   */
  readonly children: readonly RecursiveMiluyNode[];
}

/**
 * Deeply immutable result package returned by recursive Miluy d'Miluy IFS expansion.
 *
 * @example
 * ```typescript
 * import { expandMiluyRecursive, type RecursiveMiluyResult } from "@geometry/matrix-sdk";
 *
 * const result: RecursiveMiluyResult = expandMiluyRecursive("א", { depth: 2 });
 * console.log(result.depth);         // 2
 * console.log(result.vector.length); // 9 (אלף למד פאה)
 * console.log(result.text);          // "אלפלמדפאה"
 * console.log(result.toString());    // "RecursiveMiluyResult(depth=2, length=9)"
 * ```
 */
export interface RecursiveMiluyResult {
  /**
   * Normalized 0-indexed integer ordinal sequence of the original input.
   */
  readonly originalInput: readonly number[];

  /**
   * Bounded recursion depth $k \in [0..4]$.
   */
  readonly depth: number;

  /**
   * Flattened leaf vector of expanded consonant ordinals in Ring $\mathbb{Z}/22\mathbb{Z}$.
   * Has exact length $L_0 \times 3^k$.
   */
  readonly vector: readonly number[];

  /**
   * Concatenated Hebrew surface text across all leaf nodes.
   */
  readonly text: string;

  /**
   * Root nodes representing the top-level input sequence, each rooting a depth-$k$ ternary tree.
   */
  readonly rootNodes: readonly RecursiveMiluyNode[];

  /**
   * Formats the result into a human-readable DevEx inspection string.
   *
   * @example
   * ```typescript
   * result.toString(); // "RecursiveMiluyResult(depth=2, length=9)"
   * ```
   */
  toString(): string;

  /**
   * Serializes the result into a plain JSON-serializable object.
   *
   * @example
   * ```typescript
   * result.toJSON();
   * // { originalInput: [0], depth: 2, vector: [...], text: "אלפלמדפאה", rootNodes: [...] }
   * ```
   */
  toJSON(): Record<string, unknown>;
}

/**
 * Configuration options governing recursive Miluy d'Miluy IFS expansion.
 */
export interface RecursiveMiluyOptions {
  /**
   * Bounded recursion depth $k \in [0..4]$.
   * Defaults to 1.
   */
  readonly depth?: number;

  /**
   * Custom 22-character alphabet mapping ordinals to character glyphs.
   */
  readonly alphabet?: readonly string[];

  /**
   * Custom mapping of 0-indexed consonant ordinals to 3-letter triad vectors.
   */
  readonly customTable?: Readonly<Record<number, MiluyTriadTuple>>;
}

/**
 * Pure function signature for recursively expanding a Hebrew consonant sequence
 * into an Iterated Function System (IFS) tree.
 *
 * @param input Input string or numerical vector in $\mathbb{Z}/22\mathbb{Z}$.
 * @param options Optional configuration specifying depth ($0..4$) and custom tables.
 * @returns Deeply frozen RecursiveMiluyResult.
 */
export type ExpandMiluyRecursiveFn = (
  input: readonly number[] | string,
  options?: RecursiveMiluyOptions
) => RecursiveMiluyResult;
