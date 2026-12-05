import { describe, expect, it } from "bun:test";
import { get3DCubeCentroid } from "./get-3d-cube-centroid.ts";
import type { Cube3DCentroid } from "./get-3d-cube-centroid.types.ts";

describe("get3DCubeCentroid", () => {
  // Canonical 3x3x3 plaintext cube for Revelation 22:21 Line 1:
  // "ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥ" (27 uppercase Greek letters)
  const canonicalPlaintextCube: readonly (readonly (readonly string[])[])[] = [
    // Layer 0 (z=0): indices 0..8
    [
      ["Η", "Χ", "Α"],
      ["Ρ", "Ι", "Σ"],
      ["Τ", "Ο", "Υ"],
    ],
    // Layer 1 (z=1): indices 9..17
    [
      ["Κ", "Υ", "Ρ"],
      ["Ι", "Ο", "Υ"], // Central row: (1, 1, 0)="Ι", (1, 1, 1)="Ο", (1, 1, 2)="Υ"
      ["Ι", "Η", "Σ"],
    ],
    // Layer 2 (z=2): indices 18..26
    [
      ["Ο", "Υ", "Χ"],
      ["Ρ", "Ι", "Σ"],
      ["Τ", "Ο", "Υ"],
    ],
  ];

  // Canonical 3x3x3 Greek Atbash cube:
  const canonicalAtbashCube: readonly (readonly (readonly string[])[])[] = [
    // Layer 0 (z=0)
    [
      ["Σ", "Γ", "Ω"],
      ["Θ", "Π", "Η"],
      ["Ζ", "Κ", "Ε"],
    ],
    // Layer 1 (z=1)
    [
      ["Ο", "Ε", "Θ"],
      ["Π", "Κ", "Ε"], // Central row: (1, 1, 0)="Π", (1, 1, 1)="Κ", (1, 1, 2)="Ε"
      ["Π", "Σ", "Η"],
    ],
    // Layer 2 (z=2)
    [
      ["Σ", "Ε", "Γ"],
      ["Θ", "Π", "Η"],
      ["Ζ", "Κ", "Ε"],
    ],
  ];

  describe("Canonical Plaintext Cube Centroid Extraction", () => {
    it("extracts the unique central centroid at coordinate (1, 1, 1) as Omicron 'Ο' (value 70)", () => {
      const centroid: Cube3DCentroid = get3DCubeCentroid(canonicalPlaintextCube);

      // Verify coordinate invariance: c = (1, 1, 1)
      expect(centroid.z).toBe(1);
      expect(centroid.y).toBe(1);
      expect(centroid.x).toBe(1);

      // Verify nested coordinates object
      expect(centroid.coordinates).toEqual({ z: 1, y: 1, x: 1 });
      expect(centroid.coordinates.z).toBe(1);
      expect(centroid.coordinates.y).toBe(1);
      expect(centroid.coordinates.x).toBe(1);

      // Verify character scalar at linear index 13 = 1*9 + 1*3 + 1
      expect(centroid.char).toBe("Ο");

      // Verify isopsephy numerical valuation: 'Ο' = 70
      expect(centroid.value).toBe(70);
      expect(centroid.isopsephy).toBe(70);
    });
  });

  describe("Canonical Atbash Cube Centroid Extraction", () => {
    it("extracts the Greek Atbash centroid at coordinate (1, 1, 1) as Kappa 'Κ' (value 20)", () => {
      const centroid: Cube3DCentroid = get3DCubeCentroid(canonicalAtbashCube);

      // Verify coordinate invariance: c = (1, 1, 1)
      expect(centroid.z).toBe(1);
      expect(centroid.y).toBe(1);
      expect(centroid.x).toBe(1);
      expect(centroid.coordinates).toEqual({ z: 1, y: 1, x: 1 });

      // In 24-letter Greek Atbash: 'Ο' (15th letter) reflects to 'Κ' (10th letter)
      expect(centroid.char).toBe("Κ");

      // Verify isopsephy numerical valuation: 'Κ' = 20
      expect(centroid.value).toBe(20);
      expect(centroid.isopsephy).toBe(20);
    });
  });

  describe("Dual Signature Compatibility", () => {
    it("accepts a direct 3D array argument: get3DCubeCentroid(cube)", () => {
      const result = get3DCubeCentroid(canonicalPlaintextCube);
      expect(result.char).toBe("Ο");
      expect(result.value).toBe(70);
      expect(result.coordinates).toEqual({ z: 1, y: 1, x: 1 });
    });

    it("accepts a parameter object argument: get3DCubeCentroid({ cube })", () => {
      const result = get3DCubeCentroid({ cube: canonicalPlaintextCube });
      expect(result.char).toBe("Ο");
      expect(result.value).toBe(70);
      expect(result.coordinates).toEqual({ z: 1, y: 1, x: 1 });
    });

    it("produces identical results across both signature styles", () => {
      const directResult = get3DCubeCentroid(canonicalPlaintextCube);
      const paramsResult = get3DCubeCentroid({ cube: canonicalPlaintextCube });
      expect(directResult).toEqual(paramsResult);

      const atbashDirect = get3DCubeCentroid(canonicalAtbashCube);
      const atbashParams = get3DCubeCentroid({ cube: canonicalAtbashCube });
      expect(atbashDirect).toEqual(atbashParams);
    });
  });

  describe("Immutability & Pure Function Guarantees", () => {
    it("returns frozen objects ensuring complete immutability", () => {
      const centroid = get3DCubeCentroid(canonicalPlaintextCube);

      expect(Object.isFrozen(centroid)).toBe(true);
      expect(Object.isFrozen(centroid.coordinates)).toBe(true);

      // Attempting mutation in strict mode throws TypeError
      expect(() => {
        (centroid as unknown as Record<string, unknown>).char = "Χ";
      }).toThrow();

      expect(() => {
        (centroid.coordinates as unknown as Record<string, unknown>).x = 2;
      }).toThrow();
    });

    it("does not mutate the input cube matrix", () => {
      const layer0 = [["Η", "Χ", "Α"], ["Ρ", "Ι", "Σ"], ["Τ", "Ο", "Υ"]];
      const layer1 = [["Κ", "Υ", "Ρ"], ["Ι", "Ο", "Υ"], ["Ι", "Η", "Σ"]];
      const layer2 = [["Ο", "Υ", "Χ"], ["Ρ", "Ι", "Σ"], ["Τ", "Ο", "Υ"]];
      const mutableCube = [layer0, layer1, layer2];

      const copyBefore = JSON.stringify(mutableCube);
      get3DCubeCentroid(mutableCube);
      const copyAfter = JSON.stringify(mutableCube);

      expect(copyAfter).toBe(copyBefore);
    });

    it("is isolated from subsequent external mutations of the input array", () => {
      const layer0 = [["A", "B", "C"], ["D", "E", "F"], ["G", "H", "I"]];
      const layer1 = [["J", "K", "L"], ["M", "Α", "O"], ["P", "Q", "R"]];
      const layer2 = [["S", "T", "U"], ["V", "W", "X"], ["Y", "Z", "Ω"]];
      const mutableCube = [layer0, layer1, layer2];

      const centroid = get3DCubeCentroid(mutableCube);
      expect(centroid.char).toBe("Α");
      expect(centroid.value).toBe(1);

      // Mutate the input matrix
      layer1[1]![1] = "Ω";

      // The previously returned centroid remains unchanged
      expect(centroid.char).toBe("Α");
      expect(centroid.value).toBe(1);
    });
  });

  describe("Arbitrary 3D Cubes & Isopsephy Calculations", () => {
    it("correctly evaluates Alpha 'Α' at centroid (value 1)", () => {
      const cube: string[][][] = [
        [["-", "-", "-"], ["-", "-", "-"], ["-", "-", "-"]],
        [["-", "-", "-"], ["-", "Α", "-"], ["-", "-", "-"]],
        [["-", "-", "-"], ["-", "-", "-"], ["-", "-", "-"]],
      ];
      const centroid = get3DCubeCentroid(cube);
      expect(centroid.char).toBe("Α");
      expect(centroid.value).toBe(1);
      expect(centroid.isopsephy).toBe(1);
    });

    it("correctly evaluates Omega 'Ω' at centroid (value 800)", () => {
      const cube: string[][][] = [
        [["-", "-", "-"], ["-", "-", "-"], ["-", "-", "-"]],
        [["-", "-", "-"], ["-", "Ω", "-"], ["-", "-", "-"]],
        [["-", "-", "-"], ["-", "-", "-"], ["-", "-", "-"]],
      ];
      const centroid = get3DCubeCentroid(cube);
      expect(centroid.char).toBe("Ω");
      expect(centroid.value).toBe(800);
      expect(centroid.isopsephy).toBe(800);
    });

    it("returns 0 isopsephy valuation for non-Greek characters at centroid", () => {
      const cube: string[][][] = [
        [["-", "-", "-"], ["-", "-", "-"], ["-", "-", "-"]],
        [["-", "-", "-"], ["-", "1", "-"], ["-", "-", "-"]],
        [["-", "-", "-"], ["-", "-", "-"], ["-", "-", "-"]],
      ];
      const centroid = get3DCubeCentroid(cube);
      expect(centroid.char).toBe("1");
      expect(centroid.value).toBe(0);
      expect(centroid.isopsephy).toBe(0);
    });
  });

  describe("Error Handling for Malformed Inputs", () => {
    it("throws an error when input cube is empty or null", () => {
      expect(() => (get3DCubeCentroid as (c: unknown) => unknown)(null)).toThrow("Invalid 3D cube");
      expect(() => (get3DCubeCentroid as (c: unknown) => unknown)(undefined)).toThrow("Invalid 3D cube");
      expect(() => get3DCubeCentroid([])).toThrow("Invalid 3D cube");
    });

    it("throws an error when layer z=1 is missing", () => {
      const cube: string[][][] = [
        [["Α", "Β", "Γ"], ["Δ", "Ε", "Ζ"], ["Η", "Θ", "Ι"]],
      ];
      expect(() => get3DCubeCentroid(cube)).toThrow("layer at index z=1 is missing");
    });

    it("throws an error when row y=1 in layer z=1 is missing", () => {
      const cube: string[][][] = [
        [["Α", "Β", "Γ"]],
        [["Δ", "Ε", "Ζ"]], // only row y=0
        [["Η", "Θ", "Ι"]],
      ];
      expect(() => get3DCubeCentroid(cube)).toThrow("row at index y=1 in layer z=1 is missing");
    });

    it("throws an error when cell at coordinate (1, 1, 1) is undefined", () => {
      const cube: string[][][] = [
        [["Α", "Β", "Γ"], ["Δ", "Ε", "Ζ"], ["Η", "Θ", "Ι"]],
        [["Α", "Β", "Γ"], ["Δ"], ["Η", "Θ", "Ι"]], // row y=1 has length 1, index 1 undefined
        [["Α", "Β", "Γ"], ["Δ", "Ε", "Ζ"], ["Η", "Θ", "Ι"]],
      ];
      expect(() => get3DCubeCentroid(cube)).toThrow("cell at coordinate (z=1, y=1, x=1) is undefined");
    });
  });
});
