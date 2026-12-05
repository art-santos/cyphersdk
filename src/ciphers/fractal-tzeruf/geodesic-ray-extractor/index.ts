/**
 * @file index.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/geodesic-ray-extractor
 * @description
 * Barrel exports for the Multi-Scale Geodesic Ray Extractor Quad (Step 38i).
 */

export {
  extractGeodesicRays,
  geodesicRayExtractor,
  ExtractGeodesicRaysResultRecord,
} from "./geodesic-ray-extractor.ts";

export type {
  MatrixCoordinate,
  GeodesicRaySlot,
  GeodesicRayType,
  GeodesicRay,
  ExtractGeodesicRaysResult,
  ExtractGeodesicRaysFn,
} from "./geodesic-ray-extractor.types.ts";
