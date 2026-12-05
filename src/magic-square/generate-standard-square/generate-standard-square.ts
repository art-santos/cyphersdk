import { Grid } from "../../core/grid/index.ts";
import type { GridInterface } from "../../core/grid/grid.types.ts";
import { MatrixDimensionError } from "../../domain/errors/index.ts";
import type {
  MagicSquareVerification,
  StandardSquareOrderType,
  StandardSquareOutput,
} from "./generate-standard-square.types.ts";

/**
 * Computes the theoretical invariant magic constant $M(n)$ for a normal magic square of order $n$.
 *
 * Mathematical Formula:
 * $$M(n) = \frac{n(n^2 + 1)}{2}$$
 *
 * Derived from the sum of all elements in the set $\{1, 2, \dots, n^2\}$ divided by the number of rows $n$:
 * $$\sum_{i=1}^{n^2} i = \frac{n^2(n^2 + 1)}{2} \implies M(n) = \frac{n(n^2 + 1)}{2}$$
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(1)$ constant time arithmetic.
 * - Space Complexity: $O(1)$ constant auxiliary memory.
 *
 * @param n - Spatial dimension / order of the magic square ($n \ge 3$)
 * @returns Theoretical magic constant $M(n)$
 *
 * @example
 * ```typescript
 * computeMagicConstant(3); // 15
 * computeMagicConstant(4); // 34
 * computeMagicConstant(5); // 65
 * computeMagicConstant(6); // 111
 * ```
 */
export function computeMagicConstant(n: number): number {
  return (n * (n * n + 1)) / 2;
}

/**
 * Classifies the mathematical order parity of a magic square dimension $n$.
 *
 * Mathematical Classification:
 * - `"odd"`: Orders where $n \equiv 1 \pmod 2$ ($n = 3, 5, 7, \dots$).
 * - `"doubly-even"`: Orders divisible by 4, $n \equiv 0 \pmod 4$ ($n = 4, 8, 12, \dots$).
 * - `"singly-even"`: Even orders not divisible by 4, $n \equiv 2 \pmod 4$ ($n = 6, 10, 14, \dots$).
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(1)$ modulo arithmetic.
 * - Space Complexity: $O(1)$ auxiliary memory.
 *
 * @param n - Spatial dimension / order of the square
 * @returns Order parity classification literal
 *
 * @example
 * ```typescript
 * classifySquareOrder(3); // "odd"
 * classifySquareOrder(4); // "doubly-even"
 * classifySquareOrder(6); // "singly-even"
 * ```
 */
export function classifySquareOrder(n: number): StandardSquareOrderType {
  if (n % 2 !== 0) {
    return "odd";
  }
  if (n % 4 === 0) {
    return "doubly-even";
  }
  return "singly-even";
}

/**
 * Synthesizes a normal magic square of odd order $n$ using the Siamese (de la Loubère) algorithm.
 *
 * Step-by-Step Logic:
 * 1. Allocate an $n \times n$ numeric matrix populated with initial zeros.
 * 2. Position the first integer $1$ in the middle column of the top row: $(0, \lfloor n / 2 \rfloor)$.
 * 3. Iteratively place subsequent numbers $k \in [2, n^2]$:
 *    a. Candidate coordinates move diagonally upwards-right:
 *       $$\text{row}' = (r - 1 + n) \pmod n, \quad \text{col}' = (c + 1) \pmod n$$
 *    b. If cell $(\text{row}', \text{col}')$ is already occupied ($M_{\text{row}', \text{col}'} \ne 0$),
 *       drop straight down one row from the current position $(r, c)$:
 *       $$\text{row}'' = (r + 1) \pmod n, \quad \text{col}'' = c$$
 *    c. Assign $M_{\text{row}, \text{col}} = k$.
 * 4. Yield the completed normal magic square matrix.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(n^2)$ traversing all $n^2$ cells exactly once.
 * - Space Complexity: $O(n^2)$ matrix allocation.
 *
 * @param n - Odd spatial order ($n \ge 3$, $n \equiv 1 \pmod 2$)
 * @returns Mutable 2D array representing the raw magic square
 */
function generateSiamese(n: number): number[][] {
  const matrix: number[][] = Array.from({ length: n }, () => Array<number>(n).fill(0));
  let row = 0;
  let col = Math.floor(n / 2);

  const totalCells = n * n;
  for (let num = 1; num <= totalCells; num++) {
    matrix[row]![col] = num;
    const nextRow = (row - 1 + n) % n;
    const nextCol = (col + 1) % n;

    if (matrix[nextRow]![nextCol] !== 0) {
      row = (row + 1) % n;
    } else {
      row = nextRow;
      col = nextCol;
    }
  }

  return matrix;
}

/**
 * Synthesizes a normal magic square of doubly-even order $n$ ($n \equiv 0 \pmod 4$)
 * using Dürer diagonal complement inversion.
 *
 * Step-by-Step Logic:
 * 1. Allocate an $n \times n$ numeric matrix.
 * 2. Establish the complement invariant constant $C = n^2 + 1$.
 * 3. Traverse every coordinate $(r, c) \in [0, n-1] \times [0, n-1]$:
 *    a. Calculate natural raster value: $v = r \cdot n + c + 1$.
 *    b. Partition the grid into $4 \times 4$ sub-squares via modulo indices:
 *       $$r_4 = r \pmod 4, \quad c_4 = c \pmod 4$$
 *    c. If coordinate falls on a main diagonal ($r_4 === c_4$) or an anti-diagonal ($r_4 + c_4 === 3$)
 *       of its $4 \times 4$ block, replace the value with its complement:
 *       $$M_{r, c} = C - v$$
 *    d. Otherwise, retain the natural raster value $M_{r, c} = v$.
 * 4. Yield the completed normal magic square matrix.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(n^2)$ single pass over all cells.
 * - Space Complexity: $O(n^2)$ matrix allocation.
 *
 * @param n - Doubly even order ($n \ge 4$, $n \equiv 0 \pmod 4$)
 * @returns Mutable 2D array representing the raw magic square
 */
function generateDoublyEven(n: number): number[][] {
  const matrix: number[][] = Array.from({ length: n }, () => Array<number>(n).fill(0));
  const complementBase = n * n + 1;

  for (let r = 0; r < n; r++) {
    const rowArray = matrix[r]!;
    for (let c = 0; c < n; c++) {
      const naturalValue = r * n + c + 1;
      const rMod4 = r % 4;
      const cMod4 = c % 4;

      if (rMod4 === cMod4 || rMod4 + cMod4 === 3) {
        rowArray[c] = complementBase - naturalValue;
      } else {
        rowArray[c] = naturalValue;
      }
    }
  }

  return matrix;
}

/**
 * Synthesizes a normal magic square of singly-even order $n$ ($n \equiv 2 \pmod 4, n \ge 6$)
 * using Strachey's quadrant transposition method.
 *
 * Step-by-Step Logic:
 * 1. Define sub-square half-dimension $m = n / 2$ (which is odd) and offset $k = \lfloor m / 2 \rfloor$.
 * 2. Generate a standard odd magic square $S$ of size $m \times m$ via the Siamese algorithm.
 * 3. Partition the $n \times n$ grid into four quadrants:
 *    - Quadrant A (Top-Left): $S_{r, c}$
 *    - Quadrant B (Bottom-Right): $S_{r, c} + m^2$
 *    - Quadrant C (Top-Right): $S_{r, c} + 2m^2$
 *    - Quadrant D (Bottom-Left): $S_{r, c} + 3m^2$
 * 4. Perform Strachey column transpositions:
 *    a. Between Quadrant A and Quadrant D:
 *       - For each row $r \in [0, m-1]$ and column $c \in [0, k-1]$:
 *         - If $r === k$ (center row of sub-square), swap $(r, c + 1)$ in A with $(r + m, c + 1)$ in D.
 *         - Otherwise, swap $(r, c)$ in A with $(r + m, c)$ in D.
 *    b. Between Quadrant C and Quadrant B:
 *       - For $k > 1$, swap the rightmost $k - 1$ columns from $c \in [m - (k - 1), m - 1]$
 *         between C and B: swap $(r, c + m)$ with $(r + m, c + m)$.
 * 5. Yield the completed balanced normal magic square matrix.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(n^2)$ quadrant population and targeted swaps.
 * - Space Complexity: $O(n^2)$ matrix allocation.
 *
 * @param n - Singly even order ($n \ge 6$, $n \equiv 2 \pmod 4$)
 * @returns Mutable 2D array representing the raw magic square
 */
function generateStrachey(n: number): number[][] {
  const m = n / 2;
  const k = Math.floor(m / 2);
  const subSquare = generateSiamese(m);
  const matrix: number[][] = Array.from({ length: n }, () => Array<number>(n).fill(0));
  const mSquared = m * m;

  // Step 3: Populate the four quadrants
  for (let r = 0; r < m; r++) {
    const subRow = subSquare[r]!;
    const topRow = matrix[r]!;
    const bottomRow = matrix[r + m]!;

    for (let c = 0; c < m; c++) {
      const val = subRow[c]!;
      topRow[c] = val; // Quadrant A (top-left)
      bottomRow[c + m] = val + mSquared; // Quadrant B (bottom-right)
      topRow[c + m] = val + 2 * mSquared; // Quadrant C (top-right)
      bottomRow[c] = val + 3 * mSquared; // Quadrant D (bottom-left)
    }
  }

  // Step 4a: Swap columns between Quadrant A and Quadrant D
  for (let r = 0; r < m; r++) {
    const topRow = matrix[r]!;
    const bottomRow = matrix[r + m]!;

    for (let c = 0; c < k; c++) {
      if (r === k) {
        // Center row: offset column by 1
        const targetCol = c + 1;
        const temp = topRow[targetCol]!;
        topRow[targetCol] = bottomRow[targetCol]!;
        bottomRow[targetCol] = temp;
      } else {
        const temp = topRow[c]!;
        topRow[c] = bottomRow[c]!;
        bottomRow[c] = temp;
      }
    }
  }

  // Step 4b: Swap rightmost k - 1 columns between Quadrant C and Quadrant B
  const rightmostColsCount = k - 1;
  if (rightmostColsCount > 0) {
    const startCol = m - rightmostColsCount;
    for (let r = 0; r < m; r++) {
      const topRow = matrix[r]!;
      const bottomRow = matrix[r + m]!;

      for (let c = startCol; c < m; c++) {
        const targetCol = c + m;
        const temp = topRow[targetCol]!;
        topRow[targetCol] = bottomRow[targetCol]!;
        bottomRow[targetCol] = temp;
      }
    }
  }

  return matrix;
}

/**
 * Deterministically generates a normal standard magic square of order $n \ge 3$.
 *
 * Sits at Step 37 (Deterministic Standard Magic Square Synthesis) of the 50-step deciphering lifecycle.
 * Produces an $n \times n$ matrix containing distinct integers $1 \dots n^2$ whose rows, columns,
 * and main diagonals all sum to the invariant magic constant:
 * $$M(n) = \frac{n(n^2 + 1)}{2}$$
 *
 * Parity Routing:
 * - Odd orders ($n=3, 5, 7, \dots$): Siamese (de la Loubère) algorithm.
 * - Doubly even orders ($n=4, 8, 12, \dots$): Dürer diagonal complement inversion.
 * - Singly even orders ($n=6, 10, 14, \dots$): Strachey quadrant transposition.
 *
 * Architectural Guarantees:
 * - Rejects non-integers, orders $n < 3$, or $n = 2$ by throwing `MatrixDimensionError`.
 * - Deeply freezes matrix container, rows, and return object via `Object.freeze()`.
 * - Provides fluent diagnostics (`isMagic()`, `verify()`, sum getters) and seamless `GridInterface` conversion (`toGrid()`).
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(n^2)$ to synthesize and deeply freeze the $n \times n$ matrix.
 * - Space Complexity: $O(n^2)$ allocated memory.
 *
 * @param n - Spatial order / dimension of the magic square ($n \ge 3$)
 * @returns Deeply frozen `StandardSquareOutput` component
 * @throws {MatrixDimensionError} If $n < 3$ or $n$ is not an integer
 *
 * @example
 * ```typescript
 * import { generateStandardSquare } from "./generate-standard-square.ts";
 *
 * const square3 = generateStandardSquare(3);
 * console.log(square3.magicConstant); // 15
 * console.log(square3.matrix);
 * // [
 * //   [8, 1, 6],
 * //   [3, 5, 7],
 * //   [4, 9, 2]
 * // ]
 *
 * const square4 = generateStandardSquare(4);
 * console.log(square4.magicConstant); // 34
 * console.log(square4.isMagic()); // true
 *
 * const grid = square3.toGrid();
 * console.log(grid.isSquare); // true
 * ```
 */
export function generateStandardSquare(n: number): StandardSquareOutput {
  // IMPLEMENTER INSTRUCTIONS: Validate order parameter dimension invariants
  if (typeof n !== "number" || !Number.isInteger(n) || n < 3) {
    throw new MatrixDimensionError({
      message: `Magic square order must be an integer >= 3, received ${n}`,
      expectedRows: 3,
      actualRows: typeof n === "number" && !Number.isNaN(n) ? n : 0,
      expectedCols: 3,
      actualCols: typeof n === "number" && !Number.isNaN(n) ? n : 0,
    });
  }

  const orderType = classifySquareOrder(n);
  const magicConstant = computeMagicConstant(n);

  // IMPLEMENTER INSTRUCTIONS: Route to deterministic generator by parity
  let rawMatrix: number[][];
  if (orderType === "odd") {
    rawMatrix = generateSiamese(n);
  } else if (orderType === "doubly-even") {
    rawMatrix = generateDoublyEven(n);
  } else {
    rawMatrix = generateStrachey(n);
  }

  // IMPLEMENTER INSTRUCTIONS: Deeply freeze the resulting 2D matrix structure
  const frozenRows: readonly (readonly number[])[] = Object.freeze(
    rawMatrix.map((row) => Object.freeze([...row]))
  );

  // Helper closures for sum extractions
  const computeRowSums = (): readonly number[] => {
    const sums = frozenRows.map((row) => row.reduce((acc, val) => acc + val, 0));
    return Object.freeze(sums);
  };

  const computeColSums = (): readonly number[] => {
    const sums: number[] = Array<number>(n).fill(0);
    for (let r = 0; r < n; r++) {
      const row = frozenRows[r]!;
      for (let c = 0; c < n; c++) {
        sums[c] = (sums[c] ?? 0) + row[c]!;
      }
    }
    return Object.freeze(sums);
  };

  const computeDiagonalSums = (): { readonly main: number; readonly anti: number } => {
    let main = 0;
    let anti = 0;
    for (let i = 0; i < n; i++) {
      main += frozenRows[i]![i]!;
      anti += frozenRows[i]![n - 1 - i]!;
    }
    return Object.freeze({ main, anti });
  };

  const verifyLogic = (): MagicSquareVerification => {
    const rowSums = computeRowSums();
    const colSums = computeColSums();
    const { main, anti } = computeDiagonalSums();

    // Verify cell coverage: all integers 1..n^2 present
    const seen = new Set<number>();
    let allCellsValid = true;
    const maxExpected = n * n;

    for (let r = 0; r < n; r++) {
      const row = frozenRows[r]!;
      for (let c = 0; c < n; c++) {
        const val = row[c]!;
        if (val < 1 || val > maxExpected || seen.has(val)) {
          allCellsValid = false;
          break;
        }
        seen.add(val);
      }
      if (!allCellsValid) break;
    }

    const rowsMatch = rowSums.every((sum) => sum === magicConstant);
    const colsMatch = colSums.every((sum) => sum === magicConstant);
    const diagsMatch = main === magicConstant && anti === magicConstant;

    const isValid = allCellsValid && rowsMatch && colsMatch && diagsMatch;

    return Object.freeze({
      isValid,
      magicConstant,
      rowSums,
      colSums,
      mainDiagonalSum: main,
      antiDiagonalSum: anti,
    });
  };

  const output: StandardSquareOutput = {
    size: n,
    magicConstant,
    matrix: frozenRows,
    orderType,

    getRowSums: computeRowSums,
    getColSums: computeColSums,
    getDiagonalSums: computeDiagonalSums,
    isMagic: (): boolean => verifyLogic().isValid,
    verify: verifyLogic,
    toGrid: (): GridInterface => new Grid(frozenRows),
  };

  return Object.freeze(output);
}
