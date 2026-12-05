/**
 * Magic Square Subsystem & Algebraic Matrix Multiplier for @geometry/matrix-sdk.
 *
 * In the 50-step deciphering lifecycle, this subsystem operates at:
 * **Step 40 (Unified Magic Square Subsystem Facade & Barrel Export)**
 *
 * It unifies:
 * - Step 37: Deterministic Normal Standard Magic Square Synthesis (`generateStandardSquare`)
 *   - Odd orders: Siamese (de la Loubère) algorithm ($n = 3, 5, 7, \dots$)
 *   - Doubly-even orders: Dürer diagonal complement inversion ($n = 4, 8, 12, \dots$)
 *   - Singly-even orders: Strachey quadrant transposition ($n = 6, 10, 14, \dots$)
 *   - Magic constant calculation: $M(n) = \frac{n(n^2 + 1)}{2}$
 * - Step 38: Positive-Integer CSP Backtracking Solver with Locked Hebrew Seals (`solveSealedSquare`)
 *   - Pruned backtracking with forward checking & unit propagation
 * - Step 39: Fluent Seal Builder & Geometric Constraint Composition (`SealBuilder`)
 *   - Fluent DSL chaining coordinate bindings, Hebrew grapheme ordinals, and target sums
 * - Matrix Multiplication over linear fields and quotient rings $\mathbb{Z}/m\mathbb{Z}$ (`multiplyMatrices`)
 *   - Safe Euclidean modular reduction: $\text{mod}_m(n) = ((n \pmod m) + m) \pmod m$
 *
 * Architectural Invariants:
 * - Modulo Ring $\mathbb{Z}/22\mathbb{Z}$ Safe Arithmetic:
 *   $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
 * - Grand total invariant sum: $3916$
 * - Corner sum: $1690$ matching Greek plaintext diagonal
 * - Anti-diagonal sum: $92$ matching Hebrew 'נאם' and 'מאן'
 * - Clean Architecture Boundary: Single public entry point with zero external leakage
 * - Type Safety: Deeply frozen return structures (`Object.freeze`), zero untyped code, zero suppressions
 *
 * @example
 * ```typescript
 * import {
 *   generateStandardSquare,
 *   solveSealedSquare,
 *   SealBuilder,
 *   multiplyMatrices,
 *   type StandardSquareOutput,
 *   type SealedSquareProblem,
 *   type ISealBuilder,
 *   type MatrixMultiplyOptions,
 * } from "@geometry/matrix-sdk";
 *
 * // 1. Generate normal 3x3 magic square
 * const standard: StandardSquareOutput = generateStandardSquare(3);
 * console.log(standard.magicConstant); // 15
 *
 * // 2. Compose and solve sealed square with Hebrew ordinals
 * const builder: ISealBuilder = new SealBuilder(3)
 *   .seal("בטד")
 *   .at([[2, 0], [2, 1], [2, 2]])
 *   .withSum(15)
 *   .withDuplicates(false);
 * const grid = await Effect.runPromise(builder.solve());
 *
 * // 3. Modular matrix multiplication over Ring Z/22Z
 * const product = multiplyMatrices(standard.matrix, standard.matrix, { modulus: 22 });
 * ```
 *
 * @module @geometry/matrix-sdk/magic-square
 */

// IMPLEMENTER INSTRUCTIONS: Sub-module 1 - Deterministic Standard Magic Square Synthesis (Step 37)
export {
  generateStandardSquare,
  computeMagicConstant,
  classifySquareOrder,
  type StandardSquareOrderType,
  type MagicSquareVerification,
  type StandardSquareOutput,
} from "./generate-standard-square/index.ts";

// IMPLEMENTER INSTRUCTIONS: Sub-module 2 - Positive-Integer CSP Backtracking Solver (Step 38)
export {
  solveSealedSquare,
  MatrixDimensionError,
  ConstraintUnsatisfiableError,
  type FixedCell,
  type SealedSquareProblem,
  type SolveSealedSquareFn,
} from "./solve-sealed-square/index.ts";

// IMPLEMENTER INSTRUCTIONS: Sub-module 3 - Fluent Seal Builder & Geometric Constraint Composition (Step 39)
export {
  SealBuilder,
  type ISealBuilder,
} from "./seal-builder/index.ts";

// IMPLEMENTER INSTRUCTIONS: Sub-module 4 - Algebraic & Modular Matrix Multiplier
export {
  multiplyMatrices,
  type MatrixMultiplyOptions,
  type MatrixMultiplierFn,
} from "./matrix-multiplier/index.ts";
