import {
  InsufficientHistoryError,
  MatrixDimensionMismatchError,
  type Matrix2D,
  type StateVelocityProfile,
  type VelocityCalculationOptions,
} from "./frobenius-norm.types.ts";

/**
 * Computes canonical modular arithmetic over an integer ring $\mathbb{Z}/m\mathbb{Z}$.
 * Guarantees a non-negative residue in $[0, m - 1]$.
 *
 * Mathematical Definition:
 * $$\text{mod}_m(n) = ((n \pmod m) + m) \pmod m$$
 *
 * @param n Arbitrary integer value.
 * @param modulus Ring modulus base $m > 0$.
 * @returns Non-negative canonical residue in $\mathbb{Z}/m\mathbb{Z}$.
 */
export function modRing(n: number, modulus: number): number {
  return ((n % modulus) + modulus) % modulus;
}

/**
 * Computes the minimum cyclic boundary geodesic distance between two elements in Ring $\mathbb{Z}/m\mathbb{Z}$.
 *
 * Mathematical Definition:
 * Given two values $u, v \in \mathbb{Z}/m\mathbb{Z}$, their cyclic distance traverses the shortest circumferential arc:
 * $$d_m(u, v) = \min(|u - v|, m - |u - v|)$$
 *
 * @param a First value.
 * @param b Second value.
 * @param modulus Ring base modulus $m$.
 * @returns Shortest cyclic arc distance in $[0, \lfloor m / 2 \rfloor]$.
 */
export function cyclicDistance(a: number, b: number, modulus: number): number {
  const diff = Math.abs(modRing(a, modulus) - modRing(b, modulus));
  return Math.min(diff, modulus - diff);
}

/**
 * Validates that two matrices are rectangular and possess identical dimensions.
 *
 * Mathematical / Structural Semantics:
 * Enforces isomorphism of the underlying finite vector spaces:
 * $$\dim(A) = \dim(B) = m \times n$$
 *
 * @param matrixA First matrix operand.
 * @param matrixB Second matrix operand.
 * @throws {MatrixDimensionMismatchError} When row counts or column counts differ or rows are jagged.
 * @returns Invariant row and column dimensions.
 */
export function validateMatrixDimensions(
  matrixA: Matrix2D,
  matrixB: Matrix2D
): { rows: number; cols: number } {
  const rowsA = matrixA.length;
  const rowsB = matrixB.length;

  if (rowsA !== rowsB) {
    const colsA = rowsA > 0 ? (matrixA[0]?.length ?? 0) : 0;
    const colsB = rowsB > 0 ? (matrixB[0]?.length ?? 0) : 0;
    throw new MatrixDimensionMismatchError({
      expectedRows: rowsA,
      expectedCols: colsA,
      actualRows: rowsB,
      actualCols: colsB,
      message: `Matrix dimension mismatch: expected ${rowsA}x${colsA}, received ${rowsB}x${colsB}`,
    });
  }

  if (rowsA === 0) {
    return { rows: 0, cols: 0 };
  }

  const colsA = matrixA[0]?.length ?? 0;
  for (let i = 0; i < rowsA; i++) {
    const row = matrixA[i];
    if (!row || row.length !== colsA) {
      throw new MatrixDimensionMismatchError({
        expectedRows: rowsA,
        expectedCols: colsA,
        actualRows: rowsA,
        actualCols: row?.length ?? 0,
        message: `Matrix A is non-rectangular: row ${i} has length ${row?.length ?? 0}, expected ${colsA}`,
      });
    }
  }

  const colsB = matrixB[0]?.length ?? 0;
  if (colsA !== colsB) {
    throw new MatrixDimensionMismatchError({
      expectedRows: rowsA,
      expectedCols: colsA,
      actualRows: rowsB,
      actualCols: colsB,
      message: `Matrix column mismatch: expected ${colsA} columns, received ${colsB} columns`,
    });
  }

  for (let i = 0; i < rowsB; i++) {
    const row = matrixB[i];
    if (!row || row.length !== colsB) {
      throw new MatrixDimensionMismatchError({
        expectedRows: rowsA,
        expectedCols: colsA,
        actualRows: rowsB,
        actualCols: row?.length ?? 0,
        message: `Matrix B is non-rectangular: row ${i} has length ${row?.length ?? 0}, expected ${colsB}`,
      });
    }
  }

  return { rows: rowsA, cols: colsA };
}

/**
 * Computes the Euclidean Frobenius distance (matrix Euclidean norm difference) between two matrices.
 *
 * Mathematical Foundations:
 * Given two matrices $A, B \in \mathbb{R}^{m \times n}$, the Frobenius distance is the square root of the sum
 * of squared differences across all corresponding matrix elements:
 * $$\lVert A - B \rVert_F = \sqrt{\sum_{i=0}^{m-1} \sum_{j=0}^{n-1} (A_{i,j} - B_{i,j})^2}$$
 *
 * Invariant Properties:
 * - Non-negativity: $\lVert A - B \rVert_F \ge 0$.
 * - Identity of indiscernibles: $\lVert A - B \rVert_F = 0 \iff A = B$.
 * - Symmetry: $\lVert A - B \rVert_F = \lVert B - A \rVert_F$.
 * - Triangle inequality: $\lVert A - C \rVert_F \le \lVert A - B \rVert_F + \lVert B - C \rVert_F$.
 *
 * Algorithmic Complexity:
 * - Time: $O(m \times n)$ where $m$ is row count and $n$ is column count.
 * - Space: $O(1)$ auxiliary memory.
 *
 * @param matrixA First 2D numerical matrix $A$.
 * @param matrixB Second 2D numerical matrix $B$.
 * @throws {MatrixDimensionMismatchError} If matrix dimensions $m \times n$ do not match or rows are non-uniform.
 * @returns Non-negative Euclidean Frobenius distance $\lVert A - B \rVert_F$.
 *
 * @example
 * ```typescript
 * const a = [[0, 0], [0, 0]];
 * const b = [[3, 4], [0, 0]];
 * const dist = calculateFrobeniusDistance(a, b);
 * console.log(dist); // 5.0
 * ```
 */
export function calculateFrobeniusDistance(
  matrixA: Matrix2D,
  matrixB: Matrix2D
): number {
  const { rows, cols } = validateMatrixDimensions(matrixA, matrixB);
  if (rows === 0 || cols === 0) {
    return 0.0;
  }

  let sumSquares = 0;
  for (let i = 0; i < rows; i++) {
    const rowA = matrixA[i];
    const rowB = matrixB[i];
    if (!rowA || !rowB) continue;
    for (let j = 0; j < cols; j++) {
      const valA = rowA[j] ?? 0;
      const valB = rowB[j] ?? 0;
      const diff = valA - valB;
      sumSquares += diff * diff;
    }
  }

  return Math.sqrt(sumSquares);
}

/**
 * Computes the modular cyclic Frobenius distance between two matrices over the finite Ring $\mathbb{Z}/m\mathbb{Z}$.
 *
 * Mathematical Foundations:
 * In modular matrix spaces such as the Hebrew alphabet Ring $\mathbb{Z}/22\mathbb{Z}$ (modulus $m = 22$), distance
 * must respect cyclic wrap-around topology. The element-wise distance is the minimal geodesic arc:
 * $$d_m(u, v) = \min(|u - v|, m - |u - v|)$$
 * where $u = \text{mod}_m(A_{i,j})$ and $v = \text{mod}_m(B_{i,j})$.
 * The modular Frobenius distance aggregates these cyclic displacements:
 * $$\lVert A - B \rVert_{F, m} = \sqrt{\sum_{i=0}^{m-1} \sum_{j=0}^{n-1} (d_m(A_{i,j}, B_{i,j}))^2}$$
 *
 * Algorithmic Complexity:
 * - Time: $O(m \times n)$ where $m$ is row count and $n$ is column count.
 * - Space: $O(1)$ auxiliary memory.
 *
 * @param matrixA First 2D numerical matrix $A$.
 * @param matrixB Second 2D numerical matrix $B$.
 * @param modulus Ring modulus base $m > 0$ (defaults to 22 for Hebrew alphabet).
 * @throws {MatrixDimensionMismatchError} If matrix dimensions do not match or rows are non-uniform.
 * @returns Non-negative cyclic modular Frobenius distance $\lVert A - B \rVert_{F, m}$.
 *
 * @example
 * ```typescript
 * // Distance between 0 (Alef) and 21 (Tav) in Ring Z/22Z is min(21, 22-21) = 1
 * const a = [[0]];
 * const b = [[21]];
 * const dist = calculateModularFrobeniusDistance(a, b, 22);
 * console.log(dist); // 1.0
 * ```
 */
export function calculateModularFrobeniusDistance(
  matrixA: Matrix2D,
  matrixB: Matrix2D,
  modulus: number = 22
): number {
  const { rows, cols } = validateMatrixDimensions(matrixA, matrixB);
  if (rows === 0 || cols === 0) {
    return 0.0;
  }

  let sumSquares = 0;
  for (let i = 0; i < rows; i++) {
    const rowA = matrixA[i];
    const rowB = matrixB[i];
    if (!rowA || !rowB) continue;
    for (let j = 0; j < cols; j++) {
      const valA = rowA[j] ?? 0;
      const valB = rowB[j] ?? 0;
      const d = cyclicDistance(valA, valB, modulus);
      sumSquares += d * d;
    }
  }

  return Math.sqrt(sumSquares);
}

/**
 * Computes the complete state velocity profile over an ordered chronological sequence of transformation states.
 *
 * Mathematical Foundations:
 * Given an ordered trajectory of matrix states $\langle M_0, M_1, \dots, M_K \rangle$, the discrete state velocity
 * between consecutive transitions is the step-wise distance:
 * $$v_k = \lVert M_k - M_{k-1} \rVert \quad \text{for } k \in \{1, \dots, K\}$$
 * The trajectory velocity profile computes:
 * - Step velocities: $\mathbf{v} = \langle v_1, v_2, \dots, v_K \rangle$.
 * - Total displacement: $D = \sum_{k=1}^K v_k$.
 * - Mean velocity: $\bar{v} = \frac{1}{K} D$.
 * - Velocity bounds: $v_{\max} = \max_k v_k$, $v_{\min} = \min_k v_k$.
 * - Stationarity / Convergence: $\bar{v} < \epsilon$.
 *
 * Algorithmic Complexity:
 * - Time: $O(K \times m \times n)$ where $K = \text{history.length} - 1$ and $m \times n$ is matrix size.
 * - Space: $O(K)$ to allocate step velocity array.
 *
 * @param history Chronologically ordered sequence of matrix snapshots.
 * @param options Calculation options controlling modular ring metric, modulus base, epsilon, and strict mode.
 * @throws {InsufficientHistoryError} When history length $< 2$ and `options.strict` is enabled.
 * @returns Deeply frozen, immutable `StateVelocityProfile` instance with diagnostic formatters.
 *
 * @example
 * ```typescript
 * const s0 = [[0, 1], [2, 3]];
 * const s1 = [[0, 1], [2, 4]]; // delta = 1
 * const profile = calculateStateVelocity([s0, s1], { modular: false });
 * console.log(profile.averageVelocity); // 1.0
 * console.log(profile.isStationary); // false
 * ```
 */
export function calculateStateVelocity(
  history: readonly Matrix2D[],
  options?: VelocityCalculationOptions
): StateVelocityProfile {
  const isModular = options?.modular ?? true;
  const modulus = options?.modulus ?? 22;
  const epsilon = options?.epsilon ?? 1e-9;
  const isStrict = options?.strict ?? false;

  if (history.length < 2) {
    if (isStrict) {
      throw new InsufficientHistoryError({
        historyLength: history.length,
        message: `Velocity calculation requires at least 2 matrix states, received ${history.length}`,
      });
    }

    const emptyVelocities: readonly number[] = Object.freeze([]);
    return Object.freeze({
      stepVelocities: emptyVelocities,
      averageVelocity: 0,
      maxVelocity: 0,
      minVelocity: 0,
      totalDisplacement: 0,
      stepsCount: 0,
      isStationary: true,
      toString(): string {
        return `StateVelocityProfile(steps: ${this.stepsCount}, avgVel: ${this.averageVelocity.toFixed(3)}, maxVel: ${this.maxVelocity.toFixed(3)})`;
      },
      toJSON(): Record<string, unknown> {
        return {
          stepVelocities: [...this.stepVelocities],
          averageVelocity: this.averageVelocity,
          maxVelocity: this.maxVelocity,
          minVelocity: this.minVelocity,
          totalDisplacement: this.totalDisplacement,
          stepsCount: this.stepsCount,
          isStationary: this.isStationary,
        };
      },
    });
  }

  const stepVelocities: number[] = [];
  let totalDisplacement = 0;

  for (let k = 1; k < history.length; k++) {
    const prevState = history[k - 1];
    const currState = history[k];
    if (!prevState || !currState) continue;

    const velocity = isModular
      ? calculateModularFrobeniusDistance(prevState, currState, modulus)
      : calculateFrobeniusDistance(prevState, currState);

    stepVelocities.push(velocity);
    totalDisplacement += velocity;
  }

  const stepsCount = stepVelocities.length;
  const averageVelocity = stepsCount > 0 ? totalDisplacement / stepsCount : 0;
  const maxVelocity = stepsCount > 0 ? Math.max(...stepVelocities) : 0;
  const minVelocity = stepsCount > 0 ? Math.min(...stepVelocities) : 0;
  const isStationary = averageVelocity < epsilon;

  return Object.freeze({
    stepVelocities: Object.freeze(stepVelocities),
    averageVelocity,
    maxVelocity,
    minVelocity,
    totalDisplacement,
    stepsCount,
    isStationary,
    toString(): string {
      return `StateVelocityProfile(steps: ${this.stepsCount}, avgVel: ${this.averageVelocity.toFixed(3)}, maxVel: ${this.maxVelocity.toFixed(3)})`;
    },
    toJSON(): Record<string, unknown> {
      return {
        stepVelocities: [...this.stepVelocities],
        averageVelocity: this.averageVelocity,
        maxVelocity: this.maxVelocity,
        minVelocity: this.minVelocity,
        totalDisplacement: this.totalDisplacement,
        stepsCount: this.stepsCount,
        isStationary: this.isStationary,
      };
    },
  });
}
