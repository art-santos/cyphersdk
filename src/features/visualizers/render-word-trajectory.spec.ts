/**
 * @file render-word-trajectory.spec.ts
 * @description The Empirical Proofs: Outside-In BDD behavioral specifications for the
 * Arrow-Free Color Trajectory Renderer (Emerald ① ➔ Mint ② ➔ Jade ③) (TB-168).
 *
 * Scenarios:
 * 1. Arrow-Free Color & Symbol Encoding (Emerald ①, Mint ②, Jade ③)
 * 2. Circled Step Progression & Multi-Cell Tracing
 * 3. Cross-Word Intersections (Royal Violet ✦ at collision coordinates)
 * 4. 24-Bit TrueColor ANSI Rendering & Terminal Escapes
 * 5. Arrow-Free Reading Flow & Plaintext Extraction (Zero Cluttering Arrows)
 * 6. Ring Z/22Z Modular Coordinate Invariants & Euclidean Reductions
 * 7. Effect Schema Validation & I/O Boundary Propositions
 * 8. DevEx Inspection Primitives (.toString(), .toJSON(), .toDebugTable(), Legend)
 * 9. Immutability & Deterministic Offline Purity
 */

import { describe, expect, it } from "bun:test";
import { Schema } from "effect";
import {
  CANONICAL_TRAJECTORY_PALETTE,
  CIRCLED_DIGITS,
  buildTrajectoryCellMap,
  formatTrajectoryCell,
  generateTrajectoryLegend,
  getCircledStepNumber,
  inspectTrajectory,
  normalizeRingCoordinate,
  renderMultipleWordTrajectories,
  renderWordTrajectory,
  resolveCellSymbol,
  resolveTrajectoryRole,
} from "./render-word-trajectory.service.ts";
import {
  CoordinateSchema,
  RenderTrajectoryOptionsSchema,
  TrajectoryCellColorSchema,
  TrajectoryPaletteSchema,
  TrajectoryRoleSchema,
  WordTrajectorySchema,
} from "./render-word-trajectory.schema.ts";
import type {
  RenderTrajectoryOptions,
  TrajectoryCellRenderInfo,
  WordTrajectory,
} from "./render-word-trajectory.models.ts";

describe("TB-168: Arrow-Free Color Trajectory Renderer (Emerald ① ➔ Mint ② ➔ Jade ③)", () => {
  const SAMPLE_4X4_MATRIX: readonly (readonly string[])[] = [
    ["מ", "ר", "א", "ש"],
    ["י", "ת", "ב", "ר"],
    ["א", "א", "ל", "ה"],
    ["י", "ם", "א", "ת"],
  ];

  describe("1. Arrow-Free Color & Symbol Encoding (Emerald ① ➔ Mint ② ➔ Jade ③)", () => {
    it("Given: canonical palette constants, When: inspected, Then: matches exact hex codes and symbols", () => {
      expect(CANONICAL_TRAJECTORY_PALETTE.start.bg).toBe("#065F46");
      expect(CANONICAL_TRAJECTORY_PALETTE.start.fg).toBe("#FFFFFF");
      expect(CANONICAL_TRAJECTORY_PALETTE.start.symbol).toBe("①");

      expect(CANONICAL_TRAJECTORY_PALETTE.body.bg).toBe("#047857");
      expect(CANONICAL_TRAJECTORY_PALETTE.body.fg).toBe("#F0FDF4");
      expect(CANONICAL_TRAJECTORY_PALETTE.body.symbol).toBe("②");

      expect(CANONICAL_TRAJECTORY_PALETTE.end.bg).toBe("#0F766E");
      expect(CANONICAL_TRAJECTORY_PALETTE.end.fg).toBe("#F8FAFC");
      expect(CANONICAL_TRAJECTORY_PALETTE.end.symbol).toBe("③");

      expect(CANONICAL_TRAJECTORY_PALETTE.intersection.bg).toBe("#4C1D95");
      expect(CANONICAL_TRAJECTORY_PALETTE.intersection.fg).toBe("#E9D5FF");
      expect(CANONICAL_TRAJECTORY_PALETTE.intersection.symbol).toBe("✦");
    });

    it("Given: step index within a 3-letter triliteral root, When: resolving roles, Then: maps 0 ➔ start, 1 ➔ body, 2 ➔ end", () => {
      expect(resolveTrajectoryRole(0, 3)).toBe("start");
      expect(resolveTrajectoryRole(1, 3)).toBe("body");
      expect(resolveTrajectoryRole(2, 3)).toBe("end");
    });

    it("Given: single-cell trajectory (length 1), When: resolving role, Then: resolves to start", () => {
      expect(resolveTrajectoryRole(0, 1)).toBe("start");
    });

    it("Given: 2-cell trajectory, When: resolving roles, Then: maps 0 ➔ start and 1 ➔ end", () => {
      expect(resolveTrajectoryRole(0, 2)).toBe("start");
      expect(resolveTrajectoryRole(1, 2)).toBe("end");
    });
  });

  describe("2. Circled Step Progression & Multi-Cell Tracing", () => {
    it("Given: step numbers 1 through 10, When: getCircledStepNumber called, Then: returns corresponding unicode circled glyphs", () => {
      expect(getCircledStepNumber(1)).toBe("①");
      expect(getCircledStepNumber(2)).toBe("②");
      expect(getCircledStepNumber(3)).toBe("③");
      expect(getCircledStepNumber(5)).toBe("⑤");
      expect(getCircledStepNumber(10)).toBe("⑩");
      expect(getCircledStepNumber(20)).toBe("⑳");
    });

    it("Given: step number beyond 20, When: called, Then: falls back to paren-enclosed string '(21)'", () => {
      expect(getCircledStepNumber(21)).toBe("(21)");
      expect(getCircledStepNumber(42)).toBe("(42)");
    });

    it("Given: role and step index, When: resolveCellSymbol is called, Then: returns role-appropriate symbol", () => {
      expect(resolveCellSymbol("start", 0, 3)).toBe("①");
      expect(resolveCellSymbol("body", 1, 4)).toBe("②");
      expect(resolveCellSymbol("body", 2, 4)).toBe("③");
      expect(resolveCellSymbol("end", 3, 4)).toBe("④");
      expect(resolveCellSymbol("intersection", 1, 3)).toBe("✦");
    });
  });

  describe("3. Cross-Word Intersections (Royal Violet ✦ at collision coordinates)", () => {
    it("Given: two intersecting word trajectories at coordinate [1, 2], When: building cell map, Then: marks [1, 2] as intersection", () => {
      const trajA: WordTrajectory = {
        id: "word-a",
        word: "אמת",
        path: [
          [1, 1],
          [1, 2],
          [1, 3],
        ],
      };
      const trajB: WordTrajectory = {
        id: "word-b",
        word: "שבת",
        path: [
          [0, 2],
          [1, 2],
          [2, 2],
        ],
      };

      const cellMap = buildTrajectoryCellMap([trajA, trajB]);
      const intersection = cellMap.get("1,2");

      expect(intersection).toBeDefined();
      expect(intersection?.isIntersection).toBe(true);
      expect(intersection?.role).toBe("intersection");
      expect(intersection?.symbol).toBe("✦");
      expect(intersection?.color.bg).toBe("#4C1D95");
      expect(intersection?.color.fg).toBe("#E9D5FF");
      expect(intersection?.trajectoryIds).toEqual(["word-a", "word-b"]);
    });

    it("Given: non-intersecting cells, When: inspecting cell map, Then: retains individual trajectory identities", () => {
      const trajA: WordTrajectory = {
        id: "word-a",
        word: "שלם",
        path: [
          [0, 0],
          [0, 1],
          [0, 2],
        ],
      };

      const cellMap = buildTrajectoryCellMap([trajA]);
      const startCell = cellMap.get("0,0");
      const bodyCell = cellMap.get("0,1");
      const endCell = cellMap.get("0,2");

      expect(startCell?.role).toBe("start");
      expect(startCell?.color.bg).toBe("#065F46");
      expect(startCell?.symbol).toBe("①");

      expect(bodyCell?.role).toBe("body");
      expect(bodyCell?.color.bg).toBe("#047857");
      expect(bodyCell?.symbol).toBe("②");

      expect(endCell?.role).toBe("end");
      expect(endCell?.color.bg).toBe("#0F766E");
      expect(endCell?.symbol).toBe("③");
    });
  });

  describe("4. 24-Bit TrueColor ANSI Rendering & Terminal Escapes", () => {
    it("Given: matrix and word trajectory, When: renderWordTrajectory called with ANSI enabled, Then: outputs 24-bit TrueColor escapes", () => {
      const traj: WordTrajectory = {
        id: "word-1",
        word: "ראש",
        path: [
          [0, 1],
          [0, 2],
          [0, 3],
        ],
      };

      const result = renderWordTrajectory(SAMPLE_4X4_MATRIX, traj, { enableAnsi: true });

      // Start: #065F46 -> 6, 95, 70
      expect(result.raw).toContain("\x1b[48;2;6;95;70m");
      // Body: #047857 -> 4, 120, 87
      expect(result.raw).toContain("\x1b[48;2;4;120;87m");
      // End: #0F766E -> 15, 118, 110
      expect(result.raw).toContain("\x1b[48;2;15;118;110m");
      // ANSI Reset
      expect(result.raw).toContain("\x1b[0m");
    });

    it("Given: multiple intersecting trajectories, When: rendered, Then: outputs Royal Violet ANSI escapes for intersection", () => {
      const trajA: WordTrajectory = {
        id: "h-ray",
        word: "מרא",
        path: [
          [0, 0],
          [0, 1],
          [0, 2],
        ],
      };
      const trajB: WordTrajectory = {
        id: "v-ray",
        word: "רתי",
        path: [
          [0, 1],
          [1, 1],
          [2, 1],
        ],
      };

      const result = renderMultipleWordTrajectories(
        SAMPLE_4X4_MATRIX,
        [trajA, trajB],
        { enableAnsi: true }
      );

      // Royal Violet: #4C1D95 -> 76, 29, 149
      expect(result.raw).toContain("\x1b[48;2;76;29;149m");
      expect(result.intersections).toHaveLength(1);
      expect(result.intersections[0]).toEqual([0, 1]);
    });

    it("Given: custom palette overrides, When: rendered, Then: uses custom TrueColor values", () => {
      const traj: WordTrajectory = {
        id: "custom-word",
        word: "מר",
        path: [
          [0, 0],
          [0, 1],
        ],
      };

      const result = renderWordTrajectory(SAMPLE_4X4_MATRIX, traj, {
        enableAnsi: true,
        customPalette: {
          start: { bg: "#FF0000", fg: "#FFFFFF", symbol: "▶" },
        },
      });

      // Custom red: #FF0000 -> 255, 0, 0
      expect(result.raw).toContain("\x1b[48;2;255;0;0m");
      expect(result.raw).toContain("▶");
    });
  });

  describe("5. Arrow-Free Reading Flow & Plaintext Extraction (Zero Cluttering Arrows)", () => {
    it("Given: rendered matrix, When: inspecting plainText, Then: contains zero ASCII arrows or connectors", () => {
      const traj: WordTrajectory = {
        id: "ray-1",
        word: "אמת",
        path: [
          [1, 1],
          [1, 2],
          [1, 3],
        ],
      };

      const result = renderWordTrajectory(SAMPLE_4X4_MATRIX, traj, { enableAnsi: true });

      // No arrows allowed!
      expect(result.plainText).not.toContain("▲");
      expect(result.plainText).not.toContain("▼");
      expect(result.plainText).not.toContain("►");
      expect(result.plainText).not.toContain("◄");
      expect(result.plainText).not.toContain("──►");
      expect(result.plainText).not.toContain("┌───┘");
      expect(result.plainText).not.toContain("-->");
      expect(result.plainText).not.toContain("->");

      // Contains circled numbers
      expect(result.plainText).toContain("①");
      expect(result.plainText).toContain("②");
      expect(result.plainText).toContain("③");
    });

    it("Given: enableAnsi set to false, When: rendered, Then: raw string matches plainText without escape sequences", () => {
      const traj: WordTrajectory = {
        id: "ray-no-ansi",
        word: "שלם",
        path: [
          [0, 0],
          [0, 1],
          [0, 2],
        ],
      };

      const result = renderWordTrajectory(SAMPLE_4X4_MATRIX, traj, { enableAnsi: false });
      expect(result.raw).not.toContain("\x1b[");
      expect(result.raw).toBe(result.plainText);
    });
  });

  describe("6. Ring Z/22Z Modular Coordinate Invariants & Euclidean Reductions", () => {
    it("Given: coordinates with negative or out-of-bounds indices, When: normalized via normalizeRingCoordinate, Then: wraps via Euclidean safeMod22", () => {
      // 4x4 matrix dimensions
      const norm1 = normalizeRingCoordinate(-1, 0, 4, 4);
      expect(norm1).toEqual([3, 0]);

      const norm2 = normalizeRingCoordinate(0, -2, 4, 4);
      expect(norm2).toEqual([0, 2]);

      const norm3 = normalizeRingCoordinate(5, 6, 4, 4);
      expect(norm3).toEqual([1, 2]);

      const norm4 = normalizeRingCoordinate(-4, -8, 4, 4);
      expect(norm4).toEqual([0, 0]);
    });

    it("Given: numerical matrix with Ring Z/22Z ordinals, When: rendered, Then: formats cell values correctly", () => {
      const numericMatrix: readonly (readonly number[])[] = [
        [0, 21, 10],
        [5, 15, 20],
      ];
      const traj: WordTrajectory = {
        id: "num-ray",
        word: "0-21",
        path: [
          [0, 0],
          [0, 1],
        ],
      };

      const result = renderWordTrajectory(numericMatrix, traj, { enableAnsi: false });
      expect(result.plainText).toContain("① 0");
      expect(result.plainText).toContain("② 21");
    });
  });

  describe("7. Effect Schema Validation & I/O Boundary Propositions", () => {
    it("Given: valid WordTrajectory, When: validated via WordTrajectorySchema, Then: succeeds", () => {
      const validTraj = {
        id: "test-traj",
        word: "אמת",
        path: [
          [0, 0],
          [0, 1],
          [0, 2],
        ],
        gematria: 441,
        tier: 1,
        direction: "horizontal",
      };

      const decoded = Schema.decodeUnknownSync(WordTrajectorySchema)(validTraj);
      expect(decoded.id).toBe("test-traj");
      expect(decoded.path).toHaveLength(3);
      expect(decoded.tier).toBe(1);
    });

    it("Given: empty path or empty id, When: validated, Then: throws ParseError", () => {
      const emptyPath = {
        id: "empty",
        word: "word",
        path: [],
      };
      expect(() => Schema.decodeUnknownSync(WordTrajectorySchema)(emptyPath)).toThrow();

      const emptyId = {
        id: "",
        word: "word",
        path: [[0, 0]],
      };
      expect(() => Schema.decodeUnknownSync(WordTrajectorySchema)(emptyId)).toThrow();
    });

    it("Given: invalid coordinate (negative or floating), When: validated in CoordinateSchema, Then: throws ParseError", () => {
      expect(() => Schema.decodeUnknownSync(CoordinateSchema)([-1, 2])).toThrow();
      expect(() => Schema.decodeUnknownSync(CoordinateSchema)([1.5, 2])).toThrow();
    });

    it("Given: valid TrajectoryRole, When: validated in TrajectoryRoleSchema, Then: succeeds", () => {
      expect(Schema.decodeUnknownSync(TrajectoryRoleSchema)("start")).toBe("start");
      expect(Schema.decodeUnknownSync(TrajectoryRoleSchema)("body")).toBe("body");
      expect(Schema.decodeUnknownSync(TrajectoryRoleSchema)("end")).toBe("end");
      expect(Schema.decodeUnknownSync(TrajectoryRoleSchema)("intersection")).toBe("intersection");
      expect(() => Schema.decodeUnknownSync(TrajectoryRoleSchema)("other")).toThrow();
    });

    it("Given: valid TrajectoryPalette, When: validated via TrajectoryPaletteSchema, Then: succeeds", () => {
      const decoded = Schema.decodeUnknownSync(TrajectoryPaletteSchema)(CANONICAL_TRAJECTORY_PALETTE);
      expect(decoded.start.bg).toBe("#065F46");
    });
  });

  describe("8. DevEx Inspection Primitives (.toString(), .toJSON(), .toDebugTable(), Legend)", () => {
    it("Given: rendered matrix result, When: invoking DevEx methods, Then: outputs formatted strings and structured JSON", () => {
      const traj: WordTrajectory = {
        id: "traj-inspect",
        word: "ברא",
        path: [
          [1, 0],
          [1, 1],
          [1, 2],
        ],
      };

      const result = renderWordTrajectory(SAMPLE_4X4_MATRIX, traj);

      expect(result.toString()).toContain("RenderedMatrixOutput");
      expect(result.toString()).toContain("4x4");

      const json = result.toJSON();
      expect(json.rows).toBe(4);
      expect(json.cols).toBe(4);
      expect(Array.isArray(json.trajectories)).toBe(true);

      const table = result.toDebugTable();
      expect(table).toContain("+------------------+");
      expect(table).toContain("TRAJECTORY");
      expect(table).toContain("traj-inspect");
    });

    it("Given: trajectory inspection report via inspectTrajectory, When: called, Then: provides complete DevEx metadata", () => {
      const traj: WordTrajectory = {
        id: "inspect-me",
        word: "אמת",
        path: [
          [0, 0],
          [1, 1],
          [2, 2],
        ],
      };

      const report = inspectTrajectory([traj], 4, 4);
      expect(report.toString()).toContain("TrajectoryInspection");
      expect(report.totalTrajectories).toBe(1);
      expect(report.totalCellsCovered).toBe(3);
      expect(report.hasIntersections).toBe(false);

      const table = report.toDebugTable();
      expect(table).toContain("PROPERTY");
      expect(table).toContain("TOTAL TRAJECTORIES");
    });

    it("Given: generateTrajectoryLegend, When: called, Then: generates color-annotated legend string", () => {
      const legend = generateTrajectoryLegend(undefined, false);
      expect(legend).toContain("① Start (#065F46)");
      expect(legend).toContain("② Body (#047857)");
      expect(legend).toContain("③ End (#0F766E)");
      expect(legend).toContain("✦ Intersection (#4C1D95)");
    });
  });

  describe("9. Immutability & Deterministic Offline Purity", () => {
    it("Given: trajectory data structures, When: created, Then: outputs are frozen and mutation-proof", () => {
      const traj: WordTrajectory = {
        id: "freeze-test",
        word: "אמת",
        path: [
          [0, 0],
          [0, 1],
        ],
      };

      const result = renderWordTrajectory(SAMPLE_4X4_MATRIX, traj);
      expect(Object.isFrozen(result.cells)).toBe(true);
      expect(Object.isFrozen(result.trajectories)).toBe(true);
      expect(Object.isFrozen(result.intersections)).toBe(true);
    });
  });
});
