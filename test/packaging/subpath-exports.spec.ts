/**
 * @file BDD Sub-Path Exports & Package Tree-Shaking Discipline Specification
 * @module @geometry/matrix-sdk/test/packaging/subpath-exports.spec
 *
 * ## The 50-Step Deciphering Lifecycle: Step 50 (Packaging & Bundle Optimization)
 *
 * Outside-in behavioral test suite validating package tree-shaking discipline (`sideEffects: false`),
 * granular subpath conditional exports (`.`, `./core`, `./ciphers`, `./recipes`, `./visualization`),
 * multi-entry bundler configuration, Effect schema decoding, and Ring Z/22Z mathematical preservation.
 *
 * ### Mathematical Foundations: Ring Z/22Z Invariants
 * All distributed modules operate over the canonical 22-letter quotient ring:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
 *
 * Invariant conservation:
 * - Grand Total: 3916
 * - Corner Diagonal Coupling: 1690
 * - Anti-Diagonal Trace: 92
 */

import { describe, it, expect } from "bun:test";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { Schema } from "effect";
import type {
  CanonicalSubpath,
  PackageManifest,
  SubpathExportEntry,
  TreeShakingVerificationResult,
} from "./subpath-exports.models.ts";
import {
  PackageManifestSchema,
  SubpathExportEntrySchema,
  TreeShakingReportSchema,
} from "./subpath-exports.schema.ts";
import {
  auditSubpathExports,
  safeMod22,
  verifyPackageManifest,
  verifyTsupConfig,
  verifyRingInvariants,
  resolveSubpathTarget,
  CANONICAL_SUBPATHS,
} from "./subpath-exports.service.ts";

describe("TB-190: Package Tree-Shaking Discipline & Sub-Path Exports BDD Suite", () => {
  describe("Scenario 1: package.json Tree-Shaking Discipline (sideEffects: false)", () => {
    it("Given: the root package.json manifest, When: inspected, Then: sideEffects must be strictly boolean false", () => {
      const rootPkgPath = resolve(process.cwd(), "package.json");
      expect(existsSync(rootPkgPath)).toBe(true);
      const raw = readFileSync(rootPkgPath, "utf-8");
      const pkg = JSON.parse(raw);

      expect(pkg.sideEffects).toBe(false);
      expect(typeof pkg.sideEffects).toBe("boolean");
    });

    it("Given: the consolidated package.json manifest, When: inspected, Then: sideEffects must be boolean false and name defined", () => {
      const rootPkgPath = resolve(process.cwd(), "package.json");
      expect(existsSync(rootPkgPath)).toBe(true);
      const raw = readFileSync(rootPkgPath, "utf-8");
      const pkg = JSON.parse(raw);

      expect(pkg.sideEffects).toBe(false);
      expect(typeof pkg.sideEffects).toBe("boolean");
      expect(pkg.name).toBeDefined();
    });
  });

  describe("Scenario 2: Granular Sub-Path Exports Map Coverage", () => {
    it("Given: package.json exports field, When: inspected, Then: must define all 5 canonical subpaths", () => {
      const rootPkgPath = resolve(process.cwd(), "package.json");
      const raw = readFileSync(rootPkgPath, "utf-8");
      const pkg = JSON.parse(raw) as PackageManifest;

      expect(pkg.exports).toBeDefined();
      const exportsMap = pkg.exports;

      const expectedSubpaths: CanonicalSubpath[] = [
        ".",
        "./core",
        "./ciphers",
        "./recipes",
        "./visualization",
      ];

      for (const subpath of expectedSubpaths) {
        expect(exportsMap[subpath]).toBeDefined();
        const entry = exportsMap[subpath] as SubpathExportEntry;
        expect(entry.types).toBeDefined();
        expect(entry.import).toBeDefined();
        expect(entry.require).toBeDefined();
      }
    });

    it("Given: subpath export entries, When: key order is checked, Then: types must precede import and require", () => {
      const rootPkgPath = resolve(process.cwd(), "package.json");
      const raw = readFileSync(rootPkgPath, "utf-8");
      const pkg = JSON.parse(raw);

      for (const subpath of CANONICAL_SUBPATHS) {
        const entry = pkg.exports?.[subpath];
        expect(entry).toBeDefined();
        const keys = Object.keys(entry);
        // TypeScript export resolution requirement: types must come before import/require
        expect(keys[0]).toBe("types");
        expect(keys).toContain("import");
        expect(keys).toContain("require");
      }
    });

    it("Given: subpath target paths, When: checked, Then: must target valid dist/ relative files with correct extensions", () => {
      const rootPkgPath = resolve(process.cwd(), "package.json");
      const raw = readFileSync(rootPkgPath, "utf-8");
      const pkg = JSON.parse(raw) as PackageManifest;

      const expectedDistMap: Record<CanonicalSubpath, { types: string; import: string; require: string }> = {
        ".": {
          types: "./dist/index.d.ts",
          import: "./dist/index.js",
          require: "./dist/index.cjs",
        },
        "./core": {
          types: "./dist/core.d.ts",
          import: "./dist/core.js",
          require: "./dist/core.cjs",
        },
        "./ciphers": {
          types: "./dist/ciphers.d.ts",
          import: "./dist/ciphers.js",
          require: "./dist/ciphers.cjs",
        },
        "./recipes": {
          types: "./dist/recipes.d.ts",
          import: "./dist/recipes.js",
          require: "./dist/recipes.cjs",
        },
        "./visualization": {
          types: "./dist/visualization.d.ts",
          import: "./dist/visualization.js",
          require: "./dist/visualization.cjs",
        },
      };

      for (const [subpath, expected] of Object.entries(expectedDistMap)) {
        const actual = pkg.exports[subpath as CanonicalSubpath];
        expect(actual?.types).toBe(expected.types);
        expect(actual?.import).toBe(expected.import);
        expect(actual?.require).toBe(expected.require);
      }
    });
  });

  describe("Scenario 3: Bundler Multi-Entry Configuration (tsup.config.ts)", () => {
    it("Given: tsup.config.ts, When: parsed, Then: must configure multi-entry targets for all 5 subpaths", () => {
      const config = verifyTsupConfig();
      expect(config.valid).toBe(true);

      const entries = config.entries;
      expect(entries["index"]).toBe("src/index.ts");
      expect(entries["core"]).toBe("src/core/index.ts");
      expect(entries["ciphers"]).toBe("src/ciphers/index.ts");
      expect(entries["recipes"]).toBe("src/recipes/index.ts");
      expect(entries["visualization"]).toBe("src/visualization/index.ts");

      expect(config.formats).toContain("esm");
      expect(config.formats).toContain("cjs");
      expect(config.dts).toBe(true);
      expect(config.clean).toBe(true);
      expect(config.sourcemap).toBe(true);
      expect(config.splitting).toBe(false);
    });

    it("Given: tsup external list, When: inspected, Then: must externalize native drivers and effect", () => {
      const config = verifyTsupConfig();
      expect(config.externals).toContain("@libsql/client");
      expect(config.externals).toContain("effect");
    });
  });

  describe("Scenario 4: Source Entrypoint File Resolution", () => {
    it("Given: the 5 source subpath entrypoints, When: checked on filesystem, Then: all must exist and export non-empty content", () => {
      const sourceMap: Record<CanonicalSubpath, string> = {
        ".": "src/index.ts",
        "./core": "src/core/index.ts",
        "./ciphers": "src/ciphers/index.ts",
        "./recipes": "src/recipes/index.ts",
        "./visualization": "src/visualization/index.ts",
      };

      for (const [subpath, srcFile] of Object.entries(sourceMap)) {
        const resolved = resolveSubpathTarget(subpath as CanonicalSubpath);
        expect(resolved.sourceFile).toBe(srcFile);

        const absPath = resolve(process.cwd(), srcFile);
        expect(existsSync(absPath)).toBe(true);

        const content = readFileSync(absPath, "utf-8");
        expect(content.length).toBeGreaterThan(50);
        expect(content.includes("export ")).toBe(true);
      }
    });
  });

  describe("Scenario 5: Effect Schema Manifest Validation", () => {
    it("Given: a valid package manifest object, When: parsed by PackageManifestSchema, Then: decodes successfully", () => {
      const validManifest = {
        name: "@geometry/matrix-sdk",
        version: "1.0.0",
        type: "module",
        sideEffects: false,
        exports: {
          ".": { types: "./dist/index.d.ts", import: "./dist/index.js", require: "./dist/index.cjs" },
          "./core": { types: "./dist/core.d.ts", import: "./dist/core.js", require: "./dist/core.cjs" },
          "./ciphers": { types: "./dist/ciphers.d.ts", import: "./dist/ciphers.js", require: "./dist/ciphers.cjs" },
          "./recipes": { types: "./dist/recipes.d.ts", import: "./dist/recipes.js", require: "./dist/recipes.cjs" },
          "./visualization": { types: "./dist/visualization.d.ts", import: "./dist/visualization.js", require: "./dist/visualization.cjs" },
        },
      };

      const decoded = Schema.decodeUnknownSync(PackageManifestSchema)(validManifest);
      expect(decoded.name).toBe("@geometry/matrix-sdk");
      expect(decoded.sideEffects).toBe(false);
      expect(Object.keys(decoded.exports).length).toBe(5);
    });

    it("Given: an invalid manifest with non-boolean sideEffects, When: parsed, Then: throws schema parse error", () => {
      const invalidManifest = {
        name: "@geometry/matrix-sdk",
        version: "1.0.0",
        sideEffects: "false", // string instead of boolean
        exports: {
          ".": { types: "./dist/index.d.ts", import: "./dist/index.js", require: "./dist/index.cjs" },
        },
      };

      expect(() => Schema.decodeUnknownSync(PackageManifestSchema)(invalidManifest)).toThrow();
    });

    it("Given: an export entry missing types field, When: parsed by SubpathExportEntrySchema, Then: throws schema parse error", () => {
      const invalidEntry = {
        import: "./dist/index.js",
        require: "./dist/index.cjs",
      };

      expect(() => Schema.decodeUnknownSync(SubpathExportEntrySchema)(invalidEntry)).toThrow();
    });
  });

  describe("Scenario 6: Audit Service & DevEx Inspection Protocol", () => {
    it("Given: the auditSubpathExports service, When: executed, Then: returns passing audit with full DevEx inspection methods", () => {
      const report: TreeShakingVerificationResult = auditSubpathExports();

      expect(report.status).toBe("pass");
      expect(report.sideEffectsDeclaredFalse).toBe(true);
      expect(report.subpathsChecked.length).toBe(5);
      expect(report.allSourceFilesExist).toBe(true);
      expect(report.tsupEntriesAligned).toBe(true);

      // DevEx: .toString()
      const str = report.toString();
      expect(typeof str).toBe("string");
      expect(str.includes("TB-190")).toBe(true);
      expect(str.includes("sideEffects: false")).toBe(true);

      // DevEx: .toJSON()
      const json = report.toJSON();
      expect(json.status).toBe("pass");
      expect(json.sideEffectsDeclaredFalse).toBe(true);
      // Validates against Schema
      const validatedJson = Schema.decodeUnknownSync(TreeShakingReportSchema)(json);
      expect(validatedJson.status).toBe("pass");

      // DevEx: .toDebugTable()
      const table = report.toDebugTable();
      expect(typeof table).toBe("string");
      expect(table.includes("+---")).toBe(true);
      expect(table.includes("SUBPATH")).toBe(true);
      expect(table.includes("STATUS")).toBe(true);
    });

    it("Given: verifyPackageManifest with an incomplete manifest, When: checked, Then: returns actionable errors", () => {
      const incompleteManifest = {
        name: "test-pkg",
        version: "1.0.0",
        sideEffects: true,
        exports: {},
      };

      const result = verifyPackageManifest(incompleteManifest);
      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
      expect(result.errors.some((e) => e.includes("sideEffects"))).toBe(true);
    });
  });

  describe("Scenario 7: Ring Z/22Z Modulo Safety & Invariant Conservation", () => {
    it("Given: safeMod22 helper, When: tested across zero, positive, negative, and large values, Then: satisfies Euclidean ring closure [0, 21]", () => {
      // Standard cases
      expect(safeMod22(0)).toBe(0);
      expect(safeMod22(1)).toBe(1);
      expect(safeMod22(21)).toBe(21);
      expect(safeMod22(22)).toBe(0);
      expect(safeMod22(23)).toBe(1);

      // Negative bounds
      expect(safeMod22(-1)).toBe(21);
      expect(safeMod22(-22)).toBe(0);
      expect(safeMod22(-23)).toBe(21);
      expect(safeMod22(-44)).toBe(0);

      // Large numbers
      expect(safeMod22(22000001)).toBe(1);
      expect(safeMod22(-22000001)).toBe(21);

      // Invariant conservation checks
      const invariants = verifyRingInvariants();
      expect(invariants.grandTotal).toBe(3916);
      expect(invariants.cornerSum).toBe(1690);
      expect(invariants.antiDiagonalSum).toBe(92);
      expect(invariants.grandTotalMod22).toBe(safeMod22(3916));
    });
  });

  describe("Scenario 8: Adversarial Edge Cases", () => {
    it("Given: non-string subpath in resolveSubpathTarget, When: called, Then: throws descriptive error", () => {
      expect(() => resolveSubpathTarget("" as CanonicalSubpath)).toThrow();
      expect(() => resolveSubpathTarget("./non-existent" as CanonicalSubpath)).toThrow();
    });

    it("Given: null or undefined manifest, When: passed to verifyPackageManifest, Then: returns invalid without unhandled crash", () => {
      const nullResult = verifyPackageManifest(null);
      expect(nullResult.valid).toBe(false);
      expect(nullResult.errors.length).toBeGreaterThan(0);

      const undefinedResult = verifyPackageManifest(undefined);
      expect(undefinedResult.valid).toBe(false);
    });
  });
});
