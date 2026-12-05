# TileDB Multi-Dimensional Matrix Storage Feature (Bun FFI)

> **Curry-Howard Role:** Informal Domain Specification  
> **Package:** `@geometry/matrix-sdk`  
> **Mechanism:** Zero-overhead in-process native C bindings via `bun:ffi` to `libtiledb.so`.

---

## 1. Architecture & Native Interoperability

This feature binds `@geometry/matrix-sdk` directly to the official TileDB Embedded C engine (`v2.30.0`):

```text
TypeScript SDK (Service / Models / Schemas)
                     │
              bun:ffi (dlopen)
                     │
          libtiledb_bridge.so
                     │
             libtiledb.so.2.30
                     │
    Disk (Dense Multi-Dimensional Array)
```

### Key Capabilities:
- **`createTileDBDenseMatrix(options)`**: Initializes dense matrix schemas on disk with customizable tile extents.
- **`writeTileDBMatrix(uri, matrix, range?)`**: Directly writes flat arrays or 2D nested arrays (`number[][]`) into TileDB storage.
- **`readTileDBMatrix(uri, range)`**: Reads full matrices or arbitrary rectangular subarray slices (`[r_start..r_end] x [c_start..c_end]`).
- **`getTileDBVersion()`**: Inspects active native TileDB version information.

---

## 2. File Roles

| File | Proof Role | Description |
| :--- | :--- | :--- |
| `tiledb-matrix.models.ts` | **The Axioms** | Pure TypeScript domain types (`CreateTileDBDenseMatrixOptions`, `MatrixSubarrayRange`, `TileDBMatrixMetadata`, `TileDBVersionInfo`). |
| `tiledb-matrix.schema.ts` | **The I/O Propositions** | Strict Effect validation schemas (`TileDBMatrixMetadataSchema`, `TileDBVersionInfoSchema`, etc.). |
| `tiledb-matrix.service.ts` | **The Constructive Proof** | Native `bun:ffi` wrapper and matrix read/write operations. |
| `tiledb-matrix.spec.ts` | **The Empirical Proofs** | Colocated Bun unit tests validating 4x4 matrix storage, subarray slicing, and version contracts. |
