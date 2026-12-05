import { describe, it, expect } from "bun:test";
import {
  generateTetragrammatonAvatar,
  quadAvatarTetragrammaton,
  TETRAGRAMMATON_AVATAR_CONFIGS,
} from "./quad-avatar-tetragrammaton.ts";
import { EntityNotFoundError } from "../../../domain/errors/index.ts";
import {
  STANDARD_HEBREW_ALPHABET_22,
  STANDARD_GEMATRIA_VALUES,
} from "../canonical-miluy-triad/canonical-miluy-triad.ts";
import type {
  AvatarRecord,
  TetragrammatonAvatarType,
} from "./quad-avatar-tetragrammaton.types.ts";

describe("TB-139: Quad-Avatar Tetragrammaton Generator Quad (Step 38b)", () => {
  // ---------------------------------------------------------------------------
  // Scenario 1: Generate "AV" -> Gematria strictly 72
  // ---------------------------------------------------------------------------
  describe("Scenario 1: Generate 'AV' -> Gematria strictly 72 (Atzilut)", () => {
    it("should generate AV avatar with exact gematria 72 and world Atzilut", () => {
      const record: AvatarRecord = generateTetragrammatonAvatar("AV");

      expect(record.avatar).toBe("AV");
      expect(record.gematria).toBe(72);
      expect(record.world).toBe("Atzilut");
      expect(record.text).toBe("יוד הי ויו הי");
      expect(record.letterVector).toEqual([9, 5, 3, 4, 9, 5, 9, 5, 4, 9]);
    });

    it("should provide quadAvatarTetragrammaton functional alias matching generateTetragrammatonAvatar", () => {
      const record = quadAvatarTetragrammaton("AV");

      expect(record.avatar).toBe("AV");
      expect(record.gematria).toBe(72);
      expect(record.world).toBe("Atzilut");
      expect(record.text).toBe("יוד הי ויו הי");
      expect(record.letterVector).toEqual([9, 5, 3, 4, 9, 5, 9, 5, 4, 9]);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 2: Generate "SAG" -> Gematria strictly 63
  // ---------------------------------------------------------------------------
  describe("Scenario 2: Generate 'SAG' -> Gematria strictly 63 (Beriah)", () => {
    it("should generate SAG avatar with exact gematria 63 and world Beriah", () => {
      const record: AvatarRecord = generateTetragrammatonAvatar("SAG");

      expect(record.avatar).toBe("SAG");
      expect(record.gematria).toBe(63);
      expect(record.world).toBe("Beriah");
      expect(record.text).toBe("יוד הי ואו הי");
      expect(record.letterVector).toEqual([9, 5, 3, 4, 9, 5, 0, 5, 4, 9]);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 3: Generate "MAH" -> Gematria strictly 45
  // ---------------------------------------------------------------------------
  describe("Scenario 3: Generate 'MAH' -> Gematria strictly 45 (Yetzirah)", () => {
    it("should generate MAH avatar with exact gematria 45 and world Yetzirah", () => {
      const record: AvatarRecord = generateTetragrammatonAvatar("MAH");

      expect(record.avatar).toBe("MAH");
      expect(record.gematria).toBe(45);
      expect(record.world).toBe("Yetzirah");
      expect(record.text).toBe("יוד הא ואו הא");
      expect(record.letterVector).toEqual([9, 5, 3, 4, 0, 5, 0, 5, 4, 0]);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 4: Generate "BAN" -> Gematria strictly 52
  // ---------------------------------------------------------------------------
  describe("Scenario 4: Generate 'BAN' -> Gematria strictly 52 (Assiyah)", () => {
    it("should generate BAN avatar with exact gematria 52 and world Assiyah", () => {
      const record: AvatarRecord = generateTetragrammatonAvatar("BAN");

      expect(record.avatar).toBe("BAN");
      expect(record.gematria).toBe(52);
      expect(record.world).toBe("Assiyah");
      expect(record.text).toBe("יוד הה וו הה");
      expect(record.letterVector).toEqual([9, 5, 3, 4, 4, 5, 5, 4, 4]);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 5: Letter vectors correspond to canonical spellings in Ring Z/22Z
  // ---------------------------------------------------------------------------
  describe("Scenario 5: Letter vectors correspond to canonical spellings in Ring Z/22Z", () => {
    it("should map every vector element to a valid Z/22Z residue and reconstruct spelled text", () => {
      const avatars: readonly TetragrammatonAvatarType[] = ["AV", "SAG", "MAH", "BAN"];

      for (const avatar of avatars) {
        const record = generateTetragrammatonAvatar(avatar);
        const textWithoutSpaces = record.text.replace(/\s+/g, "");

        expect(record.letterVector.length).toBe(textWithoutSpaces.length);

        let reconstructedGematria = 0;
        let reconstructedText = "";

        for (const ordinal of record.letterVector) {
          expect(ordinal).toBeGreaterThanOrEqual(0);
          expect(ordinal).toBeLessThan(22);
          expect(Number.isInteger(ordinal)).toBe(true);

          reconstructedText += STANDARD_HEBREW_ALPHABET_22[ordinal] ?? "";
          reconstructedGematria += STANDARD_GEMATRIA_VALUES[ordinal] ?? 0;
        }

        expect(reconstructedText).toBe(textWithoutSpaces);
        expect(reconstructedGematria).toBe(record.gematria);
      }
    });

    it("should expose canonical avatar configs lookup table", () => {
      expect(Object.keys(TETRAGRAMMATON_AVATAR_CONFIGS).sort()).toEqual(["AV", "BAN", "MAH", "SAG"]);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 6: Invalid avatar mode throws DomainError
  // ---------------------------------------------------------------------------
  describe("Scenario 6: Invalid avatar mode throws DomainError", () => {
    it("should throw EntityNotFoundError when avatar mode is not recognized", () => {
      expect(() => {
        generateTetragrammatonAvatar("INVALID" as unknown as TetragrammatonAvatarType);
      }).toThrow(EntityNotFoundError);

      expect(() => {
        generateTetragrammatonAvatar("" as unknown as TetragrammatonAvatarType);
      }).toThrow(EntityNotFoundError);

      expect(() => {
        generateTetragrammatonAvatar("av" as unknown as TetragrammatonAvatarType);
      }).toThrow(EntityNotFoundError);

      expect(() => {
        generateTetragrammatonAvatar(123 as unknown as TetragrammatonAvatarType);
      }).toThrow(EntityNotFoundError);

      expect(() => {
        generateTetragrammatonAvatar(null as unknown as TetragrammatonAvatarType);
      }).toThrow(EntityNotFoundError);

      expect(() => {
        generateTetragrammatonAvatar(undefined as unknown as TetragrammatonAvatarType);
      }).toThrow(EntityNotFoundError);
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 7: Returned records and arrays are deeply frozen
  // ---------------------------------------------------------------------------
  describe("Scenario 7: Returned records and arrays are deeply frozen", () => {
    it("should return frozen record and frozen letterVector array", () => {
      const record = generateTetragrammatonAvatar("AV");

      expect(Object.isFrozen(record)).toBe(true);
      expect(Object.isFrozen(record.letterVector)).toBe(true);
    });

    it("should prevent modification of properties in strict mode", () => {
      const record = generateTetragrammatonAvatar("AV");

      expect(() => {
        const mutableRecord = record as unknown as Record<string, unknown>;
        mutableRecord["gematria"] = 999;
      }).toThrow();

      expect(() => {
        const mutableVector = record.letterVector as unknown as number[];
        mutableVector[0] = 99;
      }).toThrow();
    });
  });

  // ---------------------------------------------------------------------------
  // Scenario 8: DevEx inspection methods toString() and toJSON()
  // ---------------------------------------------------------------------------
  describe("Scenario 8: DevEx inspection methods toString() and toJSON()", () => {
    it("should format readable inspection string via toString()", () => {
      const av = generateTetragrammatonAvatar("AV");
      expect(av.toString()).toBe("AvatarRecord(AV, gematria=72, world=Atzilut)");

      const sag = generateTetragrammatonAvatar("SAG");
      expect(sag.toString()).toBe("AvatarRecord(SAG, gematria=63, world=Beriah)");

      const mah = generateTetragrammatonAvatar("MAH");
      expect(mah.toString()).toBe("AvatarRecord(MAH, gematria=45, world=Yetzirah)");

      const ban = generateTetragrammatonAvatar("BAN");
      expect(ban.toString()).toBe("AvatarRecord(BAN, gematria=52, world=Assiyah)");
    });

    it("should format plain serializable record via toJSON() and JSON.stringify()", () => {
      const record = generateTetragrammatonAvatar("AV");
      const json = record.toJSON();

      expect(json).toEqual({
        avatar: "AV",
        gematria: 72,
        world: "Atzilut",
        text: "יוד הי ויו הי",
        letterVector: [9, 5, 3, 4, 9, 5, 9, 5, 4, 9],
      });

      const serialized = JSON.stringify(record);
      const parsed = JSON.parse(serialized);
      expect(parsed).toEqual({
        avatar: "AV",
        gematria: 72,
        world: "Atzilut",
        text: "יוד הי ויו הי",
        letterVector: [9, 5, 3, 4, 9, 5, 9, 5, 4, 9],
      });
    });
  });
});
