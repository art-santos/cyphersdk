/**
 * @file quad-avatar-tetragrammaton.types.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/quad-avatar-tetragrammaton
 * @description
 * Type contracts and interfaces for the Quad-Avatar Tetragrammaton Generator Quad,
 * operating at Step 38b of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic, Steganographic & Kabbalistic Mathematics).
 *
 * Mathematical & Cosmological Foundations:
 * In Lurianic Kabbalistic cosmology, the four-letter Divine Name יהוה (Tetragrammaton)
 * does not expand into a single static spelling. Instead, it manifests across four
 * canonical multi-scale avatars corresponding to the Four Worlds:
 * - AV (ע״ב = 72): Atzilut (World of Emanation) - Full Yod expansion (יוד הי ויו הי)
 * - SAG (ס״ג = 63): Beriah (World of Creation) - Yod in Vav expansion (יוד הי ואו הי)
 * - MAH (מ״ה = 45): Yetzirah (World of Formation) - Aleph expansion (יוד הא ואו הא)
 * - BAN (ב״ן = 52): Assiyah (World of Action) - Double He/Vav expansion (יוד הה וו הה)
 *
 * Invariant Gematria Proofs:
 * - $\text{AV} = 20 + 15 + 22 + 15 = 72$
 * - $\text{SAG} = 20 + 15 + 13 + 15 = 63$
 * - $\text{MAH} = 20 + 6 + 13 + 6 = 45$
 * - $\text{BAN} = 20 + 10 + 12 + 10 = 52$
 *
 * Ring Invariants:
 * All letter vectors map directly to residues in Ring $\mathbb{Z}/22\mathbb{Z}$ ($0..21$),
 * reflecting 0-indexed Hebrew consonantal ordinals.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(1)$ constant time table lookup.
 * - Space Complexity: $O(1)$ constant space allocation.
 */

/**
 * The 4 canonical Lurianic avatar expansion identifiers for the Tetragrammaton.
 */
export type TetragrammatonAvatarType = "AV" | "SAG" | "MAH" | "BAN";

/**
 * The Four Worlds of Kabbalistic cosmology corresponding to the 4 avatars.
 */
export type KabbalisticWorld = "Atzilut" | "Beriah" | "Yetzirah" | "Assiyah";

/**
 * Deeply immutable record representing a generated Tetragrammaton avatar.
 *
 * @example
 * ```typescript
 * import { generateTetragrammatonAvatar, type AvatarRecord } from "@geometry/matrix-sdk";
 *
 * const avatar: AvatarRecord = generateTetragrammatonAvatar("AV");
 * console.log(avatar.avatar); // "AV"
 * console.log(avatar.gematria); // 72
 * console.log(avatar.world); // "Atzilut"
 * console.log(avatar.text); // "יוד הי ויו הי"
 * console.log(avatar.letterVector); // [9, 5, 3, 4, 9, 5, 9, 5, 4, 9]
 * console.log(avatar.toString()); // "AvatarRecord(AV, gematria=72, world=Atzilut)"
 * ```
 */
export interface AvatarRecord {
  /**
   * The canonical avatar identifier ("AV", "SAG", "MAH", or "BAN").
   */
  readonly avatar: TetragrammatonAvatarType;

  /**
   * Standard Mispar Hechrachi gematria sum of the avatar spelling.
   * Invariant values: AV=72, SAG=63, MAH=45, BAN=52.
   */
  readonly gematria: number;

  /**
   * The Kabbalistic cosmic world associated with this expansion.
   */
  readonly world: KabbalisticWorld;

  /**
   * Canonical Hebrew surface text with word-delimiting whitespace.
   */
  readonly text: string;

  /**
   * Numerical vector of 0-indexed Hebrew letter ordinals in Ring $\mathbb{Z}/22\mathbb{Z}$ ($0..21$).
   */
  readonly letterVector: readonly number[];

  /**
   * Formats the record into a human-readable DevEx inspection string.
   *
   * @example
   * ```typescript
   * avatar.toString(); // "AvatarRecord(AV, gematria=72, world=Atzilut)"
   * ```
   */
  toString(): string;

  /**
   * Serializes the record into a plain serializable JSON object.
   *
   * @example
   * ```typescript
   * avatar.toJSON();
   * // { avatar: "AV", gematria: 72, world: "Atzilut", text: "יוד הי ויו הי", letterVector: [...] }
   * ```
   */
  toJSON(): Record<string, unknown>;
}

/**
 * Pure function signature for generating a Tetragrammaton avatar record.
 *
 * @param avatar One of the 4 canonical avatar keys: "AV", "SAG", "MAH", "BAN".
 * @returns Deeply frozen AvatarRecord.
 */
export type GenerateTetragrammatonAvatarFn = (
  avatar: TetragrammatonAvatarType
) => AvatarRecord;
