import { Option } from "effect";
import { MatrixDimensionError } from "../../domain/errors/index.ts";
import type {
  Coordinate,
  CoordinateGenerator,
  GridData,
  CellOverlayTuple,
  GridInterface,
} from "./grid.types.ts";

/**
 * Foundational 2D spatial matrix abstraction operating at Step 36 of the 50-step deciphering lifecycle.
 *
 * Mathematical Foundations:
 * - Represents an immutable matrix $M \in \mathbb{R}^{m \times n}$ where $m = \text{rows}$ and $n = \text{cols}$.
 * - Supports discrete spatial optic sampling along rays, polygons, diagonals, and serpent ribbons.
 * - When mapped to historical ciphers in Ring $\mathbb{Z}/22\mathbb{Z}$, cellular values map to alphabet
 *   residues via modular reduction formula: $\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$.
 *
 * Algorithmic Complexity:
 * - Construction: $O(m \cdot n)$ to validate and freeze defensive copies.
 * - Element Access (`at`, `hasCoordinate`): $O(1)$ constant time lookup.
 * - Path Extraction (`extract`): $O(K)$ where $K$ is coordinate sequence length.
 * - Cell Overlay (`overlay`): $O(m \cdot n)$ to map text matrices to spatial cells.
 * - Linear Multiplication (`multiply`): $O(m \cdot k \cdot n)$ standard dot product.
 * - Debug Formatting (`toString`, `toDebugTable`): $O(m \cdot n)$ string building.
 *
 * @example
 * ```typescript
 * import { Grid } from "./grid.ts";
 *
 * const grid = new Grid([
 *   [8, 1, 6],
 *   [3, 5, 7],
 *   [4, 9, 2],
 * ]);
 * console.log(grid.rows); // 3
 * console.log(grid.isSquare); // true
 * console.log(grid.at(1, 1)); // 5
 * ```
 */
export class Grid implements GridInterface {
  /**
   * Total number of rows $m \ge 1$ in the spatial matrix.
   */
  readonly rows: number;

  /**
   * Total number of columns $n \ge 1$ in the spatial matrix.
   */
  readonly cols: number;

  /**
   * Deep-frozen immutable 2D array representation of the matrix cells.
   */
  readonly data: GridData;

  /**
   * Constructs an immutable Grid instance from a rectangular 2D array of numbers.
   *
   * Step-by-Step Logic:
   * 1. Validates that the input parameter is a non-empty array.
   * 2. Inspects row count $m$ and ensures at least one row exists.
   * 3. Validates the first row and establishes expected column count $n \ge 1$.
   * 4. Iterates through all rows, asserting array validity, uniform column length $n$ (non-ragged),
   *    and finite numerical integrity for every cell ($\forall i, j: M_{i,j} \in \mathbb{R} \setminus \{\text{NaN}, \pm\infty\}$).
   * 5. Defensively copies and freezes each row, followed by freezing the outer container and class instance.
   *
   * @param input - 2D rectangular array of finite numbers
   * @throws {MatrixDimensionError} If input is not an array, empty, ragged, or contains non-finite values
   *
   * @example
   * ```typescript
   * const grid = new Grid([[1, 2], [3, 4]]);
   * expect(grid.rows).toBe(2);
   * expect(grid.cols).toBe(2);
   * ```
   */
  constructor(input: GridData | readonly (readonly number[])[]) {
    if (!Array.isArray(input)) {
      throw new MatrixDimensionError({
        message: "Grid input is not an array",
        expectedRows: 1,
        actualRows: 0,
      });
    }

    const rowCount = input.length;
    if (rowCount < 1) {
      throw new MatrixDimensionError({
        message: "Matrix row count underflow: expected >= 1, received 0",
        expectedRows: 1,
        actualRows: 0,
      });
    }

    const firstRow = input[0];
    if (!Array.isArray(firstRow)) {
      throw new MatrixDimensionError({
        message: "First row is not an array",
        expectedCols: 1,
        actualCols: 0,
      });
    }

    const colCount = firstRow.length;
    if (colCount < 1) {
      throw new MatrixDimensionError({
        message: "Matrix column count underflow: expected >= 1, received 0",
        expectedCols: 1,
        actualCols: 0,
      });
    }

    const frozenRows: (readonly number[])[] = [];

    for (let r = 0; r < rowCount; r++) {
      const row = input[r];
      if (!Array.isArray(row)) {
        throw new MatrixDimensionError({
          message: `Row ${r} is not an array`,
          expectedCols: colCount,
          actualCols: 0,
        });
      }

      if (row.length !== colCount) {
        throw new MatrixDimensionError({
          message: `Ragged matrix rejected: row ${r} has length ${row.length}, expected ${colCount}`,
          expectedCols: colCount,
          actualCols: row.length,
        });
      }

      const rowCopy: number[] = new Array(colCount);
      for (let c = 0; c < colCount; c++) {
        const val = row[c];
        if (typeof val !== "number" || !Number.isFinite(val)) {
          throw new MatrixDimensionError({
            message: `Non-finite numerical cell at (${r}, ${c}): ${String(val)}`,
            expectedRows: rowCount,
            actualRows: rowCount,
            expectedCols: colCount,
            actualCols: colCount,
          });
        }
        rowCopy[c] = val;
      }
      frozenRows.push(Object.freeze(rowCopy));
    }

    this.rows = rowCount;
    this.cols = colCount;
    this.data = Object.freeze(frozenRows);
    Object.freeze(this);
  }

  /**
   * Static factory method constructing a Grid instance from specified spatial dimensions
   * and a deterministic coordinate generator function $f(r, c)$.
   *
   * Mathematical Guarantee:
   * Generates matrix $M \in \mathbb{R}^{rows \times cols}$ such that $M_{r, c} = \text{generator}(r, c)$.
   *
   * Complexity:
   * - Time: $O(rows \cdot cols)$ invocations of the generator.
   * - Space: $O(rows \cdot cols)$ allocating the immutable matrix.
   *
   * @param rows - Total row count ($m \ge 1$, integer)
   * @param cols - Total column count ($n \ge 1$, integer)
   * @param generator - Pure mapping function $(r, c) \mapsto \mathbb{R}$
   * @returns Fresh deeply frozen Grid instance
   * @throws {MatrixDimensionError} If rows or cols are $< 1$ or non-integer
   *
   * @example
   * ```typescript
   * const grid = Grid.fromDimensions(3, 3, (r, c) => r * 3 + c + 1);
   * console.log(grid.at(0, 0)); // 1
   * console.log(grid.at(2, 2)); // 9
   * ```
   */
  static fromDimensions(rows: number, cols: number, generator: CoordinateGenerator): Grid {
    if (!Number.isInteger(rows) || rows < 1 || !Number.isInteger(cols) || cols < 1) {
      throw new MatrixDimensionError({
        message: `Invalid grid dimensions: expected positive integers, received rows=${rows}, cols=${cols}`,
        expectedRows: 1,
        actualRows: rows,
        expectedCols: 1,
        actualCols: cols,
      });
    }

    const generatedMatrix: number[][] = [];
    for (let r = 0; r < rows; r++) {
      const row: number[] = new Array(cols);
      for (let c = 0; c < cols; c++) {
        row[c] = generator(r, c);
      }
      generatedMatrix.push(row);
    }

    return new Grid(generatedMatrix);
  }

  /**
   * Evaluates whether the grid satisfies the square matrix axiom ($m = n$).
   *
   * Complexity: $O(1)$ constant time.
   *
   * @example
   * ```typescript
   * const grid = new Grid([[1, 2], [3, 4]]);
   * expect(grid.isSquare).toBe(true);
   * ```
   */
  get isSquare(): boolean {
    return this.rows === this.cols;
  }

  /**
   * Total number of cellular positions $m \times n$ residing within the spatial grid.
   *
   * Complexity: $O(1)$ constant time.
   *
   * @example
   * ```typescript
   * const grid = new Grid([[1, 2, 3], [4, 5, 6]]);
   * expect(grid.cellCount).toBe(6);
   * ```
   */
  get cellCount(): number {
    return this.rows * this.cols;
  }

  /**
   * Safe random access to numerical cell value at specified Cartesian coordinates $(r, c)$.
   * Returns undefined if the coordinate falls outside grid bounds or is non-integer.
   *
   * Complexity: $O(1)$ constant time lookup.
   *
   * @param row - 0-indexed row index
   * @param col - 0-indexed column index
   * @returns Numerical cell value or undefined if out of bounds
   *
   * @example
   * ```typescript
   * const grid = new Grid([[8, 1], [3, 5]]);
   * expect(grid.at(0, 0)).toBe(8);
   * expect(grid.at(5, 5)).toBeUndefined();
   * ```
   */
  at(row: number, col: number): number | undefined {
    if (
      !Number.isInteger(row) ||
      !Number.isInteger(col) ||
      row < 0 ||
      row >= this.rows ||
      col < 0 ||
      col >= this.cols
    ) {
      return undefined;
    }

    return this.data[row]?.[col];
  }

  /**
   * Boundary verification evaluating whether Cartesian coordinate [row, col] resides within valid bounds:
   * $0 \le \text{row} < \text{rows}$ and $0 \le \text{col} < \text{cols}$.
   *
   * Complexity: $O(1)$ constant time evaluation.
   *
   * @param coord - 0-indexed Cartesian coordinate tuple [row, col]
   * @returns True if coordinate is within boundaries, false otherwise
   *
   * @example
   * ```typescript
   * const grid = new Grid([[1, 2], [3, 4]]);
   * expect(grid.hasCoordinate([0, 0])).toBe(true);
   * expect(grid.hasCoordinate([2, 0])).toBe(false);
   * ```
   */
  hasCoordinate(coord: Coordinate): boolean {
    if (!coord || !Array.isArray(coord) || coord.length !== 2) {
      return false;
    }
    const [r, c] = coord;
    return (
      typeof r === "number" &&
      typeof c === "number" &&
      Number.isInteger(r) &&
      Number.isInteger(c) &&
      r >= 0 &&
      r < this.rows &&
      c >= 0 &&
      c < this.cols
    );
  }

  /**
   * Extracts an ordered sequence of numerical cell values along an arbitrary path of coordinates.
   * Adheres to Effect-TS Option semantics:
   * - Returns `Option.some(numbers)` if EVERY coordinate in the path is valid and within bounds.
   * - Returns `Option.none()` if ANY coordinate is out of bounds or invalid.
   *
   * Algorithmic Complexity:
   * - Time: $O(K)$ where $K$ is the length of `coords`.
   * - Space: $O(K)$ to allocate the extracted frozen array.
   *
   * @param coords - Ordered sequence of Cartesian coordinates
   * @returns Option yielding extracted numerical values or None if out of bounds
   *
   * @example
   * ```typescript
   * import { Option } from "effect";
   * const grid = new Grid([[8, 1, 6], [3, 5, 7], [4, 9, 2]]);
   * const diag = grid.extract([[0, 0], [1, 1], [2, 2]]);
   * if (Option.isSome(diag)) {
   *   console.log(diag.value); // [8, 5, 2]
   * }
   * ```
   */
  extract(coords: readonly Coordinate[]): Option.Option<readonly number[]> {
    if (!Array.isArray(coords)) {
      return Option.none();
    }

    const values: number[] = [];
    for (let i = 0; i < coords.length; i++) {
      const coord = coords[i];
      if (!coord || !this.hasCoordinate(coord)) {
        return Option.none();
      }
      const cell = this.at(coord[0], coord[1]);
      if (cell === undefined) {
        return Option.none();
      }
      values.push(cell);
    }

    return Option.some(Object.freeze(values));
  }

  /**
   * Binds an external 2D matrix of text or entity tokens to corresponding spatial grid positions,
   * producing an ordered array of `CellOverlayTuple` items in row-major order.
   *
   * Step-by-Step Logic:
   * 1. Validates that the input matrix matches this grid's exact row count $m$.
   * 2. Asserts that each row in the input matrix matches this grid's column count $n$.
   * 3. Traverses cells in row-major order $(r, c) \in [0, m) \times [0, n)$, constructing
   *    immutable overlay tuples `{ coordinate: [r, c], value: matrix[r][c], gridNumber: cell }`.
   * 4. Returns a deep-frozen array of overlay tuples.
   *
   * Complexity:
   * - Time: $O(m \cdot n)$ full matrix traversal.
   * - Space: $O(m \cdot n)$ allocation of paired tuples.
   *
   * @template T - Type of the overlaid text or payload element
   * @param matrix - 2D array matching grid dimensions $m \times n$
   * @returns Deep-frozen array of CellOverlayTuple instances
   * @throws {MatrixDimensionError} If row or column count mismatches or rows are ragged
   *
   * @example
   * ```typescript
   * const grid = new Grid([[8, 1], [3, 5]]);
   * const text = [["א", "ב"], ["ג", "ד"]];
   * const overlay = grid.overlay(text);
   * expect(overlay[0]).toEqual({ coordinate: [0, 0], value: "א", gridNumber: 8 });
   * ```
   */
  overlay<T>(matrix: readonly (readonly T[])[]): readonly CellOverlayTuple<T>[] {
    if (!Array.isArray(matrix)) {
      throw new MatrixDimensionError({
        message: "Overlay matrix is not an array",
        expectedRows: this.rows,
        actualRows: 0,
      });
    }

    if (matrix.length !== this.rows) {
      throw new MatrixDimensionError({
        message: `Overlay row count mismatch: expected ${this.rows}, received ${matrix.length}`,
        expectedRows: this.rows,
        actualRows: matrix.length,
      });
    }

    const tuples: CellOverlayTuple<T>[] = [];

    for (let r = 0; r < this.rows; r++) {
      const row = matrix[r];
      if (!Array.isArray(row)) {
        throw new MatrixDimensionError({
          message: `Overlay row ${r} is not an array`,
          expectedCols: this.cols,
          actualCols: 0,
        });
      }

      if (row.length !== this.cols) {
        throw new MatrixDimensionError({
          message: `Overlay column count mismatch at row ${r}: expected ${this.cols}, received ${row.length}`,
          expectedCols: this.cols,
          actualCols: row.length,
        });
      }

      for (let c = 0; c < this.cols; c++) {
        const val = row[c]!;
        const num = this.data[r]![c]!;
        tuples.push(
          Object.freeze({
            coordinate: Object.freeze([r, c] as const),
            value: val,
            gridNumber: num,
          })
        );
      }
    }

    return Object.freeze(tuples);
  }

  /**
   * Computes standard linear matrix multiplication $C = A \times B$ where:
   * - $A$ is this matrix of dimension $m \times k$ ($m = \text{rows}, k = \text{cols}$).
   * - $B$ is the input matrix of dimension $k \times n$ ($k = \text{otherRows}, n = \text{otherCols}$).
   * - Resulting matrix $C$ possesses dimension $m \times n$ where:
   *   $$C_{i, j} = \sum_{p=0}^{k-1} A_{i, p} \cdot B_{p, j}$$
   *
   * Algorithmic Complexity:
   * - Time: $O(m \cdot k \cdot n)$ standard three-loop linear matrix multiplication.
   * - Space: $O(m \cdot n)$ allocation for the resulting Grid instance.
   *
   * @param other - Compatible target Grid instance or raw 2D numerical array
   * @returns Fresh immutable Grid instance containing product matrix $C$
   * @throws {MatrixDimensionError} If inner dimensions mismatch ($k_A \ne k_B$) or target is ragged/invalid
   *
   * @example
   * ```typescript
   * const A = new Grid([[1, 2, 3], [4, 5, 6]]); // 2x3
   * const B = new Grid([[7, 8], [9, 1], [2, 3]]); // 3x2
   * const C = A.multiply(B); // 2x2
   * expect(C.toMatrix()).toEqual([[31, 19], [85, 55]]);
   * ```
   */
  multiply(other: GridData | GridInterface): GridInterface {
    const rawData: readonly (readonly number[])[] =
      typeof other === "object" && other !== null && "data" in other
        ? (other as GridInterface).data
        : (other as GridData);

    if (!Array.isArray(rawData)) {
      throw new MatrixDimensionError({
        message: "Multiplication target is not a valid matrix or Grid",
        expectedRows: this.cols,
        actualRows: 0,
      });
    }

    const otherRows = rawData.length;
    if (otherRows < 1) {
      throw new MatrixDimensionError({
        message: "Multiplication target is empty",
        expectedRows: this.cols,
        actualRows: 0,
      });
    }

    const firstRow = rawData[0];
    if (!Array.isArray(firstRow) || firstRow.length < 1) {
      throw new MatrixDimensionError({
        message: "Multiplication target row underflow",
        expectedCols: 1,
        actualCols: 0,
      });
    }

    const otherCols = firstRow.length;

    for (let r = 0; r < otherRows; r++) {
      const row = rawData[r];
      if (!Array.isArray(row) || row.length !== otherCols) {
        throw new MatrixDimensionError({
          message: `Multiplication target is ragged at row ${r}: expected ${otherCols}, received ${row?.length ?? 0}`,
          expectedCols: otherCols,
          actualCols: row?.length ?? 0,
        });
      }

      for (let c = 0; c < otherCols; c++) {
        const val = row[c];
        if (typeof val !== "number" || !Number.isFinite(val)) {
          throw new MatrixDimensionError({
            message: `Multiplication target has non-finite cell at (${r}, ${c}): ${String(val)}`,
            expectedRows: otherRows,
            actualRows: otherRows,
          });
        }
      }
    }

    if (this.cols !== otherRows) {
      throw new MatrixDimensionError({
        message: `Matrix multiplication dimension mismatch: cols(A)=${this.cols} does not match rows(B)=${otherRows}`,
        expectedRows: this.cols,
        actualRows: otherRows,
        expectedCols: this.cols,
        actualCols: otherCols,
      });
    }

    const productMatrix: number[][] = [];
    for (let i = 0; i < this.rows; i++) {
      const productRow: number[] = new Array(otherCols);
      for (let j = 0; j < otherCols; j++) {
        let sum = 0;
        for (let k = 0; k < this.cols; k++) {
          sum += (this.data[i]![k]!) * (rawData[k]![j]!);
        }
        productRow[j] = sum;
      }
      productMatrix.push(productRow);
    }

    return new Grid(productMatrix);
  }

  /**
   * Produces an immutable, deep-frozen 2D array representation of the grid matrix.
   *
   * Complexity:
   * - Time: $O(m \cdot n)$ to copy and freeze rows.
   * - Space: $O(m \cdot n)$ memory allocation.
   *
   * @returns Deep-frozen 2D numeric array
   *
   * @example
   * ```typescript
   * const grid = new Grid([[1, 2], [3, 4]]);
   * const matrix = grid.toMatrix();
   * expect(Object.isFrozen(matrix)).toBe(true);
   * ```
   */
  toMatrix(): readonly (readonly number[])[] {
    const matrixCopy = this.data.map(row => Object.freeze([...row]));
    return Object.freeze(matrixCopy);
  }

  /**
   * Implements the JavaScript Iterable protocol, enabling native `for...of` iteration over rows.
   *
   * Complexity: $O(1)$ to create row iterator.
   *
   * @returns Row iterator over deep-frozen numerical row arrays
   *
   * @example
   * ```typescript
   * const grid = new Grid([[1, 2], [3, 4]]);
   * for (const row of grid) {
   *   console.log(row); // [1, 2], then [3, 4]
   * }
   * ```
   */
  [Symbol.iterator](): Iterator<readonly number[]> {
    return this.data[Symbol.iterator]();
  }

  /**
   * Generates a concise diagnostic string representation indicating dimensions and cell count.
   *
   * Complexity: $O(1)$ constant time string formatting.
   *
   * @returns Formatted descriptor string, e.g. "Grid(3x3, 9 cells)"
   *
   * @example
   * ```typescript
   * const grid = new Grid([[1, 2], [3, 4]]);
   * expect(grid.toString()).toBe("Grid(2x2, 4 cells)");
   * ```
   */
  toString(): string {
    return `Grid(${this.rows}x${this.cols}, ${this.cellCount} cells)`;
  }

  /**
   * Renders a clean ASCII formatted matrix table suitable for console logging and debugging.
   *
   * Complexity:
   * - Time: $O(m \cdot n)$ string building.
   * - Space: $O(m \cdot n)$ string buffer.
   *
   * @returns Formatted ASCII matrix table
   *
   * @example
   * ```typescript
   * const grid = new Grid([[1, 2], [3, 4]]);
   * console.log(grid.toDebugTable());
   * ```
   */
  toDebugTable(): string {
    const colWidths: number[] = new Array(this.cols).fill(0);
    for (let c = 0; c < this.cols; c++) {
      let maxLen = 0;
      for (let r = 0; r < this.rows; r++) {
        const strLen = String(this.data[r]![c]!).length;
        if (strLen > maxLen) {
          maxLen = strLen;
        }
      }
      colWidths[c] = Math.max(maxLen, 2);
    }

    const topBorder = `┌─${colWidths.map(w => "─".repeat(w)).join("─┬─")}─┐`;
    const midBorder = `├─${colWidths.map(w => "─".repeat(w)).join("─┼─")}─┤`;
    const botBorder = `└─${colWidths.map(w => "─".repeat(w)).join("─┴─")}─┘`;

    const rowLines: string[] = [];
    for (let r = 0; r < this.rows; r++) {
      const cells = colWidths.map((w, c) => {
        const valStr = String(this.data[r]![c]!);
        return valStr.padStart(w, " ");
      });
      rowLines.push(`│ ${cells.join(" │ ")} │`);
    }

    return [topBorder, rowLines.join(`\n${midBorder}\n`), botBorder].join("\n");
  }
}
