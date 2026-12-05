/**
 * @file subpath-exports.models.ts
 * @description The Axioms: Pure TypeScript types and algebraic data types for
 * Package Tree-Shaking Discipline & Sub-Path Exports (sideEffects: false).
 *
 * Rules:
 * - Zero runtime code.
 * - Zero imports from runtime libraries.
 * - Zero external dependencies.
 * - Zero `: any` and zero type suppressions.
 *
 * Mathematical Foundations:
 * Quotient ring arithmetic over $\mathbb{Z}/22\mathbb{Z}$:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
 */

/**
 * Canonical subpaths exposed by the `@geometry/matrix-sdk` package.
 *
 * Each subpath corresponds to an isolated, pure domain module:
 * - `"."`: Master CipherSDK facade and public seam verification
 * - `"./core"`: Fundamental 1D and 2D numerical vectors (CipherWord, WordGroup, Grid)
 * - `"./ciphers"`: Historical, classical, and fractal deciphering paradigms
 * - `"./recipes"`: Declarative executable cryptanalysis pipelines
 * - `"./visualization"`: Visualizers, SVG generators, and cymatic plates
 *
 * @example
 * ```typescript
 * import type { CanonicalSubpath } from "./subpath-exports.models.ts";
 *
 * const path: CanonicalSubpath = "./core";
 * ```
 */
export type CanonicalSubpath =
  | "."
  | "./core"
  | "./ciphers"
  | "./recipes"
  | "./visualization";

/**
 * Conditional export target contract for a single subpath.
 * Defines strict TypeScript declaration (`.d.ts`), ESM (`.js`), and CJS (`.cjs`) output mappings.
 *
 * Ordering constraint:
 * TypeScript module resolution requires that the `types` field appears first.
 *
 * @example
 * ```typescript
 * import type { SubpathExportEntry } from "./subpath-exports.models.ts";
 *
 * const entry: SubpathExportEntry = {
 *   types: "./dist/core.d.ts",
 *   import: "./dist/core.js",
 *   require: "./dist/core.cjs",
 * };
 * ```
 */
export interface SubpathExportEntry {
  readonly types: string;
  readonly import: string;
  readonly require: string;
}

/**
 * Mapping of subpath keys to conditional export entries.
 */
export type SubpathExportsMap = Record<string, SubpathExportEntry>;

/**
 * Package.json manifest structure enforcing tree-shaking metadata (`sideEffects: false`)
 * and granular subpath exports.
 *
 * @example
 * ```typescript
 * import type { PackageManifest } from "./subpath-exports.models.ts";
 *
 * const manifest: PackageManifest = {
 *   name: "@geometry/matrix-sdk",
 *   version: "1.0.0",
 *   sideEffects: false,
 *   exports: { ... },
 * };
 * ```
 */
export interface PackageManifest {
  readonly name: string;
  readonly version: string;
  readonly type?: string;
  readonly main?: string;
  readonly module?: string;
  readonly types?: string;
  readonly sideEffects: boolean;
  readonly exports: Record<string, SubpathExportEntry>;
  readonly scripts?: Record<string, string>;
  readonly dependencies?: Record<string, string>;
  readonly devDependencies?: Record<string, string>;
  readonly peerDependencies?: Record<string, string>;
}

/**
 * Parsed configuration and validation state from `tsup.config.ts`.
 *
 * @example
 * ```typescript
 * import type { TsupConfigAuditResult } from "./subpath-exports.models.ts";
 *
 * const config: TsupConfigAuditResult = {
 *   valid: true,
 *   entries: { index: "src/index.ts" },
 *   formats: ["esm", "cjs"],
 *   dts: true,
 *   clean: true,
 *   sourcemap: true,
 *   splitting: false,
 *   externals: ["@libsql/client", "effect"],
 *   errors: [],
 * };
 * ```
 */
export interface TsupConfigAuditResult {
  readonly valid: boolean;
  readonly entries: Record<string, string>;
  readonly formats: readonly string[];
  readonly dts: boolean;
  readonly clean: boolean;
  readonly sourcemap: boolean;
  readonly splitting: boolean;
  readonly externals: readonly string[];
  readonly errors: readonly string[];
}

/**
 * Outcome of verifying package manifest tree-shaking compliance.
 *
 * @example
 * ```typescript
 * import type { ManifestVerificationResult } from "./subpath-exports.models.ts";
 *
 * const result: ManifestVerificationResult = {
 *   valid: true,
 *   sideEffectsDeclaredFalse: true,
 *   canonicalSubpathsPresent: [".", "./core", "./ciphers", "./recipes", "./visualization"],
 *   errors: [],
 * };
 * ```
 */
export interface ManifestVerificationResult {
  readonly valid: boolean;
  readonly sideEffectsDeclaredFalse: boolean;
  readonly canonicalSubpathsPresent: readonly CanonicalSubpath[];
  readonly errors: readonly string[];
}

/**
 * Target file mappings for a given subpath between source and distribution artifacts.
 *
 * @example
 * ```typescript
 * import type { SubpathTargetInfo } from "./subpath-exports.models.ts";
 *
 * const target: SubpathTargetInfo = {
 *   subpath: "./core",
 *   sourceFile: "src/core/index.ts",
 *   distTypes: "./dist/core.d.ts",
 *   distImport: "./dist/core.js",
 *   distRequire: "./dist/core.cjs",
 * };
 * ```
 */
export interface SubpathTargetInfo {
  readonly subpath: CanonicalSubpath;
  readonly sourceFile: string;
  readonly distTypes: string;
  readonly distImport: string;
  readonly distRequire: string;
}

/**
 * Ring $\mathbb{Z}/22\mathbb{Z}$ algebraic invariant metrics and verification values.
 *
 * Preserves the canonical Hebrew matrix invariants:
 * - Grand Total: $\Sigma = 3916$
 * - Corner Diagonal Sum: $M_{0,0} + M_{0,3} + M_{3,0} + M_{3,3} = 1690$
 * - Anti-Diagonal Sum: $\text{AntiTr}(M) = 92$
 * - Euclidean reduction formula: $((n \pmod{22}) + 22) \pmod{22}$
 *
 * @example
 * ```typescript
 * import type { RingInvariantsReport } from "./subpath-exports.models.ts";
 *
 * const invariants: RingInvariantsReport = {
 *   grandTotal: 3916,
 *   cornerSum: 1690,
 *   antiDiagonalSum: 92,
 *   grandTotalMod22: 0,
 *   ringModulus: 22,
 * };
 * ```
 */
export interface RingInvariantsReport {
  readonly grandTotal: number;
  readonly cornerSum: number;
  readonly antiDiagonalSum: number;
  readonly grandTotalMod22: number;
  readonly ringModulus: 22;
}

/**
 * Full audit result verifying tree-shaking discipline, subpath exports, and DevEx methods.
 *
 * Features DevEx inspection protocols:
 * - `.toString()`: Terminal summary
 * - `.toJSON()`: JSON serialization conforming to TreeShakingReportSchema
 * - `.toDebugTable()`: Visual ASCII property table
 *
 * @example
 * ```typescript
 * import type { TreeShakingVerificationResult } from "./subpath-exports.models.ts";
 *
 * function printReport(report: TreeShakingVerificationResult): void {
 *   console.log(report.toDebugTable());
 * }
 * ```
 */
export interface TreeShakingVerificationResult {
  readonly status: "pass" | "fail";
  readonly sideEffectsDeclaredFalse: boolean;
  readonly subpathsChecked: readonly CanonicalSubpath[];
  readonly allSourceFilesExist: boolean;
  readonly tsupEntriesAligned: boolean;
  readonly ringModuloInvariantsValid: boolean;
  readonly errors: readonly string[];

  /**
   * Formats a human-readable textual summary of the packaging audit.
   */
  toString(): string;

  /**
   * Serializes the audit report to a plain JSON object.
   */
  toJSON(): Record<string, unknown>;

  /**
   * Renders an ASCII table detailing packaging status and checked properties.
   */
  toDebugTable(): string;
}
