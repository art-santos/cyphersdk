/**
 * @file index.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/chiral-boustrophedon-weave
 * @description
 * Barrel exports for the Chiral Boustrophedon Weave Quad (Step 38h).
 */

export {
  weaveBoustrophedon,
  chiralBoustrophedonWeave,
} from "./chiral-boustrophedon-weave.ts";

export type {
  BoustrophedonAxis,
  BoustrophedonWeaveOptions,
  BoustrophedonWeaveResult,
  WeaveBoustrophedonFn,
  ChiralBoustrophedonWeaveFn,
} from "./chiral-boustrophedon-weave.types.ts";
