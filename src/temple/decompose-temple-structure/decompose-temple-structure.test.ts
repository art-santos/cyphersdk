import { describe, expect, it } from "bun:test";
import { bilinearSum } from "../../matrix-engine/bilinear-sum/index.ts";
import { hadamardProduct } from "../../matrix-engine/hadamard-product/index.ts";
import {
  CANONICAL_KEYSTONE_HEBREW_MATRIX,
  CANONICAL_KEYSTONE_NUMERICAL_GRID,
} from "../../keystone/filter-keystone-word-paths/index.ts";
import { decomposeTempleStructure } from "./decompose-temple-structure.ts";
import {
  CANONICAL_GATE_COORDINATES,
  CANONICAL_INNER_COORDINATES,
  CANONICAL_TEMPLE_THRONE_PROJECTOR,
  CANONICAL_TEMPLE_WALL_PROJECTOR,
  INNER_SANCTUARY_PHRASE,
  OUTER_WALL_PHRASE,
  TEMPLE_CONSECRATED_INNER_SUM,
  TEMPLE_CONSECRATED_OUTER_SUM,
  TEMPLE_KETER_TRANSFER,
  TEMPLE_RAW_INNER_SUM,
  TEMPLE_RAW_OUTER_SUM,
  TEMPLE_TOTAL_INVARIANT,
  type DecomposeTempleStructureParams,
  type DecomposeTempleStructureResult,
} from "./decompose-temple-structure.types.ts";

describe("decomposeTempleStructure", () => {
  // ============================================================================
  // 1. CANONICAL KEYSTONE ARCHITECTURE & INVARIANT CONSERVATION
  // ============================================================================
  describe("Canonical Keystone Architecture & Invariant Conservation", () => {
    it("should decompose canonical 4x4 matrix into 12 outer wall cells and 4 inner sanctuary cells", () => {
      const result = decomposeTempleStructure();

      expect(result.outerWall.coordinates.length).toBe(12);
      expect(result.outerWall.cells.length).toBe(12);
      expect(result.innerSanctuary.coordinates.length).toBe(4);
      expect(result.innerSanctuary.cells.length).toBe(4);
      expect(result.allCells.length).toBe(16);
    });

    it("should verify raw outer wall sum is 3794 and raw inner sanctuary sum is 122", () => {
      const result = decomposeTempleStructure();

      expect(result.outerWall.rawSum).toBe(TEMPLE_RAW_OUTER_SUM);
      expect(result.outerWall.rawSum).toBe(3794);

      expect(result.innerSanctuary.rawSum).toBe(TEMPLE_RAW_INNER_SUM);
      expect(result.innerSanctuary.rawSum).toBe(122);
    });

    it("should assert raw total invariant sum: 3794 + 122 = 3916", () => {
      const result = decomposeTempleStructure();

      expect(result.rawTotalSum).toBe(TEMPLE_TOTAL_INVARIANT);
      expect(result.rawTotalSum).toBe(3916);
      expect(result.outerWall.rawSum + result.innerSanctuary.rawSum).toBe(3916);
      expect(result.isRawInvariantValid).toBe(true);
    });

    it("should apply Keter energy transfer (620) to consecrate outer wall (3174) and inner sanctuary (742)", () => {
      const result = decomposeTempleStructure();

      expect(result.keterTransfer).toBe(TEMPLE_KETER_TRANSFER);
      expect(result.keterTransfer).toBe(620);

      expect(result.outerWall.keterTransfer).toBe(-620);
      expect(result.outerWall.consecratedSum).toBe(TEMPLE_CONSECRATED_OUTER_SUM);
      expect(result.outerWall.consecratedSum).toBe(3174);
      expect(result.outerWall.consecratedSum).toBe(3794 - 620);

      expect(result.innerSanctuary.keterTransfer).toBe(620);
      expect(result.innerSanctuary.consecratedSum).toBe(TEMPLE_CONSECRATED_INNER_SUM);
      expect(result.innerSanctuary.consecratedSum).toBe(742);
      expect(result.innerSanctuary.consecratedSum).toBe(122 + 620);
    });

    it("should assert consecrated invariant sum conservation: 3174 + 742 = 3916", () => {
      const result = decomposeTempleStructure();

      expect(result.consecratedTotalSum).toBe(TEMPLE_TOTAL_INVARIANT);
      expect(result.consecratedTotalSum).toBe(3916);
      expect(result.outerWall.consecratedSum + result.innerSanctuary.consecratedSum).toBe(3916);
      expect(result.isConsecratedInvariantValid).toBe(true);
    });
  });

  // ============================================================================
  // 2. BILINEAR IDEMPOTENT PROJECTOR DECOMPOSITION (Matrix Multiplication Law)
  // ============================================================================
  describe("Bilinear Idempotent Projector Decomposition", () => {
    it("proves \Sigma_{wall} = 1^T (M ⊙ \Pi_{wall}) 1 = 3794 via matrix engine operators", () => {
      const wallMatrix = hadamardProduct({
        a: CANONICAL_KEYSTONE_NUMERICAL_GRID,
        b: CANONICAL_TEMPLE_WALL_PROJECTOR,
      });
      const wallSum = bilinearSum({ matrix: wallMatrix });

      expect(wallSum.total).toBe(3794);
      const result = decomposeTempleStructure();
      expect(result.outerWall.rawSum).toBe(wallSum.total);
    });

    it("proves \Sigma_{throne} = 1^T (M ⊙ \Pi_{throne}) 1 = 122 via matrix engine operators", () => {
      const throneMatrix = hadamardProduct({
        a: CANONICAL_KEYSTONE_NUMERICAL_GRID,
        b: CANONICAL_TEMPLE_THRONE_PROJECTOR,
      });
      const throneSum = bilinearSum({ matrix: throneMatrix });

      expect(throneSum.total).toBe(122);
      const result = decomposeTempleStructure();
      expect(result.innerSanctuary.rawSum).toBe(throneSum.total);
    });

    it("proves partition orthogonality: \Pi_{wall} ⊙ \Pi_{throne} = 0 and \Pi_{wall} + \Pi_{throne} = J", () => {
      const overlap = hadamardProduct({
        a: CANONICAL_TEMPLE_WALL_PROJECTOR,
        b: CANONICAL_TEMPLE_THRONE_PROJECTOR,
      });
      const overlapSum = bilinearSum({ matrix: overlap });
      expect(overlapSum.total).toBe(0);

      // Total sum of projector J is 16
      const allProjectorSum =
        bilinearSum({ matrix: CANONICAL_TEMPLE_WALL_PROJECTOR }).total +
        bilinearSum({ matrix: CANONICAL_TEMPLE_THRONE_PROJECTOR }).total;
      expect(allProjectorSum).toBe(16);
    });
  });

  // ============================================================================
  // 3. DUAL SIGNATURES & POLYMORPHIC INVOCATION
  // ============================================================================
  describe("Dual Signatures & Polymorphic Invocation", () => {
    it("supports zero-argument invocation defaulting to canonical keystone matrices", () => {
      const result: DecomposeTempleStructureResult = decomposeTempleStructure();
      expect(result.rawTotalSum).toBe(3916);
      expect(result.consecratedTotalSum).toBe(3916);
    });

    it("supports positional invocation: decomposeTempleStructure(matrix, numGrid)", () => {
      const result = decomposeTempleStructure(
        CANONICAL_KEYSTONE_HEBREW_MATRIX,
        CANONICAL_KEYSTONE_NUMERICAL_GRID
      );
      expect(result.rawTotalSum).toBe(3916);
      expect(result.outerWall.rawSum).toBe(3794);
      expect(result.innerSanctuary.rawSum).toBe(122);
    });

    it("supports parameter object invocation: decomposeTempleStructure({ matrix, numGrid })", () => {
      const params: DecomposeTempleStructureParams = {
        matrix: CANONICAL_KEYSTONE_HEBREW_MATRIX,
        numGrid: CANONICAL_KEYSTONE_NUMERICAL_GRID,
      };
      const result = decomposeTempleStructure(params);
      expect(result.rawTotalSum).toBe(3916);
      expect(result.outerWall.rawSum).toBe(3794);
      expect(result.innerSanctuary.rawSum).toBe(122);
    });

    it("supports partial parameter object invocation: decomposeTempleStructure({})", () => {
      const result = decomposeTempleStructure({});
      expect(result.rawTotalSum).toBe(3916);
    });

    it("supports partial parameter object invocation: decomposeTempleStructure({ matrix })", () => {
      const result = decomposeTempleStructure({
        matrix: CANONICAL_KEYSTONE_HEBREW_MATRIX,
      });
      expect(result.rawTotalSum).toBe(3916);
    });

    it("supports partial parameter object invocation: decomposeTempleStructure({ numGrid })", () => {
      const result = decomposeTempleStructure({
        numGrid: CANONICAL_KEYSTONE_NUMERICAL_GRID,
      });
      expect(result.rawTotalSum).toBe(3916);
    });
  });

  // ============================================================================
  // 4. OUTER WALL PERIMETER GATES TRAVERSAL & CELL MAPPING
  // ============================================================================
  describe("Outer Wall Perimeter Gates Traversal", () => {
    it("should order 12 outer wall cells in exact clockwise traversal order Gate 0..11", () => {
      const result = decomposeTempleStructure();
      const gates = result.outerWall.cells;

      expect(gates.length).toBe(12);
      gates.forEach((gate, idx) => {
        expect(gate.gateIndex).toBe(idx);
        expect(gate.coord.row).toBe(CANONICAL_GATE_COORDINATES[idx]!.row);
        expect(gate.coord.col).toBe(CANONICAL_GATE_COORDINATES[idx]!.col);
        expect(gate.zone).toBe("outerWall");
      });
    });

    it("should place apex Keystone Tav (0, 2) at Gate 2", () => {
      const result = decomposeTempleStructure();
      const gate2 = result.outerWall.cells[2]!;

      expect(gate2.gateIndex).toBe(2);
      expect(gate2.row).toBe(0);
      expect(gate2.col).toBe(2);
      expect(gate2.char).toBe("ת");
      expect(gate2.value).toBe(400);
    });

    it("should correctly identify all four corner gates: (0,0), (0,3), (3,3), (3,0)", () => {
      const result = decomposeTempleStructure();
      const gates = result.outerWall.cells;

      expect(gates[0]?.coord).toEqual({ row: 0, col: 0 }); // Gate 0
      expect(gates[3]?.coord).toEqual({ row: 0, col: 3 }); // Gate 3
      expect(gates[6]?.coord).toEqual({ row: 3, col: 3 }); // Gate 6
      expect(gates[9]?.coord).toEqual({ row: 3, col: 0 }); // Gate 9
    });
  });

  // ============================================================================
  // 5. INNER SANCTUARY CORE CELLS (Holy of Holies)
  // ============================================================================
  describe("Inner Sanctuary Core Cells", () => {
    it("should extract exactly the 4 central coordinates (1,1), (1,2), (2,1), (2,2)", () => {
      const result = decomposeTempleStructure();
      const inner = result.innerSanctuary.cells;

      expect(inner.length).toBe(4);
      CANONICAL_INNER_COORDINATES.forEach((coord, idx) => {
        expect(inner[idx]?.row).toBe(coord.row);
        expect(inner[idx]?.col).toBe(coord.col);
        expect(inner[idx]?.zone).toBe("innerSanctuary");
      });
    });

    it("should verify characters and values in canonical Inner Sanctuary: מ(40), א(1), א(1), פ(80)", () => {
      const result = decomposeTempleStructure();
      const inner = result.innerSanctuary.cells;

      expect(inner[0]?.coord).toEqual({ row: 1, col: 1 });
      expect(inner[0]?.char).toBe("מ");
      expect(inner[0]?.value).toBe(40);

      expect(inner[1]?.coord).toEqual({ row: 1, col: 2 });
      expect(inner[1]?.char).toBe("א");
      expect(inner[1]?.value).toBe(1);

      expect(inner[2]?.coord).toEqual({ row: 2, col: 1 });
      expect(inner[2]?.char).toBe("א");
      expect(inner[2]?.value).toBe(1);

      expect(inner[3]?.coord).toEqual({ row: 2, col: 2 });
      expect(inner[3]?.char).toBe("פ");
      expect(inner[3]?.value).toBe(80);

      expect(40 + 1 + 1 + 80).toBe(122);
    });
  });

  // ============================================================================
  // 6. ALL 16 CELLS IN ROW-MAJOR ORDER
  // ============================================================================
  describe("Complete 16-Cell Matrix Integration", () => {
    it("should populate allCells in standard row-major (0..3, 0..3) order", () => {
      const result = decomposeTempleStructure();
      expect(result.allCells.length).toBe(16);

      let idx = 0;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const cell = result.allCells[idx]!;
          expect(cell.row).toBe(r);
          expect(cell.col).toBe(c);
          expect(cell.coord).toEqual({ row: r, col: c });
          expect(cell.char).toBe(CANONICAL_KEYSTONE_HEBREW_MATRIX[r]![c]!);
          expect(cell.value).toBe(CANONICAL_KEYSTONE_NUMERICAL_GRID[r]![c]!);

          const isInner = (r === 1 || r === 2) && (c === 1 || c === 2);
          expect(cell.zone).toBe(isInner ? "innerSanctuary" : "outerWall");
          if (!isInner) {
            expect(typeof cell.gateIndex).toBe("number");
          } else {
            expect(cell.gateIndex).toBeUndefined();
          }
          idx++;
        }
      }
    });
  });

  // ============================================================================
  // 7. LITURGICAL PHRASE HERMENEUTICS & GEMATRIA
  // ============================================================================
  describe("Liturgical Phrase Hermeneutics", () => {
    it("should embed Inner Sanctuary liturgical phrase matching Keter = 620", () => {
      const result = decomposeTempleStructure();
      const inner = result.innerSanctuary;

      expect(inner.phrase).toBe(INNER_SANCTUARY_PHRASE.text);
      expect(inner.phrase).toBe("אַפָּא אֱמֶת וְאָמֵן");
      expect(inner.phraseGematria).toBe(620);
      expect(inner.phraseSummary.words.length).toBe(3);

      const word1 = inner.phraseSummary.words[0]!;
      expect(word1.word).toBe("אַפָּא");
      expect(word1.gematria).toBe(82);

      const word2 = inner.phraseSummary.words[1]!;
      expect(word2.word).toBe("אֱמֶת");
      expect(word2.gematria).toBe(441);

      const word3 = inner.phraseSummary.words[2]!;
      expect(word3.word).toBe("וְאָמֵן");
      expect(word3.gematria).toBe(97);

      expect(82 + 441 + 97).toBe(620);
      expect(inner.phraseSummary.scripturalReference).toBe("Revelation 22:4");
    });

    it("should embed Outer Wall liturgical phrase with gematria 1404", () => {
      const result = decomposeTempleStructure();
      const outer = result.outerWall;

      expect(outer.phrase).toBe(OUTER_WALL_PHRASE.text);
      expect(outer.phrase).toBe("מָרָן נָתַז נֶזֶם");
      expect(outer.phraseGematria).toBe(1404);
      expect(outer.phraseSummary.words.length).toBe(3);

      const word1 = outer.phraseSummary.words[0]!;
      expect(word1.word).toBe("מָרָן");
      expect(word1.gematria).toBe(290);

      const word2 = outer.phraseSummary.words[1]!;
      expect(word2.word).toBe("נָתַז");
      expect(word2.gematria).toBe(457);

      const word3 = outer.phraseSummary.words[2]!;
      expect(word3.word).toBe("נֶזֶם");
      expect(word3.gematria).toBe(657);

      expect(290 + 457 + 657).toBe(1404);
      expect(outer.phraseSummary.scripturalReference).toContain("1 Cor 16:22");
    });
  });

  // ============================================================================
  // 8. CUSTOM MATRIX INPUTS
  // ============================================================================
  describe("Custom 4x4 Matrix Inputs", () => {
    it("should decompose custom 4x4 matrices correctly", () => {
      const customMatrix = [
        ["A", "B", "C", "D"],
        ["E", "F", "G", "H"],
        ["I", "J", "K", "L"],
        ["M", "N", "O", "P"],
      ];
      // Values 1..16
      const customGrid = [
        [1, 2, 3, 4],
        [5, 6, 7, 8],
        [9, 10, 11, 12],
        [13, 14, 15, 16],
      ];

      const result = decomposeTempleStructure(customMatrix, customGrid);

      // Inner cells: (1,1)=6, (1,2)=7, (2,1)=10, (2,2)=11 => sum = 34
      expect(result.innerSanctuary.rawSum).toBe(34);

      // Total sum: 16 * 17 / 2 = 136
      expect(result.rawTotalSum).toBe(136);

      // Outer wall: 136 - 34 = 102
      expect(result.outerWall.rawSum).toBe(102);

      // Keter transfer 620
      expect(result.innerSanctuary.consecratedSum).toBe(34 + 620);
      expect(result.outerWall.consecratedSum).toBe(102 - 620);
      expect(result.consecratedTotalSum).toBe(136);

      // Invariant 3916 is not valid for this custom matrix
      expect(result.isRawInvariantValid).toBe(false);
      expect(result.isConsecratedInvariantValid).toBe(false);
    });
  });

  // ============================================================================
  // 9. IMMUTABILITY & DETERMINISM
  // ============================================================================
  describe("Immutability & Determinism", () => {
    it("is strictly deterministic: identical calls yield deeply equal results", () => {
      const run1 = decomposeTempleStructure();
      const run2 = decomposeTempleStructure();
      expect(run1).toEqual(run2);
    });

    it("preserves input matrices immutability", () => {
      const gridCopy: readonly (readonly number[])[] =
        CANONICAL_KEYSTONE_NUMERICAL_GRID.map((row) => [...row]);
      decomposeTempleStructure(undefined, gridCopy);
      expect(gridCopy).toEqual(CANONICAL_KEYSTONE_NUMERICAL_GRID);
    });

    it("exports frozen canonical constant arrays and phrases", () => {
      expect(Object.isFrozen(CANONICAL_GATE_COORDINATES)).toBe(true);
      expect(Object.isFrozen(CANONICAL_INNER_COORDINATES)).toBe(true);
      expect(Object.isFrozen(CANONICAL_TEMPLE_WALL_PROJECTOR)).toBe(true);
      expect(Object.isFrozen(CANONICAL_TEMPLE_THRONE_PROJECTOR)).toBe(true);
      expect(Object.isFrozen(INNER_SANCTUARY_PHRASE)).toBe(true);
      expect(Object.isFrozen(OUTER_WALL_PHRASE)).toBe(true);
    });
  });
});
