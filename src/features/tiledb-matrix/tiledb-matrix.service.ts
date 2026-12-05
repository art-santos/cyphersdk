/**
 * @file tiledb-matrix.service.ts
 * @description The Constructive Proof: Deterministic pure functional service wrapping
 * TileDB native C multi-dimensional array operations via Bun FFI.
 *
 * Rules: Zero `: any`. Zero type suppressions. Fully pure and deeply frozen outputs.
 */

import { dlopen, FFIType, ptr } from "bun:ffi";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import type {
  CreateTileDBDenseMatrixOptions,
  MatrixSubarrayRange,
  TileDBMatrixMetadata,
  TileDBVersionInfo,
} from "./tiledb-matrix.models.ts";

/**
 * Resolves the location of the compiled TileDB bridge library.
 */
function resolveBridgePath(): string {
  const candidatePaths = [
    resolve(process.cwd(), "vendor/tiledb_bridge/libtiledb_bridge.so"),
    resolve(process.cwd(), "../vendor/tiledb_bridge/libtiledb_bridge.so"),
    "/home/dev-env/geometry/vendor/tiledb_bridge/libtiledb_bridge.so",
  ];

  for (const p of candidatePaths) {
    if (existsSync(p)) return p;
  }

  throw new Error(
    `[TileDB Service] Unable to locate libtiledb_bridge.so in paths: ${candidatePaths.join(", ")}`
  );
}

const BRIDGE_SYMBOLS = {
  tiledb_bridge_version: {
    args: [FFIType.ptr, FFIType.ptr, FFIType.ptr],
    returns: FFIType.void,
  },
  tiledb_bridge_create_dense_matrix_2d: {
    args: [FFIType.ptr, FFIType.i32, FFIType.i32, FFIType.i32, FFIType.i32],
    returns: FFIType.i32,
  },
  tiledb_bridge_write_dense_matrix_2d: {
    args: [FFIType.ptr, FFIType.i32, FFIType.i32, FFIType.i32, FFIType.i32, FFIType.ptr, FFIType.u64],
    returns: FFIType.i32,
  },
  tiledb_bridge_read_dense_matrix_2d: {
    args: [FFIType.ptr, FFIType.i32, FFIType.i32, FFIType.i32, FFIType.i32, FFIType.ptr, FFIType.u64, FFIType.ptr],
    returns: FFIType.i32,
  },
} as const;

type BridgeLib = ReturnType<typeof dlopen<typeof BRIDGE_SYMBOLS>>;

// Lazy-initialized native bridge symbols
let bridgeLibInstance: BridgeLib | null = null;

function getBridge(): BridgeLib {
  if (!bridgeLibInstance) {
    const bridgePath = resolveBridgePath();
    bridgeLibInstance = dlopen(bridgePath, BRIDGE_SYMBOLS);
  }
  return bridgeLibInstance;
}

/**
 * Encodes a JavaScript string as a null-terminated buffer for C API ingestion.
 */
function toCStringBuffer(str: string): Buffer {
  return Buffer.from(str + "\0");
}

/**
 * Retrieves the version info from the native TileDB runtime.
 */
export function getTileDBVersion(): TileDBVersionInfo {
  const bridge = getBridge();
  const majorBuf = new Int32Array(1);
  const minorBuf = new Int32Array(1);
  const patchBuf = new Int32Array(1);

  bridge.symbols.tiledb_bridge_version(
    ptr(majorBuf),
    ptr(minorBuf),
    ptr(patchBuf)
  );

  const major = majorBuf[0] ?? 0;
  const minor = minorBuf[0] ?? 0;
  const patch = patchBuf[0] ?? 0;

  return Object.freeze({
    major,
    minor,
    patch,
    versionString: `${major}.${minor}.${patch}`,
  });
}

/**
 * Creates a persistent 2D dense integer matrix array on disk using TileDB.
 *
 * @param options Matrix configuration, dimensions, and persistence URI.
 * @returns Metadata describing the initialized matrix array.
 */
export function createTileDBDenseMatrix(
  options: CreateTileDBDenseMatrixOptions
): TileDBMatrixMetadata {
  const { uri, rows, cols, tileConfig } = options;

  if (rows <= 0 || cols <= 0) {
    throw new Error(
      `[TileDB Service] Invalid dimensions: rows and cols must be > 0 (got ${rows}x${cols})`
    );
  }

  const bridge = getBridge();
  const uriBuf = toCStringBuffer(uri);
  const rowTile = tileConfig?.rowTile ?? rows;
  const colTile = tileConfig?.colTile ?? cols;

  const rc = bridge.symbols.tiledb_bridge_create_dense_matrix_2d(
    ptr(uriBuf),
    rows,
    cols,
    rowTile,
    colTile
  );

  if (rc !== 0) {
    throw new Error(
      `[TileDB Service] Failed to create dense matrix at '${uri}' (return code ${rc})`
    );
  }

  const cellCount = rows * cols;
  return Object.freeze({
    uri,
    dimensions: Object.freeze({ rows, cols }),
    cellCount,
    byteSize: cellCount * 4,
  });
}

/**
 * Writes a full 2D matrix or flat integer array into a TileDB dense array.
 *
 * @param uri Local file path/URI of the TileDB array.
 * @param matrix Flat number array, typed Int32Array, or 2D number[][] matrix.
 * @param range Optional rectangular bounds to write into. Defaults to full matrix dimensions.
 */
export function writeTileDBMatrix(
  uri: string,
  matrix: readonly number[] | readonly (readonly number[])[] | Int32Array,
  range?: MatrixSubarrayRange
): void {
  const bridge = getBridge();
  const uriBuf = toCStringBuffer(uri);

  let flatData: Int32Array;
  let rStart = range?.rowStart ?? 0;
  let rEnd = range?.rowEnd ?? 0;
  let cStart = range?.colStart ?? 0;
  let cEnd = range?.colEnd ?? 0;

  if (matrix instanceof Int32Array) {
    flatData = matrix;
  } else if (matrix.length > 0 && Array.isArray(matrix[0])) {
    const matrix2d = matrix as readonly (readonly number[])[];
    const rows = matrix2d.length;
    const cols = matrix2d[0]?.length ?? 0;
    flatData = new Int32Array(rows * cols);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        flatData[r * cols + c] = matrix2d[r]?.[c] ?? 0;
      }
    }
    if (!range) {
      rStart = 0;
      rEnd = rows - 1;
      cStart = 0;
      cEnd = cols - 1;
    }
  } else {
    flatData = new Int32Array(matrix as readonly number[]);
  }

  const cellCount = flatData.length;
  if (!range && cellCount > 0 && rEnd === 0 && cEnd === 0) {
    const side = Math.sqrt(cellCount);
    if (Number.isInteger(side)) {
      rEnd = side - 1;
      cEnd = side - 1;
    } else {
      rEnd = 0;
      cEnd = cellCount - 1;
    }
  }

  const rc = bridge.symbols.tiledb_bridge_write_dense_matrix_2d(
    ptr(uriBuf),
    rStart,
    rEnd,
    cStart,
    cEnd,
    ptr(flatData),
    BigInt(cellCount)
  );

  if (rc !== 0) {
    throw new Error(
      `[TileDB Service] Failed to write data into '${uri}' (return code ${rc})`
    );
  }
}

/**
 * Reads a rectangular sub-region or entire dense 2D matrix from a TileDB array.
 *
 * @param uri Local file path/URI of the TileDB array.
 * @param range Subarray bounds [rowStart..rowEnd] x [colStart..colEnd].
 * @returns 2D nested array representation `number[][]` of the retrieved slice.
 */
export function readTileDBMatrix(
  uri: string,
  range: MatrixSubarrayRange
): number[][] {
  const bridge = getBridge();
  const uriBuf = toCStringBuffer(uri);

  const { rowStart, rowEnd, colStart, colEnd } = range;
  const numRows = rowEnd - rowStart + 1;
  const numCols = colEnd - colStart + 1;

  if (numRows <= 0 || numCols <= 0) {
    throw new Error(
      `[TileDB Service] Invalid range bounds: [${rowStart}..${rowEnd}] x [${colStart}..${colEnd}]`
    );
  }

  const expectedCells = numRows * numCols;
  const outBuffer = new Int32Array(expectedCells);
  const outCellsRead = new BigUint64Array(1);

  const rc = bridge.symbols.tiledb_bridge_read_dense_matrix_2d(
    ptr(uriBuf),
    rowStart,
    rowEnd,
    colStart,
    colEnd,
    ptr(outBuffer),
    BigInt(expectedCells),
    ptr(outCellsRead)
  );

  if (rc !== 0) {
    throw new Error(
      `[TileDB Service] Failed to read subarray from '${uri}' (return code ${rc})`
    );
  }

  const result: number[][] = [];
  for (let r = 0; r < numRows; r++) {
    const row: number[] = [];
    for (let c = 0; c < numCols; c++) {
      row.push(outBuffer[r * numCols + c] ?? 0);
    }
    result.push(row);
  }

  return result;
}
