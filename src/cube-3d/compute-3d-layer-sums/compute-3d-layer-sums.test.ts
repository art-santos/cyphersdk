import { describe, expect, it } from "bun:test";
import { compute3DLayerSums } from "./compute-3d-layer-sums.ts";
import { bilinearSum } from "../../matrix-engine/bilinear-sum/index.ts";
import { greekCharToIsopsephy } from "../../matrix-2d/greek-char-to-isopsephy/index.ts";
import type { Cube3DLayerSums } from "./compute-3d-layer-sums.types.ts";

describe("compute3DLayerSums component", () => {
  // Canonical sequential 3x3x3 cube for Revelation 22:21 Line 1:
  // "ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥ" (27 uppercase Greek letters)
  const canonicalCube: readonly (readonly (readonly string[])[])[] = [
    // Layer 0 (z=0, Top Sheet): Η(8)+Χ(600)+Α(1)+Ρ(100)+Ι(10)+Σ(200)+Τ(300)+Ο(70)+Υ(400) = 1689
    [
      ["Η", "Χ", "Α"],
      ["Ρ", "Ι", "Σ"],
      ["Τ", "Ο", "Υ"],
    ],
    // Layer 1 (z=1, Middle Sheet): Κ(20)+Υ(400)+Ρ(100)+Ι(10)+Ο(70)+Υ(400)+Ι(10)+Η(8)+Σ(200) = 1218
    [
      ["Κ", "Υ", "Ρ"],
      ["Ι", "Ο", "Υ"],
      ["Ι", "Η", "Σ"],
    ],
    // Layer 2 (z=2, Bottom Sheet): Ο(70)+Υ(400)+Χ(600)+Ρ(100)+Ι(10)+Σ(200)+Τ(300)+Ο(70)+Υ(400) = 2150
    [
      ["Ο", "Υ", "Χ"],
      ["Ρ", "Ι", "Σ"],
      ["Τ", "Ο", "Υ"],
    ],
  ];

  // Atbash 3x3x3 cube corresponding to canonical Line 1 cube
  const atbashCube: readonly (readonly (readonly string[])[])[] = [
    // Layer 0 (z=0): Σ(200)+Γ(3)+Ω(800)+Θ(9)+Π(80)+Η(8)+Ζ(7)+Κ(20)+Ε(5) = 1132
    [
      ["Σ", "Γ", "Ω"],
      ["Θ", "Π", "Η"],
      ["Ζ", "Κ", "Ε"],
    ],
    // Layer 1 (z=1): Ο(70)+Ε(5)+Θ(9)+Π(80)+Κ(20)+Ε(5)+Π(80)+Σ(200)+Η(8) = 477
    [
      ["Ο", "Ε", "Θ"],
      ["Π", "Κ", "Ε"],
      ["Π", "Σ", "Η"],
    ],
    // Layer 2 (z=2): Κ(20)+Ε(5)+Γ(3)+Θ(9)+Π(80)+Η(8)+Ζ(7)+Κ(20)+Ε(5) = 157
    [
      ["Κ", "Ε", "Γ"],
      ["Θ", "Π", "Η"],
      ["Ζ", "Κ", "Ε"],
    ],
  ];

  // Cube with 1530 / 1599 / 1928 layer target partition of Line 1 letters
  const targetPartitionCube: readonly (readonly (readonly string[])[])[] = [
    // Layer 0 (z=0): Χ(600)+Ρ(100)+Ι(10)+Σ(200)+Τ(300)+Ρ(100)+Ι(10)+Ι(10)+Σ(200) = 1530
    [
      ["Χ", "Ρ", "Ι"],
      ["Σ", "Τ", "Ρ"],
      ["Ι", "Ι", "Σ"],
    ],
    // Layer 1 (z=1): Η(8)+Α(1)+Ο(70)+Υ(400)+Κ(20)+Υ(400)+Υ(400)+Ρ(100)+Σ(200) = 1599
    [
      ["Η", "Α", "Ο"],
      ["Υ", "Κ", "Υ"],
      ["Υ", "Ρ", "Σ"],
    ],
    // Layer 2 (z=2): Ο(70)+Η(8)+Ο(70)+Υ(400)+Χ(600)+Ι(10)+Τ(300)+Ο(70)+Υ(400) = 1928
    [
      ["Ο", "Η", "Ο"],
      ["Υ", "Χ", "Ι"],
      ["Τ", "Ο", "Υ"],
    ],
  ];

  describe("canonical Line 1 cube layer sums and invariants", () => {
    it("computes exact layer sums on canonical sequential Line 1 cube: L0=1689, L1=1218, L2=2150 totaling 5057", () => {
      const result: Cube3DLayerSums = compute3DLayerSums(canonicalCube);

      expect(result.layer0).toBe(1689);
      expect(result.layer1).toBe(1218);
      expect(result.layer2).toBe(2150);
      expect(result.grandTotal).toBe(5057);
      expect(result.total).toBe(5057);
      expect(result.layers).toEqual([1689, 1218, 2150]);
      expect(result.layer0 + result.layer1 + result.layer2).toBe(5057);
    });

    it("computes layer sums on Line 1 partitioned cube: Layer 0 = 1530, Layer 1 = 1599, Layer 2 = 1928, Grand Total = 5057", () => {
      const result: Cube3DLayerSums = compute3DLayerSums(targetPartitionCube);

      expect(result.layer0).toBe(1530);
      expect(result.layer1).toBe(1599);
      expect(result.layer2).toBe(1928);
      expect(result.grandTotal).toBe(5057);
      expect(result.total).toBe(5057);
      expect(result.layers).toEqual([1530, 1599, 1928]);
      expect(result.layer0 + result.layer1 + result.layer2).toBe(5057);
    });

    it("computes exact layer sums on Greek Atbash 3D cube totaling Invariant 1766", () => {
      const result: Cube3DLayerSums = compute3DLayerSums(atbashCube);

      expect(result.layer0).toBe(1132);
      expect(result.layer1).toBe(477);
      expect(result.layer2).toBe(157);
      expect(result.grandTotal).toBe(1766);
      expect(result.total).toBe(1766);
      expect(result.layers).toEqual([1132, 477, 157]);
      expect(result.layer0 + result.layer1 + result.layer2).toBe(1766);
    });
  });

  describe("planar bilinear form equivalence", () => {
    it("satisfies 1^T M_z 1 bilinear form equivalence for each layer z", () => {
      const result = compute3DLayerSums(canonicalCube);

      for (let z = 0; z < 3; z++) {
        const layer = canonicalCube[z]!;
        const numericalMatrix = layer.map(row =>
          row.map(char => greekCharToIsopsephy(char))
        );
        const bilinearResult = bilinearSum({ matrix: numericalMatrix });
        const expectedLayerSum = bilinearResult.total;

        const actualLayerSum = z === 0 ? result.layer0 : z === 1 ? result.layer1 : result.layer2;
        expect(actualLayerSum).toBe(expectedLayerSum);
        expect(result.layers[z]).toBe(expectedLayerSum);
      }
    });
  });

  describe("dual invocation signatures", () => {
    it("supports direct cube array signature: compute3DLayerSums(cube)", () => {
      const res = compute3DLayerSums(canonicalCube);
      expect(res.grandTotal).toBe(5057);
    });

    it("supports parameter object signature: compute3DLayerSums({ cube })", () => {
      const res = compute3DLayerSums({ cube: canonicalCube });
      expect(res.grandTotal).toBe(5057);
      expect(res.layer0).toBe(1689);
      expect(res.layer1).toBe(1218);
      expect(res.layer2).toBe(2150);
    });

    it("produces identical results across both signatures", () => {
      const fromArray = compute3DLayerSums(canonicalCube);
      const fromObject = compute3DLayerSums({ cube: canonicalCube });
      expect(fromArray).toEqual(fromObject);
    });
  });

  describe("synthetic cubes, edge cases, and immutability", () => {
    it("computes correct sums for synthetic uniform cube (all Alpha = 1)", () => {
      const alphaCube: readonly (readonly (readonly string[])[])[] = [
        [["Α", "Α", "Α"], ["Α", "Α", "Α"], ["Α", "Α", "Α"]],
        [["Α", "Α", "Α"], ["Α", "Α", "Α"], ["Α", "Α", "Α"]],
        [["Α", "Α", "Α"], ["Α", "Α", "Α"], ["Α", "Α", "Α"]],
      ];
      const result = compute3DLayerSums(alphaCube);
      expect(result.layer0).toBe(9);
      expect(result.layer1).toBe(9);
      expect(result.layer2).toBe(9);
      expect(result.grandTotal).toBe(27);
      expect(result.total).toBe(27);
      expect(result.layers).toEqual([9, 9, 9]);
    });

    it("handles empty or sparse cube without throwing", () => {
      const emptyCube: readonly (readonly (readonly string[])[])[] = [];
      const result = compute3DLayerSums(emptyCube);
      expect(result.layer0).toBe(0);
      expect(result.layer1).toBe(0);
      expect(result.layer2).toBe(0);
      expect(result.grandTotal).toBe(0);
      expect(result.layers).toEqual([0, 0, 0]);
    });

    it("preserves immutability: does not mutate the input cube", () => {
      const clone = canonicalCube.map(layer => layer.map(row => [...row]));
      compute3DLayerSums(canonicalCube);
      expect(canonicalCube).toEqual(clone);
    });

    it("is strictly deterministic: multiple calls yield identical results", () => {
      const run1 = compute3DLayerSums(canonicalCube);
      const run2 = compute3DLayerSums(canonicalCube);
      expect(run1).toEqual(run2);
    });
  });
});
