import type { Phrase } from "../phrase/index.ts";

/**
 * Supported alphabet parsing modes.
 */
export type AlphabetMode = "hebrew" | "latin" | "greek";

/**
 * Configuration options for the newPhrase factory.
 */
export interface NewPhraseOptions {
  /** Target alphabet mode (default: "hebrew"). */
  readonly mode?: AlphabetMode;
  /** Whether to strip Hebrew vowels/accents [\u0591-\u05C7] (default: true). */
  readonly stripNiqqud?: boolean;
  /** Whether to normalize final sofit letters (ך -> כ, etc.) (default: false). */
  readonly normalizeSofit?: boolean;
}

/**
 * Pure factory contract for ingesting text into a Phrase instance.
 */
export type NewPhraseFn = (
  text: string,
  options?: NewPhraseOptions
) => Phrase;
