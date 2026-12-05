import { describe, it, expect } from "bun:test";
import { Effect } from "effect";
import {
  MatrixDimensionError,
  VectorDimensionMismatchError,
  SingularMatrixError,
  UnmappedNumberError,
  InvalidModulusError,
  ConstraintUnsatisfiableError,
  AIEvaluationError,
  EntityNotFoundError,
  HistoryError,
} from "./index.ts";

describe("Domain Error Hierarchy", () => {
  it("Scenario 1: should correctly assign _tag on all 9 canonical tagged error classes", () => {
    const err1 = new MatrixDimensionError({ message: "dim error" });
    expect(err1._tag).toBe("MatrixDimensionError");

    const err2 = new VectorDimensionMismatchError({ message: "len error", expectedLength: 4, actualLength: 3 });
    expect(err2._tag).toBe("VectorDimensionMismatchError");

    const err3 = new SingularMatrixError({ message: "det 0", determinant: 0 });
    expect(err3._tag).toBe("SingularMatrixError");

    const err4 = new UnmappedNumberError({ message: "unmapped", value: 99 });
    expect(err4._tag).toBe("UnmappedNumberError");

    const err5 = new InvalidModulusError({ message: "mod error", modulus: 1 });
    expect(err5._tag).toBe("InvalidModulusError");

    const err6 = new ConstraintUnsatisfiableError({ message: "csp dead end", constraintName: "seal" });
    expect(err6._tag).toBe("ConstraintUnsatisfiableError");

    const err7 = new AIEvaluationError({ message: "ai timeout" });
    expect(err7._tag).toBe("AIEvaluationError");

    const err8 = new EntityNotFoundError({ message: "not found", entityType: "word", identifier: "foo" });
    expect(err8._tag).toBe("EntityNotFoundError");

    const err9 = new HistoryError({ message: "history failure" });
    expect(err9._tag).toBe("HistoryError");
  });

  it("Scenario 2: should integrate with Effect error channel and catchTags pattern matching", async () => {
    const effectWithFailure: Effect.Effect<string, SingularMatrixError | MatrixDimensionError> = Effect.fail(
      new SingularMatrixError({ message: "Singular matrix", determinant: 0, modulus: 22 })
    );

    const recovered = effectWithFailure.pipe(
      Effect.catchTags({
        SingularMatrixError: (err) => Effect.succeed(`Handled singular det=${err.determinant}`),
        MatrixDimensionError: () => Effect.succeed("Handled dim"),
      })
    );

    const result = await Effect.runPromise(recovered);
    expect(result).toBe("Handled singular det=0");
  });

  it("Scenario 3: should preserve payload fields accurately", () => {
    const err = new MatrixDimensionError({
      message: "Mismatch",
      expectedRows: 3,
      actualRows: 2,
      expectedCols: 4,
      actualCols: 5,
    });

    expect(err.message).toBe("Mismatch");
    expect(err.expectedRows).toBe(3);
    expect(err.actualRows).toBe(2);
    expect(err.expectedCols).toBe(4);
    expect(err.actualCols).toBe(5);
  });

  it("Scenario 4: should properly serialize to JSON with _tag and message", () => {
    const err = new InvalidModulusError({ message: "Invalid ring modulus", modulus: 0 });
    const jsonStr = JSON.stringify(err);
    const parsed = JSON.parse(jsonStr);

    expect(parsed._tag).toBe("InvalidModulusError");
    expect(parsed.message).toBe("Invalid ring modulus");
    expect(parsed.modulus).toBe(0);
  });

  it("Scenario 5: should preserve modular residue bounds for UnmappedNumberError", () => {
    const rawIndex = -1;
    const safeResidue = ((rawIndex % 22) + 22) % 22;
    const err = new UnmappedNumberError({
      message: `Invalid index: ${rawIndex} -> residue: ${safeResidue}`,
      value: safeResidue,
      alphabetName: "Hebrew22",
    });

    expect(err.value).toBe(21);
    expect(err.alphabetName).toBe("Hebrew22");
  });
});
