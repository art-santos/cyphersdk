import { describe, expect, it } from "bun:test";
import { trace3DCubicRays, buildCubeRay } from "./trace-3d-cubic-rays.ts";
import type {
  Cube3DRay,
  Trace3DCubicRaysParams,
  Trace3DCubicRaysResult,
} from "./trace-3d-cubic-rays.types.ts";

describe("trace3DCubicRays component (Exhaustive 178 3D Cubic Ray Tracing)", () => {
  // Canonical sequential 3x3x3 plaintext cube for Revelation 22:21 Line 1:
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
  // 1. TOTAL RAY COUNT & TAXONOMY PARTITIONING (178 RAYS)
  // ============================================================================
  describe("Total Ray Count & Taxonomy Partitioning (178 Rays)", () => {
    it("traces exactly 178 total 3D ray trajectories across the 3x3x3 cube", () => {
      const rays: Trace3DCubicRaysResult = trace3DCubicRays(canonicalCube);
      expect(Array.isArray(rays)).toBe(true);
      expect(rays.length).toBe(178);
    });

    it("traces exactly 54 1D orthogonal rays (18 X + 18 Y + 18 Z, all length 3)", () => {
      const rays = trace3DCubicRays(canonicalCube);
      const orthogonalRays = rays.filter(r => r.type === "ORTHOGONAL_1D");

      expect(orthogonalRays.length).toBe(54);

      // Verify all 54 orthogonal rays have length 3
      for (const ray of orthogonalRays) {
        expect(ray.length).toBe(3);
        expect(ray.coordinates.length).toBe(3);
        expect(ray.characters.length).toBe(3);
        expect(ray.chars.length).toBe(3);
        expect(ray.values.length).toBe(3);
        expect(ray.algorithmType).toBe("ORTHOGONAL_1D");
        expect(ray.rayType).toBe("ORTHOGONAL_1D");
      }

      // 18 X lines (varying x, fixed z and y)
      const xRays = orthogonalRays.filter(r => r.id.startsWith("ORTH_X_"));
      expect(xRays.length).toBe(18);

      // 18 Y lines (varying y, fixed z and x)
      const yRays = orthogonalRays.filter(r => r.id.startsWith("ORTH_Y_"));
      expect(yRays.length).toBe(18);

      // 18 Z lines (varying z, fixed y and x)
      const zRays = orthogonalRays.filter(r => r.id.startsWith("ORTH_Z_"));
      expect(zRays.length).toBe(18);
    });

    it("traces exactly 108 2D planar face diagonals across 9 planes (12 per plane)", () => {
      const rays = trace3DCubicRays(canonicalCube);
      const planarRays = rays.filter(r => r.type === "PLANAR_DIAGONAL_2D");

      // 9 planes * 12 directed paths = 108
      expect(planarRays.length).toBe(108);

      for (const ray of planarRays) {
        expect(ray.algorithmType).toBe("PLANAR_DIAGONAL_2D");
        expect(ray.rayType).toBe("PLANAR_DIAGONAL_2D");
        expect(ray.plane).toBeDefined();
      }

      // Check length distribution: 36 length-3 (main + anti) and 72 length-2 (offset)
      const len3 = planarRays.filter(r => r.length === 3);
      const len2 = planarRays.filter(r => r.length === 2);
      expect(len3.length).toBe(36);
      expect(len2.length).toBe(72);
      expect(len3.length + len2.length).toBe(108);

      // Check plane distribution across 9 planes (3 XY, 3 XZ, 3 YZ)
      const planes = [
        "XY_Z0", "XY_Z1", "XY_Z2",
        "XZ_Y0", "XZ_Y1", "XZ_Y2",
        "YZ_X0", "YZ_X1", "YZ_X2",
      ];
      for (const plane of planes) {
        const inPlane = planarRays.filter(r => r.plane === plane);
        expect(inPlane.length).toBe(12);

        const inPlaneLen3 = inPlane.filter(r => r.length === 3);
        const inPlaneLen2 = inPlane.filter(r => r.length === 2);
        expect(inPlaneLen3.length).toBe(4);
        expect(inPlaneLen2.length).toBe(8);
      }
    });

    it("traces exactly 16 3D space diagonals (8 corner-to-corner len 3 + 8 radial len 2)", () => {
      const rays = trace3DCubicRays(canonicalCube);
      const spaceRays = rays.filter(r => r.type === "SPACE_DIAGONAL_3D");

      expect(spaceRays.length).toBe(16);

      const cornerToCorner = spaceRays.filter(r => r.id.startsWith("SPACE_CORNER_TO_CORNER_"));
      expect(cornerToCorner.length).toBe(8);
      for (const ray of cornerToCorner) {
        expect(ray.length).toBe(3);
      }

      const radial = spaceRays.filter(r => r.id.startsWith("SPACE_RADIAL_CORNER_"));
      expect(radial.length).toBe(8);
      for (const ray of radial) {
        expect(ray.length).toBe(2);
        // Second coordinate must be centroid (1, 1, 1)
        expect(ray.coordinates[1]).toEqual({ z: 1, y: 1, x: 1 });
      }
    });
  });

  // ============================================================================
  // 2. RAY PROPERTIES & VALUES VERIFICATION
  // ============================================================================
  describe("Ray Properties & Values Verification", () => {
    it("computes accurate character extractions and isopsephic values for X line", () => {
      const rays = trace3DCubicRays(canonicalCube);
      const firstX = rays.find(r => r.id === "ORTH_X_Z0_Y0_FWD")!;

      expect(firstX).toBeDefined();
      expect(firstX.characters).toEqual(["Η", "Χ", "Α"]);
      expect(firstX.chars).toEqual(["Η", "Χ", "Α"]);
      expect(firstX.word).toBe("ΗΧΑ");
      expect(firstX.text).toBe("ΗΧΑ");
      expect(firstX.values).toEqual([8, 600, 1]);
      expect(firstX.gematriaSum).toBe(609);
      expect(firstX.numericalSequence).toBe("Η: 8 + Χ: 600 + Α: 1 = 609");
      expect(firstX.direction).toBe("LTR");
    });

    it("computes accurate character extractions and isopsephic values for space diagonal", () => {
      const rays = trace3DCubicRays(canonicalCube);
      const space1Fwd = rays.find(r => r.id === "SPACE_CORNER_TO_CORNER_1_FWD")!;

      expect(space1Fwd).toBeDefined();
      expect(space1Fwd.characters).toEqual(["Η", "Ο", "Υ"]);
      expect(space1Fwd.values).toEqual([8, 70, 400]);
      expect(space1Fwd.gematriaSum).toBe(478);
      expect(space1Fwd.word).toBe("ΗΟΥ");
      expect(space1Fwd.direction).toBe("SPACE_DIAG_FWD");
    });

    it("supports Hebrew language valuations when requested", () => {
      const hebrewCube: readonly (readonly (readonly string[])[])[] = [
        [
          ["א", "ב", "ג"],
          ["ד", "ה", "ו"],
          ["ז", "ח", "ט"],
        ],
        [
          ["י", "כ", "ל"],
          ["מ", "נ", "ס"],
          ["ע", "פ", "צ"],
        ],
        [
          ["ק", "ר", "ש"],
          ["ת", "ך", "ם"],
          ["ן", "ף", "ץ"],
        ],
      ];

      const rays = trace3DCubicRays(hebrewCube, "hebrew");
      expect(rays.length).toBe(178);

      const firstX = rays.find(r => r.id === "ORTH_X_Z0_Y0_FWD")!;
      expect(firstX.characters).toEqual(["א", "ב", "ג"]);
      expect(firstX.values).toEqual([1, 2, 3]);
      expect(firstX.gematriaSum).toBe(6);
      expect(firstX.numericalSequence).toBe("א: 1 + ב: 2 + ג: 3 = 6");
    });

    it("includes dictionary matches when language='greek' is specified", () => {
      const rays = trace3DCubicRays(canonicalCube, "greek");
      expect(rays.length).toBe(178);

      // Verify each ray has proper boolean flag
      for (const ray of rays) {
        expect(typeof ray.hasDictionaryMatch).toBe("boolean");
      }

      // At least some rays in canonical Line 1 should match Greek lexicon
      const matched = rays.filter(r => r.hasDictionaryMatch);
      expect(matched.length).toBeGreaterThan(0);
      for (const ray of matched) {
        expect(ray.greekMatches).toBeDefined();
        expect(ray.greekMatches!.length).toBeGreaterThan(0);
      }
    });
  });

  // ============================================================================
  // 3. DUAL SIGNATURES (DIRECT VS PARAMS OBJECT)
  // ============================================================================
  describe("Dual Signatures", () => {
    it("accepts direct arguments: (cube, language?)", () => {
      const res = trace3DCubicRays(canonicalCube, "greek");
      expect(res.length).toBe(178);
    });

    it("accepts parameter object: ({ cube, language? })", () => {
      const params: Trace3DCubicRaysParams = {
        cube: canonicalCube,
        language: "greek",
      };
      const res = trace3DCubicRays(params);
      expect(res.length).toBe(178);
    });

    it("produces identical results between direct and parameter object invocations", () => {
      const direct = trace3DCubicRays(canonicalCube, "greek");
      const paramObj = trace3DCubicRays({ cube: canonicalCube, language: "greek" });

      expect(direct).toEqual(paramObj);
    });
  });

  // ============================================================================
  // 4. buildCubeRay FUNCTION TESTING
  // ============================================================================
  describe("buildCubeRay function", () => {
    it("builds a single ray with correct properties", () => {
      const coords = [
        { z: 0, y: 0, x: 0 },
        { z: 1, y: 1, x: 1 },
        { z: 2, y: 2, x: 2 },
      ];
      const ray: Cube3DRay = buildCubeRay(
        "TEST_RAY",
        "Test Ray Name",
        "SPACE_DIAGONAL_3D",
        coords,
        "SPACE_DIAG_FWD",
        canonicalCube,
        undefined,
        "greek"
      );

      expect(ray.id).toBe("TEST_RAY");
      expect(ray.name).toBe("Test Ray Name");
      expect(ray.type).toBe("SPACE_DIAGONAL_3D");
      expect(ray.algorithmType).toBe("SPACE_DIAGONAL_3D");
      expect(ray.rayType).toBe("SPACE_DIAGONAL_3D");
      expect(ray.coordinates).toEqual(coords);
      expect(ray.characters).toEqual(["Η", "Ο", "Υ"]);
      expect(ray.values).toEqual([8, 70, 400]);
      expect(ray.gematriaSum).toBe(478);
      expect(ray.word).toBe("ΗΟΥ");
      expect(ray.direction).toBe("SPACE_DIAG_FWD");
    });
  });
});
