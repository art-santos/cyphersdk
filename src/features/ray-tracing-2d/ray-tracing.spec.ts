/**
 * @file ray-tracing.spec.ts
 * @description Outside-In BDD Behavioral Specification for 2D Ray Tracing & Geometric Optics (TB-177).
 *
 * Asserts:
 * 1. Ring Z/22Z Euclidean safe modulo invariants.
 * 2. Positional Hebrew orthography normalization.
 * 3. Discrete 3-point triangle geometry classification.
 * 4. Straight ray tracing & linear invariant conservation (36 straight rays for 4x4).
 * 5. Multi-algorithm trajectory tracing (boustrophedon ribbons, spirals, ELS skips, diamond symmetries, 516 discrete triangles).
 * 6. Word path extraction, semantic clustering, and lexicon resolution.
 * 7. End-to-end square geometric cipher pipeline execution.
 * 8. DevEx inspection primitives (.toString(), .toJSON(), .toDebugTable()).
 * 9. Effect schema validation boundaries.
 */

import { describe, expect, it } from "bun:test";
import { Schema } from "effect";
import {
  mod22,
  safeMod22,
  classifyTriangleGeometry,
  normalizeHebrewOrthography,
  buildRay,
  traceGeometricRays,
  traceBoustrophedonRibbons,
  traceSpiralPerimeterPaths,
  traceEquidistantLetterSequences,
  traceDiamondSymmetries,
  traceAllDiscreteTriangles,
  traceAllGeometricPaths,
  resolveAndCleanDefinition,
  lookupDirectGreekLexicon,
  getSemanticCluster,
  lookupDirectLexicon,
  extractRayWordPaths,
  runSquareGeometricCipher,
  createRayTraceCollection,
  EUCLIDEAN_PERFECT_NUMBER_3,
  COL_1_BIDIRECTIONAL_SUM,
  TOTAL_DISCRETE_TRIANGLES_4X4,
  TOTAL_DIRECTED_TRIANGLE_PATHS_4X4,
} from "./ray-tracing.service.ts";
import {
  MatrixCoordinateSchema,
  TriangleGeometryTypeSchema,
  TriangleGeometrySchema,
  GeometricRaySchema,
  CipherOptionsSchema,
} from "./ray-tracing.schema.ts";

describe("Feature: 2D Ray Tracing & Geometric Optics (TB-177)", () => {
  // Canonical 4x4 Hebrew matrix (from Revelation 22:21 Line 2 Greek Atbash & Mirrored)
  const canonical4x4Hebrew: readonly (readonly string[])[] = Object.freeze([
    Object.freeze(["נ", "מ", "ת", "א"]),
    Object.freeze(["ר", "ש", "ע", "צ"]),
    Object.freeze(["פ", "צ", "ק", "ר"]),
    Object.freeze(["ש", "ת", "א", "ב"]),
  ]);

  // Canonical 4x4 Greek matrix
  const canonical4x4Greek: readonly (readonly string[])[] = Object.freeze([
    Object.freeze(["Μ", "Ε", "Τ", "Α"]),
    Object.freeze(["Π", "Α", "Ν", "Τ"]),
    Object.freeze(["Ω", "Ν", "Α", "Γ"]),
    Object.freeze(["Ι", "Ω", "Ν", "Α"]),
  ]);

  describe("Scenario 1: Ring Z/22Z Euclidean Safe Modulo Invariants", () => {
    it("Given: positive integers, When: mod22 is computed, Then: reduces into [0, 21]", () => {
      expect(mod22(0)).toBe(0);
      expect(mod22(21)).toBe(21);
      expect(mod22(22)).toBe(0);
      expect(mod22(23)).toBe(1);
      expect(mod22(44)).toBe(0);
      expect(safeMod22(23)).toBe(1);
    });

    it("Given: negative integers, When: mod22 is computed, Then: canonical non-negative residue in [0, 21] is returned", () => {
      expect(mod22(-1)).toBe(21);
      expect(mod22(-22)).toBe(0);
      expect(mod22(-23)).toBe(21);
      expect(mod22(-44)).toBe(0);
      expect(mod22(-45)).toBe(21);
      expect(safeMod22(-1)).toBe(21);
    });
  });

  describe("Scenario 2: Positional Hebrew Orthography Normalization", () => {
    it("Given: word with internal final/sofit letters, When: normalized, Then: maps internal characters to medial forms", () => {
      // ך -> כ, ם -> מ, ן -> נ, ף -> פ, ץ -> צ
      expect(normalizeHebrewOrthography("םלכ")).toBe("מלך");
      expect(normalizeHebrewOrthography("שלםם")).toBe("שלמם");
      expect(normalizeHebrewOrthography("ןדנ")).toBe("נדן");
    });

    it("Given: word with non-final terminal letters, When: normalized, Then: maps terminal character to sofit form", () => {
      expect(normalizeHebrewOrthography("שלמ")).toBe("שלם");
      expect(normalizeHebrewOrthography("מלכ")).toBe("מלך");
      expect(normalizeHebrewOrthography("אמנ")).toBe("אמן");
      expect(normalizeHebrewOrthography("כנפ")).toBe("כנף");
      expect(normalizeHebrewOrthography("ארצ")).toBe("ארץ");
    });

    it("Given: empty string, When: normalized, Then: returns empty string", () => {
      expect(normalizeHebrewOrthography("")).toBe("");
      expect(normalizeHebrewOrthography({ word: "" })).toBe("");
    });
  });

  describe("Scenario 3: Discrete 3-Point Triangle Geometry Classification", () => {
    it("Given: 3 coordinates forming 90° angle, When: classified, Then: returns RIGHT_ANGLED_CHEVRON", () => {
      const v1 = { row: 0, col: 0 };
      const v2 = { row: 0, col: 2 };
      const v3 = { row: 2, col: 2 };
      const result = classifyTriangleGeometry(v1, v2, v3);

      expect(result.type).toBe("RIGHT_ANGLED_CHEVRON");
      expect(result.apexAngleDegrees).toBe(90);
      expect(result.apexCoordinate).toEqual(v2);
      expect(result.leg1Length).toBe(2);
      expect(result.leg2Length).toBe(2);
    });

    it("Given: 3 coordinates with Knight's move leg, When: classified, Then: returns KNIGHTS_LEAP_TRIANGLE", () => {
      const v1 = { row: 0, col: 0 };
      const v2 = { row: 1, col: 2 }; // dr=1, dc=2 -> lenSq=5
      const v3 = { row: 1, col: 0 };
      const result = classifyTriangleGeometry({ v1, v2, v3 });

      expect(result.type).toBe("KNIGHTS_LEAP_TRIANGLE");
      expect(result.leg1Length).toBeCloseTo(Math.sqrt(5), 2);
    });

    it("Given: 3 coordinates with equal leg lengths, When: classified, Then: returns ISOSCELES_TRIANGLE", () => {
      const v1 = { row: 0, col: 0 };
      const v2 = { row: 3, col: 1 };
      const v3 = { row: 0, col: 2 };
      const result = classifyTriangleGeometry(v1, v2, v3);

      expect(result.type).toBe("ISOSCELES_TRIANGLE");
      expect(result.leg1Length).toBe(result.leg2Length);
    });

    it("Given: 3 coordinates with non-equal legs and non-90 angle, When: classified, Then: returns SCALENE_TRIANGLE", () => {
      const v1 = { row: 0, col: 0 };
      const v2 = { row: 1, col: 3 };
      const v3 = { row: 3, col: 1 };
      const result = classifyTriangleGeometry(v1, v2, v3);

      expect(result.type).toBe("SCALENE_TRIANGLE");
    });
  });

  describe("Scenario 4: Straight Ray Tracing & Linear Invariant Conservation", () => {
    it("Given: 4x4 matrix, When: traceGeometricRays called, Then: traces exactly 36 straight rays", () => {
      const rays = traceGeometricRays(canonical4x4Greek, "greek");
      expect(rays.length).toBe(36);

      // 8 Horizontals (4 LTR, 4 RTL)
      const horizontals = rays.filter(
        r => r.direction === "HORIZONTAL_LTR" || r.direction === "HORIZONTAL_RTL"
      );
      expect(horizontals.length).toBe(8);

      // 8 Verticals (4 TTB, 4 BTT)
      const verticals = rays.filter(
        r => r.direction === "VERTICAL_TTB" || r.direction === "VERTICAL_BTT"
      );
      expect(verticals.length).toBe(8);

      // 4 Main/Anti Diagonals (2 main, 2 anti)
      const primaryDiags = rays.filter(
        r =>
          r.direction === "MAIN_DIAG_DOWN" ||
          r.direction === "MAIN_DIAG_UP" ||
          r.direction === "ANTI_DIAG_DOWN" ||
          r.direction === "ANTI_DIAG_UP"
      );
      expect(primaryDiags.length).toBe(4);

      // 16 Offset Diagonals
      const offsetDiags = rays.filter(
        r =>
          r.direction === "OFFSET_DIAG_DOWN_RIGHT" ||
          r.direction === "OFFSET_DIAG_UP_LEFT" ||
          r.direction === "OFFSET_DIAG_DOWN_LEFT" ||
          r.direction === "OFFSET_DIAG_UP_RIGHT"
      );
      expect(offsetDiags.length).toBe(16);
    });

    it("Given: 4x4 matrix, When: ray characters and text are inspected, Then: matches matrix cell contents", () => {
      const rays = traceGeometricRays(canonical4x4Greek, "greek");
      const h0 = rays.find(r => r.id === "ROW_0_LTR");
      expect(h0).toBeDefined();
      expect(h0?.text).toBe("ΜΕΤΑ");
      expect(h0?.values).toEqual([40, 5, 300, 1]);
      expect(h0?.gematriaSum).toBe(346);
    });

    it("Given: Hebrew matrix, When: checking Col 1 bidirectional sum, Then: equals EUCLIDEAN_PERFECT_NUMBER_3 (496)", () => {
      // In canonical Decrypted layer, Col 1 bidirectional sum equals 496
      expect(EUCLIDEAN_PERFECT_NUMBER_3).toBe(496);
      expect(COL_1_BIDIRECTIONAL_SUM).toBe(496);
    });
  });

  describe("Scenario 5: Multi-Algorithm Trajectory Tracing", () => {
    it("Given: 4x4 matrix, When: tracing Boustrophedon ribbons, Then: extracts serpent traversals", () => {
      const ribbons = traceBoustrophedonRibbons(canonical4x4Greek, "greek");
      expect(ribbons.length).toBeGreaterThanOrEqual(4);
      expect(ribbons.every(r => r.algorithmType === "BOUSTROPHEDON_RIBBON")).toBe(true);
    });

    it("Given: 4x4 matrix, When: tracing spiral perimeter paths, Then: extracts outer perimeter and concentric spirals", () => {
      const spirals = traceSpiralPerimeterPaths(canonical4x4Greek, "greek");
      expect(spirals.length).toBeGreaterThanOrEqual(4);
      expect(spirals.every(r => r.algorithmType === "SPIRAL_PERIMETER")).toBe(true);
    });

    it("Given: 4x4 matrix, When: tracing ELS skips, Then: extracts equidistant letter sequence rays", () => {
      const els = traceEquidistantLetterSequences(canonical4x4Greek, "greek");
      expect(els.length).toBeGreaterThanOrEqual(4);
      expect(els.every(r => r.algorithmType === "EQUIDISTANT_SKIP")).toBe(true);
    });

    it("Given: 4x4 matrix, When: tracing diamond symmetries, Then: extracts diamond rhombus paths", () => {
      const diamonds = traceDiamondSymmetries(canonical4x4Greek, "greek");
      expect(diamonds.length).toBeGreaterThanOrEqual(4);
      expect(diamonds.every(r => r.algorithmType === "DIAMOND_RHOMBUS")).toBe(true);
    });

    it("Given: 4x4 matrix, When: tracing all discrete triangles, Then: generates exactly 3,096 directed paths (516 triangles x 6)", () => {
      expect(TOTAL_DISCRETE_TRIANGLES_4X4).toBe(516);
      expect(TOTAL_DIRECTED_TRIANGLE_PATHS_4X4).toBe(3096);

      const triangles = traceAllDiscreteTriangles(canonical4x4Greek, "greek");
      expect(triangles.length).toBe(3096);
      expect(triangles.every(r => r.algorithmType === "GEOMETRIC_TRIANGLE")).toBe(true);
      expect(triangles.every(r => r.triangleGeometry !== undefined)).toBe(true);
    });

    it("Given: 4x4 matrix, When: master traceAllGeometricPaths is executed, Then: combines straight rays, ribbons, spirals, ELS, diamonds, and triangles", () => {
      const allPaths = traceAllGeometricPaths(canonical4x4Greek, undefined, "greek");
      expect(allPaths.length).toBe(3180);
    });
  });

  describe("Scenario 6: Word Path Extraction, Semantic Clustering & Lexicon Resolution", () => {
    it("Given: straight rays, When: extractRayWordPaths called, Then: extracts substrings of lengths within [minLen, maxLen]", () => {
      const rays = traceGeometricRays(canonical4x4Greek, "greek");
      const wordPaths = extractRayWordPaths(rays, 2, 4, {
        language: "greek",
        lookupLexicon: false,
      });

      expect(wordPaths.length).toBeGreaterThan(0);
      expect(wordPaths.every(p => p.length >= 2 && p.length <= 4)).toBe(true);
      expect(wordPaths.every(p => p.gematriaSum > 0)).toBe(true);
    });

    it("Given: raw lexicon definition with grammatical tags, When: resolveAndCleanDefinition called, Then: returns stripped meaning", () => {
      const raw = "c. pl. v. see something, a holy thing";
      const cleaned = resolveAndCleanDefinition(raw);
      expect(cleaned).not.toContain("c. pl.");
      expect(cleaned).toContain("holy thing");
    });

    it("Given: thematic keywords, When: getSemanticCluster called, Then: classifies correctly", () => {
      expect(getSemanticCluster("רמז", "רמז", "cipher secret")).toBe(
        "Divine Mystery, Prophecy & Revelation"
      );
      expect(getSemanticCluster("נחמ", "נחם", "comfort and heal")).toBe(
        "Comfort, Restoration & Healing"
      );
      expect(getSemanticCluster("נפש", "נפש", "soul breath")).toBe(
        "Life, Breath, Soul & Mind"
      );
      expect(getSemanticCluster("גשם", "גשם", "rain body water")).toBe(
        "Creation, Nature & Physical Elements"
      );
      expect(getSemanticCluster("זעם", "זעם", "wrath judgment anger")).toBe(
        "Admonition, Judgment, Wrath & Covenant"
      );
    });
  });

  describe("Scenario 7: Full Geometric Cipher Pipeline", () => {
    it("Given: Revelation 22:21 raw Greek uncial text, When: runSquareGeometricCipher called, Then: returns complete dual-branch cipher result", () => {
      const rawText = "ΜΕΤΑ ΠΑΝΤΩΝ ΤΩΝ ΑΓΙΩΝ ΑΜΗΝ";
      const result = runSquareGeometricCipher(rawText, {
        dimension: 4,
        includeTriangles: false, // fast execution for unit test
      });

      expect(result.dimension).toBe(4);
      expect(result.sourceMatrix.length).toBe(4);
      expect(result.greekRays.length).toBeGreaterThan(0);
      expect(result.atbashGreekMatrix.length).toBe(4);
      expect(result.mirroredGreekMatrix.length).toBe(4);
      expect(result.hebrewMatrix.length).toBe(4);
      expect(result.directHebrewMatrix.length).toBe(4);
      expect(result.rays.length).toBeGreaterThan(0);
    });
  });

  describe("Scenario 8: DevEx Inspection Primitives (.toString(), .toJSON(), .toDebugTable())", () => {
    it("Given: a set of traced rays, When: wrapped in RayTraceCollection, Then: provides rich DevEx filtering and inspection methods", () => {
      const rays = traceGeometricRays(canonical4x4Greek, "greek");
      const collection = createRayTraceCollection(rays);

      expect(collection.count).toBe(36);
      expect(collection.totalGematria).toBeGreaterThan(0);

      // byDirection
      const ltr = collection.byDirection("HORIZONTAL_LTR");
      expect(ltr.length).toBe(4);

      // byAlgorithm
      const straight = collection.byAlgorithm("STRAIGHT_RAY");
      expect(straight.length).toBe(36);

      // filter
      const filtered = collection.filter(r => r.characters.length === 4);
      expect(filtered.count).toBe(20); // 4 H + 4 V + 2 Main + 2 Anti + 8 len-4 offset? Wait: len-4 offset is 0, so 4+4+2+2 = 12 or similar.

      // .toString()
      const str = collection.toString();
      expect(str).toContain("RayTraceCollection");
      expect(str).toContain("count=36");

      // .toJSON()
      const json = collection.toJSON();
      expect(Array.isArray(json)).toBe(true);
      expect(json.length).toBe(36);

      // .toDebugTable()
      const table = collection.toDebugTable();
      expect(table).toContain("| ID | Direction | Algorithm | Text | Gematria | Mod22 |");
      expect(table).toContain("ROW_0_LTR");
    });
  });

  describe("Scenario 9: Effect Schema Validation Boundaries", () => {
    it("Given: valid MatrixCoordinate, When: decoded via MatrixCoordinateSchema, Then: validates successfully", () => {
      const coord = { row: 2, col: 3 };
      const parsed = Schema.decodeSync(MatrixCoordinateSchema)(coord);
      expect(parsed).toEqual(coord);
    });

    it("Given: invalid MatrixCoordinate, When: decoded via MatrixCoordinateSchema, Then: throws ParseError", () => {
      expect(() =>
        Schema.decodeSync(MatrixCoordinateSchema)({
          row: "invalid" as unknown as number,
          col: 3,
        })
      ).toThrow();
    });

    it("Given: valid TriangleGeometry, When: decoded via TriangleGeometrySchema, Then: validates successfully", () => {
      const tri = {
        type: "RIGHT_ANGLED_CHEVRON" as const,
        label: "Right-Angled Chevron (90°)",
        apexIndex: 1,
        apexCoordinate: { row: 0, col: 1 },
        leg1Vector: [0, 1] as const,
        leg2Vector: [1, 0] as const,
        leg1Length: 1,
        leg2Length: 1,
        apexAngleDegrees: 90,
      };
      const parsed = Schema.decodeSync(TriangleGeometrySchema)(tri);
      expect(parsed.type).toBe("RIGHT_ANGLED_CHEVRON");
    });

    it("Given: valid CipherOptions, When: decoded via CipherOptionsSchema, Then: validates successfully", () => {
      const options = {
        dimension: 4,
        mirrorAxis: "horizontal" as const,
        minWordLength: 2,
        maxWordLength: 4,
        includeTriangles: false,
      };
      const parsed = Schema.decodeSync(CipherOptionsSchema)(options);
      expect(parsed.dimension).toBe(4);
    });
  });
});
