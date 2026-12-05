import { describe, expect, it } from "bun:test";
import { applyGreekAtbash3D } from "./apply-greek-atbash-3d.ts";
import type { ApplyGreekAtbash3DResult } from "./apply-greek-atbash-3d.types.ts";

describe("applyGreekAtbash3D component", () => {
  // Canonical sequential 3x3x3 plaintext cube for Revelation 22:21 Line 1:
  // "ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥ" (27 uppercase Greek letters)
  const canonicalCube: readonly (readonly (readonly string[])[])[] = [
    // Layer 0 (z=0, Top Sheet)
    [
      ["Η", "Χ", "Α"],
      ["Ρ", "Ι", "Σ"],
      ["Τ", "Ο", "Υ"],
    ],
    // Layer 1 (z=1, Middle Sheet)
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

  // Expected 3D Greek Atbash Matrix 3x3x3
  const expectedCubeAtbash: string[][][] = [
    // Layer 0 (z=0)
    [
      ["Σ", "Γ", "Ω"],
      ["Θ", "Π", "Η"],
      ["Ζ", "Κ", "Ε"],
    ],
    // Layer 1 (z=1)
    [
      ["Ο", "Ε", "Θ"],
      ["Π", "Κ", "Ε"],
      ["Π", "Σ", "Η"],
    ],
    // Layer 2 (z=2)
    [
      ["Κ", "Ε", "Γ"],
      ["Θ", "Π", "Η"],
      ["Ζ", "Κ", "Ε"],
    ],
  ];

  describe("Greek Atbash transformation across all 27 cells", () => {
    it("transposes all 27 cells of canonical Line 1 cube to exact Atbash equivalent", () => {
      const result: ApplyGreekAtbash3DResult = applyGreekAtbash3D(canonicalCube);
      expect(result).toEqual(expectedCubeAtbash);
    });

    it("correctly maps individual coordinate cells under 24-letter Greek Atbash reflection", () => {
      const result = applyGreekAtbash3D(canonicalCube);

      // (z=0, y=0, x=0): Η -> Σ
      expect(result[0]![0]![0]).toBe("Σ");
      // (z=0, y=0, x=2): Α -> Ω
      expect(result[0]![0]![2]).toBe("Ω");
      // Centroid (z=1, y=1, x=1): Ο -> Κ
      expect(result[1]![1]![1]).toBe("Κ");
      // (z=2, y=0, x=2): Χ -> Γ
      expect(result[2]![0]![2]).toBe("Γ");
      // (z=2, y=2, x=2): Υ -> Ε
      expect(result[2]![2]![2]).toBe("Ε");
    });

    it("conserves 3x3x3 tensor dimensionality", () => {
      const result = applyGreekAtbash3D(canonicalCube);
      expect(result.length).toBe(3);
      for (let z = 0; z < 3; z++) {
        expect(result[z]!.length).toBe(3);
        for (let y = 0; y < 3; y++) {
          expect(result[z]![y]!.length).toBe(3);
        }
      }
    });
  });

  describe("involution invariant: A(A(T)) === T", () => {
    it("satisfies the involution invariant: applying Atbash twice returns original cube", () => {
      const once = applyGreekAtbash3D(canonicalCube);
      const twice = applyGreekAtbash3D(once);
      expect(twice).toEqual(canonicalCube as unknown as string[][][]);
    });

    it("satisfies involution for custom Greek cubes", () => {
      const customCube: readonly (readonly (readonly string[])[])[] = [
        [["Α", "Β", "Γ"], ["Δ", "Ε", "Ζ"], ["Η", "Θ", "Ι"]],
        [["Κ", "Λ", "Μ"], ["Ν", "Ξ", "Ο"], ["Π", "Ρ", "Σ"]],
        [["Τ", "Υ", "Φ"], ["Χ", "Ψ", "Ω"], ["Α", "Ω", "Μ"]],
      ];
      const twice = applyGreekAtbash3D(applyGreekAtbash3D(customCube));
      expect(twice).toEqual(customCube as unknown as string[][][]);
    });
  });

  describe("dual invocation signatures", () => {
    it("supports direct cube array signature: applyGreekAtbash3D(cube)", () => {
      const result = applyGreekAtbash3D(canonicalCube);
      expect(result).toEqual(expectedCubeAtbash);
    });

    it("supports parameter object signature: applyGreekAtbash3D({ cube })", () => {
      const result = applyGreekAtbash3D({ cube: canonicalCube });
      expect(result).toEqual(expectedCubeAtbash);
    });

    it("produces identical results across both signatures", () => {
      const fromArray = applyGreekAtbash3D(canonicalCube);
      const fromObject = applyGreekAtbash3D({ cube: canonicalCube });
      expect(fromArray).toEqual(fromObject);
    });
  });

  describe("immutability and edge cases", () => {
    it("preserves immutability: returns a fresh matrix and does not mutate input", () => {
      const clone = canonicalCube.map(layer => layer.map(row => [...row]));
      const result = applyGreekAtbash3D(canonicalCube);

      expect(canonicalCube).toEqual(clone);
      expect(result).not.toBe(canonicalCube as unknown as string[][][]);
      expect(result[0]).not.toBe(canonicalCube[0] as unknown as string[][]);
      expect(result[0]![0]).not.toBe(canonicalCube[0]![0] as unknown as string[]);
    });

    it("passes through characters not in 24-letter Greek alphabet", () => {
      const mixedCube: readonly (readonly (readonly string[])[])[] = [
        [["1", "2", "3"], ["A", "B", "C"], ["!", "@", "#"]],
        [["Α", "Β", " "], [".", ",", "?"], ["-", "+", "="]],
        [["Ω", "Ψ", "Χ"], ["0", "9", "8"], ["x", "y", "z"]],
      ];
      const result = applyGreekAtbash3D(mixedCube);
      // Non-Greek characters pass through unchanged
      expect(result[0]![0]).toEqual(["1", "2", "3"]);
      expect(result[0]![1]).toEqual(["A", "B", "C"]);
      expect(result[0]![2]).toEqual(["!", "@", "#"]);
      // Greek characters are transformed
      expect(result[1]![0]![0]).toBe("Ω"); // Α -> Ω
      expect(result[1]![0]![1]).toBe("Ψ"); // Β -> Ψ
      expect(result[1]![0]![2]).toBe(" ");
      expect(result[2]![0]![0]).toBe("Α"); // Ω -> Α
    });

    it("handles empty cube gracefully", () => {
      const emptyCube: readonly (readonly (readonly string[])[])[] = [];
      const result = applyGreekAtbash3D(emptyCube);
      expect(result).toEqual([]);
    });
  });
});
