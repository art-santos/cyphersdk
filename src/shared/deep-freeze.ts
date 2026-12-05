/**
 * @file deep-freeze.ts
 * @description Recursive deep freezing utility enforcing complete immutability
 * across complex nested matrix structures, cipher catalogs, and domain records.
 */

/**
 * Type-level recursive readonly modifier.
 */
export type DeepReadonly<T> = T extends (...args: readonly unknown[]) => unknown
  ? T
  : T extends readonly [infer A, infer B]
  ? readonly [DeepReadonly<A>, DeepReadonly<B>]
  : T extends readonly [infer A, infer B, infer C]
  ? readonly [DeepReadonly<A>, DeepReadonly<B>, DeepReadonly<C>]
  : T extends readonly [infer A, infer B, infer C, infer D]
  ? readonly [DeepReadonly<A>, DeepReadonly<B>, DeepReadonly<C>, DeepReadonly<D>]
  : T extends readonly (infer R)[]
  ? ReadonlyArray<DeepReadonly<R>>
  : T extends object
  ? { readonly [K in keyof T]: DeepReadonly<T[K]> }
  : T;

/**
 * Deeply and recursively freezes an object, its prototypes/nested properties, and arrays.
 * Employs a `WeakSet` visited tracker to prevent infinite loops on circular object graphs.
 *
 * @template T Type of the input structure.
 * @param obj The object, array, or primitive to recursively freeze.
 * @param visited Internal cycle-detection tracking set.
 * @returns The input structure with deep compile-time and runtime immutability.
 *
 * @complexity $O(V + E)$ where $V$ is total reachable objects and $E$ is property edges.
 *
 * @example
 * ```typescript
 * import { deepFreeze } from "./deep-freeze.ts";
 *
 * const state = deepFreeze({
 *   matrix: [[800, 7], [40, 1]],
 *   meta: { title: "Cipher" }
 * });
 *
 * Object.isFrozen(state.matrix); // true
 * Object.isFrozen(state.matrix[0]); // true
 * Object.isFrozen(state.meta); // true
 * ```
 */
export function deepFreeze<T>(
  obj: T,
  visited: WeakSet<object> = new WeakSet<object>()
): DeepReadonly<T> {
  if (obj === null || typeof obj !== "object") {
    return obj as DeepReadonly<T>;
  }

  if (visited.has(obj)) {
    return obj as DeepReadonly<T>;
  }
  visited.add(obj);

  Object.freeze(obj);

  const keys = Reflect.ownKeys(obj);
  for (const key of keys) {
    const val = (obj as Record<string | symbol, unknown>)[key];
    if (val !== null && typeof val === "object") {
      deepFreeze(val, visited);
    }
  }

  return obj as DeepReadonly<T>;
}
