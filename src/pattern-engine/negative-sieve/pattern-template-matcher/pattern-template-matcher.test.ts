import { describe, expect, it } from "bun:test";
import { MatrixDimensionError } from "../../../domain/errors/index.ts";
import type { Coordinate } from "../../../core/grid/grid.types.ts";
import type { LemmaCard } from "../elimination-sieve/elimination-sieve.types.ts";
import type { KeystoneJunction } from "../keystone-junction-detector/keystone-junction-detector.types.ts";
import {
  exportPatternTemplate,
  matchPatternTemplate,
  safeMod22,
} from "./pattern-template-matcher.ts";
import type {
  ExportTemplatePayload,
  TemplateMatchResult,
  WorkingPatternTemplate,
} from "./pattern-template-matcher.types.ts";

describe("WorkingPatternTemplateMatcher (TB-109 / Step 43 Negative Selection Sieve)", () => {
  const cardRow0: LemmaCard = {
    id: "ray-row-0",
    word: "אמת",
    coordinates: [
      [0, 0],
      [0, 1],
      [0, 2],
    ],
    gematria: 441,
    tier: 1,
  };

  const cardDiagonal: LemmaCard = {
    id: "ray-diagonal-main",
    word: "שלום",
    coordinates: [
      [0, 0],
      [1, 1],
      [2, 2],
      [3, 3],
    ],
    gematria: 1690,
    tier: 1,
  };

  const junctionHub: KeystoneJunction = {
    coordinate: [0, 0],
    degree: 2,
    intersectingCardIds: ["ray-row-0", "ray-diagonal-main"],
  };

  describe("Scenario 1: Template Export Integrity", () => {
    it("exports surviving lemma cards and keystone junctions into a valid WorkingPatternTemplate", () => {
      const payload: ExportTemplatePayload = {
        id: "template-genesis-4x4",
        dimensions: [4, 4],
        survivingCards: [cardRow0, cardDiagonal],
        keystoneJunctions: [junctionHub],
      };

      const template = exportPatternTemplate(payload);

      expect(template.id).toBe("template-genesis-4x4");
      expect(template.dimensions).toEqual([4, 4]);
      expect(template.totalPathCount).toBe(2);
      expect(template.paths.length).toBe(2);

      expect(template.paths[0]?.id).toBe("ray-row-0");
      expect(template.paths[0]?.coordinates).toEqual([
        [0, 0],
        [0, 1],
        [0, 2],
      ]);
      expect(template.paths[0]?.expectedGematria).toBe(441);

      expect(template.paths[1]?.id).toBe("ray-diagonal-main");
      expect(template.paths[1]?.coordinates).toEqual([
        [0, 0],
        [1, 1],
        [2, 2],
        [3, 3],
      ]);
      expect(template.paths[1]?.expectedGematria).toBe(1690);

      expect(template.keystones.length).toBe(1);
      expect(template.keystones[0]).toEqual([0, 0]);

      expect(Object.isFrozen(template)).toBe(true);
      expect(Object.isFrozen(template.dimensions)).toBe(true);
      expect(Object.isFrozen(template.paths)).toBe(true);
      expect(Object.isFrozen(template.keystones)).toBe(true);
    });

    it("handles export with omitted keystone junctions gracefully defaulting to empty array", () => {
      const payload: ExportTemplatePayload = {
        id: "template-no-keystones",
        dimensions: [4, 4],
        survivingCards: [cardRow0],
      };

      const template = exportPatternTemplate(payload);
      expect(template.keystones).toEqual([]);
      expect(template.totalPathCount).toBe(1);
      expect(Object.isFrozen(template.keystones)).toBe(true);
    });

    it("handles export with empty surviving lemma cards", () => {
      const payload: ExportTemplatePayload = {
        id: "template-empty",
        dimensions: [4, 4],
        survivingCards: [],
      };

      const template = exportPatternTemplate(payload);
      expect(template.paths).toEqual([]);
      expect(template.totalPathCount).toBe(0);
      expect(template.keystones).toEqual([]);
    });
  });

  describe("Scenario 2: JSON Serialization Round-Trip", () => {
    it("preserves complete template properties identically across JSON serialization cycle", () => {
      const payload: ExportTemplatePayload = {
        id: "template-serialize-test",
        dimensions: [4, 4],
        survivingCards: [cardRow0, cardDiagonal],
        keystoneJunctions: [junctionHub],
      };

      const originalTemplate = exportPatternTemplate(payload);
      const jsonString = JSON.stringify(originalTemplate);
      const deserializedTemplate = JSON.parse(jsonString) as WorkingPatternTemplate;

      expect(deserializedTemplate.id).toBe(originalTemplate.id);
      expect(deserializedTemplate.dimensions).toEqual(originalTemplate.dimensions);
      expect(deserializedTemplate.totalPathCount).toBe(originalTemplate.totalPathCount);
      expect(deserializedTemplate.paths).toEqual(originalTemplate.paths);
      expect(deserializedTemplate.keystones).toEqual(originalTemplate.keystones);
      expect(deserializedTemplate).toEqual(originalTemplate);
    });
  });

  describe("Scenario 3: Exact Congruence Matching", () => {
    it("returns isCongruent === true and congruenceScore === 1.0 when candidate matrix satisfies all path sums", () => {
      const template = exportPatternTemplate({
        id: "template-exact-match",
        dimensions: [4, 4],
        survivingCards: [cardRow0, cardDiagonal],
        keystoneJunctions: [junctionHub],
      });

      // Path 0: (0,0) + (0,1) + (0,2) = 147 + 147 + 147 = 441
      // Path 1: (0,0) + (1,1) + (2,2) + (3,3) = 147 + 514 + 514 + 515 = 1690
      const candidateMatrix: readonly (readonly number[])[] = [
        [147, 147, 147, 0],
        [0, 514, 0, 0],
        [0, 0, 514, 0],
        [0, 0, 0, 515],
      ];

      const result: TemplateMatchResult = matchPatternTemplate(candidateMatrix, template);

      expect(result.templateId).toBe("template-exact-match");
      expect(result.isCongruent).toBe(true);
      expect(result.congruenceScore).toBe(1.0);
      expect(result.satisfiedPathCount).toBe(2);
      expect(result.missingPathCount).toBe(0);
      expect(result.extractedSums).toEqual([441, 1690]);
      expect(Object.isFrozen(result)).toBe(true);
      expect(Object.isFrozen(result.extractedSums)).toBe(true);
    });
  });

  describe("Scenario 4: Partial Congruence Scoring", () => {
    it("returns congruenceScore === 0.5 when candidate matrix satisfies only half the template paths", () => {
      const template = exportPatternTemplate({
        id: "template-partial-match",
        dimensions: [4, 4],
        survivingCards: [cardRow0, cardDiagonal],
      });

      // Path 0 matches: 147 + 147 + 147 = 441
      // Path 1 fails: 147 + 514 + 514 + 100 = 1275 !== 1690
      const candidateMatrix: readonly (readonly number[])[] = [
        [147, 147, 147, 0],
        [0, 514, 0, 0],
        [0, 0, 514, 0],
        [0, 0, 0, 100],
      ];

      const result: TemplateMatchResult = matchPatternTemplate(candidateMatrix, template);

      expect(result.templateId).toBe("template-partial-match");
      expect(result.isCongruent).toBe(false);
      expect(result.congruenceScore).toBe(0.5);
      expect(result.satisfiedPathCount).toBe(1);
      expect(result.missingPathCount).toBe(1);
      expect(result.extractedSums).toEqual([441, 1275]);
    });

    it("returns congruenceScore === 0.0 when none of the paths match", () => {
      const template = exportPatternTemplate({
        id: "template-zero-match",
        dimensions: [4, 4],
        survivingCards: [cardRow0, cardDiagonal],
      });

      const candidateMatrix: readonly (readonly number[])[] = [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ];

      const result: TemplateMatchResult = matchPatternTemplate(candidateMatrix, template);

      expect(result.isCongruent).toBe(false);
      expect(result.congruenceScore).toBe(0.0);
      expect(result.satisfiedPathCount).toBe(0);
      expect(result.missingPathCount).toBe(2);
      expect(result.extractedSums).toEqual([0, 0]);
    });
  });

  describe("Scenario 5: Dimension Mismatch Throw", () => {
    it("throws MatrixDimensionError when candidate matrix row count mismatches template", () => {
      const template = exportPatternTemplate({
        id: "template-dim-test",
        dimensions: [4, 4],
        survivingCards: [cardRow0],
      });

      const invalidRowsMatrix: readonly (readonly number[])[] = [
        [1, 2, 3, 4],
        [5, 6, 7, 8],
        [9, 10, 11, 12],
      ];

      expect(() => matchPatternTemplate(invalidRowsMatrix, template)).toThrow(
        MatrixDimensionError
      );
    });

    it("throws MatrixDimensionError when candidate matrix column count mismatches template", () => {
      const template = exportPatternTemplate({
        id: "template-col-test",
        dimensions: [4, 4],
        survivingCards: [cardRow0],
      });

      const invalidColsMatrix: readonly (readonly number[])[] = [
        [1, 2, 3],
        [4, 5, 6],
        [7, 8, 9],
        [10, 11, 12],
      ];

      expect(() => matchPatternTemplate(invalidColsMatrix, template)).toThrow(
        MatrixDimensionError
      );
    });

    it("throws MatrixDimensionError when candidate matrix is ragged", () => {
      const template = exportPatternTemplate({
        id: "template-ragged-test",
        dimensions: [4, 4],
        survivingCards: [cardRow0],
      });

      const raggedMatrix: readonly (readonly number[])[] = [
        [1, 2, 3, 4],
        [5, 6],
        [9, 10, 11, 12],
        [13, 14, 15, 16],
      ];

      expect(() => matchPatternTemplate(raggedMatrix, template)).toThrow(
        MatrixDimensionError
      );
    });

    it("throws MatrixDimensionError when candidate matrix is empty array", () => {
      const template = exportPatternTemplate({
        id: "template-empty-matrix-test",
        dimensions: [4, 4],
        survivingCards: [cardRow0],
      });

      expect(() => matchPatternTemplate([], template)).toThrow(MatrixDimensionError);
    });

    it("throws MatrixDimensionError when candidate matrix is not an array", () => {
      const template = exportPatternTemplate({
        id: "template-non-array-test",
        dimensions: [4, 4],
        survivingCards: [cardRow0],
      });

      const nonArrayInput = "not a matrix" as unknown as readonly (readonly number[])[];
      expect(() => matchPatternTemplate(nonArrayInput, template)).toThrow(
        MatrixDimensionError
      );
    });
  });

  describe("Modular Ring Z/22Z and Edge Case Invariants", () => {
    it("evaluates safeMod22 correctly across positive, zero, and negative values", () => {
      expect(safeMod22(0)).toBe(0);
      expect(safeMod22(22)).toBe(0);
      expect(safeMod22(44)).toBe(0);
      expect(safeMod22(1)).toBe(1);
      expect(safeMod22(23)).toBe(1);
      expect(safeMod22(-1)).toBe(21);
      expect(safeMod22(-22)).toBe(0);
      expect(safeMod22(-23)).toBe(21);
    });

    it("supports modular congruence matching when configured in options", () => {
      const template = exportPatternTemplate({
        id: "template-modulo-test",
        dimensions: [4, 4],
        survivingCards: [cardRow0],
      });

      // Path expected: 441
      // Candidate path sum: 419 => 441 - 419 = 22 => congruent mod 22
      const candidateMatrix: readonly (readonly number[])[] = [
        [419, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ];

      const resultExact = matchPatternTemplate(candidateMatrix, template);
      expect(resultExact.isCongruent).toBe(false);
      expect(resultExact.congruenceScore).toBe(0.0);

      const resultModulo = matchPatternTemplate(candidateMatrix, template, { modulo: 22 });
      expect(resultModulo.isCongruent).toBe(true);
      expect(resultModulo.congruenceScore).toBe(1.0);
      expect(resultModulo.satisfiedPathCount).toBe(1);
    });

    it("handles templates with zero paths yielding congruenceScore 1.0 and isCongruent true", () => {
      const template = exportPatternTemplate({
        id: "template-zero-paths",
        dimensions: [4, 4],
        survivingCards: [],
      });

      const candidateMatrix: readonly (readonly number[])[] = [
        [1, 2, 3, 4],
        [5, 6, 7, 8],
        [9, 10, 11, 12],
        [13, 14, 15, 16],
      ];

      const result = matchPatternTemplate(candidateMatrix, template);
      expect(result.isCongruent).toBe(true);
      expect(result.congruenceScore).toBe(1.0);
      expect(result.satisfiedPathCount).toBe(0);
      expect(result.missingPathCount).toBe(0);
      expect(result.extractedSums).toEqual([]);
    });
  });
});
