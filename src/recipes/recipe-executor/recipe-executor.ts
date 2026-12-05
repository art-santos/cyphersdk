import type { DecipheringRecipe, RecipeStep } from "../deciphering-recipe-schema/deciphering-recipe-schema.types.ts";
import {
  RecipeAssertionError,
  RecipeExecutionError,
  type ExecuteRecipeFn,
  type OperationHandler,
  type RecipeExecutionResult,
  type RecipeExecutorInterface,
  type RecipeExecutorOptions,
  type StepExecutionRecord,
} from "./recipe-executor.types.ts";

/**
 * Safe modulo reduction in Ring $\mathbb{Z}/m\mathbb{Z}$.
 *
 * Ensures all numerical coordinates, shifts, and letter residues remain strictly
 * non-negative and bounded within the interval $[0, m - 1]$.
 *
 * Mathematical Definition:
 * $$\text{mod}_m(n) = ((n \pmod m) + m) \pmod m$$
 *
 * Algorithmic Complexity:
 * - Time: $O(1)$ constant time.
 * - Space: $O(1)$ auxiliary space.
 *
 * @param n Integer value to reduce.
 * @param m Modulus base (default 22 for standard Hebrew alphabet ring).
 * @returns Non-negative bounded residue in $\{0, 1, \dots, m - 1\}$.
 *
 * @example
 * ```typescript
 * const residue = safeMod(-3, 22); // 19
 * ```
 */
export function safeMod(n: number, m: number = 22): number {
  return ((n % m) + m) % m;
}

/**
 * Computes the grand total sum of all elements in a 2D numerical matrix.
 *
 * Mathematical Invariant:
 * $$\Sigma = \sum_{i=0}^{R-1} \sum_{j=0}^{C-1} M_{i,j}$$
 *
 * Algorithmic Complexity:
 * - Time: $O(R \times C)$ where $R$ is rows and $C$ is columns.
 * - Space: $O(1)$ auxiliary space.
 *
 * @param matrix 2D numerical matrix.
 * @returns Grand total summation of all matrix entries.
 *
 * @example
 * ```typescript
 * const total = computeGrandTotal([[1000, 1000], [1000, 916]]); // 3916
 * ```
 */
export function computeGrandTotal(matrix: readonly (readonly number[])[]): number {
  let total = 0;
  for (const row of matrix) {
    for (const cell of row) {
      total += cell;
    }
  }
  return total;
}

/**
 * Computes the determinant of a square numerical matrix via Gaussian elimination.
 *
 * Mathematical Invariant:
 * $$\det(M) = (-1)^p \prod_{i=0}^{N-1} U_{i,i}$$
 * where $p$ is the number of row permutations and $U$ is the upper triangular form.
 *
 * Algorithmic Complexity:
 * - Time: $O(N^3)$ where $N$ is the matrix dimension.
 * - Space: $O(N^2)$ for the mutable elimination buffer.
 *
 * @param matrix Square 2D numerical matrix.
 * @returns Scalar determinant of the matrix.
 *
 * @example
 * ```typescript
 * const det = computeDeterminant([[1, 2], [3, 4]]); // -2
 * ```
 */
export function computeDeterminant(matrix: readonly (readonly number[])[]): number {
  const n = matrix.length;
  if (n === 0) return 0;
  if (matrix.some((row) => row.length !== n)) {
    throw new Error("Determinant can only be computed for square matrices");
  }
  const a: number[][] = matrix.map((r) => [...r]);
  let det = 1;
  for (let i = 0; i < n; i++) {
    let pivot = i;
    while (pivot < n && Math.abs(a[pivot]![i]!) < 1e-12) {
      pivot++;
    }
    if (pivot === n) return 0;
    if (pivot !== i) {
      const tmp = a[i]!;
      a[i] = a[pivot]!;
      a[pivot] = tmp;
      det = -det;
    }
    const diag = a[i]![i]!;
    det *= diag;
    for (let j = i + 1; j < n; j++) {
      const factor = a[j]![i]! / diag;
      for (let k = i; k < n; k++) {
        a[j]![k]! -= factor * a[i]![k]!;
      }
    }
  }
  return Math.abs(det - Math.round(det)) < 1e-9 ? Math.round(det) : det;
}

/**
 * Computes the matrix trace (sum of main diagonal elements).
 *
 * Mathematical Invariant:
 * $$\text{Tr}(M) = \sum_{i=0}^{\min(R,C)-1} M_{i,i}$$
 *
 * Algorithmic Complexity:
 * - Time: $O(\min(R, C))$ linear in the matrix minimum dimension.
 * - Space: $O(1)$ auxiliary space.
 *
 * @param matrix 2D numerical matrix.
 * @returns Scalar trace value.
 *
 * @example
 * ```typescript
 * const tr = computeTrace([[1, 2], [3, 4]]); // 5
 * ```
 */
export function computeTrace(matrix: readonly (readonly number[])[]): number {
  const minDim = Math.min(matrix.length, matrix[0]?.length ?? 0);
  let tr = 0;
  for (let i = 0; i < minDim; i++) {
    tr += matrix[i]![i]!;
  }
  return tr;
}

/**
 * Computes the Euclidean Frobenius norm difference between two isomorphic matrices.
 *
 * Mathematical Invariant:
 * $$\lVert A - B \rVert_F = \sqrt{\sum_{i=0}^{R-1} \sum_{j=0}^{C-1} (A_{i,j} - B_{i,j})^2}$$
 *
 * Algorithmic Complexity:
 * - Time: $O(R \times C)$.
 * - Space: $O(1)$ auxiliary space.
 *
 * @param a First 2D numerical matrix.
 * @param b Second 2D numerical matrix.
 * @returns Euclidean Frobenius distance between matrices.
 */
export function computeFrobeniusDifference(
  a: readonly (readonly number[])[],
  b: readonly (readonly number[])[]
): number {
  let sumSq = 0;
  const rows = Math.min(a.length, b.length);
  for (let r = 0; r < rows; r++) {
    const rowA = a[r]!;
    const rowB = b[r]!;
    const cols = Math.min(rowA.length, rowB.length);
    for (let c = 0; c < cols; c++) {
      const diff = rowA[c]! - rowB[c]!;
      sumSq += diff * diff;
    }
  }
  return Math.sqrt(sumSq);
}

/**
 * Transposes a 2D matrix, exchanging row and column coordinates.
 *
 * Mathematical Invariant:
 * $$M^T_{i,j} = M_{j,i}$$
 *
 * Algorithmic Complexity:
 * - Time: $O(R \times C)$ where $R$ is rows and $C$ is columns.
 * - Space: $O(R \times C)$ for transposed matrix buffer.
 *
 * @param matrix Input 2D matrix of dimensions $R \times C$.
 * @returns Transposed matrix of dimensions $C \times R$.
 *
 * @example
 * ```typescript
 * const transposed = transposeMatrix([[1, 2], [3, 4]]); // [[1, 3], [2, 4]]
 * ```
 */
export function transposeMatrix(
  matrix: readonly (readonly number[])[]
): readonly (readonly number[])[] {
  const rows = matrix.length;
  if (rows === 0) return [];
  const cols = matrix[0]!.length;
  const result: number[][] = Array.from({ length: cols }, () =>
    Array.from({ length: rows }, () => 0)
  );
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      result[c]![r] = matrix[r]![c]!;
    }
  }
  return result;
}

/**
 * Rotates a 2D matrix clockwise by a multiple of 90 degrees.
 *
 * Mathematical Invariant for 90° Clockwise:
 * $$M^{\text{rot}}_{c, R - 1 - r} = M_{r, c}$$
 *
 * Algorithmic Complexity:
 * - Time: $O(R \times C)$.
 * - Space: $O(R \times C)$ for transformed matrix buffer.
 *
 * @param matrix Input 2D matrix.
 * @param angle Rotation angle in degrees (0, 90, 180, 270, 360).
 * @returns Rotated 2D numerical matrix.
 */
export function rotateMatrix(
  matrix: readonly (readonly number[])[],
  angle: number
): readonly (readonly number[])[] {
  const normAngle = ((angle % 360) + 360) % 360;
  if (normAngle === 0) {
    return matrix.map((row) => [...row]);
  }
  const rows = matrix.length;
  if (rows === 0) return [];
  const cols = matrix[0]!.length;

  if (normAngle === 90) {
    const result: number[][] = Array.from({ length: cols }, () =>
      Array.from({ length: rows }, () => 0)
    );
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        result[c]![rows - 1 - r] = matrix[r]![c]!;
      }
    }
    return result;
  }

  if (normAngle === 180) {
    return matrix.map((row) => [...row].reverse()).reverse();
  }

  if (normAngle === 270) {
    const result: number[][] = Array.from({ length: cols }, () =>
      Array.from({ length: rows }, () => 0)
    );
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        result[cols - 1 - c]![r] = matrix[r]![c]!;
      }
    }
    return result;
  }

  throw new Error(`Unsupported rotation angle: ${angle}. Supported: 0, 90, 180, 270.`);
}

/**
 * Deeply freezes a 2D numerical matrix and all inner rows.
 *
 * @param matrix 2D numerical matrix.
 * @returns Immutable deeply frozen matrix.
 */
function deepFreezeMatrix(
  matrix: readonly (readonly number[])[]
): readonly (readonly number[])[] {
  for (const row of matrix) {
    Object.freeze(row);
  }
  return Object.freeze(matrix);
}

/**
 * Built-in operational transform implementations supported out of the box.
 */
const BUILTIN_OPERATIONS: Record<string, OperationHandler> = {
  // 1. Shift operations (Caesar, Additive, Modular)
  caesarshift: (matrix, params, step) => {
    const shift = Number(
      params["shift"] ?? params["offset"] ?? params["step"] ?? params["value"] ?? 0
    );
    const mod = step.modulus ?? (typeof params["modulus"] === "number" ? params["modulus"] : 22);
    return matrix.map((row) => row.map((cell) => safeMod(cell + shift, mod)));
  },
  shift: (matrix, params, step) => {
    const shift = Number(
      params["shift"] ?? params["offset"] ?? params["step"] ?? params["value"] ?? 0
    );
    if (params["raw"] === true || step.modulus === 0) {
      return matrix.map((row) => row.map((cell) => cell + shift));
    }
    const mod = step.modulus ?? (typeof params["modulus"] === "number" ? params["modulus"] : 22);
    return matrix.map((row) => row.map((cell) => safeMod(cell + shift, mod)));
  },
  singlestepshift: (matrix, params, step) => {
    const shift = Number(
      params["shift"] ?? params["offset"] ?? params["step"] ?? params["value"] ?? 0
    );
    if (params["raw"] === true || step.modulus === 0) {
      return matrix.map((row) => row.map((cell) => cell + shift));
    }
    const mod = step.modulus ?? (typeof params["modulus"] === "number" ? params["modulus"] : 22);
    return matrix.map((row) => row.map((cell) => safeMod(cell + shift, mod)));
  },
  additiveshift: (matrix, params, step) => {
    const shift = Number(
      params["shift"] ?? params["offset"] ?? params["step"] ?? params["value"] ?? 0
    );
    if (params["raw"] === true || step.modulus === 0) {
      return matrix.map((row) => row.map((cell) => cell + shift));
    }
    const mod = step.modulus ?? (typeof params["modulus"] === "number" ? params["modulus"] : 22);
    return matrix.map((row) => row.map((cell) => safeMod(cell + shift, mod)));
  },
  modularshift: (matrix, params, step) => {
    const shift = Number(
      params["shift"] ?? params["offset"] ?? params["step"] ?? params["value"] ?? 0
    );
    const mod = step.modulus ?? (typeof params["modulus"] === "number" ? params["modulus"] : 22);
    return matrix.map((row) => row.map((cell) => safeMod(cell + shift, mod)));
  },

  // 1b. Identity transform
  identity: (matrix) => matrix.map((row) => [...row]),

  // 2. Transposition
  transpose: (matrix) => transposeMatrix(matrix),
  matrixtranspose: (matrix) => transposeMatrix(matrix),
  columnarmatrixtransposition: (matrix) => transposeMatrix(matrix),
  columnartransposition: (matrix) => transposeMatrix(matrix),

  // 3. Atbash Substitution (Ring Z/22Z involution: 21 - x mod 22)
  atbashsubstitution: (matrix, params, step) => {
    const mod = step.modulus ?? (typeof params["modulus"] === "number" ? params["modulus"] : 22);
    return matrix.map((row) =>
      row.map((cell) => safeMod(mod - 1 - safeMod(cell, mod), mod))
    );
  },
  atbash: (matrix, params, step) => {
    const mod = step.modulus ?? (typeof params["modulus"] === "number" ? params["modulus"] : 22);
    return matrix.map((row) =>
      row.map((cell) => safeMod(mod - 1 - safeMod(cell, mod), mod))
    );
  },
  atbashreciprocalsubstitution: (matrix, params, step) => {
    const mod = step.modulus ?? (typeof params["modulus"] === "number" ? params["modulus"] : 22);
    return matrix.map((row) =>
      row.map((cell) => safeMod(mod - 1 - safeMod(cell, mod), mod))
    );
  },
  atbashinvolution: (matrix, params, step) => {
    const mod = step.modulus ?? (typeof params["modulus"] === "number" ? params["modulus"] : 22);
    return matrix.map((row) =>
      row.map((cell) => safeMod(mod - 1 - safeMod(cell, mod), mod))
    );
  },

  // 4. Albam Substitution (Ring Z/22Z involution: x + 11 mod 22)
  albamsubstitution: (matrix, params, step) => {
    const mod = step.modulus ?? (typeof params["modulus"] === "number" ? params["modulus"] : 22);
    const half = Math.floor(mod / 2);
    return matrix.map((row) => row.map((cell) => safeMod(cell + half, mod)));
  },
  albam: (matrix, params, step) => {
    const mod = step.modulus ?? (typeof params["modulus"] === "number" ? params["modulus"] : 22);
    const half = Math.floor(mod / 2);
    return matrix.map((row) => row.map((cell) => safeMod(cell + half, mod)));
  },
  albamreciprocalsubstitution: (matrix, params, step) => {
    const mod = step.modulus ?? (typeof params["modulus"] === "number" ? params["modulus"] : 22);
    const half = Math.floor(mod / 2);
    return matrix.map((row) => row.map((cell) => safeMod(cell + half, mod)));
  },

  // 5. Rotation (Turning Grille Mask)
  turninggrillemaskrotation: (matrix, params) => {
    const angle = Number(params["angle"] ?? 90);
    return rotateMatrix(matrix, angle);
  },
  matrixrotation: (matrix, params) => {
    const angle = Number(params["angle"] ?? 90);
    return rotateMatrix(matrix, angle);
  },
  rotatematrix: (matrix, params) => {
    const angle = Number(params["angle"] ?? 90);
    return rotateMatrix(matrix, angle);
  },
  rotation: (matrix, params) => {
    const angle = Number(params["angle"] ?? 90);
    return rotateMatrix(matrix, angle);
  },

  // 6. Reflections
  horizontalreflection: (matrix) => matrix.map((row) => [...row].reverse()),
  mirrorhorizontal: (matrix) => matrix.map((row) => [...row].reverse()),
  verticalreflection: (matrix) => matrix.slice().reverse().map((row) => [...row]),
  mirrorvertical: (matrix) => matrix.slice().reverse().map((row) => [...row]),

  // 7. Boustrophedon Traversal
  boustrophedonmatrixtraversal: (matrix) =>
    matrix.map((row, idx) => (idx % 2 === 1 ? [...row].reverse() : [...row])),
  boustrophedon: (matrix) =>
    matrix.map((row, idx) => (idx % 2 === 1 ? [...row].reverse() : [...row])),

  // 8. Modular Key Subtraction
  involutorykeysubtraction: (matrix, params, step) => {
    const mod = step.modulus ?? 22;
    const keyVal = Number(params["key"] ?? params["offset"] ?? 0);
    return matrix.map((row) => row.map((cell) => safeMod(cell - keyVal, mod)));
  },
  modularsubtraction: (matrix, params, step) => {
    const mod = step.modulus ?? 22;
    const keyVal = Number(params["key"] ?? params["offset"] ?? 0);
    return matrix.map((row) => row.map((cell) => safeMod(cell - keyVal, mod)));
  },
};

/**
 * Dynamic Deciphering Recipe Pipeline Executor (RecipeExecutor).
 *
 * Implements Step 48 of the 50-step deciphering lifecycle.
 * Interprets declarative `DecipheringRecipe` specifications, sequencing matrix
 * transformations across the 22-letter Hebrew alphabet Ring $\mathbb{Z}/22\mathbb{Z}$,
 * measuring step timings, and validating mathematical invariant assertions.
 *
 * Mathematical Model:
 * $$M_k = T_k(M_{k-1}, \theta_k) \pmod m \quad \text{for } k = 1, \dots, K$$
 *
 * Algorithmic Complexity:
 * - Time: $O(\sum_{k=1}^K C(T_k))$ where $C(T_k)$ is computational cost of transform $k$.
 * - Space: $O(K \times R \times C)$ to preserve intermediate frozen snapshots.
 *
 * @example
 * ```typescript
 * const executor = new RecipeExecutor();
 * const result = await executor.execute(recipe, inputMatrix);
 * console.log(result.toString());
 * ```
 */
export class RecipeExecutor implements RecipeExecutorInterface {
  private readonly customOperations: Map<string, OperationHandler> = new Map();

  constructor(public readonly options?: RecipeExecutorOptions) {}

  /**
   * Registers a custom operation handler for this executor instance.
   *
   * @param name Operation name (e.g. "customAffineShift").
   * @param handler Transform function mapping matrix to transformed matrix.
   */
  public registerOperation(name: string, handler: OperationHandler): void {
    const normalized = name.toLowerCase().replace(/[-_ ]/g, "");
    this.customOperations.set(name, handler);
    this.customOperations.set(normalized, handler);
  }

  /**
   * Resolves an operation handler for a given operational name.
   *
   * @param operation Name of the operation requested in a recipe step.
   * @returns Resolved operation handler function, or undefined if unknown.
   */
  private resolveOperation(operation: string): OperationHandler | undefined {
    if (this.customOperations.has(operation)) {
      return this.customOperations.get(operation);
    }
    const normalized = operation.toLowerCase().replace(/[-_ ]/g, "");
    if (this.customOperations.has(normalized)) {
      return this.customOperations.get(normalized);
    }
    if (operation in BUILTIN_OPERATIONS) {
      return BUILTIN_OPERATIONS[operation];
    }
    if (normalized in BUILTIN_OPERATIONS) {
      return BUILTIN_OPERATIONS[normalized];
    }
    return undefined;
  }

  /**
   * Executes a deciphering recipe against an input matrix.
   *
   * @param recipe Declarative deciphering recipe definition.
   * @param inputMatrix Input numerical 2D matrix.
   * @param options Execution control options (e.g. stopOnAssertionFailure).
   * @returns Comprehensive execution result snapshot.
   */
  public async execute(
    recipe: DecipheringRecipe,
    inputMatrix: readonly (readonly number[])[],
    options?: RecipeExecutorOptions
  ): Promise<RecipeExecutionResult> {
    const stopOnAssertionFailure = options?.stopOnAssertionFailure ?? this.options?.stopOnAssertionFailure ?? true;
    const initialMatrixCopy = inputMatrix.map((row) => [...row]);
    let currentMatrix: readonly (readonly number[])[] = initialMatrixCopy;
    const stepRecords: StepExecutionRecord[] = [];
    let totalDurationMs = 0;

    // 1. Sequential Transformation Loop
    for (const step of recipe.steps) {
      const handler = this.resolveOperation(step.operation);
      if (!handler) {
        throw new RecipeExecutionError({
          recipeId: recipe.id,
          stepNumber: step.stepNumber,
          operation: step.operation,
          message: `Unknown or unregistered operation: '${step.operation}' at step ${step.stepNumber}`,
        });
      }

      const stepInput = currentMatrix.map((row) => [...row]);
      const startTime = performance.now();

      let stepOutput: readonly (readonly number[])[];
      try {
        stepOutput = handler(stepInput, step.parameters, step);
      } catch (err) {
        if (err instanceof RecipeExecutionError || err instanceof RecipeAssertionError) {
          throw err;
        }
        throw new RecipeExecutionError({
          recipeId: recipe.id,
          stepNumber: step.stepNumber,
          operation: step.operation,
          message: `Operation '${step.operation}' failed at step ${step.stepNumber}: ${
            err instanceof Error ? err.message : String(err)
          }`,
          cause: err,
        });
      }

      const endTime = performance.now();
      const stepDurationMs = endTime - startTime;
      totalDurationMs += stepDurationMs;

      const frozenInput = deepFreezeMatrix(stepInput);
      const frozenOutput = deepFreezeMatrix(stepOutput);

      stepRecords.push(
        Object.freeze({
          stepNumber: step.stepNumber,
          operation: step.operation,
          inputMatrix: frozenInput,
          outputMatrix: frozenOutput,
          durationMs: stepDurationMs,
        })
      );

      currentMatrix = frozenOutput;
    }

    // 2. Invariant Assertion Evaluation
    let assertionsPassed = true;
    const lastStepNumber =
      recipe.steps.length > 0 ? recipe.steps[recipe.steps.length - 1]!.stepNumber : 1;

    if (recipe.assertions && recipe.assertions.length > 0) {
      for (const assertion of recipe.assertions) {
        const tolerance = assertion.tolerance ?? 1e-6;
        let pass = false;
        let actualValue: number | string = 0;

        switch (assertion.type) {
          case "grandTotal": {
            const sum = computeGrandTotal(currentMatrix);
            actualValue = sum;
            pass = Math.abs(sum - Number(assertion.expectedValue)) <= tolerance;
            break;
          }
          case "determinant": {
            try {
              const det = computeDeterminant(currentMatrix);
              actualValue = det;
              pass = Math.abs(det - Number(assertion.expectedValue)) <= tolerance;
            } catch {
              pass = false;
              actualValue = "undefined";
            }
            break;
          }
          case "trace": {
            const tr = computeTrace(currentMatrix);
            actualValue = tr;
            pass = Math.abs(tr - Number(assertion.expectedValue)) <= tolerance;
            break;
          }
          case "frobeniusVelocityMax": {
            const frob = computeFrobeniusDifference(initialMatrixCopy, currentMatrix);
            actualValue = frob;
            pass = frob <= Number(assertion.expectedValue) + tolerance;
            break;
          }
          case "exactSubstring": {
            const expectedStr = String(assertion.expectedValue);
            const flatNum = currentMatrix.flat().join("");
            const rowStrings = currentMatrix.map((r) => r.join("")).join("");
            const charString = currentMatrix
              .flat()
              .map((c) => String.fromCharCode(c))
              .join("");
            actualValue = flatNum;
            pass =
              flatNum.includes(expectedStr) ||
              rowStrings.includes(expectedStr) ||
              charString.includes(expectedStr);
            break;
          }
          default: {
            pass = false;
            actualValue = "unrecognized-assertion";
            break;
          }
        }

        if (!pass) {
          assertionsPassed = false;
          if (stopOnAssertionFailure) {
            throw new RecipeAssertionError({
              recipeId: recipe.id,
              stepNumber: lastStepNumber,
              assertionType: assertion.type,
              expected: assertion.expectedValue,
              actual: actualValue,
              message: `Assertion '${assertion.type}' failed: expected ${assertion.expectedValue}, actual ${actualValue}`,
            });
          }
        }
      }
    }

    const finalFrozenMatrix = deepFreezeMatrix(currentMatrix.map((r) => [...r]));
    const frozenRecords = Object.freeze([...stepRecords]);

    const executionResult: RecipeExecutionResult = {
      recipeId: recipe.id,
      recipeName: recipe.name,
      finalMatrix: finalFrozenMatrix,
      stepRecords: frozenRecords,
      totalDurationMs,
      assertionsPassed,
      toString(): string {
        return `RecipeExecutionResult(id: ${this.recipeId}, steps: ${this.stepRecords.length}, passed: ${this.assertionsPassed})`;
      },
      toJSON(): Record<string, unknown> {
        return {
          recipeId: this.recipeId,
          recipeName: this.recipeName,
          finalMatrix: this.finalMatrix,
          stepRecords: this.stepRecords,
          totalDurationMs: this.totalDurationMs,
          assertionsPassed: this.assertionsPassed,
        };
      },
    };

    return Object.freeze(executionResult);
  }
}

/**
 * Pure standalone recipe execution function.
 *
 * Convenient functional entrypoint for executing a `DecipheringRecipe`
 * without explicitly instantiating `RecipeExecutor`.
 *
 * Mathematical Invariant:
 * $$M_{\text{final}} = \mathcal{P}_{\mathcal{R}}(M_{\text{in}})$$
 *
 * Algorithmic Complexity:
 * - Time: $O(\sum_{k=1}^K C(T_k))$.
 * - Space: $O(K \times R \times C)$.
 *
 * @param recipe Declarative deciphering recipe definition.
 * @param inputMatrix Input numerical 2D matrix.
 * @param options Execution control options.
 * @returns Comprehensive execution result snapshot.
 *
 * @example
 * ```typescript
 * const result = await executeRecipe(recipe, inputMatrix);
 * console.log(result.finalMatrix);
 * ```
 */
export const executeRecipe: ExecuteRecipeFn = async (
  recipe: DecipheringRecipe,
  inputMatrix: readonly (readonly number[])[],
  options?: RecipeExecutorOptions
): Promise<RecipeExecutionResult> => {
  const executor = new RecipeExecutor();
  return executor.execute(recipe, inputMatrix, options);
};
