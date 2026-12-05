import { Context, type Effect, type Layer } from "effect";

/**
 * Service interface for offline Hebrew lexical validation and phonetic lookup.
 *
 * ## The 50-Step Deciphering Lifecycle: Step 42 (Linguistic Filtration)
 *
 * In historical cryptanalysis and paleographic matrix decryption, this service provides
 * $O(1)$ constant-time exact match verification against canonical biblical Hebrew lemma sets
 * and retrieves phonetically compatible homophones via anatomical speech organ clustering.
 */
export interface HebrewDictionaryService {
  /**
   * Checks if a word exists exactly in the Tanakh / Biblical lexicon in $O(1)$ time.
   *
   * Evaluates input strings against the in-memory hash set of normalized biblical Hebrew
   * lemmas. Supports unpointed consonants as well as pointed text with automatic niqqud stripping.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(1)$ average hash-table lookup.
   * - Space Complexity: $O(1)$ constant memory overhead.
   *
   * @param word The Hebrew word or lemma to verify.
   * @returns Effect yielding `true` if the word is an authentic biblical lemma, `false` otherwise.
   *
   * @example
   * ```typescript
   * import { Effect } from "effect";
   * import { HebrewDictionary } from "./lexical-dictionary.types.ts";
   *
   * const program = Effect.gen(function* () {
   *   const dict = yield* HebrewDictionary;
   *   const valid = yield* dict.hasExact("ברא"); // true
   *   const invalid = yield* dict.hasExact("שדגכ"); // false
   *   return { valid, invalid };
   * });
   * ```
   */
  readonly hasExact: (word: string) => Effect.Effect<boolean>;

  /**
   * Retrieves all lexical words matching the phonetic soundex code of the input.
   *
   * Accepts either a raw Hebrew word or a pre-computed 4-character phonetic soundex
   * signature (e.g. `"DLB0"`), returning all stored lemmas that map to the identical
   * anatomical point-of-articulation cluster under Sefer Yetzirah taxonomy.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(L + M)$ where $L$ is input length and $M$ is cluster size.
   * - Space Complexity: $O(M)$ auxiliary memory for the resulting matched slice.
   *
   * @param word Hebrew word or 4-character soundex signature to query.
   * @returns Effect yielding an immutable array of homophonic Hebrew lemmas.
   *
   * @example
   * ```typescript
   * import { Effect } from "effect";
   * import { HebrewDictionary } from "./lexical-dictionary.types.ts";
   *
   * const program = Effect.gen(function* () {
   *   const dict = yield* HebrewDictionary;
   *   const homophones = yield* dict.findPhonetic("שלום"); // ["שלם", "שלום", ...]
   *   return homophones;
   * });
   * ```
   */
  readonly findPhonetic: (word: string) => Effect.Effect<readonly string[]>;

  /**
   * Total count of unique lemmas in the offline dictionary.
   *
   * Algorithmic Complexity:
   * - Time Complexity: $O(1)$ property access.
   * - Space Complexity: $O(1)$ constant overhead.
   *
   * @example
   * ```typescript
   * import { Effect } from "effect";
   * import { HebrewDictionary } from "./lexical-dictionary.types.ts";
   *
   * const program = Effect.gen(function* () {
   *   const dict = yield* HebrewDictionary;
   *   const lemmaCount = yield* dict.size;
   *   return lemmaCount;
   * });
   * ```
   */
  readonly size: Effect.Effect<number>;
}

/**
 * Effect Context.Tag for dependency injection of `HebrewDictionaryService`.
 *
 * Used with `Effect.gen` to retrieve the active lexical service within the Effect environment.
 *
 * @example
 * ```typescript
 * import { Effect } from "effect";
 * import { HebrewDictionary } from "./lexical-dictionary.types.ts";
 *
 * const program = Effect.gen(function* () {
 *   const dict = yield* HebrewDictionary;
 *   return yield* dict.hasExact("אלהים");
 * });
 * ```
 */
export const HebrewDictionary = Context.GenericTag<HebrewDictionaryService>(
  "@geometry/matrix-sdk/HebrewDictionary"
);

/**
 * Type alias for the default live Layer providing `HebrewDictionaryService`.
 */
export type HebrewDictionaryLiveLayer = Layer.Layer<HebrewDictionaryService>;

/**
 * Pure functional contract for custom test layer factory.
 *
 * @param words Iterable collection of test words to populate the isolated dictionary.
 * @returns Effect Layer providing an isolated `HebrewDictionaryService`.
 */
export type MakeHebrewDictionaryTestLayerFn = (
  words: Iterable<string>
) => HebrewDictionaryLiveLayer;

/**
 * Pure functional contract for standalone dictionary service factory.
 *
 * @param words Optional iterable collection of vocabulary words.
 * @returns Instantiated `HebrewDictionaryService` instance.
 */
export type CreateHebrewDictionaryServiceFn = (
  words?: Iterable<string>
) => HebrewDictionaryService;

/**
 * Pure functional contract for Modulo Ring Z/22Z arithmetic.
 *
 * @param n Arbitrary integer value.
 * @returns Canonical non-negative residue in [0, 21].
 */
export type SafeModuloRing22Fn = (n: number) => number;
