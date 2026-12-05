/**
 * @file tiledb-matrix.spec.ts
 * @description The Empirical Proofs: BDD unit and integration tests verifying
 * TileDB native C multi-dimensional array operations through Bun FFI.
 */

import { describe, expect, it } from "bun:test";
import { Schema } from "effect";
import { existsSync, rmSync } from "node:fs";
import {
  createTileDBDenseMatrix,
  getTileDBVersion,
  readTileDBMatrix,
  writeTileDBMatrix,
} from "./tiledb-matrix.service.ts";
import {
  TileDBMatrixMetadataSchema,
  TileDBVersionInfoSchema,
} from "./tiledb-matrix.schema.ts";

describe("TileDB Native Interoperability (Curry-Howard Empirical Proofs)", () => {
  it("loads and reports valid TileDB C library version", () => {
    const versionInfo = getTileDBVersion();
    expect(versionInfo.major).toBeGreaterThanOrEqual(2);
    expect(versionInfo.minor).toBeGreaterThanOrEqual(0);
    expect(versionInfo.versionString).toBe(`${versionInfo.major}.${versionInfo.minor}.${versionInfo.patch}`);

    expect(() =>
      Schema.decodeUnknownSync(TileDBVersionInfoSchema)(versionInfo)
    ).not.toThrow();
  });

  it("creates, writes, and reads back a 4x4 matrix from persistent TileDB storage", () => {
    const uri = "/tmp/opencode/spec_tiledb_4x4";
    if (existsSync(uri)) rmSync(uri, { recursive: true, force: true });

    // 1. Create dense 4x4 matrix schema
    const meta = createTileDBDenseMatrix({
      uri,
      rows: 4,
      cols: 4,
      tileConfig: { rowTile: 2, colTile: 2 },
    });

    expect(meta.uri).toBe(uri);
    expect(meta.dimensions).toEqual({ rows: 4, cols: 4 });
    expect(meta.cellCount).toBe(16);
    expect(meta.byteSize).toBe(64);

    expect(() =>
      Schema.decodeUnknownSync(TileDBMatrixMetadataSchema)(meta)
    ).not.toThrow();

    // 2. Write 4x4 canonical numerical grid
    const matrixInput: number[][] = [
      [14, 14, 14, 2],
      [40, 40, 2, 2],
      [1, 1, 1, 1],
      [1, 2, 2, 1],
    ];
    writeTileDBMatrix(uri, matrixInput, {
      rowStart: 0,
      rowEnd: 3,
      colStart: 0,
      colEnd: 3,
    });

    // 3. Read back full 4x4 matrix
    const fullRead = readTileDBMatrix(uri, {
      rowStart: 0,
      rowEnd: 3,
      colStart: 0,
      colEnd: 3,
    });
    expect(fullRead).toEqual(matrixInput);

    // 4. Subarray slicing: read 2x2 corner [0..1] x [0..1]
    const corner2x2 = readTileDBMatrix(uri, {
      rowStart: 0,
      rowEnd: 1,
      colStart: 0,
      colEnd: 1,
    });
    expect(corner2x2).toEqual([
      [14, 14],
      [40, 40],
    ]);

    // 5. Clean up
    if (existsSync(uri)) rmSync(uri, { recursive: true, force: true });
  });

  it("throws descriptive error when reading with inverted or invalid bounds", () => {
    const uri = "/tmp/opencode/spec_tiledb_invalid";
    expect(() =>
      readTileDBMatrix(uri, {
        rowStart: 3,
        rowEnd: 1,
        colStart: 0,
        colEnd: 2,
      })
    ).toThrow("Invalid range bounds");
  });
});
