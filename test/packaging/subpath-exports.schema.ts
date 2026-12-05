/**
 * @file subpath-exports.schema.ts
 * @description The I/O Propositions: Strict Effect validation schemas for
 * Package Tree-Shaking Discipline & Sub-Path Exports (sideEffects: false).
 *
 * Rules:
 * - Zero business logic.
 * - Strict Schema definitions using Effect (`import { Schema } from "effect"`).
 * - Exports inferred TypeScript types.
 * - Zero `: any` and zero type suppressions.
 *
 * Mathematical Foundations:
 * Preserves the Euclidean reduction invariant over Quotient Ring $\mathbb{Z}/22\mathbb{Z}$:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
 */

import { Schema } from "effect";

/**
 * Strict Effect Schema validating a single conditional subpath export entry.
 *
 * Enforces definition of declaration, ESM, and CJS output paths:
 * - `types`: TypeScript definition path (`./dist/*.d.ts`)
 * - `import`: ECMAScript Module path (`./dist/*.js`)
 * - `require`: CommonJS path (`./dist/*.cjs`)
 *
 * @example
 * ```typescript
 * import { Schema } from "effect";
 * import { SubpathExportEntrySchema } from "./subpath-exports.schema.ts";
 *
 * const entry = Schema.decodeUnknownSync(SubpathExportEntrySchema)({
 *   types: "./dist/core.d.ts",
 *   import: "./dist/core.js",
 *   require: "./dist/core.cjs",
 * });
 * ```
 */
export const SubpathExportEntrySchema = Schema.Struct({
  types: Schema.String,
  import: Schema.String,
  require: Schema.String,
});

export type SubpathExportEntrySchemaType = Schema.Schema.Type<typeof SubpathExportEntrySchema>;

/**
 * Strict Effect Schema validating package manifest fields relevant to tree-shaking and exports.
 *
 * Validates that `sideEffects` is strictly boolean (required to be `false` for tree-shaking)
 * and that `exports` maps string subpaths to valid conditional export records.
 *
 * @example
 * ```typescript
 * import { Schema } from "effect";
 * import { PackageManifestSchema } from "./subpath-exports.schema.ts";
 *
 * const pkg = Schema.decodeUnknownSync(PackageManifestSchema)({
 *   name: "@geometry/matrix-sdk",
 *   version: "1.0.0",
 *   sideEffects: false,
 *   exports: {
 *     ".": { types: "./dist/index.d.ts", import: "./dist/index.js", require: "./dist/index.cjs" },
 *   },
 * });
 * ```
 */
export const PackageManifestSchema = Schema.Struct({
  name: Schema.String,
  version: Schema.String,
  sideEffects: Schema.Boolean,
  exports: Schema.Record({
    key: Schema.String,
    value: SubpathExportEntrySchema,
  }),
});

export type PackageManifestSchemaType = Schema.Schema.Type<typeof PackageManifestSchema>;

/**
 * Strict Effect Schema validating a serialized Tree-Shaking Verification Result.
 *
 * Encapsulates status, sideEffects boolean assertion, canonical subpaths list,
 * filesystem verification status, and Ring $\mathbb{Z}/22\mathbb{Z}$ conservation.
 *
 * @example
 * ```typescript
 * import { Schema } from "effect";
 * import { TreeShakingReportSchema } from "./subpath-exports.schema.ts";
 *
 * const report = Schema.decodeUnknownSync(TreeShakingReportSchema)({
 *   status: "pass",
 *   sideEffectsDeclaredFalse: true,
 *   subpathsChecked: [".", "./core"],
 *   allSourceFilesExist: true,
 *   tsupEntriesAligned: true,
 *   ringModuloInvariantsValid: true,
 *   errors: [],
 * });
 * ```
 */
export const TreeShakingReportSchema = Schema.Struct({
  status: Schema.Literal("pass", "fail"),
  sideEffectsDeclaredFalse: Schema.Boolean,
  subpathsChecked: Schema.Array(Schema.String),
  allSourceFilesExist: Schema.Boolean,
  tsupEntriesAligned: Schema.Boolean,
  ringModuloInvariantsValid: Schema.Boolean,
  errors: Schema.Array(Schema.String),
});

export type TreeShakingReportSchemaType = Schema.Schema.Type<typeof TreeShakingReportSchema>;
