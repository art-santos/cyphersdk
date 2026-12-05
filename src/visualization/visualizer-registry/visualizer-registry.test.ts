import { describe, it, expect } from "bun:test";
import {
  VisualizerRegistry,
  defaultVisualizerRegistry,
} from "./visualizer-registry.ts";
import {
  VisualizerNotFoundError,
  type IVisualizerPlugin,
  type VisualizerOutput,
} from "./visualizer-registry.types.ts";

describe("VisualizerRegistry Component Quad (TB-130)", () => {
  describe("Scenario 1: Default Pre-Registered Plugins Scenario", () => {
    it("provides fractal, cymatic, and mandala plugins pre-registered in defaultVisualizerRegistry", () => {
      const descriptors = defaultVisualizerRegistry.listPlugins();
      const names = descriptors.map((d) => d.name);

      expect(names).toContain("fractal");
      expect(names).toContain("cymatic");
      expect(names).toContain("mandala");
      expect(defaultVisualizerRegistry.size).toBeGreaterThanOrEqual(3);

      expect(defaultVisualizerRegistry.has("fractal")).toBe(true);
      expect(defaultVisualizerRegistry.has("cymatic")).toBe(true);
      expect(defaultVisualizerRegistry.has("mandala")).toBe(true);
    });

    it("ensures default plugin descriptors contain valid metadata and aliases", () => {
      const descriptors = defaultVisualizerRegistry.listPlugins();
      const fractalDesc = descriptors.find((d) => d.name === "fractal");
      const cymaticDesc = descriptors.find((d) => d.name === "cymatic");
      const mandalaDesc = descriptors.find((d) => d.name === "mandala");

      expect(fractalDesc).toBeDefined();
      expect(fractalDesc?.aliases).toContain("rule-of-thirds");
      expect(fractalDesc?.description.length).toBeGreaterThan(0);

      expect(cymaticDesc).toBeDefined();
      expect(cymaticDesc?.aliases).toContain("chladni");
      expect(cymaticDesc?.description.length).toBeGreaterThan(0);

      expect(mandalaDesc).toBeDefined();
      expect(mandalaDesc?.aliases).toContain("glyph-circle");
      expect(mandalaDesc?.description.length).toBeGreaterThan(0);
    });
  });

  describe("Scenario 2: Lookup by Primary Name Scenario", () => {
    it("retrieves the fractal visualizer instance by its primary name", () => {
      const registry = new VisualizerRegistry();
      const plugin = registry.get("fractal");

      expect(plugin).toBeDefined();
      expect(plugin.name).toBe("fractal");
      expect(typeof plugin.render).toBe("function");
      expect(typeof plugin.canRender).toBe("function");
      expect(plugin.description.length).toBeGreaterThan(0);
    });

    it("retrieves the cymatic visualizer instance by its primary name", () => {
      const registry = new VisualizerRegistry();
      const plugin = registry.get("cymatic");

      expect(plugin).toBeDefined();
      expect(plugin.name).toBe("cymatic");
      expect(typeof plugin.render).toBe("function");
      expect(typeof plugin.canRender).toBe("function");
    });

    it("retrieves the mandala visualizer instance by its primary name", () => {
      const registry = new VisualizerRegistry();
      const plugin = registry.get("mandala");

      expect(plugin).toBeDefined();
      expect(plugin.name).toBe("mandala");
      expect(typeof plugin.render).toBe("function");
      expect(typeof plugin.canRender).toBe("function");
    });
  });

  describe("Scenario 3: Lookup by Alias Scenario", () => {
    it("resolves alias 'rule-of-thirds' to the identical fractal plugin instance", () => {
      const registry = new VisualizerRegistry();
      const primary = registry.get("fractal");
      const byAlias = registry.get("rule-of-thirds");

      expect(byAlias).toBe(primary);
      expect(byAlias.name).toBe("fractal");
    });

    it("resolves alias 'chladni' to the identical cymatic plugin instance", () => {
      const registry = new VisualizerRegistry();
      const primary = registry.get("cymatic");
      const byAlias = registry.get("chladni");

      expect(byAlias).toBe(primary);
      expect(byAlias.name).toBe("cymatic");
    });

    it("resolves alias 'glyph-circle' and 'polygon' to the mandala plugin instance", () => {
      const registry = new VisualizerRegistry();
      const primary = registry.get("mandala");
      const byGlyphCircle = registry.get("glyph-circle");
      const byPolygon = registry.get("polygon");

      expect(byGlyphCircle).toBe(primary);
      expect(byPolygon).toBe(primary);
      expect(byGlyphCircle.name).toBe("mandala");
    });
  });

  describe("Scenario 4: Unregistered Plugin Error Scenario", () => {
    it("throws VisualizerNotFoundError with the requested name when querying unknown plugin", () => {
      const registry = new VisualizerRegistry();

      expect(() => registry.get("unknown-plugin")).toThrow(VisualizerNotFoundError);

      try {
        registry.get("unknown-plugin");
        expect.unreachable();
      } catch (err: unknown) {
        expect(err).toBeInstanceOf(VisualizerNotFoundError);
        const typedErr = err as VisualizerNotFoundError;
        expect(typedErr.name).toBe("unknown-plugin");
        expect(typedErr._tag).toBe("VisualizerNotFoundError");
        expect(typedErr.message).toContain("unknown-plugin");
      }
    });

    it("has() returns false for unregistered plugin names", () => {
      const registry = new VisualizerRegistry();
      expect(registry.has("unknown-plugin")).toBe(false);
      expect(registry.has("non-existent-alias")).toBe(false);
    });
  });

  describe("Scenario 5: Auto-Detection for 3^k Matrix Scenario", () => {
    it("automatically resolves a 9x9 matrix to 'fractal'", () => {
      const registry = new VisualizerRegistry();
      const matrix9x9 = Array.from({ length: 9 }, () => Array(9).fill(1));

      const detected = registry.autoDetect(matrix9x9);
      expect(detected.name).toBe("fractal");
    });

    it("automatically resolves a 27x27 matrix to 'fractal'", () => {
      const registry = new VisualizerRegistry();
      const matrix27x27 = Array.from({ length: 27 }, () => Array(27).fill(2));

      const detected = registry.autoDetect(matrix27x27);
      expect(detected.name).toBe("fractal");
    });

    it("automatically resolves a 3x3 matrix (3^1) to 'fractal'", () => {
      const registry = new VisualizerRegistry();
      const matrix3x3 = Array.from({ length: 3 }, () => Array(3).fill(3));

      const detected = registry.autoDetect(matrix3x3);
      expect(detected.name).toBe("fractal");
    });
  });

  describe("Scenario 6: Auto-Detection for Non-Power-of-3 Square Matrix Scenario", () => {
    it("automatically resolves a 4x4 square matrix to 'cymatic'", () => {
      const registry = new VisualizerRegistry();
      const matrix4x4 = Array.from({ length: 4 }, () => Array(4).fill(1));

      const detected = registry.autoDetect(matrix4x4);
      expect(detected.name).toBe("cymatic");
    });

    it("automatically resolves a 5x5 square matrix to 'cymatic'", () => {
      const registry = new VisualizerRegistry();
      const matrix5x5 = Array.from({ length: 5 }, () => Array(5).fill(2));

      const detected = registry.autoDetect(matrix5x5);
      expect(detected.name).toBe("cymatic");
    });

    it("automatically resolves a 2x2 square matrix to 'cymatic'", () => {
      const registry = new VisualizerRegistry();
      const matrix2x2 = [
        [1, 2],
        [3, 4],
      ];

      const detected = registry.autoDetect(matrix2x2);
      expect(detected.name).toBe("cymatic");
    });
  });

  describe("Scenario 7: Auto-Detection for 1D Word Array Scenario", () => {
    it("automatically resolves a 1D string array of Hebrew words to 'mandala'", () => {
      const registry = new VisualizerRegistry();
      const words = ["אמת", "שלום"];

      const detected = registry.autoDetect(words);
      expect(detected.name).toBe("mandala");
    });

    it("automatically resolves single word string array to 'mandala'", () => {
      const registry = new VisualizerRegistry();
      const words = ["קדוש"];

      const detected = registry.autoDetect(words);
      expect(detected.name).toBe("mandala");
    });
  });

  describe("Scenario 8: Custom Plugin Registration & Unregistration Scenario", () => {
    it("registers and unregisters a custom plugin verifying dynamic lifecycle", () => {
      const registry = new VisualizerRegistry();
      const initialSize = registry.size;

      const customPlugin: IVisualizerPlugin = {
        name: "custom-density-map",
        aliases: ["density-view", "heat-map"],
        description: "Custom density heatmap renderer",
        canRender: (input: unknown): boolean =>
          typeof input === "object" && input !== null && "heat" in input,
        render: (_input: unknown): VisualizerOutput => ({
          html: "<div class='heatmap-output'>Rendered Heatmap</div>",
          svg: "<svg><text>Heatmap</text></svg>",
        }),
      };

      registry.register(customPlugin);
      expect(registry.size).toBe(initialSize + 1);
      expect(registry.has("custom-density-map")).toBe(true);
      expect(registry.has("density-view")).toBe(true);
      expect(registry.has("heat-map")).toBe(true);

      const retrieved = registry.get("custom-density-map");
      expect(retrieved.name).toBe("custom-density-map");
      expect(registry.get("density-view")).toBe(retrieved);
      expect(registry.get("heat-map")).toBe(retrieved);

      // Verify custom render execution
      const output = retrieved.render({ heat: true });
      expect(output.html).toContain("Rendered Heatmap");
      expect(output.svg).toContain("<svg>");

      // Verify autoDetect fallback to canRender for custom data structure
      const detected = registry.autoDetect({ heat: true });
      expect(detected.name).toBe("custom-density-map");

      // Unregister
      const removed = registry.unregister("custom-density-map");
      expect(removed).toBe(true);
      expect(registry.size).toBe(initialSize);
      expect(registry.has("custom-density-map")).toBe(false);
      expect(registry.has("density-view")).toBe(false);
      expect(registry.has("heat-map")).toBe(false);

      expect(() => registry.get("custom-density-map")).toThrow(VisualizerNotFoundError);
      expect(() => registry.get("density-view")).toThrow(VisualizerNotFoundError);

      // Unregister non-existent returns false
      expect(registry.unregister("non-existent-plugin")).toBe(false);
    });
  });

  describe("Additional Architectural Invariants & DevEx Contracts", () => {
    it("supports for...of iteration over registered plugins", () => {
      const registry = new VisualizerRegistry();
      const names: string[] = [];

      for (const plugin of registry) {
        names.push(plugin.name);
      }

      expect(names).toContain("fractal");
      expect(names).toContain("cymatic");
      expect(names).toContain("mandala");
    });

    it("deeply freezes descriptors returned by listPlugins()", () => {
      const registry = new VisualizerRegistry();
      const descriptors = registry.listPlugins();

      expect(Object.isFrozen(descriptors)).toBe(true);
      for (const desc of descriptors) {
        expect(Object.isFrozen(desc)).toBe(true);
        expect(Object.isFrozen(desc.aliases)).toBe(true);
      }
    });

    it("formats diagnostic summary string correctly via toString()", () => {
      const registry = new VisualizerRegistry();
      const str = registry.toString();

      expect(str).toContain("VisualizerRegistry(");
      expect(str).toContain("fractal");
      expect(str).toContain("cymatic");
      expect(str).toContain("mandala");
    });

    it("executes render() on default fractal plugin with valid square matrix", () => {
      const registry = new VisualizerRegistry();
      const fractal = registry.get("fractal");
      const matrix3x3 = [
        [1, 2, 3],
        [4, 5, 6],
        [7, 8, 9],
      ];

      const out = fractal.render(matrix3x3);
      expect(out.html).toBeDefined();
      expect(out.svg).toBeDefined();
      expect(out.svg).toContain("<svg");
      expect(out.html).toContain("<svg");
    });

    it("executes render() on default cymatic plugin with valid square matrix", () => {
      const registry = new VisualizerRegistry();
      const cymatic = registry.get("cymatic");
      const matrix4x4 = Array.from({ length: 4 }, () => Array(4).fill(1));

      const out = cymatic.render(matrix4x4);
      expect(out.html).toBeDefined();
      expect(out.html.length).toBeGreaterThan(0);
      expect(out.data).toBeDefined();
    });

    it("executes render() on default mandala plugin with Hebrew words", () => {
      const registry = new VisualizerRegistry();
      const mandala = registry.get("mandala");
      const words = ["אמת", "שלום"];

      const out = mandala.render(words);
      expect(out.html).toBeDefined();
      expect(out.svg).toBeDefined();
      expect(out.svg).toContain("<svg");
    });

    it("throws VisualizerNotFoundError in autoDetect when no plugin can render the input", () => {
      const registry = new VisualizerRegistry();
      const incompatible = { random: 12345 };

      expect(() => registry.autoDetect(incompatible)).toThrow(VisualizerNotFoundError);
    });

    it("supports case-insensitive lookup for names and aliases", () => {
      const registry = new VisualizerRegistry();

      expect(registry.get("FRACTAL").name).toBe("fractal");
      expect(registry.get("RULE-OF-THIRDS").name).toBe("fractal");
      expect(registry.get("Cymatic").name).toBe("cymatic");
      expect(registry.get("CHLADNI").name).toBe("cymatic");
      expect(registry.get("Mandala").name).toBe("mandala");
    });
  });
});
