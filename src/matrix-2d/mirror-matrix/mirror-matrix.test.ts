import { describe, it, expect } from "bun:test";
import { mirrorMatrix } from "./mirror-matrix.ts";
import type {
  MirrorMatrixAxis,
  MirrorMatrixParams,
  MirrorMatrixResult,
} from "./mirror-matrix.types.ts";
import { permutationExchange } from "../../matrix-engine/permutation-exchange/index.ts";

describe("mirrorMatrix component (Universal Linguistic Matrix Model)", () => {
  /**
   * Canonical Greek Plaintext Matrix G (Revelation 22:21 Line 2):
   * Row 0: [ "Μ", "Ε", "Τ", "Α" ]
   * Row 1: [ "Τ", "Ω", "Ν", "Α" ]
   * Row 2: [ "Γ", "Ι", "Ω", "Ν" ]
   * Row 3: [ "Α", "Μ", "Η", "Ν" ]
   */
  const GREEK_LINE2_MATRIX: string[][] = [
    ["Μ", "Ε", "Τ", "Α"],
    ["Τ", "Ω", "Ν", "Α"],
    ["Γ", "Ι", "Ω", "Ν"],
    ["Α", "Μ", "Η", "Ν"],
  ];

  /**
   * Greek Alpha-Omega Atbash Matrix A (Reciprocal uncials of Line 2):
   * Row 0: [ "Ν", "Υ", "Ζ", "Ω" ]
   * Row 1: [ "Ζ", "Α", "Μ", "Ω" ]
   * Row 2: [ "Χ", "Π", "Α", "Μ" ]
   * Row 3: [ "Ω", "Ν", "Σ", "Μ" ]
   */
  const GREEK_ATBASH_MATRIX: string[][] = [
    ["Ν", "Υ", "Ζ", "Ω"],
    ["Ζ", "Α", "Μ", "Ω"],
    ["Χ", "Π", "Α", "Μ"],
    ["Ω", "Ν", "Σ", "Μ"],
  ];

  /**
   * Mirrored Greek Atbash Matrix (Horizontal Column Reversal for Semitic RTL alignment):
   * Row 0: [ "Ω", "Ζ", "Υ", "Ν" ]  -> Isopsephy: [ 800,   7, 400,  50 ]
   * Row 1: [ "Ω", "Μ", "Α", "Ζ" ]  -> Isopsephy: [ 800,  40,   1,   7 ]
   * Row 2: [ "Μ", "Α", "Π", "Χ" ]  -> Isopsephy: [  40,   1,  80, 600 ]
   * Row 3: [ "Μ", "Σ", "Ν", "Ω" ]  -> Isopsephy: [  40, 200,  50, 800 ]
   */
  const MIRRORED_GREEK_ATBASH_MATRIX: string[][] = [
    ["Ω", "Ζ", "Υ", "Ν"],
    ["Ω", "Μ", "Α", "Ζ"],
    ["Μ", "Α", "Π", "Χ"],
    ["Μ", "Σ", "Ν", "Ω"],
  ];

  /**
   * Canonical Hebrew Keystone Matrix H (Mispar Gadol characters):
   * Row 0: [ "ף", "ז", "ת", "נ" ]  (800, 7, 400, 50)
   * Row 1: [ "ף", "מ", "א", "ז" ]  (800, 40, 1, 7)
   * Row 2: [ "מ", "א", "פ", "ם" ]  (40, 1, 80, 600)
   * Row 3: [ "מ", "ר", "נ", "ף" ]  (40, 200, 50, 800)
   */
  const HEBREW_KEYSTONE_MATRIX: string[][] = [
    ["ף", "ז", "ת", "נ"],
    ["ף", "מ", "א", "ז"],
    ["מ", "א", "פ", "ם"],
    ["מ", "ר", "נ", "ף"],
  ];

  /**
   * Numerical representation of Greek Atbash Matrix A:
   */
  const GREEK_ATBASH_NUMERICAL: number[][] = [
    [50, 400, 7, 800],
    [7, 1, 40, 800],
    [600, 80, 1, 40],
    [800, 50, 200, 40],
  ];

  /**
   * Numerical representation of Hebrew Keystone Matrix H:
   * Formed directly via horizontal reflection: H = A · J_4.
   */
  const HEBREW_KEYSTONE_NUMERICAL: number[][] = [
    [800, 7, 400, 50],
    [800, 40, 1, 7],
    [40, 1, 80, 600],
    [40, 200, 50, 800],
  ];

  // ============================================================================
  // 1. DUAL CALL SIGNATURES & POLYMORPHISM
  // ============================================================================
  describe("Dual Call Signatures & Polymorphism", () => {
    it("supports direct signature mirrorMatrix(matrix) defaulting axis to 'horizontal'", () => {
      const result = mirrorMatrix(GREEK_ATBASH_MATRIX);
      expect(result).toEqual(MIRRORED_GREEK_ATBASH_MATRIX);
    });

    it("supports direct signature mirrorMatrix(matrix, axis) for all valid axes", () => {
      expect(mirrorMatrix(GREEK_ATBASH_MATRIX, "horizontal")).toEqual(MIRRORED_GREEK_ATBASH_MATRIX);
      expect(mirrorMatrix(GREEK_ATBASH_MATRIX, "vertical")).toEqual([
        ["Ω", "Ν", "Σ", "Μ"],
        ["Χ", "Π", "Α", "Μ"],
        ["Ζ", "Α", "Μ", "Ω"],
        ["Ν", "Υ", "Ζ", "Ω"],
      ]);
      expect(mirrorMatrix(GREEK_ATBASH_MATRIX, "both")).toEqual([
        ["Μ", "Σ", "Ν", "Ω"],
        ["Μ", "Α", "Π", "Χ"],
        ["Ω", "Μ", "Α", "Ζ"],
        ["Ω", "Ζ", "Υ", "Ν"],
      ]);
      expect(mirrorMatrix(GREEK_ATBASH_MATRIX, "none")).toEqual(GREEK_ATBASH_MATRIX);
    });

    it("supports parameter object signature mirrorMatrix({ matrix }) defaulting axis to 'horizontal'", () => {
      const result = mirrorMatrix({ matrix: GREEK_ATBASH_MATRIX });
      expect(result).toEqual(MIRRORED_GREEK_ATBASH_MATRIX);
    });

    it("supports parameter object signature mirrorMatrix({ matrix, axis }) for all valid axes", () => {
      const paramsH: MirrorMatrixParams<string> = { matrix: GREEK_ATBASH_MATRIX, axis: "horizontal" };
      const paramsV: MirrorMatrixParams<string> = { matrix: GREEK_ATBASH_MATRIX, axis: "vertical" };
      const paramsB: MirrorMatrixParams<string> = { matrix: GREEK_ATBASH_MATRIX, axis: "both" };
      const paramsN: MirrorMatrixParams<string> = { matrix: GREEK_ATBASH_MATRIX, axis: "none" };

      expect(mirrorMatrix(paramsH)).toEqual(MIRRORED_GREEK_ATBASH_MATRIX);
      expect(mirrorMatrix(paramsV)).toEqual([
        ["Ω", "Ν", "Σ", "Μ"],
        ["Χ", "Π", "Α", "Μ"],
        ["Ζ", "Α", "Μ", "Ω"],
        ["Ν", "Υ", "Ζ", "Ω"],
      ]);
      expect(mirrorMatrix(paramsB)).toEqual([
        ["Μ", "Σ", "Ν", "Ω"],
        ["Μ", "Α", "Π", "Χ"],
        ["Ω", "Μ", "Α", "Ζ"],
        ["Ω", "Ζ", "Υ", "Ν"],
      ]);
      expect(mirrorMatrix(paramsN)).toEqual(GREEK_ATBASH_MATRIX);
    });

    it("produces identical results between direct and parameter object call conventions", () => {
      const axes: MirrorMatrixAxis[] = ["horizontal", "vertical", "both", "none"];
      for (const axis of axes) {
        const direct = mirrorMatrix(GREEK_LINE2_MATRIX, axis);
        const obj = mirrorMatrix({ matrix: GREEK_LINE2_MATRIX, axis });
        expect(direct).toEqual(obj);
      }
    });
  });

  // ============================================================================
  // 2. HORIZONTAL REFLECTION (LTR -> RTL SEMITIC ALIGNMENT via M · J_n)
  // ============================================================================
  describe("Horizontal Reflection (LTR -> RTL Semitic Alignment via M · J_n)", () => {
    it("reverses columns left-to-right for 1x1 scalar matrix", () => {
      expect(mirrorMatrix([["A"]], "horizontal")).toEqual([["A"]]);
      expect(mirrorMatrix([[42]], "horizontal")).toEqual([[42]]);
    });

    it("reverses columns left-to-right for 2x2 matrix", () => {
      const m = [
        [1, 2],
        [3, 4],
      ];
      expect(mirrorMatrix(m, "horizontal")).toEqual([
        [2, 1],
        [4, 3],
      ]);
    });

    it("reverses columns left-to-right for 3x3 matrix", () => {
      const m = [
        ["a", "b", "c"],
        ["d", "e", "f"],
        ["g", "h", "i"],
      ];
      expect(mirrorMatrix(m, "horizontal")).toEqual([
        ["c", "b", "a"],
        ["f", "e", "d"],
        ["i", "h", "g"],
      ]);
    });

    it("reverses columns left-to-right for 4x4 matrix", () => {
      const result = mirrorMatrix(GREEK_LINE2_MATRIX, "horizontal");
      expect(result).toEqual([
        ["Α", "Τ", "Ε", "Μ"],
        ["Α", "Ν", "Ω", "Τ"],
        ["Ν", "Ω", "Ι", "Γ"],
        ["Ν", "Η", "Μ", "Α"],
      ]);
    });

    it("reverses columns left-to-right for non-square rectangular matrices (2x3 and 3x2)", () => {
      const rect2x3 = [
        [1, 2, 3],
        [4, 5, 6],
      ];
      expect(mirrorMatrix(rect2x3, "horizontal")).toEqual([
        [3, 2, 1],
        [6, 5, 4],
      ]);

      const rect3x2 = [
        ["A", "B"],
        ["C", "D"],
        ["E", "F"],
      ];
      expect(mirrorMatrix(rect3x2, "horizontal")).toEqual([
        ["B", "A"],
        ["D", "C"],
        ["F", "E"],
      ]);
    });

    it("satisfies the involution invariant: horizontal reflection twice yields original matrix (M · J · J = M)", () => {
      const once = mirrorMatrix(GREEK_LINE2_MATRIX, "horizontal");
      const twice = mirrorMatrix(once, "horizontal");
      expect(twice).toEqual(GREEK_LINE2_MATRIX);

      const numOnce = mirrorMatrix(GREEK_ATBASH_NUMERICAL, "horizontal");
      const numTwice = mirrorMatrix(numOnce, "horizontal");
      expect(numTwice).toEqual(GREEK_ATBASH_NUMERICAL);
    });
  });

  // ============================================================================
  // 3. VERTICAL REFLECTION (TOP -> BOTTOM via J_m · M)
  // ============================================================================
  describe("Vertical Reflection (Top -> Bottom via J_m · M)", () => {
    it("reverses rows top-to-bottom for 1x1 scalar matrix", () => {
      expect(mirrorMatrix([["A"]], "vertical")).toEqual([["A"]]);
      expect(mirrorMatrix([[99]], "vertical")).toEqual([[99]]);
    });

    it("reverses rows top-to-bottom for 2x2 matrix", () => {
      const m = [
        [1, 2],
        [3, 4],
      ];
      expect(mirrorMatrix(m, "vertical")).toEqual([
        [3, 4],
        [1, 2],
      ]);
    });

    it("reverses rows top-to-bottom for 3x3 matrix", () => {
      const m = [
        ["a", "b", "c"],
        ["d", "e", "f"],
        ["g", "h", "i"],
      ];
      expect(mirrorMatrix(m, "vertical")).toEqual([
        ["g", "h", "i"],
        ["d", "e", "f"],
        ["a", "b", "c"],
      ]);
    });

    it("reverses rows top-to-bottom for 4x4 matrix", () => {
      const result = mirrorMatrix(GREEK_LINE2_MATRIX, "vertical");
      expect(result).toEqual([
        ["Α", "Μ", "Η", "Ν"],
        ["Γ", "Ι", "Ω", "Ν"],
        ["Τ", "Ω", "Ν", "Α"],
        ["Μ", "Ε", "Τ", "Α"],
      ]);
    });

    it("reverses rows top-to-bottom for non-square rectangular matrices (2x3 and 3x2)", () => {
      const rect2x3 = [
        [1, 2, 3],
        [4, 5, 6],
      ];
      expect(mirrorMatrix(rect2x3, "vertical")).toEqual([
        [4, 5, 6],
        [1, 2, 3],
      ]);

      const rect3x2 = [
        ["A", "B"],
        ["C", "D"],
        ["E", "F"],
      ];
      expect(mirrorMatrix(rect3x2, "vertical")).toEqual([
        ["E", "F"],
        ["C", "D"],
        ["A", "B"],
      ]);
    });

    it("satisfies the involution invariant: vertical flip twice yields original matrix (J · J · M = M)", () => {
      const once = mirrorMatrix(GREEK_LINE2_MATRIX, "vertical");
      const twice = mirrorMatrix(once, "vertical");
      expect(twice).toEqual(GREEK_LINE2_MATRIX);

      const numOnce = mirrorMatrix(HEBREW_KEYSTONE_NUMERICAL, "vertical");
      const numTwice = mirrorMatrix(numOnce, "vertical");
      expect(numTwice).toEqual(HEBREW_KEYSTONE_NUMERICAL);
    });
  });

  // ============================================================================
  // 4. BOTH REFLECTIONS (180° CENTROSYMMETRIC ROTATION via J_m · M · J_n)
  // ============================================================================
  describe("Both Reflections (180° Centrosymmetric Rotation via J_m · M · J_n)", () => {
    it("rotates 1x1 scalar matrix by 180° unchanged", () => {
      expect(mirrorMatrix([["A"]], "both")).toEqual([["A"]]);
      expect(mirrorMatrix([[7]], "both")).toEqual([[7]]);
    });

    it("rotates 2x2 matrix by 180°", () => {
      const m = [
        [1, 2],
        [3, 4],
      ];
      expect(mirrorMatrix(m, "both")).toEqual([
        [4, 3],
        [2, 1],
      ]);
    });

    it("rotates 3x3 matrix by 180° preserving centroid at (1, 1)", () => {
      const m = [
        ["a", "b", "c"],
        ["d", "CENTROID", "f"],
        ["g", "h", "i"],
      ];
      const rotated = mirrorMatrix(m, "both");
      expect(rotated).toEqual([
        ["i", "h", "g"],
        ["f", "CENTROID", "d"],
        ["c", "b", "a"],
      ]);
      expect(rotated[1]![1]).toBe("CENTROID");
    });

    it("rotates 4x4 matrix by 180°", () => {
      const result = mirrorMatrix(GREEK_LINE2_MATRIX, "both");
      expect(result).toEqual([
        ["Ν", "Η", "Μ", "Α"],
        ["Ν", "Ω", "Ι", "Γ"],
        ["Α", "Ν", "Ω", "Τ"],
        ["Α", "Τ", "Ε", "Μ"],
      ]);
    });

    it("satisfies commutativity: horizontal followed by vertical equals both", () => {
      const hThenV = mirrorMatrix(mirrorMatrix(GREEK_LINE2_MATRIX, "horizontal"), "vertical");
      const vThenH = mirrorMatrix(mirrorMatrix(GREEK_LINE2_MATRIX, "vertical"), "horizontal");
      const both = mirrorMatrix(GREEK_LINE2_MATRIX, "both");

      expect(hThenV).toEqual(both);
      expect(vThenH).toEqual(both);
    });

    it("satisfies the involution invariant: 180° rotation twice is 360° identity", () => {
      const once = mirrorMatrix(GREEK_LINE2_MATRIX, "both");
      const twice = mirrorMatrix(once, "both");
      expect(twice).toEqual(GREEK_LINE2_MATRIX);

      const numOnce = mirrorMatrix(HEBREW_KEYSTONE_NUMERICAL, "both");
      const numTwice = mirrorMatrix(numOnce, "both");
      expect(numTwice).toEqual(HEBREW_KEYSTONE_NUMERICAL);
    });
  });

  // ============================================================================
  // 5. NONE (IDENTITY OPERATOR)
  // ============================================================================
  describe("None (Identity Operator)", () => {
    it("returns an isometric identical matrix copy unchanged", () => {
      const result = mirrorMatrix(GREEK_LINE2_MATRIX, "none");
      expect(result).toEqual(GREEK_LINE2_MATRIX);
    });

    it("returns a fresh array instance rather than original reference", () => {
      const input = [
        [1, 2],
        [3, 4],
      ];
      const result = mirrorMatrix(input, "none");
      expect(result).toEqual(input);
      expect(result).not.toBe(input);
      expect(result[0]).not.toBe(input[0]);
      expect(result[1]).not.toBe(input[1]);
    });
  });

  // ============================================================================
  // 6. CANONICAL LINE 2 GREEK / HEBREW KEYSTONE MATRIX REFLECTION
  // ============================================================================
  describe("Canonical Line 2 Greek / Hebrew Keystone Matrix Reflection", () => {
    it("maps Greek Atbash Matrix A to Hebrew Keystone H numerically via horizontal reflection", () => {
      const mirroredAtbashNum = mirrorMatrix(GREEK_ATBASH_NUMERICAL, "horizontal");
      expect(mirroredAtbashNum).toEqual(HEBREW_KEYSTONE_NUMERICAL);
    });

    it("maps Hebrew Keystone H to Greek Atbash A numerically via horizontal reflection", () => {
      const mirroredKeystoneNum = mirrorMatrix(HEBREW_KEYSTONE_NUMERICAL, "horizontal");
      expect(mirroredKeystoneNum).toEqual(GREEK_ATBASH_NUMERICAL);
    });

    it("maps Hebrew Keystone H characters to horizontal reversed alignment", () => {
      const mirroredKeystoneChars = mirrorMatrix(HEBREW_KEYSTONE_MATRIX, "horizontal");
      expect(mirroredKeystoneChars).toEqual([
        ["נ", "ת", "ז", "ף"],
        ["ז", "א", "מ", "ף"],
        ["ם", "פ", "א", "מ"],
        ["ף", "נ", "ר", "מ"],
      ]);
    });

    it("conserves Grand Total Bilinear Form sum 3916 across all reflection axes", () => {
      const axes: MirrorMatrixAxis[] = ["horizontal", "vertical", "both", "none"];
      const sumMatrix = (m: number[][]): number =>
        m.reduce((acc, row) => acc + row.reduce((rSum, val) => rSum + val, 0), 0);

      const baseSum = sumMatrix(HEBREW_KEYSTONE_NUMERICAL as number[][]);
      expect(baseSum).toBe(3916);

      for (const axis of axes) {
        const mirrored = mirrorMatrix(HEBREW_KEYSTONE_NUMERICAL, axis);
        expect(sumMatrix(mirrored)).toBe(3916);
      }
    });

    it("conserves Corner Sum invariant 1690 across all reflection axes", () => {
      const axes: MirrorMatrixAxis[] = ["horizontal", "vertical", "both", "none"];
      const cornerSum = (m: number[][]): number =>
        m[0]![0]! + m[0]![3]! + m[3]![0]! + m[3]![3]!;

      expect(cornerSum(HEBREW_KEYSTONE_NUMERICAL as number[][])).toBe(1690);

      for (const axis of axes) {
        const mirrored = mirrorMatrix(HEBREW_KEYSTONE_NUMERICAL, axis);
        expect(cornerSum(mirrored)).toBe(1690);
      }
    });

    it("preserves anti-diagonal trace invariant 92 under permutation exchange", () => {
      // Main diagonal of Greek Atbash Matrix A:
      // (0,0)=50 (Ν), (1,1)=1 (Α), (2,2)=1 (Α), (3,3)=40 (Μ) -> 50 + 1 + 1 + 40 = 92
      const diagA =
        GREEK_ATBASH_NUMERICAL[0]![0]! +
        GREEK_ATBASH_NUMERICAL[1]![1]! +
        GREEK_ATBASH_NUMERICAL[2]![2]! +
        GREEK_ATBASH_NUMERICAL[3]![3]!;
      expect(diagA).toBe(92);

      // Anti-diagonal of Hebrew Keystone Matrix H:
      // (0,3)=50 (נ), (1,2)=1 (א), (2,1)=1 (א), (3,0)=40 (מ) -> 50 + 1 + 1 + 40 = 92
      const antiDiagH =
        HEBREW_KEYSTONE_NUMERICAL[0]![3]! +
        HEBREW_KEYSTONE_NUMERICAL[1]![2]! +
        HEBREW_KEYSTONE_NUMERICAL[2]![1]! +
        HEBREW_KEYSTONE_NUMERICAL[3]![0]!;
      expect(antiDiagH).toBe(92);
      expect(diagA).toBe(antiDiagH);
    });
  });

  // ============================================================================
  // 7. LINEAR ALGEBRA & MATRIX ENGINE DELEGATION EQUIVALENCE
  // ============================================================================
  describe("Linear Algebra & Matrix Engine Delegation Equivalence", () => {
    it("strictly matches permutationExchange result for numeric matrices along all axes", () => {
      const axes: ("horizontal" | "vertical" | "both")[] = [
        "horizontal",
        "vertical",
        "both",
      ];

      for (const axis of axes) {
        const fromMirror = mirrorMatrix(HEBREW_KEYSTONE_NUMERICAL, axis);
        const fromEngine = permutationExchange({
          matrix: HEBREW_KEYSTONE_NUMERICAL,
          axis,
        });
        expect(fromMirror).toEqual(fromEngine as number[][]);
      }
    });

    it("strictly matches permutationExchange for non-square rectangular numeric matrix", () => {
      const rect = [
        [10, 20, 30],
        [40, 50, 60],
      ];

      expect(mirrorMatrix(rect, "horizontal")).toEqual(
        permutationExchange({ matrix: rect, axis: "horizontal" }) as number[][]
      );
      expect(mirrorMatrix(rect, "vertical")).toEqual(
        permutationExchange({ matrix: rect, axis: "vertical" }) as number[][]
      );
      expect(mirrorMatrix(rect, "both")).toEqual(
        permutationExchange({ matrix: rect, axis: "both" }) as number[][]
      );
    });
  });

  // ============================================================================
  // 8. BOUNDARY CONDITIONS, EMPTY MATRICES & ERROR HANDLING
  // ============================================================================
  describe("Boundary Conditions, Empty Matrices & Error Handling", () => {
    it("handles empty matrix [] returning []", () => {
      expect(mirrorMatrix([])).toEqual([]);
      expect(mirrorMatrix([], "horizontal")).toEqual([]);
      expect(mirrorMatrix([], "vertical")).toEqual([]);
      expect(mirrorMatrix([], "both")).toEqual([]);
      expect(mirrorMatrix([], "none")).toEqual([]);
      expect(mirrorMatrix({ matrix: [] })).toEqual([]);
    });

    it("handles single row matrix", () => {
      const row = [["A", "B", "C", "D"]];
      expect(mirrorMatrix(row, "horizontal")).toEqual([["D", "C", "B", "A"]]);
      expect(mirrorMatrix(row, "vertical")).toEqual([["A", "B", "C", "D"]]);
      expect(mirrorMatrix(row, "both")).toEqual([["D", "C", "B", "A"]]);
      expect(mirrorMatrix(row, "none")).toEqual([["A", "B", "C", "D"]]);
    });

    it("handles single column matrix", () => {
      const col = [["A"], ["B"], ["C"], ["D"]];
      expect(mirrorMatrix(col, "horizontal")).toEqual([["A"], ["B"], ["C"], ["D"]]);
      expect(mirrorMatrix(col, "vertical")).toEqual([["D"], ["C"], ["B"], ["A"]]);
      expect(mirrorMatrix(col, "both")).toEqual([["D"], ["C"], ["B"], ["A"]]);
      expect(mirrorMatrix(col, "none")).toEqual([["A"], ["B"], ["C"], ["D"]]);
    });

    it("throws an error for invalid axis in direct call", () => {
      expect(() =>
        mirrorMatrix(GREEK_LINE2_MATRIX, "diagonal" as unknown as MirrorMatrixAxis)
      ).toThrow('Invalid axis: "diagonal"');
    });

    it("throws an error for invalid axis in parameter object call", () => {
      expect(() =>
        mirrorMatrix({
          matrix: GREEK_LINE2_MATRIX,
          axis: "transposed" as unknown as MirrorMatrixAxis,
        })
      ).toThrow('Invalid axis: "transposed"');
    });

    it("throws an error when matrix is not an array", () => {
      expect(() =>
        mirrorMatrix({
          matrix: "NOT_AN_ARRAY" as unknown as readonly (readonly string[])[],
        })
      ).toThrow("Invalid matrix: expected 2D array.");
    });
  });

  // ============================================================================
  // 9. IMMUTABILITY & REFERENCE ISOLATION
  // ============================================================================
  describe("Immutability & Reference Isolation", () => {
    it("returns a fresh outer array reference", () => {
      const input = [
        ["A", "B"],
        ["C", "D"],
      ];
      const output = mirrorMatrix(input, "horizontal");
      expect(output).not.toBe(input);
    });

    it("returns fresh row array references for each row", () => {
      const input = [
        ["A", "B"],
        ["C", "D"],
      ];
      const output = mirrorMatrix(input, "horizontal");
      expect(output[0]).not.toBe(input[0]);
      expect(output[1]).not.toBe(input[1]);
    });

    it("does not mutate deeply frozen input matrix", () => {
      const frozenMatrix: readonly (readonly string[])[] = Object.freeze([
        Object.freeze(["Α", "Ε"]),
        Object.freeze(["Τ", "Α"]),
      ]);

      expect(() => mirrorMatrix(frozenMatrix, "horizontal")).not.toThrow();
      expect(() => mirrorMatrix(frozenMatrix, "vertical")).not.toThrow();
      expect(() => mirrorMatrix(frozenMatrix, "both")).not.toThrow();
      expect(() => mirrorMatrix(frozenMatrix, "none")).not.toThrow();
    });

    it("does not mutate deeply frozen parameter object", () => {
      const frozenParams: MirrorMatrixParams<string> = Object.freeze({
        matrix: Object.freeze([
          Object.freeze(["Α", "Ε"]),
          Object.freeze(["Τ", "Α"]),
        ]),
        axis: "horizontal" as const,
      });

      expect(() => mirrorMatrix(frozenParams)).not.toThrow();
    });

    it("ensures mutations on returned matrix do not propagate to the input matrix", () => {
      const input = [
        ["A", "B"],
        ["C", "D"],
      ];
      const output = mirrorMatrix(input, "horizontal");
      output[0]![0] = "MODIFIED";

      expect(input[0]![0]).toBe("A");
      expect(input[0]![1]).toBe("B");
    });
  });
});
