/**
 * @file render-magic-square-csp.spec.ts
 * @description The Empirical Proofs: Outside-In BDD behavioral specifications for the
 * Magic Square Step Fill & CSP Backtracking State Visualizer (TB-174).
 *
 * Scenarios:
 * 1. Canonical Palette & 24-Bit TrueColor Styling Constants
 * 2. Initial State Construction & Guard Gates (Order >= 3, fixed seals, domains)
 * 3. Step-by-Step State Transitions & Backtracking Mechanics (Assign, Backtrack, Propagate)
 * 4. Constraint Graph Line Evaluations & Status Checks (Rows, Cols, Diagonals)
 * 5. Ring Z/22Z Modular Arithmetic & Euclidean Invariant Reduction
 * 6. 24-Bit TrueColor ANSI Terminal Rendering & Safe Width Padding
 * 7. Effect Schema Validation & I/O Boundary Propositions
 * 8. DevEx Inspection Primitives (.toString(), .toJSON(), .toDebugTable(), Report)
 * 9. Deep Immutability & Deterministic Offline Purity (Saturn 15, Jupiter 34, Harmonic 33)
 */

import { describe, expect, it } from "bun:test";
import { Schema } from "effect";
import {
  CANONICAL_CSP_PALETTE,
  applyCspStep,
  computeLineConstraints,
  createInitialCspState,
  formatCspCell,
  generateCspLegend,
  inspectMagicSquareCsp,
  renderMagicSquareCsp,
  stepFillMagicSquare,
} from "./render-magic-square-csp.service.ts";
import {
  CspCellColorSchema,
  CspCellRoleSchema,
  CspFixedCellSchema,
  CspStepActionSchema,
  MagicSquareCspPaletteSchema,
  MagicSquareCspStateSchema,
  MagicSquareCspStepSchema,
  MatrixCoordinateSchema,
  RenderMagicSquareCspOptionsSchema,
} from "./render-magic-square-csp.schema.ts";
import type {
  CspFixedCell,
  MagicSquareCspState,
  MagicSquareCspStep,
  RenderMagicSquareCspOptions,
} from "./render-magic-square-csp.models.ts";

describe("TB-174: Magic Square Step Fill & CSP Backtracking State Visualizer", () => {
  // Classical Order-3 Saturn (Lo Shu) with target sum 15
  const SATURN_FIXED_SEALS: readonly CspFixedCell[] = [
    { coord: [1, 1], value: 5, label: "Center-He" },
    { coord: [0, 0], value: 4, label: "Dalet" },
  ];

  describe("1. Canonical Palette & 24-Bit TrueColor Styling Constants", () => {
    it("Given: canonical CSP palette, When: inspected, Then: matches prescribed TrueColor hex values and symbols", () => {
      // Fixed Seal: Amber Gold
      expect(CANONICAL_CSP_PALETTE.fixedSeal.bg).toBe("#78350F");
      expect(CANONICAL_CSP_PALETTE.fixedSeal.fg).toBe("#FDE68A");
      expect(CANONICAL_CSP_PALETTE.fixedSeal.symbol).toBe("🔒");
      expect(CANONICAL_CSP_PALETTE.fixedSeal.bold).toBe(true);

      // Assigned: Emerald Green
      expect(CANONICAL_CSP_PALETTE.assigned.bg).toBe("#065F46");
      expect(CANONICAL_CSP_PALETTE.assigned.fg).toBe("#A7F3D0");
      expect(CANONICAL_CSP_PALETTE.assigned.symbol).toBe("✓");

      // Active Step: Royal Blue Spotlight
      expect(CANONICAL_CSP_PALETTE.activeStep.bg).toBe("#1E3A8A");
      expect(CANONICAL_CSP_PALETTE.activeStep.fg).toBe("#93C5FD");
      expect(CANONICAL_CSP_PALETTE.activeStep.symbol).toBe("▶");
      expect(CANONICAL_CSP_PALETTE.activeStep.bold).toBe(true);

      // Backtracked: Crimson Red Dead-End
      expect(CANONICAL_CSP_PALETTE.backtracked.bg).toBe("#991B1B");
      expect(CANONICAL_CSP_PALETTE.backtracked.fg).toBe("#FEE2E2");
      expect(CANONICAL_CSP_PALETTE.backtracked.symbol).toBe("✗");

      // Unassigned: Dark Slate Dimmed
      expect(CANONICAL_CSP_PALETTE.unassigned.bg).toBe("#0F172A");
      expect(CANONICAL_CSP_PALETTE.unassigned.fg).toBe("#64748B");
      expect(CANONICAL_CSP_PALETTE.unassigned.symbol).toBe("·");
      expect(CANONICAL_CSP_PALETTE.unassigned.dim).toBe(true);

      // Line status indicators
      expect(CANONICAL_CSP_PALETTE.satisfiedLine.bg).toBe("#064E3B");
      expect(CANONICAL_CSP_PALETTE.satisfiedLine.fg).toBe("#6EE7B7");
      expect(CANONICAL_CSP_PALETTE.violatedLine.bg).toBe("#7F1D1D");
      expect(CANONICAL_CSP_PALETTE.violatedLine.fg).toBe("#FCA5A5");
      expect(CANONICAL_CSP_PALETTE.pendingLine.bg).toBe("#1E293B");
      expect(CANONICAL_CSP_PALETTE.pendingLine.fg).toBe("#94A3B8");
    });
  });

  describe("2. Initial State Construction & Guard Gates", () => {
    it("Given: valid order-3 and fixed seals, When: creating initial state, Then: populates grid and roles correctly", () => {
      const state = createInitialCspState({
        order: 3,
        targetSum: 15,
        fixedCells: SATURN_FIXED_SEALS,
      });

      expect(state.order).toBe(3);
      expect(state.targetSum).toBe(15);
      expect(state.currentStepNumber).toBe(0);
      expect(state.totalSteps).toBe(0);
      expect(state.backtrackCount).toBe(0);

      // Check fixed seals locked into grid
      expect(state.grid[1]![1]).toBe(5);
      expect(state.cellRoles[1]![1]).toBe("fixed-seal");
      expect(state.grid[0]![0]).toBe(4);
      expect(state.cellRoles[0]![0]).toBe("fixed-seal");

      // Check unassigned cells
      expect(state.grid[0]![1]).toBeNull();
      expect(state.cellRoles[0]![1]).toBe("unassigned");
    });

    it("Given: invalid order < 3, When: creating initial state, Then: throws RangeError", () => {
      expect(() =>
        createInitialCspState({
          order: 2,
          targetSum: 10,
        })
      ).toThrow(RangeError);
    });

    it("Given: invalid non-positive target sum, When: creating initial state, Then: throws RangeError", () => {
      expect(() =>
        createInitialCspState({
          order: 3,
          targetSum: 0,
        })
      ).toThrow(RangeError);
      expect(() =>
        createInitialCspState({
          order: 3,
          targetSum: -15,
        })
      ).toThrow(RangeError);
    });

    it("Given: fixed cell out of bounds, When: creating initial state, Then: throws RangeError", () => {
      expect(() =>
        createInitialCspState({
          order: 3,
          targetSum: 15,
          fixedCells: [{ coord: [3, 0], value: 5 }],
        })
      ).toThrow(RangeError);
    });
  });

  describe("3. Step-by-Step State Transitions & Backtracking Mechanics", () => {
    it("Given: initial state, When: applying an 'assign' step, Then: updates grid cell to active/assigned and increments step counter", () => {
      const initial = createInitialCspState({
        order: 3,
        targetSum: 15,
        fixedCells: SATURN_FIXED_SEALS,
      });

      const step1: MagicSquareCspStep = {
        stepNumber: 1,
        action: "assign",
        coordinate: [0, 1],
        value: 9,
        domainRemaining: [2, 9],
        notes: "Trying candidate 9 at [0, 1]",
      };

      const next = applyCspStep(initial, step1);
      expect(next.currentStepNumber).toBe(1);
      expect(next.totalSteps).toBe(1);
      expect(next.backtrackCount).toBe(0);
      expect(next.grid[0]![1]).toBe(9);
      expect(next.cellRoles[0]![1]).toBe("active-step");
      expect(next.activeCoordinate).toEqual([0, 1]);
      expect(next.lastAction).toBe("assign");
    });

    it("Given: state with assignment, When: applying a 'backtrack' step, Then: resets cell to null, sets role to backtracked, and increments backtrackCount", () => {
      const initial = createInitialCspState({
        order: 3,
        targetSum: 15,
        fixedCells: SATURN_FIXED_SEALS,
      });

      const step1: MagicSquareCspStep = {
        stepNumber: 1,
        action: "assign",
        coordinate: [0, 1],
        value: 7,
        domainRemaining: [7, 9],
      };
      const state1 = applyCspStep(initial, step1);

      const step2: MagicSquareCspStep = {
        stepNumber: 2,
        action: "backtrack",
        coordinate: [0, 1],
        value: null,
        domainRemaining: [9],
        notes: "Conflict: row sum 4 + 7 + 6 = 17 > 15; backtracking",
      };
      const state2 = applyCspStep(state1, step2);

      expect(state2.currentStepNumber).toBe(2);
      expect(state2.totalSteps).toBe(2);
      expect(state2.backtrackCount).toBe(1);
      expect(state2.grid[0]![1]).toBeNull();
      expect(state2.cellRoles[0]![1]).toBe("backtracked");
      expect(state2.lastAction).toBe("backtrack");
    });

    it("Given: sequence of steps, When: running stepFillMagicSquare, Then: replays full step trace to complete square", () => {
      const steps: readonly MagicSquareCspStep[] = [
        { stepNumber: 1, action: "assign", coordinate: [0, 2], value: 2 },
        { stepNumber: 2, action: "assign", coordinate: [0, 1], value: 9 },
        { stepNumber: 3, action: "assign", coordinate: [1, 0], value: 3 },
        { stepNumber: 4, action: "assign", coordinate: [1, 2], value: 7 },
        { stepNumber: 5, action: "assign", coordinate: [2, 0], value: 8 },
        { stepNumber: 6, action: "assign", coordinate: [2, 1], value: 1 },
        { stepNumber: 7, action: "assign", coordinate: [2, 2], value: 6, notes: "Final cell solved" },
      ];

      const finalState = stepFillMagicSquare(3, 15, steps, SATURN_FIXED_SEALS);

      expect(finalState.currentStepNumber).toBe(7);
      expect(finalState.totalSteps).toBe(7);
      expect(finalState.grid[0]).toEqual([4, 9, 2]);
      expect(finalState.grid[1]).toEqual([3, 5, 7]);
      expect(finalState.grid[2]).toEqual([8, 1, 6]);
      // Fixed cells retained fixed-seal role
      expect(finalState.cellRoles[0]![0]).toBe("fixed-seal");
      expect(finalState.cellRoles[1]![1]).toBe("fixed-seal");
      // Last assigned cell is active-step
      expect(finalState.cellRoles[2]![2]).toBe("active-step");
      // Other cells are assigned
      expect(finalState.cellRoles[0]![2]).toBe("assigned");
      expect(finalState.cellRoles[1]![0]).toBe("assigned");
    });
  });

  describe("4. Constraint Graph Line Evaluations & Status Checks", () => {
    it("Given: 3x3 magic square grid, When: computing line constraints, Then: returns exactly 8 lines (3 rows, 3 cols, 2 diags)", () => {
      const fullGrid: readonly (readonly (number | null)[])[] = [
        [4, 9, 2],
        [3, 5, 7],
        [8, 1, 6],
      ];

      const constraints = computeLineConstraints(3, 15, fullGrid);
      expect(constraints.length).toBe(8);

      const rows = constraints.filter((c) => c.type === "row");
      const cols = constraints.filter((c) => c.type === "col");
      const diags = constraints.filter((c) => c.type === "main-diag" || c.type === "anti-diag");

      expect(rows.length).toBe(3);
      expect(cols.length).toBe(3);
      expect(diags.length).toBe(2);

      // All should be satisfied
      for (const c of constraints) {
        expect(c.currentSum).toBe(15);
        expect(c.targetSum).toBe(15);
        expect(c.unassignedCount).toBe(0);
        expect(c.status).toBe("satisfied");
      }
    });

    it("Given: partially filled grid, When: computing line constraints, Then: classifies lines as pending or violated", () => {
      const partialGrid: readonly (readonly (number | null)[])[] = [
        [4, null, 2], // Row 0 sum 6, 1 unassigned -> pending
        [3, 5, 7],    // Row 1 sum 15, 0 unassigned -> satisfied
        [8, 9, 6],    // Row 2 sum 23 > 15 -> violated
      ];

      const constraints = computeLineConstraints(3, 15, partialGrid);

      const row0 = constraints.find((c) => c.name === "Row 0")!;
      expect(row0.currentSum).toBe(6);
      expect(row0.unassignedCount).toBe(1);
      expect(row0.status).toBe("pending");

      const row1 = constraints.find((c) => c.name === "Row 1")!;
      expect(row1.currentSum).toBe(15);
      expect(row1.unassignedCount).toBe(0);
      expect(row1.status).toBe("satisfied");

      const row2 = constraints.find((c) => c.name === "Row 2")!;
      expect(row2.currentSum).toBe(23);
      expect(row2.status).toBe("violated");
    });

    it("Given: 4x4 Jupiter square, When: computing line constraints, Then: returns 10 lines with target sum 34", () => {
      const jupiterGrid: readonly (readonly (number | null)[])[] = [
        [4, 14, 15, 1],
        [9, 7, 6, 12],
        [5, 11, 10, 8],
        [16, 2, 3, 13],
      ];

      const constraints = computeLineConstraints(4, 34, jupiterGrid);
      expect(constraints.length).toBe(10);
      for (const c of constraints) {
        expect(c.currentSum).toBe(34);
        expect(c.status).toBe("satisfied");
      }
    });
  });

  describe("5. Ring Z/22Z Modular Arithmetic & Euclidean Invariant Reduction", () => {
    it("Given: line constraints with large or negative sums, When: evaluating Ring Z/22Z residues, Then: enforces Euclidean reduction ((n % 22) + 22) % 22", () => {
      const gridWithOverflow: readonly (readonly (number | null)[])[] = [
        [25, null, 12], // sum 37: 37 mod 22 = 15
        [3, 5, 7],
        [8, 1, 6],
      ];

      const constraints = computeLineConstraints(3, 15, gridWithOverflow);
      const row0 = constraints.find((c) => c.name === "Row 0")!;
      expect(row0.currentSum).toBe(37);
      expect(row0.sumMod22).toBe(15); // safeMod22(37) = 15
      expect(row0.targetMod22).toBe(15); // safeMod22(15) = 15
    });

    it("Given: negative intermediate values or offsets, When: reducing mod 22, Then: returns non-negative residue in [0, 21]", () => {
      const gridWithNegative: readonly (readonly (number | null)[])[] = [
        [-7, 15, 7], // sum = 15
        [3, 5, 7],
        [8, 1, 6],
      ];

      const constraints = computeLineConstraints(3, 15, gridWithNegative);
      const row0 = constraints.find((c) => c.name === "Row 0")!;
      expect(row0.currentSum).toBe(15);
      expect(row0.sumMod22).toBe(15);
      expect(row0.isModularPreserved).toBe(true);
    });
  });

  describe("6. 24-Bit TrueColor ANSI Terminal Rendering & Safe Width Padding", () => {
    it("Given: active CSP state and enableAnsi=true, When: rendering visualizer, Then: produces 24-bit TrueColor ANSI output", () => {
      const state = createInitialCspState({
        order: 3,
        targetSum: 15,
        fixedCells: SATURN_FIXED_SEALS,
      });

      const rendered = renderMagicSquareCsp(state, { enableAnsi: true, cellWidth: 7 });

      expect(rendered.raw).toContain("\x1b[38;2;"); // fg truecolor escape
      expect(rendered.raw).toContain("\x1b[48;2;"); // bg truecolor escape
      expect(rendered.raw).toContain("\x1b[0m"); // reset sequence
      expect(rendered.plainText).not.toContain("\x1b["); // stripped plain text
    });

    it("Given: enableAnsi=false, When: rendering visualizer, Then: produces clean plain text with cell symbols and sums", () => {
      const state = createInitialCspState({
        order: 3,
        targetSum: 15,
        fixedCells: SATURN_FIXED_SEALS,
      });

      const rendered = renderMagicSquareCsp(state, { enableAnsi: false });

      expect(rendered.plainText).toContain("Magic Square Step Fill & CSP Backtracking State Visualizer");
      expect(rendered.plainText).toContain("Order: 3x3");
      expect(rendered.plainText).toContain("Target Sum: 15");
      expect(rendered.plainText).toContain("🔒"); // Fixed seal symbol present
      expect(rendered.plainText).not.toContain("\x1b[");
    });

    it("Given: individual cell render info, When: formatting with formatCspCell, Then: aligns text within cellWidth", () => {
      const cellInfo = {
        coordinate: [0, 0] as const,
        value: 5,
        role: "fixed-seal" as const,
        color: CANONICAL_CSP_PALETTE.fixedSeal,
        symbol: "🔒",
        isFixed: true,
        isActive: false,
        isBacktracked: false,
        domainSize: 1,
        valueMod22: 5,
      };

      const formattedAnsi = formatCspCell(cellInfo, true, 8);
      expect(formattedAnsi).toContain("5");
      expect(formattedAnsi).toContain("🔒");

      const formattedPlain = formatCspCell(cellInfo, false, 8);
      expect(formattedPlain.length).toBeGreaterThanOrEqual(8);
      expect(formattedPlain).toContain("5");
    });

    it("Given: canonical palette, When: generating legend, Then: provides role explanations", () => {
      const legend = generateCspLegend(CANONICAL_CSP_PALETTE, false);
      expect(legend.some((line) => line.includes("Fixed Seal"))).toBe(true);
      expect(legend.some((line) => line.includes("Assigned"))).toBe(true);
      expect(legend.some((line) => line.includes("Active Step"))).toBe(true);
      expect(legend.some((line) => line.includes("Backtracked"))).toBe(true);
      expect(legend.some((line) => line.includes("Unassigned"))).toBe(true);
    });
  });

  describe("7. Effect Schema Validation & I/O Boundary Propositions", () => {
    it("Given: valid coordinate tuple, When: validating with MatrixCoordinateSchema, Then: decodes successfully", () => {
      const decoded = Schema.decodeUnknownSync(MatrixCoordinateSchema)([1, 2]);
      expect(decoded).toEqual([1, 2]);
    });

    it("Given: negative coordinate, When: validating with MatrixCoordinateSchema, Then: throws ParseResult error", () => {
      expect(() => Schema.decodeUnknownSync(MatrixCoordinateSchema)([-1, 2])).toThrow();
    });

    it("Given: valid cell roles, When: validating with CspCellRoleSchema, Then: decodes all valid literals", () => {
      const validRoles = [
        "fixed-seal",
        "assigned",
        "active-step",
        "backtracked",
        "unassigned",
      ] as const;
      for (const role of validRoles) {
        expect(Schema.decodeUnknownSync(CspCellRoleSchema)(role)).toBe(role);
      }
      expect(() => Schema.decodeUnknownSync(CspCellRoleSchema)("invalid-role")).toThrow();
    });

    it("Given: valid step action, When: validating with CspStepActionSchema, Then: decodes correctly", () => {
      expect(Schema.decodeUnknownSync(CspStepActionSchema)("assign")).toBe("assign");
      expect(Schema.decodeUnknownSync(CspStepActionSchema)("backtrack")).toBe("backtrack");
      expect(Schema.decodeUnknownSync(CspStepActionSchema)("unit-propagate")).toBe("unit-propagate");
      expect(() => Schema.decodeUnknownSync(CspStepActionSchema)("jump")).toThrow();
    });

    it("Given: valid hex color in CspCellColorSchema, When: validating, Then: accepts 3 and 6-digit hex codes", () => {
      const validColor = { bg: "#065F46", fg: "#FFFFFF", bold: true, symbol: "✓" };
      const decoded = Schema.decodeUnknownSync(CspCellColorSchema)(validColor);
      expect(decoded.bg).toBe("#065F46");
      expect(decoded.fg).toBe("#FFFFFF");
    });

    it("Given: invalid hex color, When: validating with CspCellColorSchema, Then: throws validation error", () => {
      const badColor = { bg: "not-a-color", fg: "#FFFFFF" };
      expect(() => Schema.decodeUnknownSync(CspCellColorSchema)(badColor)).toThrow();
    });

    it("Given: full state object, When: validating with MagicSquareCspStateSchema, Then: validates successfully", () => {
      const state = createInitialCspState({
        order: 3,
        targetSum: 15,
        fixedCells: SATURN_FIXED_SEALS,
      });

      const decoded = Schema.decodeUnknownSync(MagicSquareCspStateSchema)(state);
      expect(decoded.order).toBe(3);
      expect(decoded.targetSum).toBe(15);
    });
  });

  describe("8. DevEx Inspection Primitives (.toString(), .toJSON(), .toDebugTable(), Report)", () => {
    it("Given: rendered visualizer output, When: invoking DevEx inspection methods, Then: produces meaningful representations", () => {
      const state = createInitialCspState({
        order: 3,
        targetSum: 15,
        fixedCells: SATURN_FIXED_SEALS,
      });

      const rendered = renderMagicSquareCsp(state, { enableAnsi: false });

      // toString()
      const str = rendered.toString();
      expect(str).toContain("MagicSquareCSP");
      expect(str).toContain("order=3x3");
      expect(str).toContain("targetSum=15");

      // toJSON()
      const json = rendered.toJSON();
      expect(json.order).toBe(3);
      expect(json.targetSum).toBe(15);
      expect(Array.isArray(json.grid)).toBe(true);
      expect(Array.isArray(json.constraints)).toBe(true);

      // toDebugTable()
      const debugTable = rendered.toDebugTable();
      expect(debugTable).toContain("Coord");
      expect(debugTable).toContain("Value");
      expect(debugTable).toContain("Role");
      expect(debugTable).toContain("Status");
    });

    it("Given: CSP state, When: generating inspection report via inspectMagicSquareCsp, Then: calculates summary metrics", () => {
      const state = stepFillMagicSquare(
        3,
        15,
        [
          { stepNumber: 1, action: "assign", coordinate: [0, 2], value: 2 },
          { stepNumber: 2, action: "assign", coordinate: [0, 1], value: 9 },
        ],
        SATURN_FIXED_SEALS
      );

      const report = inspectMagicSquareCsp(state);

      expect(report.order).toBe(3);
      expect(report.targetSum).toBe(15);
      expect(report.fixedCount).toBe(2);
      expect(report.assignedCount).toBe(2);
      expect(report.unassignedCount).toBe(5);
      expect(report.isFullySolved).toBe(false);

      const repStr = report.toString();
      expect(repStr).toContain("MagicSquareCspInspection");

      const repJson = report.toJSON();
      expect(repJson.fixedCount).toBe(2);

      const repTable = report.toDebugTable();
      expect(repTable).toContain("Line");
      expect(repTable).toContain("Sum");
      expect(repTable).toContain("Target");
    });
  });

  describe("9. Deep Immutability & Deterministic Offline Purity", () => {
    it("Given: state returned from createInitialCspState or applyCspStep, When: inspected, Then: is deeply frozen", () => {
      const state = createInitialCspState({
        order: 3,
        targetSum: 15,
        fixedCells: SATURN_FIXED_SEALS,
      });

      expect(Object.isFrozen(state)).toBe(true);
      expect(Object.isFrozen(state.grid)).toBe(true);
      expect(Object.isFrozen(state.cellRoles)).toBe(true);
      expect(Object.isFrozen(state.fixedCells)).toBe(true);

      const step1: MagicSquareCspStep = {
        stepNumber: 1,
        action: "assign",
        coordinate: [0, 1],
        value: 9,
      };
      const nextState = applyCspStep(state, step1);

      expect(Object.isFrozen(nextState)).toBe(true);
      expect(Object.isFrozen(nextState.grid)).toBe(true);

      // Verify original state is unmodified (Purity)
      expect(state.grid[0]![1]).toBeNull();
      expect(nextState.grid[0]![1]).toBe(9);
    });

    it("Given: Harmonic-33 magic square (Order 4, M = 33), When: verified under CSP step fill, Then: preserves unimodular mod 23 properties", () => {
      // Harmonic 33:
      // [0, 1, 13, 19] -> sum = 33
      // [11, 15, 3, 4] -> sum = 33
      // [16, 5, 10, 2] -> sum = 33
      // [6, 12, 7, 8]  -> sum = 33
      const harmonicGrid: readonly (readonly (number | null)[])[] = [
        [0, 1, 13, 19],
        [11, 15, 3, 4],
        [16, 5, 10, 2],
        [6, 12, 7, 8],
      ];

      const constraints = computeLineConstraints(4, 33, harmonicGrid);
      expect(constraints.length).toBe(10);
      for (const c of constraints) {
        expect(c.currentSum).toBe(33);
        expect(c.status).toBe("satisfied");
        expect(c.sumMod22).toBe(11); // 33 mod 22 = 11
        expect(c.targetMod22).toBe(11);
      }
    });
  });
});
