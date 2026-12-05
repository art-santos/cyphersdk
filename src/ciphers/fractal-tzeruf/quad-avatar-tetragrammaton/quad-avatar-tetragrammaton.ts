/**
 * @file quad-avatar-tetragrammaton.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/quad-avatar-tetragrammaton
 * @description
 * Pure functional, deterministic implementation of the Quad-Avatar Tetragrammaton Generator Quad,
 * operating at Step 38b of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic, Steganographic & Kabbalistic Mathematics).
 *
 * Mathematical & Cosmological Foundations:
 * In Lurianic Kabbalistic cosmology, the four-letter Divine Name יהוה expands
 * across four multi-scale avatars corresponding to the Four Worlds:
 * - AV (ע״ב = 72): Atzilut (World of Emanation) - Plene Yod spelling
 * - SAG (ס״ג = 63): Beriah (World of Creation) - Plene Yod with Vav-Alef-Vav
 * - MAH (מ״ה = 45): Yetzirah (World of Formation) - Plene Aleph spelling
 * - BAN (ב״ן = 52): Assiyah (World of Action) - Plene He/Vav double consonant spelling
 *
 * Ring Invariants:
 * All letter vectors map directly to residues in Ring $\mathbb{Z}/22\mathbb{Z}$ ($0..21$),
 * reflecting standard 0-indexed Hebrew consonantal ordinals.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(1)$ constant time table lookup.
 * - Space Complexity: $O(1)$ constant space allocation.
 */

import { EntityNotFoundError } from "../../../domain/errors/index.ts";
import type {
  AvatarRecord,
  GenerateTetragrammatonAvatarFn,
  KabbalisticWorld,
  TetragrammatonAvatarType,
} from "./quad-avatar-tetragrammaton.types.ts";

/**
 * Immutable configuration descriptor for a Tetragrammaton avatar.
 */
export interface TetragrammatonAvatarConfig {
  readonly avatar: TetragrammatonAvatarType;
  readonly gematria: number;
  readonly world: KabbalisticWorld;
  readonly text: string;
  readonly letterVector: readonly number[];
}

/**
 * Canonical Lurianic expansion table for the 4 Tetragrammaton avatars.
 *
 * - AV (72): Atzilut (יוד הי ויו הי) -> [9, 5, 3, 4, 9, 5, 9, 5, 4, 9]
 * - SAG (63): Beriah (יוד הי ואו הי) -> [9, 5, 3, 4, 9, 5, 0, 5, 4, 9]
 * - MAH (45): Yetzirah (יוד הא ואו הא) -> [9, 5, 3, 4, 0, 5, 0, 5, 4, 0]
 * - BAN (52): Assiyah (יוד הה וו הה) -> [9, 5, 3, 4, 4, 5, 5, 4, 4]
 */
export const TETRAGRAMMATON_AVATAR_CONFIGS: Readonly<Record<TetragrammatonAvatarType, TetragrammatonAvatarConfig>> =
  Object.freeze({
    AV: Object.freeze({
      avatar: "AV",
      gematria: 72,
      world: "Atzilut",
      text: "יוד הי ויו הי",
      letterVector: Object.freeze([9, 5, 3, 4, 9, 5, 9, 5, 4, 9]),
    }),
    SAG: Object.freeze({
      avatar: "SAG",
      gematria: 63,
      world: "Beriah",
      text: "יוד הי ואו הי",
      letterVector: Object.freeze([9, 5, 3, 4, 9, 5, 0, 5, 4, 9]),
    }),
    MAH: Object.freeze({
      avatar: "MAH",
      gematria: 45,
      world: "Yetzirah",
      text: "יוד הא ואו הא",
      letterVector: Object.freeze([9, 5, 3, 4, 0, 5, 0, 5, 4, 0]),
    }),
    BAN: Object.freeze({
      avatar: "BAN",
      gematria: 52,
      world: "Assiyah",
      text: "יוד הה וו הה",
      letterVector: Object.freeze([9, 5, 3, 4, 4, 5, 5, 4, 4]),
    }),
  });

/**
 * Immutable implementation of the AvatarRecord interface.
 */
class AvatarRecordImpl implements AvatarRecord {
  readonly avatar: TetragrammatonAvatarType;
  readonly gematria: number;
  readonly world: KabbalisticWorld;
  readonly text: string;
  readonly letterVector: readonly number[];

  constructor(config: TetragrammatonAvatarConfig) {
    this.avatar = config.avatar;
    this.gematria = config.gematria;
    this.world = config.world;
    this.text = config.text;
    this.letterVector = Object.freeze([...config.letterVector]);
    Object.freeze(this);
  }

  toString(): string {
    return `AvatarRecord(${this.avatar}, gematria=${this.gematria}, world=${this.world})`;
  }

  toJSON(): Record<string, unknown> {
    return {
      avatar: this.avatar,
      gematria: this.gematria,
      world: this.world,
      text: this.text,
      letterVector: [...this.letterVector],
    };
  }
}

/**
 * Generates one of the four canonical Lurianic multi-scale avatars of the Tetragrammaton.
 *
 * Invariant Gematria Proofs:
 * - AV: 72 (Atzilut - Emanation)
 * - SAG: 63 (Beriah - Creation)
 * - MAH: 45 (Yetzirah - Formation)
 * - BAN: 52 (Assiyah - Action)
 *
 * @param avatar The canonical avatar type ("AV", "SAG", "MAH", or "BAN").
 * @returns Deeply frozen AvatarRecord.
 * @throws {EntityNotFoundError} If avatar type is not recognized.
 *
 * @example
 * ```typescript
 * import { generateTetragrammatonAvatar } from "@geometry/matrix-sdk";
 *
 * const av = generateTetragrammatonAvatar("AV");
 * console.log(av.gematria); // 72
 * console.log(av.world); // "Atzilut"
 * console.log(av.text); // "יוד הי ויו הי"
 * console.log(av.toString()); // "AvatarRecord(AV, gematria=72, world=Atzilut)"
 * ```
 */
export const generateTetragrammatonAvatar: GenerateTetragrammatonAvatarFn = (
  avatar: TetragrammatonAvatarType
): AvatarRecord => {
  if (typeof avatar !== "string" || !(avatar in TETRAGRAMMATON_AVATAR_CONFIGS)) {
    throw new EntityNotFoundError({
      message: `Invalid Tetragrammaton avatar type "${String(avatar)}". Expected "AV", "SAG", "MAH", or "BAN".`,
      entityType: "TetragrammatonAvatar",
      identifier: String(avatar),
    });
  }

  const config = TETRAGRAMMATON_AVATAR_CONFIGS[avatar];
  return new AvatarRecordImpl(config);
};

/**
 * Functional component alias for `generateTetragrammatonAvatar`.
 */
export const quadAvatarTetragrammaton = generateTetragrammatonAvatar;
