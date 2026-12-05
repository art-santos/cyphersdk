/**
 * @file geometry-3d-4d.spec.ts
 * @description Outside-In BDD Behavioral Specification for 3D Cube and 4D Tesseract Feature.
 *
 * Asserts 3D cube planar layer sums, directed space diagonals, 4D tesseract
 * temple sanctuary partitioning, and the Keystone Hyper-Cross invariant $1331 = 11^3$.
 */

import { describe, expect, it } from "bun:test";
import {
  compute3DLayerSums,
  computeSpaceDiagonals,
  partitionTesseractTemple,
  computeKeystoneHyperCross,
  mod22,
} from "./geometry-3d-4d.service.ts";

describe("Feature: Geometry 3D & 4D Spatial Specifications", () => {
  // Canonical sequential 3x3x3 cube for Revelation 22:21 Line 1:
  // "ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥ" (27 uppercase Greek letters)
  const canonicalCube: readonly (readonly (readonly string[])[])[] = Object.freeze([
    // Layer 0 (z=0, Top Sheet): Η(8)+Χ(600)+Α(1)+Ρ(100)+Ι(10)+Σ(200)+Τ(300)+Ο(70)+Υ(400) = 1689
    Object.freeze([
      Object.freeze(["Η", "Χ", "Α"]),
      Object.freeze(["Ρ", "Ι", "Σ"]),
      Object.freeze(["Τ", "Ο", "Υ"]),
    ]),
    // Layer 1 (z=1, Middle Sheet): Κ(20)+Υ(400)+Ρ(100)+Ι(10)+Ο(70)+Υ(400)+Ι(10)+Η(8)+Σ(200) = 1218
    Object.freeze([
      Object.freeze(["Κ", "Υ", "Ρ"]),
      Object.freeze(["Ι", "Ο", "Υ"]),
      Object.freeze(["Ι", "Η", "Σ"]),
    ]),
    // Layer 2 (z=2, Bottom Sheet): Ο(70)+Υ(400)+Χ(600)+Ρ(100)+Ι(10)+Σ(200)+Τ(300)+Ο(70)+Υ(400) = 2150
    Object.freeze([
      Object.freeze(["Ο", "Υ", "Χ"]),
      Object.freeze(["Ρ", "Ι", "Σ"]),
      Object.freeze(["Τ", "Ο", "Υ"]),
    ]),
  ]);

  describe("Scenario: Ring Z/22Z Residue Preservation", () => {
    it("should compute safe non-negative residues in Z/22Z", () => {
      expect(mod22(0)).toBe(0);
      expect(mod22(22)).toBe(0);
      expect(mod22(-1)).toBe(21);
      expect(mod22(-22)).toBe(0);
      expect(mod22(23)).toBe(1);
    });
  });

  describe("Scenario: 3D Cube Layer Sums", () => {
    it("should evaluate planar bilinear layer sums and grand total", () => {
      // Given a 3x3x3 character cube
      // When layer sums are computed
      const result = compute3DLayerSums(canonicalCube);

      // Then layer sums match the expected values
      expect(result.layer0).toBe(1689);
      expect(result.layer1).toBe(1218);
      expect(result.layer2).toBe(2150);
      expect(result.grandTotal).toBe(5057);
    });
  });

  describe("Scenario: 3D Cube Directed Space Diagonals", () => {
    it("should compute 8 directed space diagonals traversing centroid (1, 1, 1)", () => {
      // Given a 3x3x3 character cube
      // When space diagonals are computed
      const diagonals = computeSpaceDiagonals(canonicalCube);

      // Then 8 directed space diagonals are generated
      expect(diagonals.length).toBe(8);

      // And each diagonal traverses exactly 3 coordinates passing through centroid
      for (const diag of diagonals) {
        expect(diag.length).toBe(3);
        expect(diag.coordinates.length).toBe(3);
        expect(diag.coordinates[1]).toEqual({ z: 1, y: 1, x: 1 });
        expect(diag.chars[1]).toBe("Ο");
        expect(diag.characters[1]).toBe("Ο");
        expect(diag.values[1]).toBe(70);
        expect(diag.sum).toBeGreaterThan(0);
      }
    });
  });

  describe("Scenario: 4D Tesseract Temple Sanctuary Partition", () => {
    it("should partition 16 tesseract vertices into Inner Sanctuary and Outer Wall", () => {
      // Given the canonical 16-vertex tesseract
      // When partitioned into temple facets
      const partition = partitionTesseractTemple();

      // Then Inner Sanctuary contains 4 vertices [5, 6, 9, 10]
      expect(partition.innerSanctuary.indices).toEqual([5, 6, 9, 10]);
      expect(partition.innerSanctuary.rawSum).toBe(122);
      expect(partition.innerSanctuary.keterTransfer).toBe(620);
      expect(partition.innerSanctuary.consecratedSum).toBe(742);

      // And Outer Wall contains 12 vertices
      expect(partition.outerWall.indices.length).toBe(12);
      expect(partition.outerWall.rawSum).toBe(3794);
      expect(partition.outerWall.consecratedSum).toBe(3174);

      // And Grand Total sum invariant 3916 is strictly conserved
      expect(partition.grandTotalSum).toBe(3916);
      expect(partition.isConserved).toBe(true);
    });
  });

  describe("Scenario: 4D Keystone Hyper-Cross", () => {
    it("should compute Keystone Hyper-Cross centered at Tav yielding 1331 = 11^3", () => {
      // Given the 4D hypercube topology
      // When evaluating the Keystone Hyper-Cross
      const result = computeKeystoneHyperCross();

      // Then Keystone Tav is vertex 2 with value 400
      expect(result.keystoneIndex).toBe(2);
      expect(result.keystoneValue).toBe(400);
      expect(result.keystoneChar).toBe("ת");

      // And has 4 orthogonal neighbors [3, 0, 6, 10]
      expect(result.degree).toBe(4);
      expect(result.neighborIndices).toEqual([3, 0, 6, 10]);
      expect(result.neighborSum).toBe(931);

      // And total hyper-cross sum is the Cube of Eleven: 1331 = 11^3
      expect(result.totalHyperCrossSum).toBe(1331);
      expect(result.isCubeOfEleven).toBe(true);
      expect(result.isHyperCrossCube).toBe(true);
    });
  });
});
