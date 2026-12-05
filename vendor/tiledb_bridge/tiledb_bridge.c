#include <tiledb/tiledb.h>
#include <stdint.h>
#include <stdlib.h>
#include <string.h>

/**
 * Creates a 2D dense integer matrix array schema in TileDB.
 * Dimensions: [0, rows - 1] x [0, cols - 1]
 */
int32_t tiledb_bridge_create_dense_matrix_2d(
    const char* uri,
    int32_t rows,
    int32_t cols,
    int32_t row_tile,
    int32_t col_tile
) {
    if (!uri || rows <= 0 || cols <= 0) return -1;

    tiledb_ctx_t* ctx = NULL;
    if (tiledb_ctx_alloc(NULL, &ctx) != TILEDB_OK) return -1;

    int32_t row_dim[] = {0, rows - 1};
    int32_t col_dim[] = {0, cols - 1};
    int32_t r_tile[] = {row_tile > 0 ? row_tile : rows};
    int32_t c_tile[] = {col_tile > 0 ? col_tile : cols};

    tiledb_dimension_t* d_rows = NULL;
    tiledb_dimension_t* d_cols = NULL;
    if (tiledb_dimension_alloc(ctx, "row", TILEDB_INT32, row_dim, r_tile, &d_rows) != TILEDB_OK) {
        tiledb_ctx_free(&ctx);
        return -2;
    }
    if (tiledb_dimension_alloc(ctx, "col", TILEDB_INT32, col_dim, c_tile, &d_cols) != TILEDB_OK) {
        tiledb_dimension_free(&d_rows);
        tiledb_ctx_free(&ctx);
        return -3;
    }

    tiledb_domain_t* domain = NULL;
    tiledb_domain_alloc(ctx, &domain);
    tiledb_domain_add_dimension(ctx, domain, d_rows);
    tiledb_domain_add_dimension(ctx, domain, d_cols);

    tiledb_attribute_t* attr = NULL;
    tiledb_attribute_alloc(ctx, "val", TILEDB_INT32, &attr);

    tiledb_array_schema_t* schema = NULL;
    tiledb_array_schema_alloc(ctx, TILEDB_DENSE, &schema);
    tiledb_array_schema_set_domain(ctx, schema, domain);
    tiledb_array_schema_set_cell_order(ctx, schema, TILEDB_ROW_MAJOR);
    tiledb_array_schema_set_tile_order(ctx, schema, TILEDB_ROW_MAJOR);
    tiledb_array_schema_add_attribute(ctx, schema, attr);

    int32_t rc = tiledb_array_create(ctx, uri, schema);

    tiledb_array_schema_free(&schema);
    tiledb_attribute_free(&attr);
    tiledb_domain_free(&domain);
    tiledb_dimension_free(&d_rows);
    tiledb_dimension_free(&d_cols);
    tiledb_ctx_free(&ctx);

    return rc;
}

/**
 * Writes a full or subarray buffer of 32-bit integers into the TileDB array.
 */
int32_t tiledb_bridge_write_dense_matrix_2d(
    const char* uri,
    int32_t r_start,
    int32_t r_end,
    int32_t c_start,
    int32_t c_end,
    const int32_t* data,
    uint64_t cell_count
) {
    if (!uri || !data || cell_count == 0) return -1;

    tiledb_ctx_t* ctx = NULL;
    if (tiledb_ctx_alloc(NULL, &ctx) != TILEDB_OK) return -1;

    tiledb_array_t* arr = NULL;
    if (tiledb_array_alloc(ctx, uri, &arr) != TILEDB_OK) {
        tiledb_ctx_free(&ctx);
        return -2;
    }
    if (tiledb_array_open(ctx, arr, TILEDB_WRITE) != TILEDB_OK) {
        tiledb_array_free(&arr);
        tiledb_ctx_free(&ctx);
        return -3;
    }

    tiledb_subarray_t* sub = NULL;
    tiledb_subarray_alloc(ctx, arr, &sub);
    int32_t r_range[] = {r_start, r_end};
    int32_t c_range[] = {c_start, c_end};
    tiledb_subarray_add_range(ctx, sub, 0, &r_range[0], &r_range[1], NULL);
    tiledb_subarray_add_range(ctx, sub, 1, &c_range[0], &c_range[1], NULL);

    tiledb_query_t* query = NULL;
    tiledb_query_alloc(ctx, arr, TILEDB_WRITE, &query);
    tiledb_query_set_layout(ctx, query, TILEDB_ROW_MAJOR);
    tiledb_query_set_subarray_t(ctx, query, sub);

    uint64_t byte_size = cell_count * sizeof(int32_t);
    tiledb_query_set_data_buffer(ctx, query, "val", (void*)data, &byte_size);

    int32_t rc = tiledb_query_submit(ctx, query);
    tiledb_query_finalize(ctx, query);

    tiledb_query_free(&query);
    tiledb_subarray_free(&sub);
    tiledb_array_close(ctx, arr);
    tiledb_array_free(&arr);
    tiledb_ctx_free(&ctx);

    return rc;
}

/**
 * Reads a 2D range slice [r_start, r_end] x [c_start, c_end] from the TileDB array into out_data.
 */
int32_t tiledb_bridge_read_dense_matrix_2d(
    const char* uri,
    int32_t r_start,
    int32_t r_end,
    int32_t c_start,
    int32_t c_end,
    int32_t* out_data,
    uint64_t max_cells,
    uint64_t* out_cells_read
) {
    if (!uri || !out_data || max_cells == 0) return -1;

    tiledb_ctx_t* ctx = NULL;
    if (tiledb_ctx_alloc(NULL, &ctx) != TILEDB_OK) return -1;

    tiledb_array_t* arr = NULL;
    if (tiledb_array_alloc(ctx, uri, &arr) != TILEDB_OK) {
        tiledb_ctx_free(&ctx);
        return -2;
    }
    if (tiledb_array_open(ctx, arr, TILEDB_READ) != TILEDB_OK) {
        tiledb_array_free(&arr);
        tiledb_ctx_free(&ctx);
        return -3;
    }

    tiledb_subarray_t* sub = NULL;
    tiledb_subarray_alloc(ctx, arr, &sub);
    int32_t r_range[] = {r_start, r_end};
    int32_t c_range[] = {c_start, c_end};
    tiledb_subarray_add_range(ctx, sub, 0, &r_range[0], &r_range[1], NULL);
    tiledb_subarray_add_range(ctx, sub, 1, &c_range[0], &c_range[1], NULL);

    tiledb_query_t* query = NULL;
    tiledb_query_alloc(ctx, arr, TILEDB_READ, &query);
    tiledb_query_set_layout(ctx, query, TILEDB_ROW_MAJOR);
    tiledb_query_set_subarray_t(ctx, query, sub);

    uint64_t byte_size = max_cells * sizeof(int32_t);
    tiledb_query_set_data_buffer(ctx, query, "val", (void*)out_data, &byte_size);

    int32_t rc = tiledb_query_submit(ctx, query);

    if (out_cells_read) {
        *out_cells_read = byte_size / sizeof(int32_t);
    }

    tiledb_query_free(&query);
    tiledb_subarray_free(&sub);
    tiledb_array_close(ctx, arr);
    tiledb_array_free(&arr);
    tiledb_ctx_free(&ctx);

    return rc;
}

/**
 * Returns TileDB version triple.
 */
void tiledb_bridge_version(int32_t* major, int32_t* minor, int32_t* patch) {
    tiledb_version(major, minor, patch);
}
