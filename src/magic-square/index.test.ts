import { describe, expect, it } from "bun:test";
import { Effect, Exit } from "effect";
import type { GridInterface } from "../core/grid/grid.types.ts";
import {
  generateStandardSquare,
  computeMagicConstant,
  classifySquareOrder,
  solveSealedSquare,
  SealBuilder,
  multiplyMatrices,
  MatrixDimensionError,
  ConstraintUnsatisfiableError,
  type StandardSquareOrderType,
  type MagicSquareVerification,
  type StandardSquareOutput,
  type FixedCell,
  type SealedSquareProblem,
  type SolveSealedSquareFn,
  type ISealBuilder,
  type MatrixMultiplyOptions,
  type MatrixMultiplierFn,
} from "./index.ts";

describe("Magic Square Subsystem Barrel - BDD Behavioral Specifications", () => {
  describe("Scenario 1: Barrel Export Completeness", () => {
    it("should export all expected functions, classes, and error types from barrel root", () => {
      // Functions
      expect(typeof generateStandardSquare).toBe("function");
      expect(typeof computeMagicConstant).toBe("function");
      expect(typeof classifySquareOrder).toBe("function");
      expect(typeof solveSealedSquare).toBe("function");
      expect(typeof multiplyMatrices).toBe("function");

      // Classes / Constructors
      expect(typeof SealBuilder).toBe("function");
      expect(typeof MatrixDimensionError).toBe("function");
      expect(typeof ConstraintUnsatisfiableError).toBe("function");
    });

    it("should allow constructing error classes exported from barrel", () => {
      const dimErr = new MatrixDimensionError({
        message: "Dimension mismatch test",
        expectedRows: 3,
        actualRows: 2,
      });
      expect(dimErr).toBeInstanceOf(MatrixDimensionError);
      expect(dimErr._tag).toBe("MatrixDimensionError");
      expect(dimErr.message).toBe("Dimension mismatch test");

      const unsatErr = new ConstraintUnsatisfiableError({
        message: "Unsatisfiable constraint test",
        constraintName: "TestConstraint",
      });
      expect(unsatErr).toBeInstanceOf(ConstraintUnsatisfiableError);
      expect(unsatErr._tag).toBe("ConstraintUnsatisfiableError");
      expect(unsatErr.message).toBe("Unsatisfiable constraint test");
    });

    it("should instantiate SealBuilder via barrel export", () => {
      const builder = new SealBuilder(3);
      expect(builder).toBeInstanceOf(SealBuilder);
      expect(builder.size).toBe(3);
    });
  });

  describe("Scenario 2: End-to-End Interoperability", () => {
    it("should generate standard 3x3 square, convert to Grid, and multiply by identity matrix", () => {
      const standard = generateStandardSquare(3);
      expect(standard.size).toBe(3);
      expect(standard.magicConstant).toBe(15);
      expect(standard.orderType).toBe("odd");
      expect(standard.isMagic()).toBe(true);

      const grid: GridInterface = standard.toGrid();
      expect(grid.rows).toBe(3);
      expect(grid.cols).toBe(3);
      expect(grid.isSquare).toBe(true);

      const identityMatrix = [
        [1, 0, 0],
        [0, 1, 0],
        [0, 0, 1],
      ];

      const product = multiplyMatrices(standard.matrix, identityMatrix);
      expect(product).toEqual(standard.matrix);
    });

    it("should support modular matrix multiplication over Ring Z/22Z", () => {
      const standard = generateStandardSquare(3);
      const product = multiplyMatrices(standard.matrix, standard.matrix, { modulus: 22 });

      expect(product.length).toBe(3);
      for (let r = 0; r < 3; r++) {
        const row = product[r]!;
        expect(row.length).toBe(3);
        for (let c = 0; c < 3; c++) {
          const val = row[c]!;
          expect(val).toBeGreaterThanOrEqual(0);
          expect(val).toBeLessThan(22);
          expect(Number.isInteger(val)).toBe(true);
        }
      }
    });

    it("should generate standard squares of all parity classifications", () => {
      // Odd order
      const oddSquare = generateStandardSquare(3);
      expect(classifySquareOrder(3)).toBe("odd");
      expect(oddSquare.orderType).toBe("odd");
      expect(oddSquare.magicConstant).toBe(computeMagicConstant(3));
      expect(oddSquare.isMagic()).toBe(true);

      // Doubly-even order
      const doublyEvenSquare = generateStandardSquare(4);
      expect(classifySquareOrder(4)).toBe("doubly-even");
      expect(doublyEvenSquare.orderType).toBe("doubly-even");
      expect(doublyEvenSquare.magicConstant).toBe(computeMagicConstant(4));
      expect(doublyEvenSquare.isMagic()).toBe(true);

      // Singly-even order
      const singlyEvenSquare = generateStandardSquare(6);
      expect(classifySquareOrder(6)).toBe("singly-even");
      expect(singlyEvenSquare.orderType).toBe("singly-even");
      expect(singlyEvenSquare.magicConstant).toBe(computeMagicConstant(6));
      expect(singlyEvenSquare.isMagic()).toBe(true);
    });

    it("should throw MatrixDimensionError on incompatible matrix multiplication dimensions", () => {
      const matA = [
        [1, 2, 3],
        [4, 5, 6],
      ]; // 2x3
      const matB = [
        [1, 2],
        [3, 4],
      ]; // 2x2, inner dimension mismatch (3 != 2)

      expect(() => multiplyMatrices(matA, matB)).toThrow(MatrixDimensionError);
    });
  });

  describe("Scenario 3: Seal Solving Integration", () => {
    it("should solve a sealed square using SealBuilder and return a valid GridInterface", async () => {
      // Seal "בטד" -> ordinals [2, 9, 4], sum = 15 locked on row 2
      const builder = new SealBuilder(3)
        .seal("בטד")
        .at([[2, 0], [2, 1], [2, 2]])
        .withSum(15)
        .withDuplicates(false);

      const program = builder.solve();
      const solvedGrid: GridInterface = await Effect.runPromise(program);

      expect(solvedGrid.rows).toBe(3);
      expect(solvedGrid.cols).toBe(3);
      expect(solvedGrid.isSquare).toBe(true);

      // Verify locked Hebrew seal values
      expect(solvedGrid.at(2, 0)).toBe(2);
      expect(solvedGrid.at(2, 1)).toBe(9);
      expect(solvedGrid.at(2, 2)).toBe(4);

      // Verify row and column sums
      for (let i = 0; i < 3; i++) {
        const rSum = (solvedGrid.at(i, 0) ?? 0) + (solvedGrid.at(i, 1) ?? 0) + (solvedGrid.at(i, 2) ?? 0);
        const cSum = (solvedGrid.at(0, i) ?? 0) + (solvedGrid.at(1, i) ?? 0) + (solvedGrid.at(2, i) ?? 0);
        expect(rSum).toBe(15);
        expect(cSum).toBe(15);
      }

      // Verify diagonals
      const mainDiag = (solvedGrid.at(0, 0) ?? 0) + (solvedGrid.at(1, 1) ?? 0) + (solvedGrid.at(2, 2) ?? 0);
      const antiDiag = (solvedGrid.at(0, 2) ?? 0) + (solvedGrid.at(1, 1) ?? 0) + (solvedGrid.at(2, 0) ?? 0);
      expect(mainDiag).toBe(15);
      expect(antiDiag).toBe(15);
    });

    it("should solve a sealed square via solveSealedSquare directly", () => {
      const problem: SealedSquareProblem = {
        size: 3,
        targetSum: 15,
        fixedCells: [
          { coord: [1, 1], value: 5 },
          { coord: [0, 0], value: 8 },
        ],
        allowDuplicates: false,
      };

      const resultMatrix = Effect.runSync(solveSealedSquare(problem));
      expect(resultMatrix.length).toBe(3);
      expect(resultMatrix[1]![1]).toBe(5);
      expect(resultMatrix[0]![0]).toBe(8);
      expect(resultMatrix[2]![2]).toBe(2); // Complement in Lo Shu
    });

    it("should fail with MatrixDimensionError when SealBuilder has out-of-bounds coordinates", () => {
      const builder = new SealBuilder(3)
        .seal([5])
        .at([[5, 5]])
        .withSum(15);

      const exit = Effect.runSyncExit(builder.solve());
      expect(Exit.isFailure(exit)).toBe(true);

      const error = Effect.runSync(
        Effect.match(builder.solve(), {
          onFailure: (err) => err,
          onSuccess: () => null,
        })
      );

      expect(error).toBeInstanceOf(MatrixDimensionError);
    });

    it("should fail with ConstraintUnsatisfiableError when constraints are impossible", () => {
      // Impossible target sum for distinct 3x3 cells (minimum theoretical magic constant is 15)
      const builder = new SealBuilder(3)
        .seal([1])
        .at([[0, 0]])
        .withSum(10)
        .withDuplicates(false);

      const exit = Effect.runSyncExit(builder.solve());
      expect(Exit.isFailure(exit)).toBe(true);

      const error = Effect.runSync(
        Effect.match(builder.solve(), {
          onFailure: (err) => err,
          onSuccess: () => null,
        })
      );

      expect(error).toBeInstanceOf(ConstraintUnsatisfiableError);
    });
  });

  describe("Scenario 4: Type Verification Surface", () => {
    it("should compile cleanly when exercising all exported types and contracts", () => {
      const orderType: StandardSquareOrderType = "doubly-even";
      expect(orderType).toBe("doubly-even");

      const fixedCell: FixedCell = {
        coord: [0, 0],
        value: 8,
      };
      expect(fixedCell.value).toBe(8);

      const problem: SealedSquareProblem = {
        size: 3,
        targetSum: 15,
        fixedCells: [fixedCell],
        allowDuplicates: false,
      };
      expect(problem.size).toBe(3);

      const options: MatrixMultiplyOptions = {
        modulus: 22,
      };
      expect(options.modulus).toBe(22);

      const solverFn: SolveSealedSquareFn = solveSealedSquare;
      expect(typeof solverFn).toBe("function");

      const multiplierFn: MatrixMultiplierFn = multiplyMatrices;
      expect(typeof multiplierFn).toBe("function");

      const builder: ISealBuilder = new SealBuilder(3);
      expect(builder.size).toBe(3);

      const standard: StandardSquareOutput = generateStandardSquare(3);
      const verification: MagicSquareVerification = standard.verify();
      expect(verification.isValid).toBe(true);
      expect(verification.magicConstant).toBe(15);
    });
  });
});
