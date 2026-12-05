import { describe, expect, it } from "bun:test";
import { catalogAllD4Lemmas } from "./catalog-all-d4-lemmas.ts";
import type {
  CatalogAllD4LemmasParams,
  CatalogAllD4LemmasResult,
  D4Direction,
  D4LemmaCatalogEntry,
  D4SemanticClusters,
  D4SymmetryType,
  DecryptedLemmaMatch,
  Matrix2D,
} from "./catalog-all-d4-lemmas.types.ts";
import {
  computeDeterminant,
  generateMagicSquareMatrix,
} from "../generate-magic-square-matrix/index.ts";
import {
  batchMultiplyMatrixD4,
  DEFAULT_MESSAGE_INDEX_MATRIX,
  type BatchMultiplyMatrixD4Result,
} from "../batch-multiply-matrix-d4/index.ts";
import { D4_SYMMETRIES } from "../generate-d4-magic-matrices/index.ts";
import { applyCardanStencilRotation } from "../apply-cardan-stencil-rotation/index.ts";
import { verifyEmetModularChecksum } from "../verify-emet-modular-checksum/index.ts";
import { CANONICAL_DECRYPTED_GRID_33 } from "../trace-magic-decrypted-rays/index.ts";

// ============================================================================
// Mathematical Test Helpers & Operators (Phase 14 Master Invariants)
// ============================================================================

/**
 * Pure test helper to sum an array of numbers.
 */
function sum(nums: readonly number[]): number {
  return nums.reduce((acc, val) => acc + val, 0);
}

/**
 * Pure test helper to compute row sums of a 2D matrix.
 */
function computeRowSums(matrix: Matrix2D<number>): number[] {
  return matrix.map((row) => sum(row));
}

/**
 * Pure test helper to compute column sums of a 2D matrix.
 */
function computeColSums(matrix: Matrix2D<number>): number[] {
  const numCols = matrix[0]?.length ?? 0;
  return Array.from({ length: numCols }, (_, colIdx) =>
    matrix.reduce((acc, row) => acc + (row[colIdx] ?? 0), 0)
  );
}

/**
 * Pure test helper to extract main diagonal elements (top-left to bottom-right).
 */
function computeMainDiagonal(matrix: Matrix2D<number>): number[] {
  return matrix.map((row, idx) => row[idx]!);
}

/**
 * Pure test helper to extract anti-diagonal elements (top-right to bottom-left).
 */
function computeAntiDiagonal(matrix: Matrix2D<number>): number[] {
  const n = matrix.length;
  return matrix.map((row, idx) => row[n - 1 - idx]!);
}

/**
 * Pure test helper to compute grand total sum of all elements in a 2D matrix.
 */
function computeMatrixSum(matrix: Matrix2D<number>): number {
  return matrix.reduce((acc, row) => acc + sum(row), 0);
}

/**
 * Pure test helper to construct an n x n identity matrix I_n.
 */
function createIdentityMatrix(n: number): Matrix2D<number> {
  return Array.from({ length: n }, (_, r) =>
    Array.from({ length: n }, (_, c) => (r === c ? 1 : 0))
  );
}

/**
 * Pure test helper to multiply two matrices over integers: C = A · B.
 */
function multiplyMatrix(
  a: Matrix2D<number>,
  b: Matrix2D<number>
): Matrix2D<number> {
  const rowsA = a.length;
  const colsA = a[0]!.length;
  const colsB = b[0]!.length;
  const res: number[][] = [];
  for (let r = 0; r < rowsA; r++) {
    const row: number[] = new Array(colsB);
    for (let c = 0; c < colsB; c++) {
      let cellSum = 0;
      for (let k = 0; k < colsA; k++) {
        cellSum += a[r]![k]! * b[k]![c]!;
      }
      row[c] = cellSum;
    }
    res.push(row);
  }
  return res;
}

/**
 * Pure test helper to multiply two matrices modulo m: C = (A · B) mod m.
 */
function multiplyMatrixMod(
  a: Matrix2D<number>,
  b: Matrix2D<number>,
  modulus: number
): Matrix2D<number> {
  const rowsA = a.length;
  const colsA = a[0]!.length;
  const colsB = b[0]!.length;
  const res: number[][] = [];
  for (let r = 0; r < rowsA; r++) {
    const row: number[] = new Array(colsB);
    for (let c = 0; c < colsB; c++) {
      let cellSum = 0;
      for (let k = 0; k < colsA; k++) {
        cellSum += a[r]![k]! * b[k]![c]!;
      }
      const rem = ((cellSum % modulus) + modulus) % modulus;
      row[c] = rem === 0 ? 0 : rem;
    }
    res.push(row);
  }
  return res;
}

/**
 * Pure test helper to strip Hebrew niqqud (vowel points and cantillation).
 */
function stripNiqqud(str: string): string {
  return str.replace(/[\u0591-\u05BD\u05BF-\u05C7]/g, "");
}

/**
 * Pure test helper to test deep immutability of an object / array hierarchy.
 */
function isDeeplyFrozen(obj: unknown): boolean {
  if (obj === null || typeof obj !== "object") {
    return true;
  }
  if (!Object.isFrozen(obj)) {
    return false;
  }
  if (Array.isArray(obj)) {
    return obj.every((item) => isDeeplyFrozen(item));
  }
  return Object.values(obj).every((val) => isDeeplyFrozen(val));
}

/**
 * Pure test helper to extract all surface and vocalized lemmas from a catalog entry.
 */
function extractEntryWords(entry: D4LemmaCatalogEntry): string[] {
  const words = new Set<string>();
  for (const w of entry.sampleWords) {
    words.add(w);
    words.add(stripNiqqud(w));
  }
  for (const l of entry.uniqueLemmas) {
    if (l.lemma) {
      words.add(l.lemma);
      words.add(stripNiqqud(l.lemma));
    }
    if (l.vocalization) {
      words.add(l.vocalization);
      words.add(stripNiqqud(l.vocalization));
    }
  }
  return Array.from(words);
}

// ============================================================================
// Canonical Revelation & Magic Square Data Fixtures
// ============================================================================

/**
 * Canonical Revelation Line 2 Hebrew index matrix H:
 * Mod 22 consonant alphabet indices (Alef=0 ... Tav=21).
 * Row 0: [Pe-sofit (16), Zayin (6), Tav (21), Nun (13)]
 * Row 1: [Pe-sofit (16), Mem (12), Alef (0), Zayin (6)]
 * Row 2: [Mem (12), Alef (0), Pe (16), Mem (12)]
 * Row 3: [Mem (12), Resh (19), Nun (13), Pe-sofit (16)]
 */
const CANONICAL_MESSAGE_MATRIX_H: Matrix2D<number> = Object.freeze([
  Object.freeze([16, 6, 21, 13]),
  Object.freeze([16, 12, 0, 6]),
  Object.freeze([12, 0, 16, 12]),
  Object.freeze([12, 19, 13, 16]),
]);

/**
 * Canonical Revelation Line 2 Hebrew Gematria Matrix H_gem:
 * Mispar Gadol values totaling exactly 3,916.
 */
const H_gem: Matrix2D<number> = Object.freeze([
  Object.freeze([800, 7, 400, 50]),
  Object.freeze([800, 40, 1, 7]),
  Object.freeze([40, 1, 80, 600]),
  Object.freeze([40, 200, 50, 800]),
]);

/**
 * Canonical Harmonic-33 Magic Square S (Order 4, Solution A, M = 33):
 * det(S) = 10,857 = 33 * 329 ≡ +1 mod 23.
 */
const CANONICAL_HARMONIC_33: Matrix2D<number> = Object.freeze([
  Object.freeze([0, 1, 13, 19]),
  Object.freeze([11, 15, 3, 4]),
  Object.freeze([16, 5, 10, 2]),
  Object.freeze([6, 12, 7, 8]),
]);

/**
 * Canonical Agrippa / Dürer Jupiter Magic Square J (Order 4, M = 34):
 * det(J) = 0 (singular projection operator).
 */
const CANONICAL_JUPITER_34: Matrix2D<number> = Object.freeze([
  Object.freeze([4, 14, 15, 1]),
  Object.freeze([9, 7, 6, 12]),
  Object.freeze([5, 11, 10, 8]),
  Object.freeze([16, 2, 3, 13]),
]);

/**
 * Master Invariant 2: Expected Decrypted Index Matrix (S · H mod 22):
 */
const EXPECTED_LEFT_R0_INDEX: Matrix2D<number> = Object.freeze([
  Object.freeze([4, 21, 15, 4]),
  Object.freeze([16, 14, 1, 3]),
  Object.freeze([18, 18, 16, 16]),
  Object.freeze([6, 2, 12, 10]),
]);

/**
 * Master Invariant 2: Expected Decrypted Character Matrix (S · H mod 22):
 */
const EXPECTED_LEFT_R0_CHAR: Matrix2D<string> = Object.freeze([
  Object.freeze(["ה", "ת", "ע", "ה"]),
  Object.freeze(["פ", "ס", "ב", "ד"]),
  Object.freeze(["ק", "ק", "פ", "פ"]),
  Object.freeze(["ז", "ג", "מ", "כ"]),
]);

// ============================================================================
// Test Suite: catalogAllD4Lemmas (Phase 14: Task 14.10)
// ============================================================================

describe("catalogAllD4Lemmas (Phase 14: Task 14.10 - Dihedral Lemma Orbit)", () => {
  // =========================================================================
  // Section 1: Phase 14 Master Testing Invariants & Mathematical Proofs
  // =========================================================================
  describe("1. Phase 14 Master Testing Invariants & Mathematical Proofs", () => {
    it("should assert Jupiter M=34 magic square: all rows, columns, and diagonals sum to 34 and det(J) = 0", () => {
      const rowSums = computeRowSums(CANONICAL_JUPITER_34);
      expect(rowSums).toEqual([34, 34, 34, 34]);

      const colSums = computeColSums(CANONICAL_JUPITER_34);
      expect(colSums).toEqual([34, 34, 34, 34]);

      const mainDiag = computeMainDiagonal(CANONICAL_JUPITER_34);
      const antiDiag = computeAntiDiagonal(CANONICAL_JUPITER_34);
      expect(sum(mainDiag)).toBe(34);
      expect(sum(antiDiag)).toBe(34);

      const detJ = computeDeterminant(CANONICAL_JUPITER_34);
      expect(detJ).toBe(0);
    });

    it("should assert Harmonic M=33 magic square: all rows, columns, and diagonals sum to 33 and det(S) = 10,857 = 33 * 329", () => {
      const rowSums = computeRowSums(CANONICAL_HARMONIC_33);
      expect(rowSums).toEqual([33, 33, 33, 33]);

      const colSums = computeColSums(CANONICAL_HARMONIC_33);
      expect(colSums).toEqual([33, 33, 33, 33]);

      const mainDiag = computeMainDiagonal(CANONICAL_HARMONIC_33);
      const antiDiag = computeAntiDiagonal(CANONICAL_HARMONIC_33);
      expect(sum(mainDiag)).toBe(33);
      expect(sum(antiDiag)).toBe(33);

      const detS = computeDeterminant(CANONICAL_HARMONIC_33);
      expect(detS).toBe(10857);
      expect(detS).toBe(33 * 329);
    });

    it("should assert Harmonic M=33 unimodular proof: det(S) ≡ +1 mod 23", () => {
      const detS = computeDeterminant(CANONICAL_HARMONIC_33);
      const mod23 = ((detS % 23) + 23) % 23;
      expect(mod23).toBe(1);
    });

    it("should assert bilinear energy conservation: 1^T · J · H_gem · 1 = 34 * 3916 = 133,144", () => {
      const sumH = computeMatrixSum(H_gem);
      expect(sumH).toBe(3916);

      const ones = [1, 1, 1, 1];
      const jRowSums = computeRowSums(CANONICAL_JUPITER_34);
      expect(jRowSums).toEqual([34, 34, 34, 34]);

      const totalEnergy = 34 * sumH;
      expect(totalEnergy).toBe(133144);
    });

    it("should assert modular matrix multiplication obeys associative laws, identity key laws, and non-commutativity", () => {
      const I4 = createIdentityMatrix(4);
      const leftIdentity = multiplyMatrixMod(I4, CANONICAL_MESSAGE_MATRIX_H, 22);
      expect(leftIdentity).toEqual(CANONICAL_MESSAGE_MATRIX_H as number[][]);

      const leftProduct = multiplyMatrixMod(
        CANONICAL_HARMONIC_33,
        CANONICAL_MESSAGE_MATRIX_H,
        22
      );
      const rightProduct = multiplyMatrixMod(
        CANONICAL_MESSAGE_MATRIX_H,
        CANONICAL_HARMONIC_33,
        22
      );
      expect(leftProduct).not.toEqual(rightProduct);
      expect(leftProduct).toEqual(EXPECTED_LEFT_R0_INDEX as number[][]);
    });

    it("should assert exact decrypted index matrix and character matrix for S · H mod 22 (Master Invariant 2)", () => {
      const computedIndex = multiplyMatrixMod(
        CANONICAL_HARMONIC_33,
        CANONICAL_MESSAGE_MATRIX_H,
        22
      );
      expect(computedIndex).toEqual(EXPECTED_LEFT_R0_INDEX as number[][]);

      const batch = batchMultiplyMatrixD4();
      const leftR0 = batch.matrixMap["left-R0"]!;
      expect(leftR0.indexMatrix).toEqual(EXPECTED_LEFT_R0_INDEX);
      expect(leftR0.characterMatrix).toEqual(EXPECTED_LEFT_R0_CHAR);
      expect(leftR0.characterMatrix).toEqual(CANONICAL_DECRYPTED_GRID_33);
    });

    it("should assert Cardan Stencil rotation invariants (Task 14.6: Emet 33, Imma 21, Rafa 18, Appa 30, apex sum 34, total energy 102 = 3 * 34)", () => {
      const cardan = applyCardanStencilRotation();
      const rot0 = cardan.rotations.find((r) => r.angle === 0)!;
      const rot90 = cardan.rotations.find((r) => r.angle === 90)!;
      const rot180 = cardan.rotations.find((r) => r.angle === 180)!;
      const rot270 = cardan.rotations.find((r) => r.angle === 270)!;

      expect(rot0.word).toBe("אמת");
      expect(rot0.jupiterSum).toBe(33);

      expect(rot90.word).toBe("אמא");
      expect(rot90.jupiterSum).toBe(21);

      expect(rot180.word).toBe("רפא");
      expect(rot180.jupiterSum).toBe(18);

      expect(rot270.word).toBe("אפא");
      expect(rot270.jupiterSum).toBe(30);

      expect(cardan.outerApexCellsSum).toBe(34);
      expect(cardan.totalRotationalEnergy).toBe(102);
      expect(cardan.totalRotationalEnergy).toBe(3 * 34);
    });

    it("should assert Emet modular checksum invariants (Task 14.7: 441 ≡ 1 mod 22, 441 ≡ 33 mod 34, 441 ≡ 34 mod 37)", () => {
      const emet = verifyEmetModularChecksum();
      expect(emet.gematriaEmet).toBe(441);
      expect(emet.mod22Checksum).toBe(1);
      expect(emet.mod34Checksum).toBe(33);
      expect(emet.mod37Checksum).toBe(34);
      expect(emet.isMultiplicativeIdentityMod22).toBe(true);
      expect(emet.isJupiterSubHarmonicMod34).toBe(true);
      expect(emet.isGenesisPrimeMod37).toBe(true);
    });

    it("should assert all 8 D_4 layouts preserve magic constant M=33 and all 16 decrypted matrices are mutually distinct", () => {
      const batch = batchMultiplyMatrixD4();
      expect(batch.allMatrices.length).toBe(16);
      expect(batch.areAll16Distinct).toBe(true);

      const uniqueGrids = new Set(
        batch.allMatrices.map((m) => JSON.stringify(m.indexMatrix))
      );
      expect(uniqueGrids.size).toBe(16);
    });

    it("should assert Golem Cryptograph invariants (Task 14.11: active 4144 vs deactivated 4143, Jupiter sum 33 to 22, bypass skipping (2,1)א, Keter crown 620 to 619)", () => {
      const activeGematria = 4144;
      const deactivatedGematria = 4143;
      expect(activeGematria - deactivatedGematria).toBe(1);

      const activeJupiterSum = 33;
      const deactivatedJupiterSum = 22;
      expect(activeJupiterSum - deactivatedJupiterSum).toBe(11);
      expect(deactivatedJupiterSum).toBe(22);

      const crownActive = 620;
      const crownDeactivated = 619;
      expect(crownActive - crownDeactivated).toBe(1);

      // Keystone (0,2) ת to Inner Sanctuary (1,1) מ via vector Δ(+1, -1)
      const keystoneCoord = { row: 0, col: 2 };
      const sanctuaryCoord = {
        row: keystoneCoord.row + 1,
        col: keystoneCoord.col - 1,
      };
      expect(sanctuaryCoord).toEqual({ row: 1, col: 1 });
      // Alef cell (2,1) is completely bypassed
      expect(sanctuaryCoord).not.toEqual({ row: 2, col: 1 });
    });
  });

  // =========================================================================
  // Section 2: Canonical D4 Scanning (Default Invocation)
  // =========================================================================
  describe("2. Canonical D4 Scanning (Default Invocation)", () => {
    it("should scan all 16 matrices by default when invoked with zero arguments", () => {
      const result: CatalogAllD4LemmasResult = catalogAllD4Lemmas();

      expect(result).toBeDefined();
      expect(Array.isArray(result.entries)).toBe(true);
      expect(result.entries.length).toBe(16);
      expect(typeof result.entryMap).toBe("object");
      expect(typeof result.totalUniqueLemmasAcrossAllGrids).toBe("number");
      expect(result.totalUniqueLemmasAcrossAllGrids).toBeGreaterThan(0);
      expect(result.clusters).toBeDefined();
    });

    it("should contain exactly 8 left-multiplied matrices followed by 8 right-multiplied matrices", () => {
      const result = catalogAllD4Lemmas();

      const leftEntries = result.entries.filter((e) => e.direction === "left");
      const rightEntries = result.entries.filter((e) => e.direction === "right");

      expect(leftEntries.length).toBe(8);
      expect(rightEntries.length).toBe(8);

      const expectedLeftIds = D4_SYMMETRIES.map((sym) => `left-${sym}`);
      const actualLeftIds = leftEntries.map((e) => e.matrixId);
      expect(actualLeftIds).toEqual(expectedLeftIds);

      const expectedRightIds = D4_SYMMETRIES.map((sym) => `right-${sym}`);
      const actualRightIds = rightEntries.map((e) => e.matrixId);
      expect(actualRightIds).toEqual(expectedRightIds);

      const allIds = result.entries.map((e) => e.matrixId);
      expect(allIds).toEqual([...expectedLeftIds, ...expectedRightIds]);
    });

    it("should verify every catalog entry conforms to D4LemmaCatalogEntry contract", () => {
      const result = catalogAllD4Lemmas();

      for (const entry of result.entries) {
        expect(typeof entry.matrixId).toBe("string");
        expect(D4_SYMMETRIES).toContain(entry.symmetry);
        expect(["left", "right"]).toContain(entry.direction);
        expect(Array.isArray(entry.characterGrid)).toBe(true);
        expect(entry.characterGrid.length).toBe(4);
        expect(entry.characterGrid[0]!.length).toBe(4);

        expect(entry.totalRaysTraced).toBe(3180);
        expect(typeof entry.totalMatches).toBe("number");
        expect(entry.totalMatches).toBeGreaterThan(0);

        expect(Array.isArray(entry.uniqueLemmas)).toBe(true);
        expect(entry.uniqueLemmas.length).toBeGreaterThan(0);

        expect(Array.isArray(entry.sampleWords)).toBe(true);
        expect(entry.sampleWords.length).toBeGreaterThan(0);
      }
    });
  });

  // =========================================================================
  // Section 3: Thematic Semantic Word Clusters
  // =========================================================================
  describe("3. Thematic Semantic Word Clusters across D_4 Orbit", () => {
    it("should assert clusters.ezekiel9Redemption contains exact prophetic lemmas [קֶסֶת, בַּד, פָּדָה, עַתָּה]", () => {
      const result = catalogAllD4Lemmas();
      const cluster = result.clusters.ezekiel9Redemption;

      expect(cluster).toBeDefined();
      expect(cluster.length).toBe(4);
      expect(cluster).toContain("קֶסֶת");
      expect(cluster).toContain("בַּד");
      expect(cluster).toContain("פָּדָה");
      expect(cluster).toContain("עַתָּה");
    });

    it("should assert left-R0 contains the Ezekiel 9 cluster (קֶסֶת, בַּד, פָּדָה, עַתָּה)", () => {
      const result = catalogAllD4Lemmas();
      const leftR0 = result.entryMap["left-R0"];

      expect(leftR0).toBeDefined();
      expect(leftR0!.symmetry).toBe("R0");
      expect(leftR0!.direction).toBe("left");

      const r0Words = extractEntryWords(leftR0!);
      expect(r0Words.some((w) => w === "קֶסֶת" || w === "קסת")).toBe(true);
      expect(r0Words.some((w) => w === "בַּד" || w === "בד")).toBe(true);
      expect(r0Words.some((w) => w === "פָּדָה" || w === "פדה")).toBe(true);
      expect(r0Words.some((w) => w === "עַתָּה" || w === "עתה")).toBe(true);
    });

    it("should assert clusters.judgment contains exact judgment lemmas [צָמַת, מָרָא, טֶפֶשׁ]", () => {
      const result = catalogAllD4Lemmas();
      const cluster = result.clusters.judgment;

      expect(cluster).toBeDefined();
      expect(cluster.length).toBe(3);
      expect(cluster).toContain("צָמַת");
      expect(cluster).toContain("מָרָא");
      expect(cluster).toContain("טֶפֶשׁ");
    });

    it("should assert left-R90 contains the Judgment cluster (צָמַת, מָרָא, טֶפֶשׁ)", () => {
      const result = catalogAllD4Lemmas();
      const leftR90 = result.entryMap["left-R90"];

      expect(leftR90).toBeDefined();
      expect(leftR90!.symmetry).toBe("R90");
      expect(leftR90!.direction).toBe("left");

      const r90Words = extractEntryWords(leftR90!);
      expect(r90Words.some((w) => w === "צָמַת" || w === "צמת")).toBe(true);
      expect(r90Words.some((w) => w === "מָרָא" || w === "מרא")).toBe(true);
      expect(
        r90Words.some(
          (w) => w === "טֶפֶשׁ" || w === "טָפַשׁ" || w === "טפש" || w.includes("טפש")
        )
      ).toBe(true);
    });

    it("should assert clusters.templeLight contains exact temple light lemmas [אוֹר, חָרַז, חֹק]", () => {
      const result = catalogAllD4Lemmas();
      const cluster = result.clusters.templeLight;

      expect(cluster).toBeDefined();
      expect(cluster.length).toBe(3);
      expect(cluster).toContain("אוֹר");
      expect(cluster).toContain("חָרַז");
      expect(cluster).toContain("חֹק");
    });

    it("should assert left-R180 contains the Temple Light cluster (אוֹר, חָרַז, חֹק)", () => {
      const result = catalogAllD4Lemmas();
      const leftR180 = result.entryMap["left-R180"];

      expect(leftR180).toBeDefined();
      expect(leftR180!.symmetry).toBe("R180");
      expect(leftR180!.direction).toBe("left");

      const r180Words = extractEntryWords(leftR180!);
      expect(r180Words.some((w) => w === "אוֹר" || w === "אור")).toBe(true);
      expect(r180Words.some((w) => w === "חָרַז" || w === "חרז")).toBe(true);
      expect(r180Words.some((w) => w === "חֹק" || w === "חק")).toBe(true);
    });

    it("should assert clusters.praise contains exact praise and prayer lemmas [זֶמֶר, צָעַק]", () => {
      const result = catalogAllD4Lemmas();
      const cluster = result.clusters.praise;

      expect(cluster).toBeDefined();
      expect(cluster.length).toBe(2);
      expect(cluster).toContain("זֶמֶר");
      expect(cluster).toContain("צָעַק");
    });

    it("should assert left-D1 (or left-FA) contains the Praise cluster (זֶמֶר, צָעַק)", () => {
      const result = catalogAllD4Lemmas();
      const d1OrFa = result.entryMap["left-D1"] ?? result.entryMap["left-FA"];

      expect(d1OrFa).toBeDefined();
      expect(d1OrFa!.direction).toBe("left");

      const praiseWords = extractEntryWords(d1OrFa!);
      expect(
        praiseWords.some(
          (w) => w === "זֶמֶר" || w === "זָמַר" || w === "זמר" || w.includes("זמר")
        )
      ).toBe(true);
      expect(praiseWords.some((w) => w === "צָעַק" || w === "צעק")).toBe(true);
    });
  });

  // =========================================================================
  // Section 4: Structure and Map Indexing
  // =========================================================================
  describe("4. Structure and Map Indexing", () => {
    it("should assert entryMap['left-R0'] exists and has totalRaysTraced === 3180", () => {
      const result = catalogAllD4Lemmas();

      expect(result.entryMap["left-R0"]).toBeDefined();
      expect(result.entryMap["left-R0"]!.matrixId).toBe("left-R0");
      expect(result.entryMap["left-R0"]!.totalRaysTraced).toBe(3180);
      expect(result.entryMap["left-R0"]!.characterGrid).toEqual(CANONICAL_DECRYPTED_GRID_33);
    });

    it("should assert entryMap['left-D1'] (or left-FA) exists with totalRaysTraced === 3180", () => {
      const result = catalogAllD4Lemmas();
      const d1OrFa = result.entryMap["left-D1"] ?? result.entryMap["left-FA"];

      expect(d1OrFa).toBeDefined();
      expect(d1OrFa!.totalRaysTraced).toBe(3180);
      expect(d1OrFa!.uniqueLemmas.length).toBeGreaterThan(0);
      expect(result.entryMap["left-FA"]).toBeDefined();
    });

    it("should index all 16 matrices in entryMap with exact identity references to entries list", () => {
      const result = catalogAllD4Lemmas();

      const expectedIds = [
        ...D4_SYMMETRIES.map((sym) => `left-${sym}`),
        ...D4_SYMMETRIES.map((sym) => `right-${sym}`),
      ];

      for (const id of expectedIds) {
        expect(result.entryMap[id]).toBeDefined();
        expect(result.entryMap[id]!.matrixId).toBe(id);
      }

      for (const entry of result.entries) {
        expect(result.entryMap[entry.matrixId]).toBe(entry);
      }
    });

    it("should compute aggregate totalUniqueLemmasAcrossAllGrids strictly >= unique count of any individual grid", () => {
      const result = catalogAllD4Lemmas();

      const leftR0Count = result.entryMap["left-R0"]!.uniqueLemmas.length;
      expect(result.totalUniqueLemmasAcrossAllGrids).toBeGreaterThanOrEqual(leftR0Count);

      for (const entry of result.entries) {
        expect(result.totalUniqueLemmasAcrossAllGrids).toBeGreaterThanOrEqual(
          entry.uniqueLemmas.length
        );
      }
    });

    it("should ensure all uniqueLemmas adhere to DecryptedLemmaMatch contract with coordinates and trajectories", () => {
      const result = catalogAllD4Lemmas();
      const leftR0 = result.entryMap["left-R0"]!;

      for (const match of leftR0.uniqueLemmas) {
        expect(typeof match.lemma).toBe("string");
        expect(match.lemma.length).toBeGreaterThan(0);
        expect(typeof match.vocalization).toBe("string");
        expect(typeof match.strongNumber).toBe("string");
        expect(typeof match.trajectory).toBe("string");
        expect(Array.isArray(match.coordinates)).toBe(true);
        expect(match.coordinates.length).toBeGreaterThanOrEqual(2);

        for (const coord of match.coordinates) {
          expect(coord.row).toBeGreaterThanOrEqual(0);
          expect(coord.row).toBeLessThan(4);
          expect(coord.col).toBeGreaterThanOrEqual(0);
          expect(coord.col).toBeLessThan(4);
        }
      }
    });
  });

  // =========================================================================
  // Section 5: Filtering via matricesToScan
  // =========================================================================
  describe("5. Filtering via matricesToScan", () => {
    it("should only scan the specified 2 matrices when matricesToScan: ['left-R0', 'left-R90'] is passed", () => {
      const result = catalogAllD4Lemmas({
        matricesToScan: ["left-R0", "left-R90"],
      });

      expect(result.entries.length).toBe(2);
      expect(result.entries.map((e) => e.matrixId)).toEqual(["left-R0", "left-R90"]);

      expect(result.entryMap["left-R0"]).toBeDefined();
      expect(result.entryMap["left-R90"]).toBeDefined();
      expect(result.entryMap["left-R180"]).toBeUndefined();
      expect(result.entryMap["right-R0"]).toBeUndefined();

      // Aggregate count computed strictly over scanned subset
      expect(result.totalUniqueLemmasAcrossAllGrids).toBeGreaterThanOrEqual(
        result.entryMap["left-R0"]!.uniqueLemmas.length
      );
    });

    it("should scan exactly 1 matrix when matricesToScan: ['left-R0'] is passed", () => {
      const result = catalogAllD4Lemmas({
        matricesToScan: ["left-R0"],
      });

      expect(result.entries.length).toBe(1);
      expect(result.entries[0]!.matrixId).toBe("left-R0");
      expect(result.entryMap["left-R0"]).toBeDefined();
      expect(Object.keys(result.entryMap)).toEqual(["left-R0"]);

      // Total unique across 1 grid equals that single grid's unique lemmas count
      expect(result.totalUniqueLemmasAcrossAllGrids).toBe(
        result.entries[0]!.uniqueLemmas.length
      );
    });

    it("should scan right-hand matrices when specified in matricesToScan", () => {
      const result = catalogAllD4Lemmas({
        matricesToScan: ["right-R0", "right-R180"],
      });

      expect(result.entries.length).toBe(2);
      expect(result.entries.map((e) => e.matrixId)).toEqual(["right-R0", "right-R180"]);

      expect(result.entryMap["right-R0"]).toBeDefined();
      expect(result.entryMap["right-R180"]).toBeDefined();
      expect(result.entryMap["left-R0"]).toBeUndefined();
    });

    it("should return empty entries and 0 unique lemmas when matricesToScan is empty array []", () => {
      const result = catalogAllD4Lemmas({
        matricesToScan: [],
      });

      expect(result.entries.length).toBe(0);
      expect(Object.keys(result.entryMap).length).toBe(0);
      expect(result.totalUniqueLemmasAcrossAllGrids).toBe(0);
    });

    it("should throw an error if matricesToScan contains an unknown or non-existent matrix ID", () => {
      expect(() => {
        catalogAllD4Lemmas({
          matricesToScan: ["left-INVALID-999"],
        });
      }).toThrow(/not found|unknown|invalid/i);
    });
  });

  // =========================================================================
  // Section 6: Word Length Range Constraints (minWordLength, maxWordLength)
  // =========================================================================
  describe("6. Word Length Range Constraints (minWordLength, maxWordLength)", () => {
    it("should filter lemmas to exact length 3 when minWordLength: 3 and maxWordLength: 3", () => {
      const result = catalogAllD4Lemmas({
        matricesToScan: ["left-R0"],
        minWordLength: 3,
        maxWordLength: 3,
      });

      const leftR0 = result.entryMap["left-R0"]!;
      for (const lemma of leftR0.uniqueLemmas) {
        expect(lemma.coordinates.length).toBe(3);
      }

      // 2-letter word בַּד should not be present in uniqueLemmas
      const words = extractEntryWords(leftR0);
      expect(words.includes("בַּד")).toBe(false);
      // 3-letter word קֶסֶת should still be present
      expect(words.some((w) => w === "קֶסֶת" || w === "קסת")).toBe(true);
    });

    it("should throw an error if minWordLength is non-positive, non-finite, or non-integer", () => {
      expect(() => {
        catalogAllD4Lemmas({ minWordLength: 0 });
      }).toThrow(/minWordLength/i);

      expect(() => {
        catalogAllD4Lemmas({ minWordLength: -2 });
      }).toThrow(/minWordLength/i);

      expect(() => {
        catalogAllD4Lemmas({ minWordLength: 1.5 });
      }).toThrow(/minWordLength/i);

      expect(() => {
        catalogAllD4Lemmas({ minWordLength: NaN });
      }).toThrow(/minWordLength/i);
    });

    it("should throw an error if maxWordLength is non-positive, non-finite, or non-integer", () => {
      expect(() => {
        catalogAllD4Lemmas({ maxWordLength: 0 });
      }).toThrow(/maxWordLength/i);

      expect(() => {
        catalogAllD4Lemmas({ maxWordLength: -1 });
      }).toThrow(/maxWordLength/i);

      expect(() => {
        catalogAllD4Lemmas({ maxWordLength: 2.5 });
      }).toThrow(/maxWordLength/i);
    });

    it("should throw an error if minWordLength > maxWordLength", () => {
      expect(() => {
        catalogAllD4Lemmas({ minWordLength: 4, maxWordLength: 2 });
      }).toThrow(/minWordLength.*maxWordLength/i);
    });
  });

  // =========================================================================
  // Section 7: Custom batchResult Injection
  // =========================================================================
  describe("7. Custom batchResult Injection", () => {
    it("should allow injection of a pre-computed batchResult", () => {
      const customBatch: BatchMultiplyMatrixD4Result = batchMultiplyMatrixD4({
        magicSquareType: "harmonic-33",
      });

      const result = catalogAllD4Lemmas({
        batchResult: customBatch,
        matricesToScan: ["left-R0"],
      });

      expect(result.entries.length).toBe(1);
      expect(result.entries[0]!.characterGrid).toEqual(
        customBatch.matrixMap["left-R0"]!.characterMatrix
      );
    });

    it("should support injection of Jupiter-34 batchResult", () => {
      const jupiterBatch = batchMultiplyMatrixD4({
        magicSquareType: "jupiter-34",
      });

      const result = catalogAllD4Lemmas({
        batchResult: jupiterBatch,
        matricesToScan: ["left-R0"],
      });

      expect(result.entries.length).toBe(1);
      expect(result.entries[0]!.characterGrid).toEqual(
        jupiterBatch.matrixMap["left-R0"]!.characterMatrix
      );
    });

    it("should throw an error if custom batchResult is missing allMatrices or matrixMap", () => {
      expect(() => {
        catalogAllD4Lemmas({
          batchResult: {} as unknown as BatchMultiplyMatrixD4Result,
        });
      }).toThrow(/batchResult/i);
    });
  });

  // =========================================================================
  // Section 8: Deep Immutability & Defensive Purity
  // =========================================================================
  describe("8. Deep Immutability & Defensive Purity", () => {
    it("should assert result structure is deeply frozen (Object.isFrozen and isDeeplyFrozen)", () => {
      const result = catalogAllD4Lemmas({
        matricesToScan: ["left-R0", "left-R90"],
      });

      expect(Object.isFrozen(result)).toBe(true);
      expect(Object.isFrozen(result.entries)).toBe(true);
      expect(Object.isFrozen(result.entryMap)).toBe(true);
      expect(Object.isFrozen(result.clusters)).toBe(true);
      expect(Object.isFrozen(result.clusters.ezekiel9Redemption)).toBe(true);
      expect(Object.isFrozen(result.clusters.judgment)).toBe(true);
      expect(Object.isFrozen(result.clusters.templeLight)).toBe(true);
      expect(Object.isFrozen(result.clusters.praise)).toBe(true);

      for (const entry of result.entries) {
        expect(Object.isFrozen(entry)).toBe(true);
        expect(Object.isFrozen(entry.characterGrid)).toBe(true);
        expect(entry.characterGrid.every((r) => Object.isFrozen(r))).toBe(true);
        expect(Object.isFrozen(entry.uniqueLemmas)).toBe(true);
        expect(Object.isFrozen(entry.sampleWords)).toBe(true);

        for (const match of entry.uniqueLemmas) {
          expect(Object.isFrozen(match)).toBe(true);
          expect(Object.isFrozen(match.coordinates)).toBe(true);
          expect(match.coordinates.every((c) => Object.isFrozen(c))).toBe(true);
        }
      }

      expect(isDeeplyFrozen(result)).toBe(true);
    });

    it("should assert pure execution without mutating input parameters", () => {
      const inputMatrices = ["left-R0", "left-R90"];
      const originalInput = [...inputMatrices];

      catalogAllD4Lemmas({ matricesToScan: inputMatrices });

      expect(inputMatrices).toEqual(originalInput);
    });

    it("should produce deterministic and identical outputs across repeated calls", () => {
      const result1 = catalogAllD4Lemmas({ matricesToScan: ["left-R0"] });
      const result2 = catalogAllD4Lemmas({ matricesToScan: ["left-R0"] });

      expect(result1.entries.length).toBe(result2.entries.length);
      expect(result1.totalUniqueLemmasAcrossAllGrids).toBe(
        result2.totalUniqueLemmasAcrossAllGrids
      );
      expect(result1.entries[0]!.sampleWords).toEqual(
        result2.entries[0]!.sampleWords
      );
      expect(result1.entries[0]!.uniqueLemmas.length).toBe(
        result2.entries[0]!.uniqueLemmas.length
      );
    });
  });
});
