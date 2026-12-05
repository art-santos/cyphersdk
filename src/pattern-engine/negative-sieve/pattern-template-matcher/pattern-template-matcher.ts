import { MatrixDimensionError } from "../../../domain/errors/index.ts";
import type { Coordinate } from "../../../core/grid/grid.types.ts";
import type {
  ExportTemplatePayload,
  MatchPatternOptions,
  PatternTemplatePath,
  TemplateMatchResult,
  WorkingPatternTemplate,
} from "./pattern-template-matcher.types.ts";

/**
 * Computes canonical non-negative residue in the Hebrew alphabet ring $\mathbb{Z}/22\mathbb{Z}$.
 *
 * Mathematical Foundations:
 * - Maps any integer $n \in \mathbb{Z}$ to its unique residue $r \in [0, 21]$:
 *   $$r \equiv n \pmod{22}, \quad 0 \le r < 22$$
 * - Employs double-modulo offset arithmetic to correctly handle negative dividends:
 *   $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(1)$ constant time.
 * - Space Complexity: $O(1)$ constant memory.
 *
 * @param n - Arbitrary integer value
 * @returns Canonical non-negative residue in range $[0, 21]$
 *
 * @example
 * ```typescript
 * safeMod22(23); // 1
 * safeMod22(-1); // 21
 * safeMod22(44); // 0
 * ```
 */
export function safeMod22(n: number): number {
  return ((n % 22) + 22) % 22;
}

/**
 * Computes canonical non-negative residue in an arbitrary ring $\mathbb{Z}/m\mathbb{Z}$.
 *
 * @param n - Arbitrary integer value
 * @param m - Modulus integer
 * @returns Non-negative residue in range $[0, m - 1]$, or 0 if $m \le 0$
 */
export function safeMod(n: number, m: number): number {
  if (m <= 0) {
    return 0;
  }
  return ((n % m) + m) % m;
}

/**
 * Exports surviving geometric deciphering circuits into an immutable, JSON-serializable working pattern template.
 * Operating at Step 43 of the 50-step deciphering lifecycle.
 *
 * Mathematical Algorithm & Topological Synthesis:
 * 1. Takes candidate lemma cards surviving negative selection filtration.
 * 2. Maps each surviving card to an immutable {@link PatternTemplatePath} capturing:
 *    - `id`: Card identifier for tracing forensic lineage.
 *    - `coordinates`: 0-indexed Cartesian coordinate sequence $[row, col]$.
 *    - `expectedGematria`: Valuation sum target across the coordinate sequence.
 * 3. Extracts keystone junction hub coordinates from detected intersections.
 * 4. Deep-freezes all arrays, child coordinate pairs, and the parent container via `Object.freeze()`.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(P \cdot L + K)$ where $P$ is the number of surviving cards, $L$ is the average coordinate path length, and $K$ is the number of keystone junctions.
 * - Space Complexity: $O(P \cdot L + K)$ auxiliary memory for the exported immutable template structures.
 *
 * Input & Output Guarantees:
 * - Guarantee 1: Deep immutability of returned structure (`Object.isFrozen(template) === true`).
 * - Guarantee 2: 100% JSON-serializable output structure.
 * - Guarantee 3: `totalPathCount === paths.length`.
 *
 * @param payload - Input specification containing template id, dimensions, surviving cards, and keystones
 * @returns Deeply frozen {@link WorkingPatternTemplate} specification
 *
 * @example
 * ```typescript
 * const template = exportPatternTemplate({
 *   id: "template-genesis-4x4",
 *   dimensions: [4, 4],
 *   survivingCards: survivingCards,
 *   keystoneJunctions: junctions,
 * });
 * console.log(template.totalPathCount);
 * ```
 */
export function exportPatternTemplate(
  payload: ExportTemplatePayload
): WorkingPatternTemplate {
  const dimensions: readonly [rows: number, cols: number] = Object.freeze([
    payload.dimensions[0],
    payload.dimensions[1],
  ]);

  const paths: readonly PatternTemplatePath[] = Object.freeze(
    payload.survivingCards.map((card) =>
      Object.freeze({
        id: card.id,
        coordinates: Object.freeze(
          card.coordinates.map(
            (coord) => Object.freeze([coord[0], coord[1]]) as Coordinate
          )
        ),
        expectedGematria: card.gematria,
      })
    )
  );

  const keystones: readonly Coordinate[] = Object.freeze(
    (payload.keystoneJunctions ?? []).map(
      (junction) =>
        Object.freeze([
          junction.coordinate[0],
          junction.coordinate[1],
        ]) as Coordinate
    )
  );

  return Object.freeze({
    id: payload.id,
    dimensions,
    paths,
    keystones,
    totalPathCount: paths.length,
  });
}

/**
 * Evaluates structural and arithmetic congruence of a candidate matrix against a working pattern template.
 * Operating at Step 43 of the 50-step deciphering lifecycle.
 *
 * Mathematical Algorithm & Congruence Scoring:
 * 1. Validates matrix rectangularity and dimensions against `template.dimensions`.
 *    Throws {@link MatrixDimensionError} on any row/column mismatch, non-array input, or raggedness.
 * 2. Traverses each path in `template.paths` and computes cumulative sum of matrix cell values:
 *    $$\text{sum}_k = \sum_{(r, c) \in \text{path}_k.\text{coordinates}} \text{matrix}[r][c]$$
 * 3. Evaluates path satisfaction:
 *    - If `path.expectedGematria` is defined:
 *      - Exact matching: $\text{sum}_k = \text{path}_k.\text{expectedGematria}$
 *      - Modulo matching (if `options.modulo` provided): $(\text{sum}_k - \text{path}_k.\text{expectedGematria}) \equiv 0 \pmod m$
 *    - If `path.expectedGematria` is undefined, path is trivially satisfied.
 * 4. Computes normalized congruence score:
 *    $$S = \begin{cases} 1.0 & \text{if } |\text{paths}| = 0 \\ \frac{|\text{satisfied paths}|}{|\text{total paths}|} & \text{otherwise} \end{cases}$$
 * 5. Assembles deeply frozen {@link TemplateMatchResult} record.
 *
 * Algorithmic Complexity:
 * - Time Complexity: $O(R \cdot C + P \cdot L)$ where $R \times C$ is matrix dimension, $P$ is path count, and $L$ is path length.
 * - Space Complexity: $O(P)$ for extracted sums and match metrics.
 *
 * Input & Output Guarantees:
 * - Guarantee 1: Throws {@link MatrixDimensionError} if candidate matrix does not strictly match template dimensions.
 * - Guarantee 2: Congruence score is bounded within $[0.0, 1.0]$.
 * - Guarantee 3: `satisfiedPathCount + missingPathCount === totalPathCount`.
 * - Guarantee 4: All returned structures are deeply frozen.
 *
 * @param matrix - 2D rectangular numerical array candidate
 * @param template - Working pattern template specification
 * @param options - Optional evaluation parameters such as modular congruence modulo
 * @returns Deeply frozen {@link TemplateMatchResult} evaluation record
 * @throws {MatrixDimensionError} If candidate matrix dimensions do not strictly match template dimensions
 *
 * @example
 * ```typescript
 * const result = matchPatternTemplate(candidateMatrix, template);
 * if (result.isCongruent) {
 *   console.log("Candidate matrix is fully congruent to the template circuit!");
 * }
 * ```
 */
export function matchPatternTemplate(
  matrix: readonly (readonly number[])[],
  template: WorkingPatternTemplate,
  options?: MatchPatternOptions
): TemplateMatchResult {
  const [expectedRows, expectedCols] = template.dimensions;

  if (!Array.isArray(matrix)) {
    throw new MatrixDimensionError({
      message: "Candidate matrix must be an array",
      expectedRows,
      actualRows: 0,
      expectedCols,
      actualCols: 0,
    });
  }

  if (matrix.length === 0) {
    throw new MatrixDimensionError({
      message: `Matrix row count mismatch: expected ${expectedRows}, received 0`,
      expectedRows,
      actualRows: 0,
      expectedCols,
      actualCols: 0,
    });
  }

  if (matrix.length !== expectedRows) {
    throw new MatrixDimensionError({
      message: `Matrix row count mismatch: expected ${expectedRows}, received ${matrix.length}`,
      expectedRows,
      actualRows: matrix.length,
      expectedCols,
      actualCols: Array.isArray(matrix[0]) ? matrix[0].length : 0,
    });
  }

  for (let r = 0; r < expectedRows; r++) {
    const row = matrix[r];
    if (!Array.isArray(row)) {
      throw new MatrixDimensionError({
        message: `Row at index ${r} is not an array`,
        expectedRows,
        actualRows: matrix.length,
        expectedCols,
        actualCols: 0,
      });
    }

    if (row.length !== expectedCols) {
      throw new MatrixDimensionError({
        message: `Matrix column count mismatch at row ${r}: expected ${expectedCols}, received ${row.length}`,
        expectedRows,
        actualRows: matrix.length,
        expectedCols,
        actualCols: row.length,
      });
    }

    for (let c = 0; c < expectedCols; c++) {
      const val = row[c];
      if (typeof val !== "number" || !Number.isFinite(val)) {
        throw new MatrixDimensionError({
          message: `Matrix cell at [${r}, ${c}] is not a finite number`,
          expectedRows,
          actualRows: matrix.length,
          expectedCols,
          actualCols: expectedCols,
        });
      }
    }
  }

  const extractedSums: number[] = [];
  let satisfiedPathCount = 0;
  const modulo = options?.modulo;

  for (const path of template.paths) {
    let pathSum = 0;
    for (const coord of path.coordinates) {
      const [r, c] = coord;
      const val = matrix[r]?.[c];
      if (val !== undefined) {
        pathSum += val;
      }
    }
    extractedSums.push(pathSum);

    let isSatisfied = false;
    if (path.expectedGematria === undefined) {
      isSatisfied = true;
    } else if (modulo !== undefined && modulo > 0) {
      isSatisfied = safeMod(pathSum - path.expectedGematria, modulo) === 0;
    } else {
      isSatisfied = pathSum === path.expectedGematria;
    }

    if (isSatisfied) {
      satisfiedPathCount++;
    }
  }

  const totalPaths = template.paths.length;
  const missingPathCount = totalPaths - satisfiedPathCount;
  const isCongruent = totalPaths === 0 ? true : satisfiedPathCount === totalPaths;
  const congruenceScore = totalPaths === 0 ? 1.0 : satisfiedPathCount / totalPaths;

  return Object.freeze({
    templateId: template.id,
    isCongruent,
    congruenceScore,
    satisfiedPathCount,
    missingPathCount,
    extractedSums: Object.freeze(extractedSums),
  });
}
