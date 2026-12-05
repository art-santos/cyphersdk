/**
 * @file Continuous Eulerian Circuit Graph Validator Entrypoint Barrel
 * @module @geometry/matrix-sdk/pattern-engine/positive-engine/eulerian-circuit-validator
 *
 * ## The 50-Step Deciphering Lifecycle: Step 45
 * Positive Pattern Discovery & Continuous Eulerian Circuit Graph Validation
 *
 * Re-exports the public `validateEulerianCircuit` function and associated type contracts.
 */

export { validateEulerianCircuit } from "./eulerian-circuit-validator.ts";
export type {
  DirectedWordPath,
  EulerianCircuitReport,
  ValidateEulerianCircuitFn,
} from "./eulerian-circuit-validator.types.ts";
