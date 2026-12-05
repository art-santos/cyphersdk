/**
 * @file recursive-miluy-ifs.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/recursive-miluy-ifs
 * @description
 * Pure functional, deterministic implementation of the Recursive Miluy d'Miluy IFS Engine Quad,
 * operating at Step 38c of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic, Steganographic & Kabbalistic Mathematics).
 *
 * Mathematical Foundations:
 * Implements Barnsley's Iterated Function System (IFS) substitution rules across
 * Hebrew consonant sequences in Ring $\mathbb{Z}/22\mathbb{Z}$. Each consonant expands
 * into its 3-element canonical spelled plene name triad (Miluy), scaling total length
 * exponentially according to:
 * $$L(k) = L_0 \times 3^k$$
 * where $L_0$ is the initial sequence length and $k \in [0..4]$ is the recursion depth.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(L_0 \times 3^k)$ deterministic tree expansion.
 * - Space Complexity: $O(L_0 \times 3^k)$ deeply immutable ternary tree allocation.
 *
 * Invariant Constraints:
 * - Depth bounded strictly within $[0..4]$ to prevent memory exhaustion.
 * - Negative depth or depth $> 4$ raises `RangeError`.
 * - Deep immutability enforced across all nodes, vectors, and result objects.
 */

import {
  expandLetterToTriad,
  STANDARD_HEBREW_ALPHABET_22,
} from "../canonical-miluy-triad/canonical-miluy-triad.ts";
import { UnmappedNumberError } from "../../../domain/errors/index.ts";
import type { MiluyTriadTuple } from "../canonical-miluy-triad/canonical-miluy-triad.types.ts";
import type {
  RecursiveMiluyNode,
  RecursiveMiluyResult,
  RecursiveMiluyOptions,
  ExpandMiluyRecursiveFn,
} from "./recursive-miluy-ifs.types.ts";

/**
 * Terminal position sofit glyph mapping for Hebrew letters.
 */
const SOFIT_TO_BASE_ORDINAL_MAP: Readonly<Record<string, number>> = Object.freeze({
  "ך": 10, // final Kaf -> Kaf (10)
  "ם": 12, // final Mem -> Mem (12)
  "ן": 13, // final Nun -> Nun (13)
  "ף": 16, // final Pe -> Pe (16)
  "ץ": 17, // final Tsadi -> Tsadi (17)
});

/**
 * Euclidean non-negative modulo reduction for Ring $\mathbb{Z}/22\mathbb{Z}$.
 *
 * @param n Integer value.
 * @returns Non-negative residue in $[0..21]$.
 */
function safeMod22(n: number): number {
  return ((n % 22) + 22) % 22;
}

/**
 * Recursively converts a tree node into a plain serializable JSON object.
 *
 * @param node RecursiveMiluyNode instance.
 * @returns Plain JSON-compatible dictionary.
 */
function serializeNode(node: RecursiveMiluyNode): Record<string, unknown> {
  return {
    char: node.char,
    glyph: node.glyph,
    depth: node.depth,
    children: node.children.map(serializeNode),
  };
}

/**
 * Immutable implementation of the RecursiveMiluyNode interface.
 */
class RecursiveMiluyNodeImpl implements RecursiveMiluyNode {
  readonly char: number;
  readonly glyph: string;
  readonly depth: number;
  readonly children: readonly RecursiveMiluyNode[];

  constructor(
    char: number,
    glyph: string,
    depth: number,
    children: readonly RecursiveMiluyNode[]
  ) {
    this.char = char;
    this.glyph = glyph;
    this.depth = depth;
    this.children = children;
    Object.freeze(this);
  }
}

/**
 * Immutable implementation of the RecursiveMiluyResult interface.
 */
class RecursiveMiluyResultImpl implements RecursiveMiluyResult {
  readonly originalInput: readonly number[];
  readonly depth: number;
  readonly vector: readonly number[];
  readonly text: string;
  readonly rootNodes: readonly RecursiveMiluyNode[];

  constructor(
    originalInput: readonly number[],
    depth: number,
    vector: readonly number[],
    text: string,
    rootNodes: readonly RecursiveMiluyNode[]
  ) {
    this.originalInput = originalInput;
    this.depth = depth;
    this.vector = vector;
    this.text = text;
    this.rootNodes = rootNodes;
    Object.freeze(this);
  }

  toString(): string {
    return `RecursiveMiluyResult(depth=${this.depth}, length=${this.vector.length})`;
  }

  toJSON(): Record<string, unknown> {
    return {
      originalInput: [...this.originalInput],
      depth: this.depth,
      vector: [...this.vector],
      text: this.text,
      rootNodes: this.rootNodes.map(serializeNode),
    };
  }
}

/**
 * Recursively expands a single character node to the target depth level.
 *
 * @param char 0-indexed consonant ordinal.
 * @param currentDepth Current level in the IFS tree.
 * @param targetDepth Target expansion depth $k \in [0..4]$.
 * @param alphabet Alphabet array mapping ordinals to glyphs.
 * @param leafVector Accumulator collecting leaf ordinals in sequence.
 * @param customTable Optional custom triad mapping table.
 * @returns Deeply frozen RecursiveMiluyNode subtree.
 */
function buildNode(
  char: number,
  currentDepth: number,
  targetDepth: number,
  alphabet: readonly string[],
  leafVector: number[],
  customTable?: Readonly<Record<number, MiluyTriadTuple>>
): RecursiveMiluyNode {
  const glyph = alphabet[char] ?? "";

  if (currentDepth >= targetDepth) {
    leafVector.push(char);
    return new RecursiveMiluyNodeImpl(char, glyph, currentDepth, Object.freeze([]));
  }

  const triadRecord = expandLetterToTriad(char, {
    alphabet,
    customTable,
  });
  const [t0, t1, t2] = triadRecord.vector;

  const child0 = buildNode(
    t0,
    currentDepth + 1,
    targetDepth,
    alphabet,
    leafVector,
    customTable
  );
  const child1 = buildNode(
    t1,
    currentDepth + 1,
    targetDepth,
    alphabet,
    leafVector,
    customTable
  );
  const child2 = buildNode(
    t2,
    currentDepth + 1,
    targetDepth,
    alphabet,
    leafVector,
    customTable
  );

  return new RecursiveMiluyNodeImpl(
    char,
    glyph,
    currentDepth,
    Object.freeze([child0, child1, child2])
  );
}

/**
 * Recursively expands a Hebrew consonant sequence using Barnsley's Iterated Function System (IFS)
 * substitution rules to a configurable depth $k \in [0..4]$.
 *
 * Mathematical Foundations:
 * Each letter expands to its canonical triliteral Miluy spelled triad $[t_0, t_1, t_2]$.
 * Over $k$ recursive iterations, the initial length $L_0$ scales strictly as:
 * $$L(k) = L_0 \times 3^k$$
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(L_0 \times 3^k)$ deterministic tree expansion.
 * - Space Complexity: $O(L_0 \times 3^k)$ deeply frozen ternary tree allocation.
 *
 * Bounded Recursion Depth:
 * - Depth $k$ is constrained to $k \in [0..4]$.
 * - Throws `RangeError` if $k < 0$, $k > 4$, or $k$ is not a finite integer.
 *
 * @param input Hebrew string or array of 0-indexed consonant ordinals in $\mathbb{Z}/22\mathbb{Z}$.
 * @param options Configuration options specifying recursion depth and custom dictionaries.
 * @returns Deeply frozen RecursiveMiluyResult.
 * @throws {RangeError} If depth is negative, exceeds 4, or is not an integer.
 * @throws {UnmappedNumberError} If an input character or number cannot be mapped.
 *
 * @example
 * ```typescript
 * import { expandMiluyRecursive } from "@geometry/matrix-sdk";
 *
 * // Expand single letter Aleph to depth 2 (9 letters: אלף למד פאה)
 * const result = expandMiluyRecursive("א", { depth: 2 });
 * console.log(result.depth);         // 2
 * console.log(result.vector.length); // 9
 * console.log(result.text);          // "אלפלמדפאה"
 * console.log(result.toString());    // "RecursiveMiluyResult(depth=2, length=9)"
 * ```
 */
export const expandMiluyRecursive: ExpandMiluyRecursiveFn = (
  input: readonly number[] | string,
  options?: RecursiveMiluyOptions
): RecursiveMiluyResult => {
  const depth = options?.depth ?? 1;

  if (!Number.isInteger(depth) || depth < 0 || depth > 4) {
    throw new RangeError(
      `Recursion depth must be an integer between 0 and 4, received ${depth}`
    );
  }

  const alphabet = options?.alphabet ?? STANDARD_HEBREW_ALPHABET_22;
  const customTable = options?.customTable;

  const originalInput: number[] = [];

  if (typeof input === "string") {
    for (let i = 0; i < input.length; i++) {
      const char = input[i] ?? "";
      const stdIdx = alphabet.indexOf(char);
      if (stdIdx >= 0) {
        originalInput.push(stdIdx);
      } else {
        const sofitIdx = SOFIT_TO_BASE_ORDINAL_MAP[char];
        if (sofitIdx !== undefined) {
          originalInput.push(sofitIdx);
        } else {
          throw new UnmappedNumberError({
            message: `Unmapped character "${char}" not found in Hebrew alphabet`,
            value: -1,
            alphabetName: "Hebrew",
          });
        }
      }
    }
  } else if (Array.isArray(input)) {
    for (let i = 0; i < input.length; i++) {
      const item = input[i];
      if (
        typeof item !== "number" ||
        !Number.isFinite(item) ||
        !Number.isInteger(item)
      ) {
        throw new UnmappedNumberError({
          message: `Invalid letter ordinal in input vector: expected finite integer, received ${item}`,
          value: typeof item === "number" && !Number.isNaN(item) ? Math.trunc(item) : 0,
          alphabetName: "Hebrew",
        });
      }
      originalInput.push(safeMod22(item));
    }
  } else {
    throw new UnmappedNumberError({
      message: `Invalid input: expected string or number[], received ${typeof input}`,
      value: -1,
      alphabetName: "Hebrew",
    });
  }

  const frozenOriginalInput = Object.freeze([...originalInput]);

  if (frozenOriginalInput.length === 0) {
    return new RecursiveMiluyResultImpl(
      frozenOriginalInput,
      depth,
      Object.freeze([]),
      "",
      Object.freeze([])
    );
  }

  const leafVector: number[] = [];
  const rootNodes: RecursiveMiluyNode[] = [];

  for (let i = 0; i < frozenOriginalInput.length; i++) {
    const char = frozenOriginalInput[i] ?? 0;
    const node = buildNode(
      char,
      0,
      depth,
      alphabet,
      leafVector,
      customTable
    );
    rootNodes.push(node);
  }

  const text = leafVector.map((c) => alphabet[c] ?? "").join("");

  return new RecursiveMiluyResultImpl(
    frozenOriginalInput,
    depth,
    Object.freeze(leafVector),
    text,
    Object.freeze(rootNodes)
  );
};

/**
 * Functional component alias for `expandMiluyRecursive`.
 */
export const recursiveMiluyIfs = expandMiluyRecursive;
