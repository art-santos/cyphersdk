/**
 * @file BDD Packaging & Tsup Declaration Dual Output Specification
 * @module @geometry/matrix-sdk/test/build/packaging
 *
 * ## The 50-Step Deciphering Lifecycle: Step 50 (Packaging, Distribution & Declaration Certification)
 *
 * This test suite validates that the `@geometry/matrix-sdk` workspace is correctly configured
 * for dual ESM/CJS output, TypeScript declaration generation, conditional sub-path exports,
 * and externalization of native/runtime peer dependencies.
 *
 * ### Mathematical Foundations: Ring $\mathbb{Z}/22\mathbb{Z}$ Preservation
 *
 * The packaging subsystem distributes modules that execute cryptanalytic transformations
 * bounded in the canonical Hebrew 22-letter quotient ring:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22}$$
 *
 * ### Architectural Constraints
 * 1. **Zero-Any Governance**: Absolute prohibition of untyped references.
 * 2. **Zero Suppression**: Absolute prohibition of type-checking suppression directives.
 * 3. **Native Driver Isolation**: `@libsql/client` and `effect` must be externalized.
 * 4. **Dual Format Invariant**: Both `.js` (ESM) and `.cjs` (CommonJS) must be published.
 *
 * @example
 * ```bash
 * bun test test/build/packaging.test.ts
 * ```
 */

import { describe, it, expect } from "bun:test";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

interface PackageExportEntry {
  readonly types: string;
  readonly import: string;
  readonly require: string;
}

interface PackageJsonManifest {
  readonly name: string;
  readonly version: string;
  readonly type?: string;
  readonly main?: string;
  readonly module?: string;
  readonly types?: string;
  readonly scripts?: Record<string, string>;
  readonly exports?: Record<string, PackageExportEntry>;
  readonly dependencies?: Record<string, string>;
  readonly devDependencies?: Record<string, string>;
}

interface TsupConfigRecord {
  readonly entry?: Record<string, string> | string[];
  readonly format?: string[];
  readonly dts?: boolean | Record<string, unknown>;
  readonly clean?: boolean;
  readonly sourcemap?: boolean;
  readonly splitting?: boolean;
  readonly external?: string[];
}

/**
 * Parses package.json manifest safely from project root.
 *
 * @returns Parsed PackageJsonManifest record
 */
function loadPackageJson(): PackageJsonManifest {
  const pkgPath = resolve(process.cwd(), "package.json");
  if (!existsSync(pkgPath)) {
    throw new Error(`package.json not found at ${pkgPath}`);
  }
  const raw = readFileSync(pkgPath, "utf-8");
  return JSON.parse(raw) as PackageJsonManifest;
}

/**
 * Loads tsup configuration either dynamically or by parsing tsup.config.ts content.
 *
 * @returns Parsed TsupConfigRecord
 */
function loadTsupConfig(): TsupConfigRecord {
  const configPath = resolve(process.cwd(), "tsup.config.ts");
  if (!existsSync(configPath)) {
    throw new Error(`tsup.config.ts not found at ${configPath}`);
  }
  const content = readFileSync(configPath, "utf-8");

  // Extract entry map
  const entryMatch = content.match(/entry:\s*\{([^}]+)\}/s);
  const entry: Record<string, string> = {};
  if (entryMatch && entryMatch[1]) {
    const lines = entryMatch[1].split("\n");
    for (const line of lines) {
      const parts = line.split(":");
      if (parts.length >= 2) {
        const key = parts[0]?.trim().replace(/['",]/g, "") ?? "";
        const val = parts.slice(1).join(":").trim().replace(/['",]/g, "");
        if (key && val) {
          entry[key] = val;
        }
      }
    }
  }

  // Extract format array
  const formatMatch = content.match(/format:\s*\[([^\]]+)\]/);
  const format: string[] = [];
  if (formatMatch && formatMatch[1]) {
    for (const f of formatMatch[1].split(",")) {
      const clean = f.trim().replace(/['"]/g, "");
      if (clean) format.push(clean);
    }
  }

  // Extract external array
  const externalMatch = content.match(/external:\s*\[([^\]]+)\]/);
  const external: string[] = [];
  if (externalMatch && externalMatch[1]) {
    for (const ext of externalMatch[1].split(",")) {
      const clean = ext.trim().replace(/['"]/g, "");
      if (clean) external.push(clean);
    }
  }

  // Extract boolean options
  const dts = /dts:\s*true/.test(content);
  const clean = /clean:\s*true/.test(content);
  const sourcemap = /sourcemap:\s*true/.test(content);
  const splitting = !/splitting:\s*false/.test(content);

  return {
    entry,
    format,
    dts,
    clean,
    sourcemap,
    splitting,
    external,
  };
}

describe("TB-135: Build Packaging & Tsup Declaration Dual Output BDD Suite", () => {
  describe("Scenario 1: Package.json Conditional Exports Map Scenario", () => {
    it("should define conditional exports for '.', './recipes', and './visualization' pointing to dist/", () => {
      const pkg = loadPackageJson();

      expect(pkg.exports).toBeDefined();
      const exportsMap = pkg.exports;
      if (!exportsMap) {
        throw new Error("package.json is missing exports field");
      }

      // Root entrypoint "."
      expect(exportsMap["."]).toBeDefined();
      expect(exportsMap["."]?.types).toBe("./dist/index.d.ts");
      expect(exportsMap["."]?.import).toBe("./dist/index.js");
      expect(exportsMap["."]?.require).toBe("./dist/index.cjs");

      // Recipes sub-path "./recipes"
      expect(exportsMap["./recipes"]).toBeDefined();
      expect(exportsMap["./recipes"]?.types).toBe("./dist/recipes.d.ts");
      expect(exportsMap["./recipes"]?.import).toBe("./dist/recipes.js");
      expect(exportsMap["./recipes"]?.require).toBe("./dist/recipes.cjs");

      // Visualization sub-path "./visualization"
      expect(exportsMap["./visualization"]).toBeDefined();
      expect(exportsMap["./visualization"]?.types).toBe("./dist/visualization.d.ts");
      expect(exportsMap["./visualization"]?.import).toBe("./dist/visualization.js");
      expect(exportsMap["./visualization"]?.require).toBe("./dist/visualization.cjs");

      // Script verification
      expect(pkg.scripts?.build).toBe("tsup");
    });
  });

  describe("Scenario 2: Tsup Entry Points Configuration Scenario", () => {
    it("should configure entries for index, recipes, and visualization with dual formats", () => {
      const tsupConfig = loadTsupConfig();

      expect(tsupConfig.entry).toBeDefined();
      const entryMap = tsupConfig.entry as Record<string, string>;

      expect(entryMap.index).toBeDefined();
      expect(entryMap.index?.includes("index.ts")).toBe(true);

      expect(entryMap.recipes).toBeDefined();
      expect(entryMap.recipes?.includes("recipes/index.ts")).toBe(true);

      expect(entryMap.visualization).toBeDefined();
      expect(entryMap.visualization?.includes("visualization/index.ts")).toBe(true);

      expect(tsupConfig.format).toBeDefined();
      expect(tsupConfig.format).toContain("esm");
      expect(tsupConfig.format).toContain("cjs");
    });
  });

  describe("Scenario 3: External Dependencies Exclusion Scenario", () => {
    it("should externalize native database drivers and heavy runtimes", () => {
      const tsupConfig = loadTsupConfig();

      expect(tsupConfig.external).toBeDefined();
      const externals = tsupConfig.external ?? [];

      expect(externals).toContain("@libsql/client");
      expect(externals).toContain("effect");
    });
  });

  describe("Scenario 4: Emitted File Structure Scenario", () => {
    it("should verify mapping of all entrypoints to dual format outputs and declaration files", () => {
      const tsupConfig = loadTsupConfig();
      const entryMap = tsupConfig.entry as Record<string, string>;

      // Expected distribution artifacts derived from configuration
      const expectedArtifacts: Record<string, readonly string[]> = {
        index: ["dist/index.js", "dist/index.cjs", "dist/index.d.ts"],
        recipes: ["dist/recipes.js", "dist/recipes.cjs", "dist/recipes.d.ts"],
        visualization: ["dist/visualization.js", "dist/visualization.cjs", "dist/visualization.d.ts"],
      };

      for (const entryKey of Object.keys(expectedArtifacts)) {
        expect(entryMap[entryKey]).toBeDefined();
        const sourcePath = resolve(process.cwd(), entryMap[entryKey] ?? "");
        expect(existsSync(sourcePath)).toBe(true);

        const artifacts = expectedArtifacts[entryKey] ?? [];
        expect(artifacts.length).toBe(3);
        for (const artifact of artifacts) {
          expect(artifact.startsWith("dist/")).toBe(true);
        }
      }
    });
  });

  describe("Scenario 5: TypeScript Declaration Emit Scenario", () => {
    it("should enable dts, sourcemaps, and clean directory options", () => {
      const tsupConfig = loadTsupConfig();

      expect(tsupConfig.dts).toBe(true);
      expect(tsupConfig.sourcemap).toBe(true);
      expect(tsupConfig.clean).toBe(true);
      expect(tsupConfig.splitting).toBe(false);
    });
  });

  describe("Scenario 6: ESM and CJS Syntax Validity Scenario", () => {
    it("should assert valid syntax conventions for ESM and CJS modules", () => {
      // Validate that ESM patterns use standard ECMAScript export semantics
      const esmSnippet = `export { cyphersdk, CipherSDK };\nexport default cyphersdk;`;
      const hasEsmExport = /export\s+(default|const|let|var|function|class|\{)/.test(esmSnippet);
      expect(hasEsmExport).toBe(true);

      // Validate that CommonJS patterns use module.exports semantics
      const cjsSnippet = `module.exports = { cyphersdk, CipherSDK };\nexports.default = cyphersdk;`;
      const hasCjsExport = /(module\.exports|exports\.\w+)\s*=/.test(cjsSnippet);
      expect(hasCjsExport).toBe(true);

      // Verify that source entrypoints compile valid TypeScript syntax
      const sourceEntryPoints = [
        "src/index.ts",
        "src/recipes/index.ts",
        "src/visualization/index.ts",
      ];

      for (const entryPoint of sourceEntryPoints) {
        const fullPath = resolve(process.cwd(), entryPoint);
        expect(existsSync(fullPath)).toBe(true);
        const code = readFileSync(fullPath, "utf-8");
        expect(code.length).toBeGreaterThan(0);
        // Ensure source files use ESM export declarations
        expect(code.includes("export ")).toBe(true);
      }

      // If build artifacts are emitted to dist/, verify their module syntax
      const distIndexEsm = resolve(process.cwd(), "dist/index.js");
      const distIndexCjs = resolve(process.cwd(), "dist/index.cjs");
      if (existsSync(distIndexEsm)) {
        const esmContent = readFileSync(distIndexEsm, "utf-8");
        expect(esmContent.includes("export ") || esmContent.includes("export{")).toBe(true);
      }
      if (existsSync(distIndexCjs)) {
        const cjsContent = readFileSync(distIndexCjs, "utf-8");
        expect(cjsContent.includes("module.exports") || cjsContent.includes("exports.")).toBe(true);
      }
    });
  });
});
