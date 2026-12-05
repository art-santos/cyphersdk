/**
 * @file vowel-permutation-resolver.types.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/vowel-permutation-resolver
 * @description
 * Type definitions and formal contracts for the Vocalized Branch Permutation & Coherence Resolver Quad,
 * operating at Step 38p of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic & Kabbalistic Mathematics).
 *
 * Mathematical & Kabbalistic Foundations:
 * In Hebrew cryptanalysis and paleographic reconstruction (Abulafia's *Tzeruf Ha-Nekudot*
 * and Cordovero's *Pardes Rimonim* Gate 29), unpointed consonantal skeletons ($Guf$)
 * are animated by vowel points ($Nekudot$ / $Neshamah$). This resolver evaluates candidate
 * vocalizations against authentic biblical lemmas in the local SQLite lexicon database,
 * scoring multi-word phrase combinations by grammatical agreement and syntactic coherence.
 */

import type { LexiconEntry } from "../../../../dictionary.ts";

/**
 * A single vocalized Hebrew word candidate derived from an unpointed consonantal token.
 */
export interface VocalizedWordCandidate {
  /** Pointed Hebrew lemma including Niqqud diacritics. */
  readonly pointedHebrew: string;
  /** Unpointed consonantal skeleton normalized for database indexing. */
  readonly unpointedNormalized: string;
  /** Strong's Concordance identifier (e.g. "H1254"), if grounded in biblical corpus. */
  readonly strongsNumber?: string;
  /** Part of speech classification (e.g. "v", "n-m", "participle"). */
  readonly partOfSpeech?: string;
  /** English definition or translation from the lexicon. */
  readonly definition?: string;
  /** Integer gematria valuation (Mispar Hechrachi or Mispar Ha-Nekudot). */
  readonly gematria: number;
}

/**
 * A fully vocalized, syntactically coherent multi-word phrase reading.
 */
export interface CoherentPhraseReading {
  /** Assembled pointed Hebrew sentence with spacing. */
  readonly pointedSentence: string;
  /** Synthesized or canonical English theological translation. */
  readonly translation: string;
  /** Sequence of individual vocalized word candidates forming this reading. */
  readonly words: readonly VocalizedWordCandidate[];
  /** Composite gematria value across all constituent words in the phrase. */
  readonly totalGematria: number;
  /** Syntactic and grammatical confidence score normalized in $[0, 1]$. */
  readonly grammaticalConfidence: number;
}

/**
 * Result returned by the Vocalized Branch Permutation & Coherence Resolver.
 */
export interface VocalizedBranchResult {
  /** Original unpointed consonantal words supplied as input. */
  readonly consonantalWords: readonly string[];
  /** Candidate vocalizations per word position in the branch. */
  readonly wordVocalizations: readonly (readonly VocalizedWordCandidate[])[];
  /** Ranked list of coherent phrase readings satisfying minimum confidence. */
  readonly coherentReadings: readonly CoherentPhraseReading[];
  /** Top-ranked primary phrase reading by grammatical agreement and theological weight. */
  readonly primaryReading: CoherentPhraseReading;

  /** Formats the result into a human-readable DevEx inspection string. */
  toString(): string;
  /** Serializes the result into a plain JSON-compatible dictionary. */
  toJSON(): Record<string, unknown>;
}

/**
 * Options configuring vocalized branch permutation resolution.
 */
export interface VocalizeBranchOptions {
  /**
   * Minimum grammatical confidence threshold for coherent readings in $[0, 1]$.
   * @defaultValue 0.5
   */
  readonly minConfidence?: number;

  /**
   * Whether to compute vocalized gematria incorporating Niqqud values (*Mispar Ha-Nekudot*).
   * @defaultValue false
   */
  readonly includeNiqqudGematria?: boolean;
}

/**
 * Pure functional signature for resolving vocalized branches.
 */
export type ResolveVocalizedBranchFn = (
  consonantalWords: readonly string[],
  options?: VocalizeBranchOptions
) => VocalizedBranchResult;

/**
 * Alias type for the resolver function.
 */
export type VowelPermutationResolverFn = ResolveVocalizedBranchFn;
