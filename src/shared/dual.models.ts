/**
 * @file dual.models.ts
 * @description The Axioms: Pure TypeScript type definitions and interfaces for
 * Dual-API calling conventions (data-first & data-last pipeable pipelines) and DevEx inspection.
 *
 * Rules: Zero runtime code. Zero imports from runtime libraries. Zero external dependencies.
 */

/**
 * Universal bottom function signature for contravariant parameter acceptance without `: any`.
 */
export type AnyDualFunction = (...args: never[]) => unknown;

/**
 * Dynamic predicate determining whether a dual call should be treated as data-first.
 * Accepts either an arguments-like object or a readonly array of arguments.
 */
export type DualArityPredicate = (args: IArguments | readonly unknown[]) => boolean;

/**
 * Valid dual function arity configuration: positive integer >= 2 or discrimination predicate.
 */
export type DualArity = number | DualArityPredicate;

/**
 * Derives the curried data-last signature `(...rest) => (first) => Ret` from a data-first signature.
 */
export type DualCurried<F> = F extends (first: infer First, ...rest: infer Rest) => infer Ret
  ? (...rest: Rest) => (first: First) => Ret
  : never;

/**
 * DevEx inspection methods embedded directly onto wrapped dual functions.
 */
export interface DualInspectionMethods {
  /**
   * The reflected function name or "anonymous".
   */
  readonly functionName: string;

  /**
   * Target arity integer or "predicate" indicator.
   */
  readonly targetArity: number | "predicate";

  /**
   * Whether arity dispatch is evaluated via dynamic predicate function.
   */
  readonly isPredicate: boolean;

  /**
   * Constant identifier for dual-convention functions.
   */
  readonly mode: "dual";

  /**
   * Human-readable inspection format.
   */
  toString(): string;

  /**
   * JSON serialization protocol representation.
   */
  toJSON(): Record<string, unknown>;

  /**
   * Formatted ASCII table visualizing function metadata.
   */
  toDebugTable(): string;
}

/**
 * Dual function overload intersection combining curried (data-last), uncurried (data-first),
 * and DevEx inspection protocols into an immutable single callable.
 */
export type DualWrappedFunction<DataLast, DataFirst> = DataLast & DataFirst & DualInspectionMethods;

/**
 * Standalone inspection record emitted by `inspectDual(fn)`.
 */
export interface DualFunctionInspection {
  readonly name: string;
  readonly arity: number | "predicate";
  readonly isPredicate: boolean;
  readonly mode: "dual";

  toString(): string;
  toJSON(): Record<string, unknown>;
  toDebugTable(): string;
}

/**
 * Unary function signature representing an individual transformation stage in a pipe sequence.
 */
export type UnaryOp<A, B> = (a: A) => B;
