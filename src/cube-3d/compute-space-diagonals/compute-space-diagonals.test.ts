import { describe, expect, it } from "bun:test";
import { computeSpaceDiagonals } from "./compute-space-diagonals.ts";
import type {
  ComputeSpaceDiagonalsParams,
  ComputeSpaceDiagonalsResult,
  SpaceDiagonalInfo,
} from "./compute-space-diagonals.types.ts";

describe("computeSpaceDiagonals component (3D Space Diagonals Through Centroid)", () => {
  // Canonical sequential 3x3x3 cube for Revelation 22:21 Line 1:
  // "ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥ" (27 uppercase Greek letters)
  const canonicalCube: readonly (readonly (readonly string[])[])[] = [
    // Layer 0 (z=0, Top Sheet)
    [
      ["Η", "Χ", "Α"],
      ["Ρ", "Ι", "Σ"],
      ["Τ", "Ο", "Υ"],
    ],
    // Layer 1 (z=1, Middle Sheet) - Centroid at (1, 1, 1) = 'Ο' (70)
    [
      ["Κ", "Υ", "Ρ"],
      ["Ι", "Ο", "Υ"],
      ["Ι", "Η", "Σ"],
    ],
    // Layer 2 (z=2, Bottom Sheet)
    [
      ["Ο", "Υ", "Χ"],
      ["Ρ", "Ι", "Σ"],
      ["Τ", "Ο", "Υ"],
    ],
  ];

  // ============================================================================
  // 1. 4 SPACE AXES & 8 DIRECTED SPACE DIAGONALS STRUCTURE
  // ============================================================================
  describe("4 Space Axes & 8 Directed Space Diagonals Structure", () => {
    it("generates exactly 8 directed space diagonals (4 forward, 4 reverse)", () => {
      const results: ComputeSpaceDiagonalsResult = computeSpaceDiagonals(canonicalCube);
      expect(results.length).toBe(8);

      const fwd = results.filter(d => d.direction === "FORWARD");
      const rev = results.filter(d => d.direction === "REVERSE");

      expect(fwd.length).toBe(4);
      expect(rev.length).toBe(4);
    });

    it("verifies all 8 diagonals intersect the central centroid at (1, 1, 1)", () => {
      const results = computeSpaceDiagonals(canonicalCube);

      for (const diag of results) {
        expect(diag.length).toBe(3);
        expect(diag.coordinates.length).toBe(3);
        expect(diag.coordinates[1]).toEqual({ z: 1, y: 1, x: 1 });
        expect(diag.chars[1]).toBe("Ο");
        expect(diag.characters[1]).toBe("Ο");
        expect(diag.values[1]).toBe(70);
      }
    });

    it("verifies the 4 canonical spatial axes corner pairings", () => {
      const results = computeSpaceDiagonals(canonicalCube);

      // Axis 1: (0,0,0) <-> (2,2,2)
      const axis1Fwd = results.find(d => d.axis === 1 && d.direction === "FORWARD")!;
      expect(axis1Fwd.coordinates[0]).toEqual({ z: 0, y: 0, x: 0 });
      expect(axis1Fwd.coordinates[2]).toEqual({ z: 2, y: 2, x: 2 });
      const axis1Rev = results.find(d => d.axis === 1 && d.direction === "REVERSE")!;
      expect(axis1Rev.coordinates[0]).toEqual({ z: 2, y: 2, x: 2 });
      expect(axis1Rev.coordinates[2]).toEqual({ z: 0, y: 0, x: 0 });

      // Axis 2: (0,0,2) <-> (2,2,0)
      const axis2Fwd = results.find(d => d.axis === 2 && d.direction === "FORWARD")!;
      expect(axis2Fwd.coordinates[0]).toEqual({ z: 0, y: 0, x: 2 });
      expect(axis2Fwd.coordinates[2]).toEqual({ z: 2, y: 2, x: 0 });
      const axis2Rev = results.find(d => d.axis === 2 && d.direction === "REVERSE")!;
      expect(axis2Rev.coordinates[0]).toEqual({ z: 2, y: 2, x: 0 });
      expect(axis2Rev.coordinates[2]).toEqual({ z: 0, y: 0, x: 2 });

      // Axis 3: (0,2,0) <-> (2,0,2)
      const axis3Fwd = results.find(d => d.axis === 3 && d.direction === "FORWARD")!;
      expect(axis3Fwd.coordinates[0]).toEqual({ z: 0, y: 2, x: 0 });
      expect(axis3Fwd.coordinates[2]).toEqual({ z: 2, y: 0, x: 2 });
      const axis3Rev = results.find(d => d.axis === 3 && d.direction === "REVERSE")!;
      expect(axis3Rev.coordinates[0]).toEqual({ z: 2, y: 0, x: 2 });
      expect(axis3Rev.coordinates[2]).toEqual({ z: 0, y: 2, x: 0 });

      // Axis 4: (0,2,2) <-> (2,0,0)
      const axis4Fwd = results.find(d => d.axis === 4 && d.direction === "FORWARD")!;
      expect(axis4Fwd.coordinates[0]).toEqual({ z: 0, y: 2, x: 2 });
      expect(axis4Fwd.coordinates[2]).toEqual({ z: 2, y: 0, x: 0 });
      const axis4Rev = results.find(d => d.axis === 4 && d.direction === "REVERSE")!;
      expect(axis4Rev.coordinates[0]).toEqual({ z: 2, y: 0, x: 0 });
      expect(axis4Rev.coordinates[2]).toEqual({ z: 0, y: 2, x: 2 });
    });

    it("verifies naming, id, and sequence conventions for all 8 space diagonals", () => {
      const results = computeSpaceDiagonals(canonicalCube);

      for (let a = 1; a <= 4; a++) {
        const fwd = results.find(d => d.axis === a && d.direction === "FORWARD")!;
        expect(fwd.id).toBe(`SPACE_DIAG_${a}_FWD`);
        expect(fwd.name).toBe(`Space Diagonal ${a} Forward`);
        expect(fwd.numericalSequence).toContain(` = ${fwd.sum}`);
        expect(fwd.word).toBe(fwd.chars.join(""));
        expect(fwd.path).toBe(fwd.word);

        const rev = results.find(d => d.axis === a && d.direction === "REVERSE")!;
        expect(rev.id).toBe(`SPACE_DIAG_${a}_REV`);
        expect(rev.name).toBe(`Space Diagonal ${a} Reverse`);
        expect(rev.numericalSequence).toContain(` = ${rev.sum}`);
        expect(rev.word).toBe(rev.chars.join(""));
        expect(rev.path).toBe(rev.word);
      }
    });
  });

  // ============================================================================
  // 2. CANONICAL LINE 1 CUBE SUMS & INVARIANTS
  // ============================================================================
  describe("Canonical Line 1 Cube Sums & Invariants", () => {
    it("computes Axis 1 forward: H (8) + O (70) + Y (400) = 478", () => {
      const results = computeSpaceDiagonals(canonicalCube);
      const axis1Fwd = results.find(d => d.axis === 1 && d.direction === "FORWARD")!;

      expect(axis1Fwd.chars).toEqual(["Η", "Ο", "Υ"]);
      expect(axis1Fwd.values).toEqual([8, 70, 400]);
      expect(axis1Fwd.sum).toBe(478);
      expect(axis1Fwd.word).toBe("ΗΟΥ");
      expect(axis1Fwd.numericalSequence).toBe("Η: 8 + Ο: 70 + Υ: 400 = 478");
    });

    it("computes Axis 1 reverse: Y (400) + O (70) + H (8) = 478", () => {
      const results = computeSpaceDiagonals(canonicalCube);
      const axis1Rev = results.find(d => d.axis === 1 && d.direction === "REVERSE")!;

      expect(axis1Rev.chars).toEqual(["Υ", "Ο", "Η"]);
      expect(axis1Rev.values).toEqual([400, 70, 8]);
      expect(axis1Rev.sum).toBe(478);
      expect(axis1Rev.word).toBe("ΥΟΗ");
      expect(axis1Rev.numericalSequence).toBe("Υ: 400 + Ο: 70 + Η: 8 = 478");
    });

    it("computes Axis 2 forward: A (1) + O (70) + T (300) = 371", () => {
      const results = computeSpaceDiagonals(canonicalCube);
      const axis2Fwd = results.find(d => d.axis === 2 && d.direction === "FORWARD")!;

      expect(axis2Fwd.chars).toEqual(["Α", "Ο", "Τ"]);
      expect(axis2Fwd.values).toEqual([1, 70, 300]);
      expect(axis2Fwd.sum).toBe(371);
      expect(axis2Fwd.word).toBe("ΑΟΤ");
      expect(axis2Fwd.numericalSequence).toBe("Α: 1 + Ο: 70 + Τ: 300 = 371");
    });

    it("computes Axis 2 reverse: T (300) + O (70) + A (1) = 371", () => {
      const results = computeSpaceDiagonals(canonicalCube);
      const axis2Rev = results.find(d => d.axis === 2 && d.direction === "REVERSE")!;

      expect(axis2Rev.chars).toEqual(["Τ", "Ο", "Α"]);
      expect(axis2Rev.values).toEqual([300, 70, 1]);
      expect(axis2Rev.sum).toBe(371);
      expect(axis2Rev.word).toBe("ΤΟΑ");
      expect(axis2Rev.numericalSequence).toBe("Τ: 300 + Ο: 70 + Α: 1 = 371");
    });

    it("computes Axis 3 forward: T (300) + O (70) + X (600) = 970", () => {
      const results = computeSpaceDiagonals(canonicalCube);
      const axis3Fwd = results.find(d => d.axis === 3 && d.direction === "FORWARD")!;

      expect(axis3Fwd.chars).toEqual(["Τ", "Ο", "Χ"]);
      expect(axis3Fwd.values).toEqual([300, 70, 600]);
      expect(axis3Fwd.sum).toBe(970);
      expect(axis3Fwd.word).toBe("ΤΟΧ");
      expect(axis3Fwd.numericalSequence).toBe("Τ: 300 + Ο: 70 + Χ: 600 = 970");
    });

    it("computes Axis 3 reverse: X (600) + O (70) + T (300) = 970", () => {
      const results = computeSpaceDiagonals(canonicalCube);
      const axis3Rev = results.find(d => d.axis === 3 && d.direction === "REVERSE")!;

      expect(axis3Rev.chars).toEqual(["Χ", "Ο", "Τ"]);
      expect(axis3Rev.values).toEqual([600, 70, 300]);
      expect(axis3Rev.sum).toBe(970);
      expect(axis3Rev.word).toBe("ΧΟΤ");
      expect(axis3Rev.numericalSequence).toBe("Χ: 600 + Ο: 70 + Τ: 300 = 970");
    });

    it("computes Axis 4 forward: Y (400) + O (70) + O (70) = 540", () => {
      const results = computeSpaceDiagonals(canonicalCube);
      const axis4Fwd = results.find(d => d.axis === 4 && d.direction === "FORWARD")!;

      expect(axis4Fwd.chars).toEqual(["Υ", "Ο", "Ο"]);
      expect(axis4Fwd.values).toEqual([400, 70, 70]);
      expect(axis4Fwd.sum).toBe(540);
      expect(axis4Fwd.word).toBe("ΥΟΟ");
      expect(axis4Fwd.numericalSequence).toBe("Υ: 400 + Ο: 70 + Ο: 70 = 540");
    });

    it("computes Axis 4 reverse: O (70) + O (70) + Y (400) = 540", () => {
      const results = computeSpaceDiagonals(canonicalCube);
      const axis4Rev = results.find(d => d.axis === 4 && d.direction === "REVERSE")!;

      expect(axis4Rev.chars).toEqual(["Ο", "Ο", "Υ"]);
      expect(axis4Rev.values).toEqual([70, 70, 400]);
      expect(axis4Rev.sum).toBe(540);
      expect(axis4Rev.word).toBe("ΟΟΥ");
      expect(axis4Rev.numericalSequence).toBe("Ο: 70 + Ο: 70 + Υ: 400 = 540");
    });

    it("verifies the sum of 4 forward space diagonals equals exactly 2359", () => {
      const results = computeSpaceDiagonals(canonicalCube);
      const forwardSum = results
        .filter(d => d.direction === "FORWARD")
        .reduce((acc, d) => acc + d.sum, 0);

      expect(forwardSum).toBe(2359);
      expect(478 + 371 + 970 + 540).toBe(2359);
    });

    it("verifies the sum of 4 reverse space diagonals equals exactly 2359", () => {
      const results = computeSpaceDiagonals(canonicalCube);
      const reverseSum = results
        .filter(d => d.direction === "REVERSE")
        .reduce((acc, d) => acc + d.sum, 0);

      expect(reverseSum).toBe(2359);
    });

    it("verifies total space diagonal energy across all 8 directed diagonals equals 4718", () => {
      const results = computeSpaceDiagonals(canonicalCube);
      const totalSum = results.reduce((acc, d) => acc + d.sum, 0);

      expect(totalSum).toBe(4718);
      expect(totalSum).toBe(2359 * 2);
    });
  });

  // ============================================================================
  // 3. DUAL CALL SIGNATURES & POLYMORPHISM
  // ============================================================================
  describe("Dual Call Signatures & Polymorphism", () => {
    it("supports direct cube array positional argument: computeSpaceDiagonals(cube)", () => {
      const results: ComputeSpaceDiagonalsResult = computeSpaceDiagonals(canonicalCube);
      expect(results).toBeDefined();
      expect(results.length).toBe(8);
      expect(results.filter(d => d.direction === "FORWARD").length).toBe(4);
    });

    it("supports parameter object argument: computeSpaceDiagonals({ cube })", () => {
      const params: ComputeSpaceDiagonalsParams = { cube: canonicalCube };
      const results: ComputeSpaceDiagonalsResult = computeSpaceDiagonals(params);
      expect(results).toBeDefined();
      expect(results.length).toBe(8);
      expect(results.filter(d => d.direction === "FORWARD").length).toBe(4);
    });

    it("produces identical outputs between positional and parameter object signatures", () => {
      const direct = computeSpaceDiagonals(canonicalCube);
      const wrapped = computeSpaceDiagonals({ cube: canonicalCube });
      expect(direct).toEqual(wrapped);
    });
  });

  // ============================================================================
  // 4. SYNTHETIC CUBES & GEOMETRIC INVARIANTS
  // ============================================================================
  describe("Synthetic Cubes & Geometric Invariants", () => {
    it("computes exact diagonals for uniform Alpha cube (all 'Α' = 1)", () => {
      const alphaCube: readonly (readonly (readonly string[])[])[] = [
        [["Α", "Α", "Α"], ["Α", "Α", "Α"], ["Α", "Α", "Α"]],
        [["Α", "Α", "Α"], ["Α", "Α", "Α"], ["Α", "Α", "Α"]],
        [["Α", "Α", "Α"], ["Α", "Α", "Α"], ["Α", "Α", "Α"]],
      ];

      const results = computeSpaceDiagonals(alphaCube);
      expect(results.length).toBe(8);

      for (const diag of results) {
        expect(diag.sum).toBe(3);
        expect(diag.chars).toEqual(["Α", "Α", "Α"]);
        expect(diag.values).toEqual([1, 1, 1]);
      }

      const fwdSum = results.filter(d => d.direction === "FORWARD").reduce((s, d) => s + d.sum, 0);
      expect(fwdSum).toBe(12);
    });

    it("computes exact diagonals for uniform Omega cube (all 'Ω' = 800)", () => {
      const omegaCube: readonly (readonly (readonly string[])[])[] = [
        [["Ω", "Ω", "Ω"], ["Ω", "Ω", "Ω"], ["Ω", "Ω", "Ω"]],
        [["Ω", "Ω", "Ω"], ["Ω", "Ω", "Ω"], ["Ω", "Ω", "Ω"]],
        [["Ω", "Ω", "Ω"], ["Ω", "Ω", "Ω"], ["Ω", "Ω", "Ω"]],
      ];

      const results = computeSpaceDiagonals(omegaCube);
      expect(results.length).toBe(8);

      for (const diag of results) {
        expect(diag.sum).toBe(2400);
        expect(diag.chars).toEqual(["Ω", "Ω", "Ω"]);
        expect(diag.values).toEqual([800, 800, 800]);
      }

      const fwdSum = results.filter(d => d.direction === "FORWARD").reduce((s, d) => s + d.sum, 0);
      expect(fwdSum).toBe(9600);
    });
  });

  // ============================================================================
  // 5. IMMUTABILITY, DETERMINISM & ERROR HANDLING
  // ============================================================================
  describe("Immutability, Determinism & Error Handling", () => {
    it("preserves immutability: does not mutate the input cube matrix", () => {
      const clone = canonicalCube.map(layer => layer.map(row => [...row]));
      computeSpaceDiagonals(canonicalCube);
      expect(canonicalCube).toEqual(clone);
    });

    it("operates safely on deeply frozen cube inputs", () => {
      const frozenCube: readonly (readonly (readonly string[])[])[] = Object.freeze(
        canonicalCube.map(layer =>
          Object.freeze(layer.map(row => Object.freeze([...row])))
        )
      );

      const results = computeSpaceDiagonals(frozenCube);
      expect(results.length).toBe(8);
      expect(results.filter(d => d.direction === "FORWARD").reduce((s, d) => s + d.sum, 0)).toBe(2359);
    });

    it("operates safely on deeply frozen parameter objects", () => {
      const frozenParams: ComputeSpaceDiagonalsParams = Object.freeze({
        cube: canonicalCube,
      });

      const results = computeSpaceDiagonals(frozenParams);
      expect(results.length).toBe(8);
    });

    it("is strictly deterministic: repeated executions yield identical outputs", () => {
      const run1 = computeSpaceDiagonals(canonicalCube);
      const run2 = computeSpaceDiagonals(canonicalCube);
      const run3 = computeSpaceDiagonals({ cube: canonicalCube });

      expect(run1).toEqual(run2);
      expect(run2).toEqual(run3);
    });

    it("throws an error when input cube is null or undefined", () => {
      expect(() => (computeSpaceDiagonals as (c: unknown) => unknown)(null)).toThrow(/Invalid 3D cube/);
      expect(() => (computeSpaceDiagonals as (c: unknown) => unknown)(undefined)).toThrow(/Invalid 3D cube/);
    });

    it("throws an error when cube has fewer than 3 layers", () => {
      const incompleteCube = [
        [["Α", "Β", "Γ"], ["Δ", "Ε", "Ζ"], ["Η", "Θ", "Ι"]],
        [["Κ", "Λ", "Μ"], ["Ν", "Ξ", "Ο"], ["Π", "Ρ", "Σ"]],
      ];
      expect(() => computeSpaceDiagonals(incompleteCube)).toThrow(/Invalid 3D cube/);
    });

    it("throws an error when a diagonal cell is undefined", () => {
      const missingCellCube: string[][][] = [
        [["Η", "Χ", "Α"], ["Ρ", "Ι", "Σ"], ["Τ", "Ο", "Υ"]],
        [["Κ", "Υ", "Ρ"], ["Ι", "", "Υ"], ["Ι", "Η", "Σ"]],
        [["Ο", "Υ", "Χ"], ["Ρ", "Ι", "Σ"], ["Τ", "Ο", "Υ"]],
      ];
      // delete centroid
      delete (missingCellCube[1]![1] as Record<number, unknown>)[1];
      expect(() => computeSpaceDiagonals(missingCellCube)).toThrow(/Invalid 3D cube/);
    });
  });
});
