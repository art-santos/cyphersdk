/**
 * @file temple-keystone.spec.ts
 * @description Outside-In BDD Behavioral Specification for Temple Architecture & Keystone Subsystem (TB-178).
 *
 * Asserts:
 * 1. Ring Z/22Z Euclidean safe reduction invariants.
 * 2. Temple perimeter and sanctuary coordinate predicates.
 * 3. Canonical gate coordinates and idempotent indicator projectors.
 * 4. Temple architectural decomposition and grand invariant conservation (3794 + 122 = 3916, 3174 + 742 = 3916).
 * 5. Keystone Tav (0, 2) coordinate anchor and path filtering operator.
 * 6. The 7 canonical covenant keystone words (grand total gematria = 4459).
 * 7. 16-cell vector radiance field and weighted directional contractions.
 * 8. Comprehensive markdown decryptograph report formatters.
 * 9. DevEx inspection primitives (.toString(), .toJSON(), .toDebugTable()).
 * 10. Effect boundary validation schemas.
 */

import { describe, expect, it } from "bun:test";
import { Schema } from "effect";
import type { MatrixCoordinateInput } from "./temple-keystone.models.ts";
import {
  mod22,
  isOuterWallCoordinate,
  isInnerSanctuaryCoordinate,
  decomposeTempleStructure,
  formatTempleReport,
  normalizeKeystoneCoordinate,
  matchesCoordinate,
  createCoordinateSelectionMatrix,
  computePathKeystoneIncidence,
  filterKeystoneWordPaths,
  getCanonicalKeystoneWords,
  computeCanonicalKeystoneGematriaSum,
  calculateKeystoneRadiance,
  formatKeystoneReport,
  createTempleKeystoneSystem,
  TEMPLE_RAW_OUTER_SUM,
  TEMPLE_RAW_INNER_SUM,
  TEMPLE_KETER_TRANSFER,
  TEMPLE_CONSECRATED_OUTER_SUM,
  TEMPLE_CONSECRATED_INNER_SUM,
  TEMPLE_TOTAL_INVARIANT,
  CANONICAL_GATE_COORDINATES,
  CANONICAL_INNER_COORDINATES,
  CANONICAL_TEMPLE_WALL_PROJECTOR,
  CANONICAL_TEMPLE_THRONE_PROJECTOR,
  INNER_SANCTUARY_PHRASE,
  OUTER_WALL_PHRASE,
  KEYSTONE_COORDINATE,
  KEYSTONE_CHARACTER,
  KEYSTONE_VALUE,
  CANONICAL_KEYSTONE_HEBREW_MATRIX,
  CANONICAL_KEYSTONE_NUMERICAL_GRID,
  CANONICAL_KEYSTONE_WORDS,
  CANONICAL_KEYSTONE_TOTAL_GEMATRIA,
} from "./temple-keystone.service.ts";
import {
  MatrixCoordinateSchema,
  TempleZoneSchema,
  TempleCellSchema,
  TemplePhraseWordSchema,
  TemplePhraseSummarySchema,
  TempleZonePartitionSchema,
  TemplePartitionResultSchema,
  DecomposeTempleStructureParamsSchema,
  CanonicalKeystoneWordSchema,
  KeystoneRadianceVectorSchema,
  KeystoneRadianceResultSchema,
  CalculateKeystoneRadianceParamsSchema,
  FormatTempleReportParamsSchema,
  FormatKeystoneReportParamsSchema,
} from "./temple-keystone.schema.ts";

describe("Feature: Temple Architecture & Keystone Subsystem (TB-178)", () => {
  describe("Scenario 1: Ring Z/22Z Euclidean Safe Modulo Invariants", () => {
    it("Given: positive integers, When: mod22 is computed, Then: reduces into [0, 21]", () => {
      expect(mod22(0)).toBe(0);
      expect(mod22(21)).toBe(21);
      expect(mod22(22)).toBe(0);
      expect(mod22(23)).toBe(1);
      expect(mod22(44)).toBe(0);
      expect(mod22(45)).toBe(1);
    });

    it("Given: negative integers, When: mod22 is computed, Then: enforces non-negative Euclidean reduction", () => {
      expect(mod22(-1)).toBe(21);
      expect(mod22(-22)).toBe(0);
      expect(mod22(-23)).toBe(21);
      expect(mod22(-44)).toBe(0);
      expect(mod22(-45)).toBe(21);
    });

    it("Given: large integers, When: mod22 is computed, Then: correctly yields ring residue", () => {
      expect(mod22(3916)).toBe(3916 % 22); // 3916 = 178 * 22 + 0 => 0
      expect(mod22(3916)).toBe(0);
      expect(mod22(4459)).toBe(15);
      expect(mod22(620)).toBe(4);
    });
  });

  describe("Scenario 2: Temple Perimeter & Sanctuary Coordinate Predicates", () => {
    it("Given: 12 perimeter wall cells, When: isOuterWallCoordinate is evaluated, Then: returns true", () => {
      for (const coord of CANONICAL_GATE_COORDINATES) {
        expect(isOuterWallCoordinate(coord.row, coord.col)).toBe(true);
        expect(isOuterWallCoordinate(coord)).toBe(true);
        expect(isOuterWallCoordinate([coord.row, coord.col])).toBe(true);
        expect(isOuterWallCoordinate({ r: coord.row, c: coord.col })).toBe(true);
      }
    });

    it("Given: 4 inner sanctuary cells, When: isOuterWallCoordinate is evaluated, Then: returns false", () => {
      for (const coord of CANONICAL_INNER_COORDINATES) {
        expect(isOuterWallCoordinate(coord.row, coord.col)).toBe(false);
        expect(isOuterWallCoordinate(coord)).toBe(false);
      }
    });

    it("Given: 4 inner sanctuary cells, When: isInnerSanctuaryCoordinate is evaluated, Then: returns true", () => {
      for (const coord of CANONICAL_INNER_COORDINATES) {
        expect(isInnerSanctuaryCoordinate(coord.row, coord.col)).toBe(true);
        expect(isInnerSanctuaryCoordinate(coord)).toBe(true);
        expect(isInnerSanctuaryCoordinate([coord.row, coord.col])).toBe(true);
        expect(isInnerSanctuaryCoordinate({ r: coord.row, c: coord.col })).toBe(true);
      }
    });

    it("Given: 12 perimeter wall cells, When: isInnerSanctuaryCoordinate is evaluated, Then: returns false", () => {
      for (const coord of CANONICAL_GATE_COORDINATES) {
        expect(isInnerSanctuaryCoordinate(coord.row, coord.col)).toBe(false);
        expect(isInnerSanctuaryCoordinate(coord)).toBe(false);
      }
    });

    it("Given: out-of-bounds or invalid inputs, When: predicates are evaluated, Then: safely returns false", () => {
      expect(isOuterWallCoordinate(-1, 0)).toBe(false);
      expect(isOuterWallCoordinate(4, 4)).toBe(false);
      expect(isOuterWallCoordinate(NaN, 0)).toBe(false);
      expect(isInnerSanctuaryCoordinate(-1, 1)).toBe(false);
      expect(isInnerSanctuaryCoordinate(5, 5)).toBe(false);
      expect(isInnerSanctuaryCoordinate(NaN, NaN)).toBe(false);
      // Null / invalid types
      expect(isOuterWallCoordinate(null as unknown as MatrixCoordinateInput)).toBe(false);
      expect(isInnerSanctuaryCoordinate(undefined as unknown as MatrixCoordinateInput)).toBe(false);
    });
  });

  describe("Scenario 3: Canonical Gate Coordinates & Projector Matrices", () => {
    it("Given: 12 perimeter gate coordinates, When: inspected, Then: follows clockwise perimeter traversal", () => {
      expect(CANONICAL_GATE_COORDINATES).toHaveLength(12);
      expect(CANONICAL_GATE_COORDINATES[0]).toEqual({ row: 0, col: 0 });
      expect(CANONICAL_GATE_COORDINATES[2]).toEqual({ row: 0, col: 2 }); // Keystone Tav Gate
      expect(CANONICAL_GATE_COORDINATES[3]).toEqual({ row: 0, col: 3 });
      expect(CANONICAL_GATE_COORDINATES[6]).toEqual({ row: 3, col: 3 });
      expect(CANONICAL_GATE_COORDINATES[9]).toEqual({ row: 3, col: 0 });
      expect(CANONICAL_GATE_COORDINATES[11]).toEqual({ row: 1, col: 0 });
    });

    it("Given: 4 inner sanctuary coordinates, When: inspected, Then: contains the central 2x2 core", () => {
      expect(CANONICAL_INNER_COORDINATES).toHaveLength(4);
      expect(CANONICAL_INNER_COORDINATES).toContainEqual({ row: 1, col: 1 });
      expect(CANONICAL_INNER_COORDINATES).toContainEqual({ row: 1, col: 2 });
      expect(CANONICAL_INNER_COORDINATES).toContainEqual({ row: 2, col: 1 });
      expect(CANONICAL_INNER_COORDINATES).toContainEqual({ row: 2, col: 2 });
    });

    it("Given: canonical projector matrices, When: summed and compared, Then: satisfies partition orthogonality", () => {
      let wallSum = 0;
      let throneSum = 0;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const w = CANONICAL_TEMPLE_WALL_PROJECTOR[r]?.[c] ?? 0;
          const t = CANONICAL_TEMPLE_THRONE_PROJECTOR[r]?.[c] ?? 0;
          wallSum += w;
          throneSum += t;
          // Orthogonality: w * t = 0
          expect(w * t).toBe(0);
          // Completeness: w + t = 1
          expect(w + t).toBe(1);
        }
      }
      expect(wallSum).toBe(12);
      expect(throneSum).toBe(4);
    });
  });

  describe("Scenario 4: Temple Architectural Decomposition & Grand Invariant Conservation", () => {
    it("Given: canonical matrix and grid, When: decomposeTempleStructure is executed, Then: verifies raw and consecrated sums", () => {
      const result = decomposeTempleStructure();

      // Raw invariant: 3794 + 122 = 3916
      expect(result.outerWall.rawSum).toBe(TEMPLE_RAW_OUTER_SUM);
      expect(result.outerWall.rawSum).toBe(3794);
      expect(result.innerSanctuary.rawSum).toBe(TEMPLE_RAW_INNER_SUM);
      expect(result.innerSanctuary.rawSum).toBe(122);
      expect(result.rawTotalSum).toBe(TEMPLE_TOTAL_INVARIANT);
      expect(result.rawTotalSum).toBe(3916);
      expect(result.isRawInvariantValid).toBe(true);

      // Keter transfer: 620
      expect(result.keterTransfer).toBe(TEMPLE_KETER_TRANSFER);
      expect(result.keterTransfer).toBe(620);

      // Consecrated invariant: 3174 + 742 = 3916
      expect(result.outerWall.consecratedSum).toBe(TEMPLE_CONSECRATED_OUTER_SUM);
      expect(result.outerWall.consecratedSum).toBe(3174);
      expect(result.innerSanctuary.consecratedSum).toBe(TEMPLE_CONSECRATED_INNER_SUM);
      expect(result.innerSanctuary.consecratedSum).toBe(742);
      expect(result.consecratedTotalSum).toBe(TEMPLE_TOTAL_INVARIANT);
      expect(result.consecratedTotalSum).toBe(3916);
      expect(result.isConsecratedInvariantValid).toBe(true);

      // Cell counts
      expect(result.outerWall.cells).toHaveLength(12);
      expect(result.innerSanctuary.cells).toHaveLength(4);
      expect(result.allCells).toHaveLength(16);
    });

    it("Given: liturgical phrases, When: partition result is checked, Then: phrases match scriptural anchors", () => {
      const result = decomposeTempleStructure();

      // Inner phrase
      expect(result.innerSanctuary.phrase).toBe(INNER_SANCTUARY_PHRASE.text);
      expect(result.innerSanctuary.phraseGematria).toBe(620);
      expect(result.innerSanctuary.phraseSummary.words).toHaveLength(3);

      // Outer phrase
      expect(result.outerWall.phrase).toBe(OUTER_WALL_PHRASE.text);
      expect(result.outerWall.phraseGematria).toBe(1404);
      expect(result.outerWall.phraseSummary.words).toHaveLength(3);
    });

    it("Given: custom parameter object, When: decomposeTempleStructure is called, Then: accepts params object", () => {
      const result = decomposeTempleStructure({
        matrix: CANONICAL_KEYSTONE_HEBREW_MATRIX,
        numGrid: CANONICAL_KEYSTONE_NUMERICAL_GRID,
      });
      expect(result.rawTotalSum).toBe(3916);
      expect(result.isRawInvariantValid).toBe(true);
    });
  });

  describe("Scenario 5: Keystone Tav Anchor & Path Filtering Operator", () => {
    it("Given: Keystone constants, When: inspected, Then: matches coordinate (0, 2) Tav value 400", () => {
      expect(KEYSTONE_COORDINATE).toEqual({ row: 0, col: 2 });
      expect(KEYSTONE_CHARACTER).toBe("ת");
      expect(KEYSTONE_VALUE).toBe(400);
      expect(CANONICAL_KEYSTONE_HEBREW_MATRIX[0]?.[2]).toBe("ת");
      expect(CANONICAL_KEYSTONE_NUMERICAL_GRID[0]?.[2]).toBe(400);
    });

    it("Given: flexible coordinate candidates, When: normalized, Then: yields canonical MatrixCoordinate", () => {
      expect(normalizeKeystoneCoordinate({ row: 0, col: 2 })).toEqual({ row: 0, col: 2 });
      expect(normalizeKeystoneCoordinate([0, 2])).toEqual({ row: 0, col: 2 });
      expect(normalizeKeystoneCoordinate({ r: 0, c: 2 })).toEqual({ row: 0, col: 2 });
      expect(normalizeKeystoneCoordinate(null)).toEqual({ row: 0, col: 2 });
      expect(normalizeKeystoneCoordinate(undefined)).toEqual({ row: 0, col: 2 });
    });

    it("Given: coordinate matching predicate, When: coordinates compared, Then: correctly identifies matches", () => {
      expect(matchesCoordinate({ row: 0, col: 2 }, { row: 0, col: 2 })).toBe(true);
      expect(matchesCoordinate([0, 2], { row: 0, col: 2 })).toBe(true);
      expect(matchesCoordinate({ r: 0, c: 2 }, { row: 0, col: 2 })).toBe(true);
      expect(matchesCoordinate({ row: 1, col: 1 }, { row: 0, col: 2 })).toBe(false);
      expect(matchesCoordinate(null, { row: 0, col: 2 })).toBe(false);
    });

    it("Given: coordinate selection matrix, When: generated, Then: has single 1 at target cell", () => {
      const selection = createCoordinateSelectionMatrix({ row: 0, col: 2 });
      expect(selection[0]?.[2]).toBe(1);
      expect(selection[0]?.[0]).toBe(0);
      expect(selection[1]?.[1]).toBe(0);
      let sum = 0;
      for (const row of selection) {
        for (const val of row) sum += val;
      }
      expect(sum).toBe(1);
    });

    it("Given: word paths, When: filterKeystoneWordPaths is applied, Then: keeps only paths intersecting Keystone", () => {
      const paths = [
        { id: 1, coordinates: [{ row: 0, col: 2 }, { row: 1, col: 2 }] },
        { id: 2, coordinates: [{ row: 1, col: 1 }, { row: 2, col: 2 }] },
        { id: 3, coordinates: [{ row: 3, col: 0 }, { row: 0, col: 2 }] },
      ];

      const filtered = filterKeystoneWordPaths(paths);
      expect(filtered).toHaveLength(2);
      expect(filtered.map((p) => p.id)).toEqual([1, 3]);

      // Parameter object invocation
      const filteredParams = filterKeystoneWordPaths({
        wordPaths: paths,
        keystoneCoord: { row: 1, col: 1 },
      });
      expect(filteredParams).toHaveLength(1);
      expect(filteredParams[0]?.id).toBe(2);

      // Incidence computation
      expect(computePathKeystoneIncidence(paths[0]!)).toBe(1);
      expect(computePathKeystoneIncidence(paths[1]!)).toBe(0);
    });
  });

  describe("Scenario 6: The 7 Canonical Covenant Keystone Words", () => {
    it("Given: canonical keystone words collection, When: inspected, Then: has exactly 7 words", () => {
      const words = getCanonicalKeystoneWords();
      expect(words).toHaveLength(7);
      expect(CANONICAL_KEYSTONE_WORDS).toHaveLength(7);
    });

    it("Given: the 7 canonical words, When: gematria is summed, Then: equals 4459 invariant", () => {
      const sum = computeCanonicalKeystoneGematriaSum();
      expect(sum).toBe(CANONICAL_KEYSTONE_TOTAL_GEMATRIA);
      expect(sum).toBe(4459);

      let directSum = 0;
      for (const w of CANONICAL_KEYSTONE_WORDS) {
        directSum += w.gematria;
      }
      expect(directSum).toBe(4459);
    });

    it("Given: each canonical word, When: path is verified, Then: all pass through Keystone (0, 2)", () => {
      for (const w of CANONICAL_KEYSTONE_WORDS) {
        const passesKeystone = w.coordinates.some((c) => c.row === 0 && c.col === 2);
        expect(passesKeystone).toBe(true);
      }
    });

    it("Given: specific canonical words, When: queried, Then: matches expected gematria and lemma", () => {
      const patar = CANONICAL_KEYSTONE_WORDS.find((w) => w.word === "פתר");
      expect(patar?.gematria).toBe(680);
      expect(patar?.meaning).toContain("decrypt");

      const mofet = CANONICAL_KEYSTONE_WORDS.find((w) => w.word === "מפת");
      expect(mofet?.gematria).toBe(520);

      const peah = CANONICAL_KEYSTONE_WORDS.find((w) => w.word === "פאת");
      expect(peah?.gematria).toBe(481);

      const nitaz = CANONICAL_KEYSTONE_WORDS.find((w) => w.word === "נתז");
      expect(nitaz?.gematria).toBe(457);

      const tirpa = CANONICAL_KEYSTONE_WORDS.find((w) => w.word === "תרפא");
      expect(tirpa?.gematria).toBe(681);

      const mattat = CANONICAL_KEYSTONE_WORDS.find((w) => w.word === "מתת");
      expect(mattat?.gematria).toBe(840);

      const tet = CANONICAL_KEYSTONE_WORDS.find((w) => w.word === "תת");
      expect(tet?.gematria).toBe(800);
    });
  });

  describe("Scenario 7: Keystone Vector Radiance Field", () => {
    it("Given: canonical matrix, When: calculateKeystoneRadiance is executed, Then: produces 16 vectors from origin (0, 2)", () => {
      const radiance = calculateKeystoneRadiance();

      expect(radiance.keystoneCoord).toEqual({ row: 0, col: 2 });
      expect(radiance.keystoneChar).toBe("ת");
      expect(radiance.keystoneValue).toBe(400);
      expect(radiance.vectors).toHaveLength(16);

      // Keystone origin cell has distance 0
      const originVector = radiance.vectors.find(
        (v) => v.coord.row === 0 && v.coord.col === 2
      );
      expect(originVector).toBeDefined();
      expect(originVector?.distance).toBe(0);
      expect(originVector?.deltaRow).toBe(0);
      expect(originVector?.deltaCol).toBe(0);

      expect(radiance.minDistance).toBe(0);
      expect(radiance.maxDistance).toBeGreaterThan(3.6);
      expect(radiance.averageDistance).toBeGreaterThan(1.5);
    });

    it("Given: vector directions, When: directional net vectors are checked, Then: directional vectors are consistent", () => {
      const radiance = calculateKeystoneRadiance();

      // Net directional vector
      expect(radiance.netVector).toBeDefined();
      expect(radiance.netVector.magnitude).toBeGreaterThan(0);

      // Weighted net vector
      expect(radiance.weightedNetVector).toBeDefined();
      expect(radiance.weightedNetVector.magnitude).toBeGreaterThan(0);
    });

    it("Given: parameter object invocation, When: custom options supplied, Then: computes correctly", () => {
      const radiance = calculateKeystoneRadiance({
        matrix: CANONICAL_KEYSTONE_HEBREW_MATRIX,
        numGrid: CANONICAL_KEYSTONE_NUMERICAL_GRID,
        keystoneCoord: { row: 0, col: 2 },
      });
      expect(radiance.vectors).toHaveLength(16);
      expect(radiance.keystoneValue).toBe(400);
    });
  });

  describe("Scenario 8: Markdown Decryptograph Report Formatters", () => {
    it("Given: temple partition result, When: formatTempleReport is called, Then: returns formatted Markdown", () => {
      const partition = decomposeTempleStructure();
      const report = formatTempleReport(partition);

      expect(report).toContain("# TEMPLE ARCHITECTURE DECOMPOSITION REPORT");
      expect(report).toContain("3916");
      expect(report).toContain("620");
      expect(report).toContain("Outer Wall");
      expect(report).toContain("Inner Sanctuary");
      expect(report).toContain("Gate 2");

      // Parameter object invocation
      const reportParams = formatTempleReport({ partition });
      expect(reportParams).toBe(report);
    });

    it("Given: keystone radiance result, When: formatKeystoneReport is called, Then: returns formatted Markdown", () => {
      const radiance = calculateKeystoneRadiance();
      const report = formatKeystoneReport(radiance);

      expect(report).toContain("# KEYSTONE TAV (ת) SUBSYSTEM & VECTOR RADIANCE REPORT");
      expect(report).toContain("4459");
      expect(report).toContain("פתר");
      expect(report).toContain("תרפא");
      expect(report).toContain("16-Cell Keystone Vector Radiance Field");

      // Parameter object invocation
      const reportParams = formatKeystoneReport({ radiance });
      expect(reportParams).toBe(report);
    });
  });

  describe("Scenario 9: DevEx System Inspection Primitives (.toString(), .toJSON(), .toDebugTable())", () => {
    it("Given: createTempleKeystoneSystem, When: inspected, Then: provides full DevEx methods", () => {
      const system = createTempleKeystoneSystem();

      expect(system.partition.rawTotalSum).toBe(3916);
      expect(system.radiance.vectors).toHaveLength(16);
      expect(system.canonicalWords).toHaveLength(7);
      expect(system.outerGateCount).toBe(12);
      expect(system.innerCoreCount).toBe(4);
      expect(system.grandTotalInvariant).toBe(3916);
      expect(system.isInvariantValid).toBe(true);

      // Gate and radiance accessors
      const gate2 = system.getGate(2);
      expect(gate2?.char).toBe("ת");
      expect(gate2?.coord).toEqual({ row: 0, col: 2 });

      const vec02 = system.getRadianceVector(0, 2);
      expect(vec02?.char).toBe("ת");
      expect(vec02?.distance).toBe(0);

      // Filtering helper
      const paths = [
        { id: "p1", coordinates: [{ row: 0, col: 2 }] },
        { id: "p2", coordinates: [{ row: 1, col: 1 }] },
      ];
      const filtered = system.filterPaths(paths);
      expect(filtered).toHaveLength(1);
      expect(filtered[0]?.id).toBe("p1");

      // toString()
      const str = system.toString();
      expect(str).toContain("TempleKeystoneSystem");
      expect(str).toContain("3916");

      // toJSON()
      const json = system.toJSON();
      expect(json.partition).toBeDefined();
      expect(json.radiance).toBeDefined();
      expect(json.words).toHaveLength(7);

      // toDebugTable()
      const table = system.toDebugTable();
      expect(table).toContain("TEMPLE ARCHITECTURE & KEYSTONE SUBSYSTEM");
      expect(table).toContain("RAW_OUTER_SUM");
      expect(table).toContain("3794");
      expect(table).toContain("3174");

      // Report delegates
      expect(system.formatTempleReport()).toContain("TEMPLE ARCHITECTURE DECOMPOSITION REPORT");
      expect(system.formatKeystoneReport()).toContain("KEYSTONE TAV (ת) SUBSYSTEM");
    });
  });

  describe("Scenario 10: Effect Boundary Validation Schemas", () => {
    it("Given: MatrixCoordinateSchema, When: valid and invalid coordinates decoded, Then: validates accurately", () => {
      const valid = Schema.decodeUnknownSync(MatrixCoordinateSchema)({ row: 0, col: 2 });
      expect(valid).toEqual({ row: 0, col: 2 });

      expect(() =>
        Schema.decodeUnknownSync(MatrixCoordinateSchema)({ row: "0", col: 2 })
      ).toThrow();
    });

    it("Given: TempleZoneSchema, When: decoded, Then: accepts only valid literal zones", () => {
      expect(Schema.decodeUnknownSync(TempleZoneSchema)("outerWall")).toBe("outerWall");
      expect(Schema.decodeUnknownSync(TempleZoneSchema)("innerSanctuary")).toBe("innerSanctuary");
      expect(() => Schema.decodeUnknownSync(TempleZoneSchema)("invalidZone")).toThrow();
    });

    it("Given: DecomposeTempleStructureParamsSchema, When: decoded, Then: parses valid parameter objects", () => {
      const valid = Schema.decodeUnknownSync(DecomposeTempleStructureParamsSchema)({
        matrix: [["א", "ב"], ["ג", "ד"]],
      });
      expect(valid.matrix).toBeDefined();
    });

    it("Given: CalculateKeystoneRadianceParamsSchema, When: decoded, Then: parses valid parameter objects", () => {
      const valid = Schema.decodeUnknownSync(CalculateKeystoneRadianceParamsSchema)({
        keystoneCoord: { row: 0, col: 2 },
      });
      expect(valid.keystoneCoord).toEqual({ row: 0, col: 2 });
    });

    it("Given: CanonicalKeystoneWordSchema, When: canonical word checked, Then: decodes successfully", () => {
      const word = CANONICAL_KEYSTONE_WORDS[0];
      const decoded = Schema.decodeUnknownSync(CanonicalKeystoneWordSchema)(word);
      expect(decoded.word).toBe("פתר");
      expect(decoded.gematria).toBe(680);
    });
  });
});
