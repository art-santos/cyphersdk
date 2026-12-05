/**
 * @file recipe.ports.ts
 * @description Dependency contracts and port interfaces for the Deciphering Recipes subsystem.
 *
 * Formal interfaces defining requirements for external dependencies such as
 * file persistence, network gateways, and cryptographic hashing primitives.
 * Zero runtime code.
 */

import type { ExportedRecipeEnvelope, DecipheringRecipe } from "./recipe.models.ts";

/**
 * Formal port for persisting and retrieving exported recipe envelopes to filesystem or storage.
 */
export interface RecipeStoragePort {
  /**
   * Persists an envelope to a given storage path or key.
   *
   * @param envelope Exported cryptographic envelope.
   * @param destination Target URI, relative path, or storage key.
   */
  saveEnvelope(envelope: ExportedRecipeEnvelope, destination: string): Promise<void>;

  /**
   * Loads an envelope from a storage path or key.
   *
   * @param source Source URI, path, or key.
   * @returns Rehydrated envelope structure.
   */
  loadEnvelope(source: string): Promise<ExportedRecipeEnvelope>;
}

/**
 * Formal port for calculating cryptographic digest hashes.
 */
export interface RecipeCryptoPort {
  /**
   * Calculates a SHA-256 hex digest for canonical UTF-8 input data.
   *
   * @param data Canonical JSON string or binary buffer.
   * @returns Hex-encoded SHA-256 hash string.
   */
  computeHash(data: string): Promise<string> | string;
}

/**
 * Formal port for executing external custom operations in a recipe pipeline.
 */
export interface RecipeCustomOperationPort {
  /**
   * Executes an unregistered or domain-specific transformation.
   *
   * @param operation Name of the custom operation.
   * @param matrix Current matrix state.
   * @param parameters Parameter dictionary.
   * @returns Transformed matrix state.
   */
  executeCustom(
    operation: string,
    matrix: readonly (readonly number[])[],
    parameters: Readonly<Record<string, unknown>>
  ): Promise<readonly (readonly number[])[]>;
}
