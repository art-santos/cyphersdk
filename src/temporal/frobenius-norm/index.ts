export {
  calculateFrobeniusDistance,
  calculateModularFrobeniusDistance,
  calculateStateVelocity,
} from "./frobenius-norm.ts";
export {
  MatrixDimensionMismatchError,
  InsufficientHistoryError,
} from "./frobenius-norm.types.ts";
export type {
  Matrix2D,
  StateVelocityProfile,
  VelocityCalculationOptions,
  CalculateFrobeniusDistanceFn,
  CalculateModularFrobeniusDistanceFn,
  CalculateStateVelocityFn,
} from "./frobenius-norm.types.ts";
