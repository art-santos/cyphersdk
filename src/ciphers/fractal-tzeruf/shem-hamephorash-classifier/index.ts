/**
 * @file index.ts
 * @module @geometry/matrix-sdk/ciphers/fractal-tzeruf/shem-hamephorash-classifier
 * @description
 * Barrel exports for the Shem HaMephorash 72-Triad Catalog & Nodal Classifier Quad (Step 38g).
 */

export {
  classifyShemTriad,
  shemHaMephorashClassifier,
  getShemHaMephorashCatalog,
  SHEM_HAMEPHORASH_CATALOG,
  EXODUS_14_19,
  EXODUS_14_20,
  EXODUS_14_21,
} from "./shem-hamephorash-classifier.ts";

export type {
  ShemQuadrant,
  ShemNameEntry,
  ShemClassificationResult,
  ClassifyShemTriadFn,
  ShemHaMephorashClassifierFn,
} from "./shem-hamephorash-classifier.types.ts";
