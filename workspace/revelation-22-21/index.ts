/**
 * @file index.ts
 * @description Workspace barrel for the Revelation 22:21 Line 2 ("ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ ΑΜΗΝ")
 * Keystone Cipher & Patar-Remez Oracle Pipeline.
 *
 * All transformations, words, gematria, coordinates, and traces are resolved
 * dynamically via CipherSDK methods without hardcoded variables.
 */

// Re-export SDK Matrix and Isolate Word Operations
export {
  isolateWord,
  computeStringGematria,
} from "../../src/matrix-engine/isolate-word/isolate-word.ts";
export type {
  IsolatedWordPath,
  IsolateWordParams,
  IsolateWordResult,
  MatrixCoordinate,
} from "../../src/matrix-engine/isolate-word/isolate-word.types.ts";

export {
  traceOperator,
  antitraceOperator,
  type TraceResult,
  type AntiTraceResult,
} from "../../src/matrix-engine/index.ts";

export {
  decomposeTempleStructure,
  type TemplePartitionResult,
  type TempleCell,
} from "../../src/temple/index.ts";

export { verifyEulerianCircuit } from "../../src/features/phrases-eulerian/phrases.service.ts";
export type {
  EulerianCircuitResult,
  EulerianCircuitNode,
} from "../../src/features/phrases-eulerian/phrases.models.ts";

export {
  solveRevelation2221,
  executeWorkspaceRunner,
  type Revelation2221Solution,
  type DynamicIsolatedWord,
  type RunnerOptions,
} from "./runner.ts";

/**
 * Standard default input versicle.
 */
export const REV22_LINE2_DEFAULT_TEXT = "ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ. ΑΜΗΝ.";
