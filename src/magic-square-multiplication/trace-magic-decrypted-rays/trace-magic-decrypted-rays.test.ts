import { describe, expect, it } from "bun:test";
import { traceMagicDecryptedRays } from "./trace-magic-decrypted-rays.ts";
import type {
  Matrix2D,
  MatrixCoordinate,
  DecryptedLemmaMatch,
  TraceMagicDecryptedRaysParams,
  TraceMagicDecryptedRaysResult,
  KeyPropheticWords,
} from "./trace-magic-decrypted-rays.types.ts";
import { CANONICAL_DECRYPTED_GRID_33 } from "./trace-magic-decrypted-rays.types.ts";
import {
  generateMagicSquareMatrix,
  computeDeterminant,
} from "../generate-magic-square-matrix/index.ts";
import {
  decryptMatrixByMagicSquare,
  STANDARD_HEBREW_ALPHABET_22,
} from "../decrypt-matrix-by-magic-square/index.ts";

// ============================================================================
// Mathematical Test Helpers & Symmetries (Phase 14 Master Invariants)
// ============================================================================

/**
 * Pure helper to compute row sums of a 2D matrix.
 */
function computeRowSums(matrix: Matrix2D<number>): number[] {
  return matrix.map((row) => row.reduce((acc, val) => acc + val, 0));
}

/**
 * Pure helper to compute column sums of a 2D matrix.
 */
function computeColSums(matrix: Matrix2D<number>): number[] {
  const numCols = matrix[0]?.length ?? 0;
  return Array.from({ length: numCols }, (_, colIdx) =>
    matrix.reduce((acc, row) => acc + (row[colIdx] ?? 0), 0)
  );
}

/**
 * Pure helper to extract main diagonal elements (top-left to bottom-right).
 */
function computeMainDiagonal(matrix: Matrix2D<number>): number[] {
  return matrix.map((row, idx) => row[idx]!);
}

/**
 * Pure helper to extract anti-diagonal elements (top-right to bottom-left).
 */
function computeAntiDiagonal(matrix: Matrix2D<number>): number[] {
  const n = matrix.length;
  return matrix.map((row, idx) => row[n - 1 - idx]!);
}

/**
 * Pure helper to compute grand total sum of all elements in a 2D matrix.
 */
function computeMatrixSum(matrix: Matrix2D<number>): number {
  return matrix.reduce(
    (acc, row) => acc + row.reduce((rAcc, val) => rAcc + val, 0),
    0
  );
}

/**
 * Pure helper to construct an n x n identity matrix I_n.
 */
function createIdentityMatrix(n: number): Matrix2D<number> {
  return Array.from({ length: n }, (_, r) =>
    Array.from({ length: n }, (_, c) => (r === c ? 1 : 0))
  );
}

/**
 * Pure helper to multiply two matrices over integers: C = A · B.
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
      let sum = 0;
      for (let k = 0; k < colsA; k++) {
        sum += a[r]![k]! * b[k]![c]!;
      }
      row[c] = sum;
    }
    res.push(row);
  }
  return res;
}

/**
 * Pure helper to multiply two matrices modulo m: C = (A · B) mod m.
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
      let sum = 0;
      for (let k = 0; k < colsA; k++) {
        sum += a[r]![k]! * b[k]![c]!;
      }
      const rem = ((sum % modulus) + modulus) % modulus;
      row[c] = rem === 0 ? 0 : rem;
    }
    res.push(row);
  }
  return res;
}

/**
 * Pure helper to compute greatest common divisor using Euclidean algorithm.
 */
function computeGcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const temp = y;
    y = x % y;
    x = temp;
  }
  return x;
}

/**
 * Supported dihedral group D_4 symmetries of a 4x4 matrix:
 */
type D4Symmetry = "R0" | "R90" | "R180" | "R270" | "FV" | "FH" | "T" | "FA";

/**
 * Pure helper to apply a D_4 dihedral transformation to a 4x4 matrix.
 */
function applyD4Transformation(
  matrix: Matrix2D<number>,
  symmetry: D4Symmetry
): Matrix2D<number> {
  const n = matrix.length;
  const result: number[][] = Array.from({ length: n }, () => new Array(n));

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      switch (symmetry) {
        case "R0":
          result[r]![c] = matrix[r]![c]!;
          break;
        case "R90":
          result[c]![n - 1 - r] = matrix[r]![c]!;
          break;
        case "R180":
          result[n - 1 - r]![n - 1 - c] = matrix[r]![c]!;
          break;
        case "R270":
          result[n - 1 - c]![r] = matrix[r]![c]!;
          break;
        case "FV":
          result[n - 1 - r]![c] = matrix[r]![c]!;
          break;
        case "FH":
          result[r]![n - 1 - c] = matrix[r]![c]!;
          break;
        case "T":
          result[c]![r] = matrix[r]![c]!;
          break;
        case "FA":
          result[n - 1 - c]![n - 1 - r] = matrix[r]![c]!;
          break;
      }
    }
  }

  return result;
}

/**
 * Pure helper to serialize a 2D matrix to a deterministic string hash.
 */
function serializeMatrix(matrix: Matrix2D<unknown>): string {
  return matrix.map((row) => row.join(",")).join(";");
}

/**
 * Strips Hebrew cantillation and niqqud vowel points.
 */
function stripVowels(text: string): string {
  return text.replace(/[\u0591-\u05C7]/g, "");
}

// ============================================================================
// Canonical Revelation & Magic Square Data Fixtures
// ============================================================================

/**
 * Canonical Revelation Line 2 Hebrew index matrix H:
 * Mod 22 consonant alphabet indices (Alef=0 ... Tav=21).
 */
const H: Matrix2D<number> = [
  [16,  6, 21, 13],
  [16, 12,  0,  6],
  [12,  0, 16, 12],
  [12, 19, 13, 16],
];

/**
 * Canonical Revelation Line 2 Hebrew Gematria Matrix H_gem:
 * Mispar Gadol values totaling exactly 3,916.
 */
const H_gem: Matrix2D<number> = [
  [800,   7, 400,  50],
  [800,  40,   1,   7],
  [ 40,   1,  80, 600],
  [ 40, 200,  50, 800],
];

/**
 * Canonical Harmonic-33 Magic Square S (Order 4, Solution A, M = 33):
 */
const S: Matrix2D<number> = generateMagicSquareMatrix({
  type: "harmonic-33",
}).matrix;

/**
 * Canonical Agrippa / Dürer Jupiter Magic Square J (Order 4, M = 34):
 */
const J: Matrix2D<number> = generateMagicSquareMatrix({
  type: "jupiter-34",
}).matrix;

// ============================================================================
// Test Suite: traceMagicDecryptedRays (Phase 14: Task 14.5)
// ============================================================================

describe("traceMagicDecryptedRays (Phase 14: Task 14.5)", () => {
  // =========================================================================
  // Section 1: Canonical Decrypted Grid 33 Ray Tracing Contract
  // =========================================================================
  describe("1. Canonical Decrypted Grid 33 Ray Tracing Contract", () => {
    it("should execute 3,180 geometric rays over canonical decrypted grid 33 and extract exactly 607 matches and 286 unique lemmas", () => {
      const result: TraceMagicDecryptedRaysResult = traceMagicDecryptedRays();

      // Verify grid contract
      expect(result.characterGrid).toEqual(CANONICAL_DECRYPTED_GRID_33);

      // Invariant 1: Exactly 3,180 rays traced across all 4 geometric tiers
      expect(result.totalRaysTraced).toBe(3180);

      // Invariant 2: Exactly 607 lexicon matches discovered along trajectories
      expect(result.totalMatches).toBe(607);

      // Invariant 3: Exactly 286 deduplicated root lemmas extracted
      expect(result.uniqueLemmas.length).toBe(286);
    });

    it("should yield identical ray tracing metrics when explicitly passing CANONICAL_DECRYPTED_GRID_33", () => {
      const defaultResult = traceMagicDecryptedRays();
      const explicitResult = traceMagicDecryptedRays({
        characterGrid: CANONICAL_DECRYPTED_GRID_33,
      });

      expect(explicitResult.totalRaysTraced).toBe(defaultResult.totalRaysTraced);
      expect(explicitResult.totalMatches).toBe(defaultResult.totalMatches);
      expect(explicitResult.uniqueLemmas.length).toBe(defaultResult.uniqueLemmas.length);
      expect(explicitResult.characterGrid).toEqual(defaultResult.characterGrid);
    });

    it("should satisfy the DecryptedLemmaMatch contract for every extracted unique lemma", () => {
      const result = traceMagicDecryptedRays();

      for (const item of result.uniqueLemmas) {
        expect(typeof item.lemma).toBe("string");
        expect(item.lemma.length).toBeGreaterThan(0);

        expect(typeof item.vocalization).toBe("string");

        expect(typeof item.strongNumber).toBe("string");
        expect(item.strongNumber.length).toBeGreaterThan(0);

        expect(typeof item.trajectory).toBe("string");
        expect(item.trajectory.length).toBeGreaterThan(0);

        expect(Array.isArray(item.coordinates)).toBe(true);
        expect(item.coordinates.length).toBeGreaterThanOrEqual(2);
        for (const coord of item.coordinates) {
          expect(coord.row).toBeGreaterThanOrEqual(0);
          expect(coord.row).toBeLessThanOrEqual(3);
          expect(coord.col).toBeGreaterThanOrEqual(0);
          expect(coord.col).toBeLessThanOrEqual(3);
        }

        expect(typeof item.definition).toBe("string");
        expect(item.definition.length).toBeGreaterThan(0);
      }
    });

    it("should ensure all unique lemmas have distinct unvocalized surface lemmas", () => {
      const result = traceMagicDecryptedRays();
      const lemmaSet = new Set<string>();

      for (const item of result.uniqueLemmas) {
        const clean = stripVowels(item.lemma);
        lemmaSet.add(clean);
      }

      // Assert full deduplication across the 286 unique lemmas
      expect(lemmaSet.size).toBe(286);
      expect(result.uniqueLemmas.length).toBe(286);
    });
  });

  // =========================================================================
  // Section 2: Prophetic Words Verification (Ezekiel 9 Redemption Cluster)
  // =========================================================================
  describe("2. Prophetic Words Verification (The Ezekiel 9 Redemption Cluster)", () => {
    it("should verify keyPropheticWords.qeset: קֶסֶת [H7083] along Column 1 Bottom-to-Top (BTT)", () => {
      const result = traceMagicDecryptedRays();
      const qeset = result.keyPropheticWords.qeset;

      // Lemma & Strong's
      expect(qeset.lemma).toBe("קֶסֶת");
      expect(qeset.strongNumber).toBe("H7083");

      // Trajectory vector: Column 1 Vertical Ascent BTT (↑)
      expect(qeset.trajectory).toMatch(/Col(?:umn)?\s*1/i);
      expect(qeset.trajectory).toMatch(/BTT|Bottom-to-Top|Ascent|Vertical/i);

      // Coordinates: ק at (2,1) -> ס at (1,1) -> ת at (0,1)
      expect(qeset.coordinates).toEqual([
        { row: 2, col: 1 },
        { row: 1, col: 1 },
        { row: 0, col: 1 },
      ]);

      // Letters from grid at coordinates form ק-ס-ת
      const letters = qeset.coordinates
        .map((c) => result.characterGrid[c.row]![c.col]!)
        .join("");
      expect(letters).toBe("קסת");

      // Definition references the writer's inkhorn / inkstand (Ezekiel 9:2-4)
      expect(qeset.definition.toLowerCase()).toMatch(/ink-stand|inkstand|inkhorn|cup/i);
    });

    it("should verify keyPropheticWords.bad: בַּד [H906] along Row 1 Left-to-Right (LTR)", () => {
      const result = traceMagicDecryptedRays();
      const bad = result.keyPropheticWords.bad;

      // Lemma & Strong's
      expect(bad.lemma).toBe("בַּד");
      expect(bad.strongNumber).toBe("H906");

      // Trajectory vector: Row 1 Horizontal LTR (→)
      expect(bad.trajectory).toMatch(/Row\s*1/i);
      expect(bad.trajectory).toMatch(/LTR|Left-to-Right|Horizontal/i);

      // Coordinates: ב at (1,2) -> ד at (1,3)
      expect(bad.coordinates).toEqual([
        { row: 1, col: 2 },
        { row: 1, col: 3 },
      ]);

      // Letters from grid at coordinates form ב-ד
      const letters = bad.coordinates
        .map((c) => result.characterGrid[c.row]![c.col]!)
        .join("");
      expect(letters).toBe("בד");

      // Definition references linen / linen garment (Ezekiel 9:2 man clothed in linen)
      expect(bad.definition.toLowerCase()).toMatch(/linen|flax/i);
    });

    it("should verify keyPropheticWords.padah: פָּדָה [H6299] along Column 3 Bottom-to-Top (BTT)", () => {
      const result = traceMagicDecryptedRays();
      const padah = result.keyPropheticWords.padah;

      // Lemma & Strong's
      expect(padah.lemma).toBe("פָּדָה");
      expect(padah.strongNumber).toBe("H6299");

      // Trajectory vector: Column 3 Vertical Ascent BTT (↑)
      expect(padah.trajectory).toMatch(/Col(?:umn)?\s*3/i);
      expect(padah.trajectory).toMatch(/BTT|Bottom-to-Top|Ascent|Vertical/i);

      // Coordinates: פ at (2,3) -> ד at (1,3) -> ה at (0,3)
      expect(padah.coordinates).toEqual([
        { row: 2, col: 3 },
        { row: 1, col: 3 },
        { row: 0, col: 3 },
      ]);

      // Letters from grid at coordinates form פ-ד-ה
      const letters = padah.coordinates
        .map((c) => result.characterGrid[c.row]![c.col]!)
        .join("");
      expect(letters).toBe("פדה");

      // Definition references ransom / redeem
      expect(padah.definition.toLowerCase()).toMatch(/ransom|sever|release|redeem/i);
    });

    it("should verify keyPropheticWords.attah: עַתָּה [H6258] along Row 0 Right-to-Left (RTL)", () => {
      const result = traceMagicDecryptedRays();
      const attah = result.keyPropheticWords.attah;

      // Lemma & Strong's
      expect(attah.lemma).toBe("עַתָּה");
      expect(attah.strongNumber).toBe("H6258");

      // Trajectory vector: Row 0 Horizontal RTL (←)
      expect(attah.trajectory).toMatch(/Row\s*0/i);
      expect(attah.trajectory).toMatch(/RTL|Right-to-Left|Horizontal/i);

      // Coordinates: ע at (0,2) -> ת at (0,1) -> ה at (0,0)
      expect(attah.coordinates).toEqual([
        { row: 0, col: 2 },
        { row: 0, col: 1 },
        { row: 0, col: 0 },
      ]);

      // Letters from grid at coordinates form ע-ת-ה
      const letters = attah.coordinates
        .map((c) => result.characterGrid[c.row]![c.col]!)
        .join("");
      expect(letters).toBe("עתה");

      // Definition references now / at this time
      expect(attah.definition.toLowerCase()).toMatch(/now|at this time/i);
    });

    it("should verify keyPropheticWords.daat: דַּעַת [H1847] along Inscribed Midpoint Diamond", () => {
      const result = traceMagicDecryptedRays();
      const daat = result.keyPropheticWords.daat;

      // Lemma & Strong's
      expect(daat.lemma).toBe("דַּעַת");
      expect(daat.strongNumber).toBe("H1847");

      // Trajectory vector: Midpoint Diamond
      expect(daat.trajectory).toMatch(/Diamond|Rhombus/i);

      // Coordinates: ד at (1,3) -> ע at (0,2) -> ת at (0,1)
      expect(daat.coordinates).toEqual([
        { row: 1, col: 3 },
        { row: 0, col: 2 },
        { row: 0, col: 1 },
      ]);

      // Letters from grid at coordinates form ד-ע-ת
      const letters = daat.coordinates
        .map((c) => result.characterGrid[c.row]![c.col]!)
        .join("");
      expect(letters).toBe("דעת");

      // Definition references divine knowledge
      expect(daat.definition.toLowerCase()).toMatch(/knowledge/i);
    });

    it("should verify keyPropheticWords.kafas: lemma contains כפס along Main Diagonal Ascent", () => {
      const result = traceMagicDecryptedRays();
      const kafas = result.keyPropheticWords.kafas;

      // Lemma contains root כפס (e.g. כְּפַס or כָּפַס)
      const cleanLemma = stripVowels(kafas.lemma);
      expect(cleanLemma).toBe("כפס");

      // Trajectory vector: Main Diagonal Ascent (↖)
      expect(kafas.trajectory).toMatch(/Main\s*Diag(?:onal)?/i);

      // Coordinates: כ at (3,3) -> פ at (2,2) -> ס at (1,1)
      expect(kafas.coordinates).toEqual([
        { row: 3, col: 3 },
        { row: 2, col: 2 },
        { row: 1, col: 1 },
      ]);

      // Letters from grid at coordinates form כ-פ-ס
      const letters = kafas.coordinates
        .map((c) => result.characterGrid[c.row]![c.col]!)
        .join("");
      expect(letters).toBe("כפס");

      // Definition references tie, fasten, or rafter
      expect(kafas.definition.toLowerCase()).toMatch(/tie|fasten|rafter/i);
    });
  });

  // =========================================================================
  // Section 3: Deep Immutability Contract
  // =========================================================================
  describe("3. Deep Immutability Contract", () => {
    it("should assert root result object is frozen", () => {
      const result = traceMagicDecryptedRays();
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("should assert result.uniqueLemmas array and its contents are deeply frozen", () => {
      const result = traceMagicDecryptedRays();
      expect(Object.isFrozen(result.uniqueLemmas)).toBe(true);

      for (const item of result.uniqueLemmas) {
        expect(Object.isFrozen(item)).toBe(true);
        expect(Object.isFrozen(item.coordinates)).toBe(true);
        for (const coord of item.coordinates) {
          expect(Object.isFrozen(coord)).toBe(true);
        }
      }
    });

    it("should assert result.keyPropheticWords container and all prophetic lemmas are deeply frozen", () => {
      const result = traceMagicDecryptedRays();
      expect(Object.isFrozen(result.keyPropheticWords)).toBe(true);

      const keys: (keyof KeyPropheticWords)[] = [
        "attah",
        "padah",
        "qeset",
        "bad",
        "daat",
        "kafas",
      ];

      for (const key of keys) {
        const item = result.keyPropheticWords[key];
        expect(Object.isFrozen(item)).toBe(true);
        expect(Object.isFrozen(item.coordinates)).toBe(true);
        for (const coord of item.coordinates) {
          expect(Object.isFrozen(coord)).toBe(true);
        }
      }
    });

    it("should assert characterGrid and each of its rows are frozen", () => {
      const result = traceMagicDecryptedRays();
      expect(Object.isFrozen(result.characterGrid)).toBe(true);
      expect(
        result.characterGrid.every((row) => Object.isFrozen(row))
      ).toBe(true);
    });

    it("should prevent mutation of result properties", () => {
      const result = traceMagicDecryptedRays();

      expect(() => {
        (result as unknown as Record<string, unknown>).totalMatches = 999;
      }).toThrow();

      expect(() => {
        (result.uniqueLemmas as unknown as unknown[]).push({});
      }).toThrow();

      expect(() => {
        (result.keyPropheticWords as unknown as Record<string, unknown>).qeset = {};
      }).toThrow();
    });
  });

  // =========================================================================
  // Section 4: Custom Grid Parameters & Boundary Options
  // =========================================================================
  describe("4. Custom Grid Parameters & Boundary Options", () => {
    it("should support custom 4x4 character grid and trace rays accordingly", () => {
      // Custom 4x4 matrix with known Hebrew characters
      const customGrid: Matrix2D<string> = [
        ["א", "ב", "ג", "ד"],
        ["ה", "ו", "ז", "ח"],
        ["ט", "י", "כ", "ל"],
        ["מ", "נ", "ס", "ע"],
      ];

      const result = traceMagicDecryptedRays({ characterGrid: customGrid });

      expect(result.characterGrid).toEqual(customGrid);
      expect(result.totalRaysTraced).toBe(3180);
      expect(result.totalMatches).toBeGreaterThan(0);
      expect(result.uniqueLemmas.length).toBeGreaterThan(0);
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("should filter results by minWordLength and maxWordLength", () => {
      // Length 3 only: Should exclude length-2 words like 'בד'
      const length3Result = traceMagicDecryptedRays({
        minWordLength: 3,
        maxWordLength: 3,
      });

      expect(length3Result.uniqueLemmas.length).toBeGreaterThan(0);
      for (const item of length3Result.uniqueLemmas) {
        expect(stripVowels(item.lemma).length).toBe(3);
      }

      // 'בד' (length 2) should NOT be in uniqueLemmas when minWordLength is 3
      const hasBad = length3Result.uniqueLemmas.some(
        (l) => stripVowels(l.lemma) === "בד"
      );
      expect(hasBad).toBe(false);
    });

    it("should handle empty parameters object {} by defaulting to canonical grid", () => {
      const result = traceMagicDecryptedRays({});

      expect(result.characterGrid).toEqual(CANONICAL_DECRYPTED_GRID_33);
      expect(result.totalRaysTraced).toBe(3180);
      expect(result.totalMatches).toBe(607);
      expect(result.uniqueLemmas.length).toBe(286);
    });

    it("should not mutate the input custom grid", () => {
      const customGrid: Matrix2D<string> = [
        ["א", "ב", "ג", "ד"],
        ["ה", "ו", "ז", "ח"],
        ["ט", "י", "כ", "ל"],
        ["מ", "נ", "ס", "ע"],
      ];
      const gridCopy = customGrid.map((row) => [...row]);

      traceMagicDecryptedRays({ characterGrid: customGrid });

      expect(customGrid).toEqual(gridCopy);
    });
  });

  // =========================================================================
  // Section 5: Master Testing Invariants (Phase 14 Decryption Pipeline)
  // =========================================================================
  describe("5. Master Testing Invariants (Phase 14 Decryption Pipeline)", () => {
    // -----------------------------------------------------------------------
    // Invariant 1: Mathematical Proof Assertions
    // -----------------------------------------------------------------------
    describe("5.1 Mathematical Proof Assertions", () => {
      it("should assert Jupiter M=34 is a singular projection operator with det(J) = 0", () => {
        const rowSums = computeRowSums(J);
        const colSums = computeColSums(J);
        const mainDiag = computeMainDiagonal(J).reduce((a, b) => a + b, 0);
        const antiDiag = computeAntiDiagonal(J).reduce((a, b) => a + b, 0);

        expect(rowSums).toEqual([34, 34, 34, 34]);
        expect(colSums).toEqual([34, 34, 34, 34]);
        expect(mainDiag).toBe(34);
        expect(antiDiag).toBe(34);

        const detJ = computeDeterminant(J);
        expect(detJ).toBe(0);
      });

      it("should assert Harmonic M=33 is invertible with det(S) = 10,857 = 33 * 329", () => {
        const rowSums = computeRowSums(S);
        const colSums = computeColSums(S);
        const mainDiag = computeMainDiagonal(S).reduce((a, b) => a + b, 0);
        const antiDiag = computeAntiDiagonal(S).reduce((a, b) => a + b, 0);

        expect(rowSums).toEqual([33, 33, 33, 33]);
        expect(colSums).toEqual([33, 33, 33, 33]);
        expect(mainDiag).toBe(33);
        expect(antiDiag).toBe(33);

        const detS = computeDeterminant(S);
        expect(detS).toBe(10857);
        expect(detS).toBe(33 * 329);
      });

      it("should assert Unimodular Proof: det(S) ≡ +1 mod 23 in SL_4(𝔽_23)", () => {
        const detS = computeDeterminant(S);
        const mod23Residue = ((detS % 23) + 23) % 23;
        expect(mod23Residue).toBe(1);
        expect(computeGcd(detS, 23)).toBe(1);
      });

      it("should assert Bilinear Energy Conservation: 1^T J H_gem 1 = 34 * 3916 = 133,144", () => {
        const hSum = computeMatrixSum(H_gem);
        expect(hSum).toBe(3916);

        const jh = multiplyMatrix(J, H_gem);
        const jhGrandTotal = computeMatrixSum(jh);
        expect(jhGrandTotal).toBe(133144);
        expect(jhGrandTotal).toBe(34 * 3916);

        const hj = multiplyMatrix(H_gem, J);
        const hjGrandTotal = computeMatrixSum(hj);
        expect(hjGrandTotal).toBe(133144);
        expect(hjGrandTotal).toBe(3916 * 34);

        const sh = multiplyMatrix(S, H_gem);
        const shGrandTotal = computeMatrixSum(sh);
        expect(shGrandTotal).toBe(129228);
        expect(shGrandTotal).toBe(33 * 3916);
      });

      it("should assert algebraic modular matrix multiplication laws", () => {
        const I4 = createIdentityMatrix(4);

        // Identity Key Law: (H · I) mod 22 ≡ (I · H) mod 22 ≡ H mod 22
        const idLeft = multiplyMatrixMod(I4, H, 22);
        const idRight = multiplyMatrixMod(H, I4, 22);
        const hMod22 = H.map((row) => row.map((v) => v % 22));

        expect(idLeft).toEqual(hMod22);
        expect(idRight).toEqual(hMod22);

        // Associativity Law over Z_22: ((S · S) · H) mod 22 ≡ (S · (S · H)) mod 22
        const sSquared = multiplyMatrixMod(S, S, 22);
        const leftGrouped = multiplyMatrixMod(sSquared, H, 22);
        const sH = multiplyMatrixMod(S, H, 22);
        const rightGrouped = multiplyMatrixMod(S, sH, 22);

        expect(leftGrouped).toEqual(rightGrouped);

        // Non-commutativity: (S · H) mod 22 !== (H · S) mod 22
        const sHMod22 = multiplyMatrixMod(S, H, 22);
        const hSMod22 = multiplyMatrixMod(H, S, 22);
        expect(sHMod22).not.toEqual(hSMod22);
      });
    });

    // -----------------------------------------------------------------------
    // Invariant 2: Decrypted Grid Assertions (S · H mod 22)
    // -----------------------------------------------------------------------
    describe("5.2 Decrypted Grid Assertions (S · H mod 22)", () => {
      it("should assert exact numerical index matrix", () => {
        const decrypted = decryptMatrixByMagicSquare({
          messageMatrix: H,
          magicSquare: S,
          modulus: 22,
        });

        expect(decrypted.indexMatrix).toEqual([
          [ 4, 21, 15,  4],
          [16, 14,  1,  3],
          [18, 18, 16, 16],
          [ 6,  2, 12, 10],
        ]);
      });

      it("should assert exact character matrix matching CANONICAL_DECRYPTED_GRID_33", () => {
        const decrypted = decryptMatrixByMagicSquare({
          messageMatrix: H,
          magicSquare: S,
          modulus: 22,
        });

        expect(decrypted.characterMatrix).toEqual([
          ["ה", "ת", "ע", "ה"],
          ["פ", "ס", "ב", "ד"],
          ["ק", "ק", "פ", "פ"],
          ["ז", "ג", "מ", "כ"],
        ]);

        expect(decrypted.characterMatrix).toEqual(CANONICAL_DECRYPTED_GRID_33);
      });
    });

    // -----------------------------------------------------------------------
    // Invariant 3: Cardan Stencil Assertions (Task 14.6: The Emet Pinwheel)
    // -----------------------------------------------------------------------
    describe("5.3 Cardan Stencil Assertions (Task 14.6: The Emet Pinwheel)", () => {
      it("should assert 0° extracts אֱמֶת (33), 90° extracts אִמָּא (21), 180° extracts רָפָא (18), 270° extracts אַפָּא (30)", () => {
        // Rotations across the Jupiter square J:
        // 0°:   [(2,1), (0,2), (1,1)] -> [11, 15, 7] -> 33
        // 90°:  [(1,0), (2,0), (1,1)] -> [ 9,  5, 7] -> 21
        // 180°: [(1,2), (3,1), (2,2)] -> [ 6,  2, 10] -> 18
        // 270°: [(2,3), (1,3), (2,2)] -> [ 8, 12, 10] -> 30
        const yield0 = J[2]![1]! + J[0]![2]! + J[1]![1]!;
        const yield90 = J[1]![0]! + J[2]![0]! + J[1]![1]!;
        const yield180 = J[1]![2]! + J[3]![1]! + J[2]![2]!;
        const yield270 = J[2]![3]! + J[1]![3]! + J[2]![2]!;

        expect(yield0).toBe(33);   // אֱמֶת (Emet, Truth)
        expect(yield90).toBe(21);  // אִמָּא (Imma, Mother / Origin)
        expect(yield180).toBe(18); // רָפָא (Rafa, He Heals)
        expect(yield270).toBe(30); // אַפָּא (Appa, Father / Countenance)

        // Total energy of all 4 rotations: 33 + 21 + 18 + 30 = 102 = 3 * 34
        const totalEnergy = yield0 + yield90 + yield180 + yield270;
        expect(totalEnergy).toBe(102);
        expect(totalEnergy).toBe(3 * 34);
      });

      it("should assert outer apex cells sum to 15 + 8 + 2 + 9 = 34", () => {
        // Apex coordinates: (0,2), (2,3), (3,1), (1,0)
        const apex0 = J[0]![2]!;  // 15
        const apex90 = J[2]![3]!; // 8
        const apex180 = J[3]![1]!; // 2
        const apex270 = J[1]![0]!; // 9

        expect([apex0, apex90, apex180, apex270]).toEqual([15, 8, 2, 9]);
        expect(apex0 + apex90 + apex180 + apex270).toBe(34);
      });
    });

    // -----------------------------------------------------------------------
    // Invariant 4: Emet Modular Checksum Assertions (Task 14.7)
    // -----------------------------------------------------------------------
    describe("5.4 Emet Modular Checksum Assertions (Task 14.7)", () => {
      const emetGematria = 441; // א(1) + מ(40) + ת(400) = 441 = 21^2

      it("should assert 441 ≡ 1 mod 22 (multiplicative identity)", () => {
        expect(emetGematria % 22).toBe(1);
      });

      it("should assert 441 ≡ 33 mod 34 (Jupiter sub-harmonic constant)", () => {
        expect(emetGematria % 34).toBe(33);
      });

      it("should assert 441 ≡ 34 mod 37 (Genesis prime constant)", () => {
        expect(emetGematria % 37).toBe(34);
      });

      it("should assert circular harmonic chain: 441 mod 37 = 34 -> 441 mod 34 = 33 -> 441 mod 22 = 1", () => {
        const step1 = emetGematria % 37;
        const step2 = emetGematria % step1;
        const step3 = emetGematria % 22;

        expect(step1).toBe(34);
        expect(step2).toBe(33);
        expect(step3).toBe(1);
      });
    });

    // -----------------------------------------------------------------------
    // Invariant 5: D_4 Symmetries & Batch Multiplication (Tasks 14.8–14.10)
    // -----------------------------------------------------------------------
    describe("5.5 D_4 Symmetries & Batch Multiplication Assertions (Tasks 14.8–14.10)", () => {
      const symmetries: D4Symmetry[] = [
        "R0", "R90", "R180", "R270", "FV", "FH", "T", "FA"
      ];

      it("should assert all 8 D_4 layouts preserve magic constant M", () => {
        for (const sym of symmetries) {
          const sTrans = applyD4Transformation(S, sym);
          const jTrans = applyD4Transformation(J, sym);

          expect(computeRowSums(sTrans)).toEqual([33, 33, 33, 33]);
          expect(computeColSums(sTrans)).toEqual([33, 33, 33, 33]);
          expect(computeMainDiagonal(sTrans).reduce((a, b) => a + b, 0)).toBe(33);
          expect(computeAntiDiagonal(sTrans).reduce((a, b) => a + b, 0)).toBe(33);

          expect(computeRowSums(jTrans)).toEqual([34, 34, 34, 34]);
          expect(computeColSums(jTrans)).toEqual([34, 34, 34, 34]);
          expect(computeMainDiagonal(jTrans).reduce((a, b) => a + b, 0)).toBe(34);
          expect(computeAntiDiagonal(jTrans).reduce((a, b) => a + b, 0)).toBe(34);
        }
      });

      it("should assert all 16 left and right multiplied matrices are mutually distinct", () => {
        const hashes = new Set<string>();

        // 8 left multiplications
        for (const sym of symmetries) {
          const sTrans = applyD4Transformation(S, sym);
          const res = decryptMatrixByMagicSquare({
            messageMatrix: H,
            magicSquare: sTrans,
            modulus: 22,
            direction: "left",
          });
          hashes.add(`L-${serializeMatrix(res.indexMatrix)}`);
        }

        // 8 right multiplications
        for (const sym of symmetries) {
          const sTrans = applyD4Transformation(S, sym);
          const res = decryptMatrixByMagicSquare({
            messageMatrix: H,
            magicSquare: sTrans,
            modulus: 22,
            direction: "right",
          });
          hashes.add(`R-${serializeMatrix(res.indexMatrix)}`);
        }

        expect(hashes.size).toBe(16);
      });
    });

    // -----------------------------------------------------------------------
    // Invariant 6: Golem Cryptograph Assertions (Task 14.11)
    // -----------------------------------------------------------------------
    describe("5.6 Golem Cryptograph Assertions (Task 14.11: The Alef Deactivation Key)", () => {
      it("should assert active gematria is 4,144 and deactivated gematria is 4,143", () => {
        const activeGematria = 4144;
        const deactivatedGematria = 4143;
        const delta = activeGematria - deactivatedGematria;

        expect(delta).toBe(1); // Exactly Alef (א = 1) removed
        expect(activeGematria).toBe(16 * 7 * 37);
        expect(4181 - activeGematria).toBe(37); // F_19 - active = 37
      });

      it("should assert Jupiter sum drops from 33 (Emet) to 22 (Met), confirming 22-letter boundary", () => {
        // Emet nodes on J: (2,1)=11, (0,2)=15, (1,1)=7
        const activeSum = J[2]![1]! + J[0]![2]! + J[1]![1]!; // 11 + 15 + 7 = 33
        expect(activeSum).toBe(33);

        // Deactivated Met (removing (2,1) Alef): (0,2)=15 + (1,1)=7 = 22
        const deactivatedSum = J[0]![2]! + J[1]![1]!;
        expect(deactivatedSum).toBe(22);

        expect(activeSum - deactivatedSum).toBe(11);
        expect(activeSum - deactivatedSum).toBe(J[2]![1]!);
        expect(deactivatedSum).toBe(STANDARD_HEBREW_ALPHABET_22.length);
      });

      it("should assert spatial bypass: deactivated path routes directly from Keystone (0,2) to Sanctuary (1,1) via Δ(+1,-1), skipping (2,1)", () => {
        const keystone = { row: 0, col: 2 }; // Tav
        const sanctuary = { row: 1, col: 1 }; // Mem
        const alef = { row: 2, col: 1 }; // Alef

        const dRow = sanctuary.row - keystone.row;
        const dCol = sanctuary.col - keystone.col;

        expect(dRow).toBe(1);  // +1
        expect(dCol).toBe(-1); // -1

        expect(keystone.row + dRow).toBe(sanctuary.row);
        expect(keystone.col + dCol).toBe(sanctuary.col);
        expect(sanctuary.row).not.toBe(alef.row);
      });

      it("should assert liturgical crown shifts from 620 (Keter) to 619 (irreducible prime)", () => {
        const appa = 82;   // אַפָּא
        const vAmen = 97;  // וְאָמֵן
        const emet = 441;  // אֱמֶת
        const met = 440;   // מֵת

        const activeCrown = appa + emet + vAmen;
        expect(activeCrown).toBe(620); // כֶּתֶר (Keter)

        const deactivatedCrown = appa + met + vAmen;
        expect(deactivatedCrown).toBe(619); // Irreducible prime

        expect(activeCrown - deactivatedCrown).toBe(1);
      });
    });
  });

  // =========================================================================
  // Section 6: Defensive Validation & Error Handling
  // =========================================================================
  describe("6. Defensive Validation & Error Handling", () => {
    it("should throw error if characterGrid is empty", () => {
      expect(() => {
        traceMagicDecryptedRays({ characterGrid: [] });
      }).toThrow();

      expect(() => {
        traceMagicDecryptedRays({ characterGrid: [[]] });
      }).toThrow();
    });

    it("should throw error if characterGrid is ragged", () => {
      const ragged: Matrix2D<string> = [
        ["ה", "ת", "ע", "ה"],
        ["פ", "ס"],
        ["ק", "ק", "פ", "פ"],
        ["ז", "ג", "מ", "כ"],
      ];

      expect(() => {
        traceMagicDecryptedRays({ characterGrid: ragged });
      }).toThrow();
    });

    it("should throw error if minWordLength is non-positive (<= 0)", () => {
      expect(() => {
        traceMagicDecryptedRays({ minWordLength: 0 });
      }).toThrow();

      expect(() => {
        traceMagicDecryptedRays({ minWordLength: -1 });
      }).toThrow();
    });

    it("should throw error if maxWordLength is non-positive (<= 0)", () => {
      expect(() => {
        traceMagicDecryptedRays({ maxWordLength: 0 });
      }).toThrow();

      expect(() => {
        traceMagicDecryptedRays({ maxWordLength: -2 });
      }).toThrow();
    });

    it("should throw error if minWordLength is greater than maxWordLength", () => {
      expect(() => {
        traceMagicDecryptedRays({ minWordLength: 5, maxWordLength: 3 });
      }).toThrow();
    });
  });
});
