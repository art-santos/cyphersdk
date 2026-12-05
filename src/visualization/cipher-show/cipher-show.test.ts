import { describe, it, expect } from "bun:test";
import { existsSync, readFileSync, unlinkSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import {
  showMatrix,
  exportMatrixHtml,
  show,
  exportHtml,
} from "./cipher-show.ts";
import {
  VisualizerRegistry,
  VisualizerNotFoundError,
  type IVisualizerPlugin,
} from "../visualizer-registry/index.ts";
import {
  assertOfflineHtml,
  type SpawnFunction,
  type WindowChildProcess,
} from "../open-standalone-window/index.ts";

describe("cipher-show Component Quad (TB-132)", () => {
  // Helper to generate a square matrix of size n x n with modulo 22 residues
  const createMatrix = (n: number): readonly (readonly number[])[] =>
    Object.freeze(
      Array.from({ length: n }, (_, r) =>
        Object.freeze(
          Array.from({ length: n }, (_, c) => ((r * n + c) % 22 + 22) % 22)
        )
      )
    );

  // Scenario 1: Auto-Detection & Render Scenario
  describe("Scenario 1: Auto-Detection & Render Scenario", () => {
    it("auto-detects 9x9 power-of-three matrix as fractal and renders SVG without window launch", async () => {
      const matrix9x9 = createMatrix(9);
      const result = await showMatrix(matrix9x9, { launchWindow: false });

      expect(result.visualizerUsed).toBe("fractal");
      expect(result.html).toContain("<svg");
      expect(result.windowHandle).toBeUndefined();
      expect(() => assertOfflineHtml(result.html)).not.toThrow();
    });

    it("auto-detects 4x4 non-power-of-three matrix as cymatic resonant plate", async () => {
      const matrix4x4 = createMatrix(4);
      const result = await showMatrix(matrix4x4, { launchWindow: false });

      expect(result.visualizerUsed).toBe("cymatic");
      expect(result.html).toContain("Chladni");
      expect(result.windowHandle).toBeUndefined();
      expect(() => assertOfflineHtml(result.html)).not.toThrow();
    });
  });

  // Scenario 2: Explicit Visualizer Selection Scenario
  describe("Scenario 2: Explicit Visualizer Selection Scenario", () => {
    it("renders using explicit 'cymatic' visualizer name on a 9x9 matrix", async () => {
      const matrix = createMatrix(9);
      const result = await showMatrix(matrix, {
        visualizer: "cymatic",
        launchWindow: false,
      });

      expect(result.visualizerUsed).toBe("cymatic");
      expect(result.html).toContain("Chladni");
      expect(result.windowHandle).toBeUndefined();
    });

    it("resolves registered alias 'chladni' to the cymatic visualizer plugin", async () => {
      const matrix = createMatrix(3);
      const result = await showMatrix(matrix, {
        visualizer: "chladni",
        launchWindow: false,
      });

      expect(result.visualizerUsed).toBe("cymatic");
      expect(result.html).toContain("Chladni");
    });

    it("resolves registered alias 'rule-of-thirds' to the fractal visualizer plugin", async () => {
      const matrix = createMatrix(4);
      const result = await showMatrix(matrix, {
        visualizer: "rule-of-thirds",
        launchWindow: false,
      });

      expect(result.visualizerUsed).toBe("fractal");
      expect(result.html).toContain("<svg");
    });
  });

  // Scenario 3: Desktop Window Launching Scenario
  describe("Scenario 3: Desktop Window Launching Scenario", () => {
    it("spawns a desktop window handle when launchWindow is true using custom spawnFn", async () => {
      const matrix = createMatrix(3);
      let capturedCommand = "";
      let capturedArgs: readonly string[] = [];
      let killed = false;

      const mockSpawn: SpawnFunction = (command, args) => {
        capturedCommand = command;
        capturedArgs = args;
        const mockChild: WindowChildProcess = {
          pid: 98765,
          unref: () => {},
          on: () => {},
          kill: () => {
            killed = true;
            return true;
          },
        };
        return mockChild;
      };

      const result = await showMatrix(matrix, {
        launchWindow: true,
        spawnFn: mockSpawn,
        title: "Test Window Launch",
      });

      expect(result.windowHandle).toBeDefined();
      expect(result.windowHandle?.pid).toBe(98765);
      expect(capturedCommand.length).toBeGreaterThan(0);
      expect(capturedArgs.length).toBeGreaterThan(0);
      expect(result.windowHandle?.filePath).toBeDefined();

      if (result.windowHandle) {
        expect(existsSync(result.windowHandle.filePath)).toBe(true);
        result.windowHandle.close();
        expect(killed).toBe(true);
      }
    });

    it("defaults to launchWindow true if launchWindow option is omitted", async () => {
      const matrix = createMatrix(3);
      let launched = false;

      const mockSpawn: SpawnFunction = () => {
        launched = true;
        return {
          pid: 43210,
          unref: () => {},
          on: () => {},
          kill: () => true,
        };
      };

      const result = await showMatrix(matrix, {
        spawnFn: mockSpawn,
      });

      expect(launched).toBe(true);
      expect(result.windowHandle).toBeDefined();
      expect(result.windowHandle?.pid).toBe(43210);

      result.windowHandle?.close();
    });
  });

  // Scenario 4: HTML File Export Scenario
  describe("Scenario 4: HTML File Export Scenario", () => {
    it("exports standalone HTML directly to specified outputPath with verified offline contents", async () => {
      const matrix = createMatrix(3);
      const tempPath = join(tmpdir(), `test-cipher-export-${Date.now()}-${Math.random().toString(36).slice(2, 6)}.html`);

      const returnedPath = await exportMatrixHtml(matrix, {
        outputPath: tempPath,
        visualizer: "fractal",
        title: "Exported Test Fractal",
      });

      expect(returnedPath).toBe(tempPath);
      expect(existsSync(tempPath)).toBe(true);

      const content = readFileSync(tempPath, "utf-8");
      expect(content).toContain("<svg");
      expect(() => assertOfflineHtml(content)).not.toThrow();

      unlinkSync(tempPath);
      expect(existsSync(tempPath)).toBe(false);
    });

    it("creates destination subdirectories automatically if they do not exist", async () => {
      const matrix = createMatrix(3);
      const subDirPath = join(
        tmpdir(),
        `nested-export-${Date.now()}`,
        "subdir",
        "output.html"
      );

      const returnedPath = await exportMatrixHtml(matrix, {
        outputPath: subDirPath,
        visualizer: "cymatic",
      });

      expect(returnedPath).toBe(subDirPath);
      expect(existsSync(subDirPath)).toBe(true);

      const content = readFileSync(subDirPath, "utf-8");
      expect(content).toContain("Chladni");

      unlinkSync(subDirPath);
    });
  });

  // Scenario 5: Custom Registry Injection Scenario
  describe("Scenario 5: Custom Registry Injection Scenario", () => {
    it("uses an injected custom VisualizerRegistry for plugin resolution and rendering", async () => {
      const customRegistry = new VisualizerRegistry(false); // empty registry
      const customPlugin: IVisualizerPlugin = {
        name: "custom-matrix-plotter",
        aliases: ["custom-plot"],
        description: "A custom test matrix visualizer",
        canRender: () => true,
        render: (_input) => ({
          html: `<div id="custom-test-render">CUSTOM_MARKUP_VERIFIED</div>`,
        }),
      };

      customRegistry.register(customPlugin);

      const matrix = createMatrix(2);
      const result = await showMatrix(matrix, {
        registry: customRegistry,
        launchWindow: false,
      });

      expect(result.visualizerUsed).toBe("custom-matrix-plotter");
      expect(result.html).toBe(`<div id="custom-test-render">CUSTOM_MARKUP_VERIFIED</div>`);
    });

    it("uses an injected custom VisualizerRegistry in exportMatrixHtml", async () => {
      const customRegistry = new VisualizerRegistry(false);
      const customPlugin: IVisualizerPlugin = {
        name: "custom-exporter",
        description: "Custom exporter plugin",
        canRender: () => true,
        render: () => ({ html: "<div>CUSTOM_EXPORTED_DATA</div>" }),
      };
      customRegistry.register(customPlugin);

      const tempPath = join(tmpdir(), `custom-reg-export-${Date.now()}.html`);
      const matrix = createMatrix(2);

      await exportMatrixHtml(matrix, {
        outputPath: tempPath,
        registry: customRegistry,
        visualizer: "custom-exporter",
      });

      expect(existsSync(tempPath)).toBe(true);
      const content = readFileSync(tempPath, "utf-8");
      expect(content).toBe("<div>CUSTOM_EXPORTED_DATA</div>");

      unlinkSync(tempPath);
    });
  });

  // Scenario 6: Unknown Visualizer Error Scenario
  describe("Scenario 6: Unknown Visualizer Error Scenario", () => {
    it("throws VisualizerNotFoundError when requesting an unregistered visualizer name", async () => {
      const matrix = createMatrix(3);

      expect(
        showMatrix(matrix, {
          visualizer: "non-existent-plugin-12345",
          launchWindow: false,
        })
      ).rejects.toThrow(VisualizerNotFoundError);

      try {
        await showMatrix(matrix, {
          visualizer: "non-existent-plugin-12345",
          launchWindow: false,
        });
        expect.unreachable();
      } catch (err: unknown) {
        expect(err).toBeInstanceOf(VisualizerNotFoundError);
        if (err instanceof VisualizerNotFoundError) {
          expect(err._tag).toBe("VisualizerNotFoundError");
          expect(err.name).toBe("non-existent-plugin-12345");
          expect(err.message).toContain("non-existent-plugin-12345");
        }
      }
    });

    it("throws VisualizerNotFoundError in exportMatrixHtml when visualizer is unknown", async () => {
      const matrix = createMatrix(3);
      const tempPath = join(tmpdir(), `temp-${Date.now()}.html`);

      expect(
        exportMatrixHtml(matrix, {
          outputPath: tempPath,
          visualizer: "ghost-visualizer",
        })
      ).rejects.toThrow(VisualizerNotFoundError);
    });
  });

  // Scenario 7: DevEx Inspection Methods Scenario
  describe("Scenario 7: DevEx Inspection Methods Scenario", () => {
    it("formats clean diagnostic string with toString() and serializable object with toJSON()", async () => {
      const matrix = createMatrix(9);
      const result = await showMatrix(matrix, { launchWindow: false });

      // Diagnostic string summary
      const str = result.toString();
      expect(typeof str).toBe("string");
      expect(str).toContain("ShowMatrixResult");
      expect(str).toContain("fractal");
      expect(str).toContain("headless");

      // JSON serializable representation
      const json = result.toJSON();
      expect(json.visualizerUsed).toBe("fractal");
      expect(typeof json.html).toBe("string");
      expect(json.windowHandle).toBeUndefined();

      // Deep freezing validation
      expect(Object.isFrozen(result)).toBe(true);
    });

    it("includes window information in toString() and toJSON() when launched", async () => {
      const matrix = createMatrix(3);
      const mockSpawn: SpawnFunction = () => ({
        pid: 77777,
        unref: () => {},
        on: () => {},
        kill: () => true,
      });

      const result = await showMatrix(matrix, {
        spawnFn: mockSpawn,
      });

      const str = result.toString();
      expect(str).toContain("PID 77777");

      const json = result.toJSON();
      expect(json.windowHandle).toBeDefined();
      const winJson = json.windowHandle as { pid?: number; filePath?: string };
      expect(winJson.pid).toBe(77777);

      result.windowHandle?.close();
    });
  });

  // Backward compatibility test suite
  describe("Backward Compatibility", () => {
    it("supports legacy show() method call signature", async () => {
      const matrix = createMatrix(3);
      const result = await show(matrix, { launchWindow: false });
      expect(result.visualizerUsed).toBeDefined();
      expect(result.html).toBeDefined();
    });

    it("supports legacy exportHtml() method call signature", async () => {
      const matrix = createMatrix(3);
      const tempPath = join(tmpdir(), `legacy-export-${Date.now()}.html`);
      const written = await exportHtml(matrix, tempPath, { visualizer: "fractal" });

      expect(written).toBe(tempPath);
      expect(existsSync(tempPath)).toBe(true);
      unlinkSync(tempPath);
    });
  });
});
