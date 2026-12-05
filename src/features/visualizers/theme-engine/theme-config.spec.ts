/**
 * @file theme-config.spec.ts
 * @description The Empirical Proofs: Exhaustive Outside-In BDD behavioral specifications
 * for the Customizable User RGB Palette Manager (theme.config.json) (TB-167).
 *
 * Covers:
 * 1. Effect Schema Validation & I/O Propositions (Hex validation, 22-color Ring bounds, full configs)
 * 2. Default Canonical Theme Configuration & Presets (Dark, Cyberpunk, Monochrome)
 * 3. ThemePaletteManager Lifecycle, State Transitions & Theme Switching
 * 4. Ring Z/22Z Modular Palette Invariants (Euclidean reduction, negative residue wrap-around)
 * 5. Deep Semantic Token Resolution & User Custom Overrides
 * 6. Config Serialization & Round-Trip Parsing (theme.config.json parity)
 * 7. DevEx Inspection Primitives (.toString(), .toJSON(), .toDebugTable())
 * 8. Offline Purity & Immutability Guarantees
 */

import { describe, expect, it } from "bun:test";
import { Schema } from "effect";
import {
  createThemeManager,
  getDefaultThemeConfig,
  mergeThemeConfig,
  parseThemeConfig,
  parseThemeConfigJson,
  resolveRingAlphabetColor,
  ThemePaletteManager,
  CANONICAL_DARK_THEME,
  CYBERPUNK_THEME,
  MONOCHROME_THEME,
} from "./theme-config.service.ts";
import {
  ThemeConfigFileSchema,
  ThemeDefinitionSchema,
  ThemeTokensSchema,
  MatrixCellThemeSchema,
  WordHighlightThemeSchema,
  IsolationThemeSchema,
  BorderThemeSchema,
  BadgeThemeSchema,
  RingAlphabetSchema,
} from "./theme-config.schema.ts";
import type {
  ThemeConfigFile,
  ThemeDefinition,
  PartialThemeDefinition,
} from "./theme-config.models.ts";

describe("TB-167: Customizable User RGB Palette Manager (theme.config.json)", () => {
  describe("1. Effect Schema Propositions & Boundary Validation", () => {
    it("Given: a valid 22-color hex array, When: validated via RingAlphabetSchema, Then: succeeds", () => {
      const valid22 = Array.from({ length: 22 }, (_, i) =>
        `#${i.toString(16).padStart(2, "0").repeat(3)}`
      );
      const result = Schema.decodeUnknownSync(RingAlphabetSchema)(valid22);
      expect(result).toHaveLength(22);
      expect(result[0]).toBe("#000000");
    });

    it("Given: an array with fewer or more than 22 colors, When: validated, Then: throws ParseError", () => {
      const under22 = Array.from({ length: 21 }, () => "#112233");
      const over22 = Array.from({ length: 23 }, () => "#112233");

      expect(() => Schema.decodeUnknownSync(RingAlphabetSchema)(under22)).toThrow();
      expect(() => Schema.decodeUnknownSync(RingAlphabetSchema)(over22)).toThrow();
    });

    it("Given: an invalid hex color code, When: validated in MatrixCellThemeSchema, Then: throws ParseError", () => {
      const invalidCell = {
        background: "not-a-color",
        foreground: "#FFFFFF",
        coordinate: "#888888",
        empty: "#111111",
      };
      expect(() => Schema.decodeUnknownSync(MatrixCellThemeSchema)(invalidCell)).toThrow();
    });

    it("Given: valid 3-digit shorthand hex colors, When: validated in BorderThemeSchema, Then: succeeds", () => {
      const shorthandBorder = {
        primary: "#FFF",
        subtle: "#888",
        highlight: "#0AF",
      };
      const result = Schema.decodeUnknownSync(BorderThemeSchema)(shorthandBorder);
      expect(result.primary).toBe("#FFF");
      expect(result.highlight).toBe("#0AF");
    });

    it("Given: full default ThemeConfigFile object, When: validated via ThemeConfigFileSchema, Then: succeeds completely", () => {
      const defaultConfig = getDefaultThemeConfig();
      const decoded = Schema.decodeUnknownSync(ThemeConfigFileSchema)(defaultConfig);
      expect(decoded.version).toBe("1.0.0");
      expect(decoded.activeTheme).toBe("canonical-dark");
      expect(decoded.themes["canonical-dark"]).toBeDefined();
    });

    it("Given: malformed JSON or non-object input, When: parseThemeConfig is called, Then: throws TypeError or ParseError", () => {
      expect(() => parseThemeConfig(null)).toThrow();
      expect(() => parseThemeConfig("not-an-object")).toThrow();
      expect(() => parseThemeConfigJson("{ invalid json")).toThrow();
    });
  });

  describe("2. Default Canonical Theme & Domain Tokens", () => {
    it("Given: getDefaultThemeConfig, When: invoked, Then: returns canonical dark theme with accurate domain tokens", () => {
      const config = getDefaultThemeConfig();
      expect(config.activeTheme).toBe("canonical-dark");

      const darkTheme = config.themes["canonical-dark"];
      expect(darkTheme).toBeDefined();

      // Matrix cells
      expect(darkTheme!.tokens.matrix.background).toBe("#0F172A");
      expect(darkTheme!.tokens.matrix.foreground).toBe("#F8FAFC");
      expect(darkTheme!.tokens.matrix.coordinate).toBe("#64748B");
      expect(darkTheme!.tokens.matrix.empty).toBe("#1E293B");

      // Word highlights: Emerald Start ①, Mint Body ②, Jade End ③
      expect(darkTheme!.tokens.wordHighlight.start).toBe("#10B981");
      expect(darkTheme!.tokens.wordHighlight.body).toBe("#059669");
      expect(darkTheme!.tokens.wordHighlight.end).toBe("#0D9488");

      // Luminance isolation & keystone / sanctuary
      expect(darkTheme!.tokens.isolation.keystoneBg).toBe("#78350F");
      expect(darkTheme!.tokens.isolation.keystoneFg).toBe("#FDE68A");
      expect(darkTheme!.tokens.isolation.sanctuaryBg).toBe("#1E3A8A");
      expect(darkTheme!.tokens.isolation.sanctuaryFg).toBe("#93C5FD");
      expect(darkTheme!.tokens.isolation.dimmedBg).toBe("#090D16");
      expect(darkTheme!.tokens.isolation.dimmedFg).toBe("#334155");
      expect(darkTheme!.tokens.isolation.spotlight).toBe("#38BDF8");

      // Ring alphabet length must equal 22
      expect(darkTheme!.ringAlphabet).toHaveLength(22);
    });

    it("Given: built-in presets, When: inspected, Then: includes canonical-dark, cyberpunk, and monochrome", () => {
      const config = getDefaultThemeConfig();
      expect(Object.keys(config.themes)).toContain("canonical-dark");
      expect(Object.keys(config.themes)).toContain("cyberpunk");
      expect(Object.keys(config.themes)).toContain("monochrome");

      expect(CYBERPUNK_THEME.tokens.wordHighlight.start).toBe("#00FF66");
      expect(MONOCHROME_THEME.tokens.matrix.foreground).toBe("#FFFFFF");
    });
  });

  describe("3. ThemePaletteManager Lifecycle & State Transitions", () => {
    it("Given: factory createThemeManager(), When: initialized with defaults, Then: binds active theme correctly", () => {
      const manager = createThemeManager();
      expect(manager).toBeInstanceOf(ThemePaletteManager);
      expect(manager.getActiveThemeName()).toBe("canonical-dark");
      expect(manager.getActiveTheme().name).toBe("canonical-dark");
      expect(manager.getAvailableThemes()).toContain("canonical-dark");
      expect(manager.getAvailableThemes()).toContain("cyberpunk");
    });

    it("Given: setActiveTheme('cyberpunk'), When: switched, Then: active theme reflects cyberpunk tokens", () => {
      const manager = createThemeManager();
      const updated = manager.setActiveTheme("cyberpunk");

      expect(updated.getActiveThemeName()).toBe("cyberpunk");
      expect(updated.getWordHighlightColors().start).toBe("#00FF66");
      // Manager should be immutable: original remains unchanged
      expect(manager.getActiveThemeName()).toBe("canonical-dark");
    });

    it("Given: an unknown theme name, When: setActiveTheme is invoked, Then: throws RangeError", () => {
      const manager = createThemeManager();
      expect(() => manager.setActiveTheme("non-existent-theme")).toThrow(RangeError);
    });

    it("Given: a custom ThemeDefinition, When: registerTheme is called, Then: registers and allows activation", () => {
      const manager = createThemeManager();
      const customTheme: ThemeDefinition = {
        name: "solomon-gold",
        description: "Temple of Solomon Gold and Royal Purple",
        tokens: {
          matrix: {
            background: "#1A0B2E",
            foreground: "#F7D070",
            coordinate: "#B39DDB",
            empty: "#311B92",
          },
          wordHighlight: {
            start: "#FFD700",
            body: "#FFA000",
            end: "#FF6F00",
          },
          isolation: {
            spotlight: "#FFF8E1",
            dimmedBg: "#0D0418",
            dimmedFg: "#5E35B1",
            keystoneBg: "#8D6E63",
            keystoneFg: "#FFE082",
            sanctuaryBg: "#4A148C",
            sanctuaryFg: "#E1BEE7",
          },
          borders: {
            primary: "#FFD700",
            subtle: "#7B1FA2",
            highlight: "#FFF9C4",
          },
          badges: {
            success: "#00E676",
            warning: "#FFEA00",
            error: "#FF1744",
            info: "#00E5FF",
          },
        },
        ringAlphabet: CANONICAL_DARK_THEME.ringAlphabet,
      };

      const updated = manager.registerTheme(customTheme);
      expect(updated.getAvailableThemes()).toContain("solomon-gold");

      const activated = updated.setActiveTheme("solomon-gold");
      expect(activated.getActiveThemeName()).toBe("solomon-gold");
      expect(activated.getCellColors().foreground).toBe("#F7D070");
    });
  });

  describe("4. Ring Z/22Z Modular Palette Invariants & Euclidean Reductions", () => {
    it("Given: canonical ring indices [0, 21], When: getRingColor is queried, Then: returns exact color at index", () => {
      const manager = createThemeManager();
      const activeTheme = manager.getActiveTheme();

      for (let i = 0; i < 22; i++) {
        const expected = activeTheme.ringAlphabet[i];
        expect(expected).toBeDefined();
        expect(manager.getRingColor(i)).toBe(expected!);
      }
    });

    it("Given: negative indices -1, -22, -45, When: getRingColor is queried, Then: applies Euclidean safe modulo ((n % 22) + 22) % 22", () => {
      const manager = createThemeManager();
      const activeTheme = manager.getActiveTheme();

      const color21 = activeTheme.ringAlphabet[21]!;
      const color0 = activeTheme.ringAlphabet[0]!;

      // -1 mod 22 = 21
      expect(manager.getRingColor(-1)).toBe(color21);
      // -22 mod 22 = 0
      expect(manager.getRingColor(-22)).toBe(color0);
      // -45 mod 22 = 21
      expect(manager.getRingColor(-45)).toBe(color21);
    });

    it("Given: grand total sum invariant 3916 (88 * 44.5 = T_88 = 3916), When: reduced mod 22, Then: 3916 % 22 === 0", () => {
      const manager = createThemeManager();
      const activeTheme = manager.getActiveTheme();
      const color0 = activeTheme.ringAlphabet[0]!;

      expect(3916 % 22).toBe(0);
      expect(manager.getRingColor(3916)).toBe(color0);
      expect(manager.getRingColor(22)).toBe(color0);
      expect(manager.getRingColor(88)).toBe(color0);
    });

    it("Given: standalone resolveRingAlphabetColor function, When: queried with positive and negative integers, Then: conforms to safeMod22", () => {
      const palette = CANONICAL_DARK_THEME.ringAlphabet;
      expect(resolveRingAlphabetColor(palette, 0)).toBe(palette[0]!);
      expect(resolveRingAlphabetColor(palette, 21)).toBe(palette[21]!);
      expect(resolveRingAlphabetColor(palette, -1)).toBe(palette[21]!);
      expect(resolveRingAlphabetColor(palette, -23)).toBe(palette[21]!);
      expect(resolveRingAlphabetColor(palette, 43)).toBe(palette[21]!);
    });
  });

  describe("5. Semantic Token Resolution & Custom Overrides", () => {
    it("Given: dot-notated token path, When: getToken() is called, Then: resolves deeply nested hex colors", () => {
      const manager = createThemeManager();

      expect(manager.getToken("matrix.foreground")).toBe("#F8FAFC");
      expect(manager.getToken("wordHighlight.start")).toBe("#10B981");
      expect(manager.getToken("isolation.keystoneBg")).toBe("#78350F");
      expect(manager.getToken("borders.primary")).toBe("#475569");
      expect(manager.getToken("badges.success")).toBe("#22C55E");
    });

    it("Given: unmapped token path, When: getToken() is queried with fallback, Then: returns fallback", () => {
      const manager = createThemeManager();
      expect(manager.getToken("custom.unknown", "#AABBCC")).toBe("#AABBCC");
    });

    it("Given: partial user overrides, When: applyOverrides() is executed, Then: merges overrides immutably into active theme", () => {
      const manager = createThemeManager();
      const overrides: PartialThemeDefinition = {
        tokens: {
          matrix: {
            foreground: "#00FFCC",
          },
          wordHighlight: {
            start: "#FF00FF",
          },
        },
      };

      const customized = manager.applyOverrides(overrides);

      // Overridden tokens
      expect(customized.getCellColors().foreground).toBe("#00FFCC");
      expect(customized.getWordHighlightColors().start).toBe("#FF00FF");

      // Non-overridden tokens preserved from active theme
      expect(customized.getCellColors().background).toBe("#0F172A");
      expect(customized.getWordHighlightColors().body).toBe("#059669");
      expect(customized.getIsolationColors().keystoneBg).toBe("#78350F");

      // Original manager unmodified
      expect(manager.getCellColors().foreground).toBe("#F8FAFC");
    });
  });

  describe("6. Configuration Serialization & theme.config.json Round-Trip", () => {
    it("Given: an active manager, When: exportConfig() and exportJson() are invoked, Then: outputs valid ThemeConfigFile JSON", () => {
      const manager = createThemeManager();
      const exportedConfig = manager.exportConfig();
      expect(exportedConfig.version).toBe("1.0.0");
      expect(exportedConfig.activeTheme).toBe("canonical-dark");

      const jsonStr = manager.exportJson(true);
      expect(jsonStr).toContain('"activeTheme": "canonical-dark"');

      // Round-trip parse
      const reParsedConfig = parseThemeConfigJson(jsonStr);
      expect(reParsedConfig.activeTheme).toBe("canonical-dark");
      expect(reParsedConfig.themes["canonical-dark"]?.tokens.matrix.foreground).toBe("#F8FAFC");
    });

    it("Given: mergeThemeConfig with partial config, When: merged with defaults, Then: produces complete valid configuration", () => {
      const base = getDefaultThemeConfig();
      const partial: Partial<ThemeConfigFile> = {
        activeTheme: "cyberpunk",
      };

      const merged = mergeThemeConfig(base, partial);
      expect(merged.activeTheme).toBe("cyberpunk");
      expect(merged.themes["canonical-dark"]).toBeDefined();
      expect(merged.themes["cyberpunk"]).toBeDefined();
    });
  });

  describe("7. DevEx Inspection Primitives & ANSI Visual Output", () => {
    it("Given: manager.toString(), When: queried, Then: returns concise descriptive summary", () => {
      const manager = createThemeManager();
      const str = manager.toString();
      expect(str).toContain("ThemePaletteManager");
      expect(str).toContain("activeTheme: canonical-dark");
      expect(str).toContain("themes: 3");
    });

    it("Given: manager.toJSON(), When: called, Then: returns serializable inspection summary", () => {
      const manager = createThemeManager();
      const json = manager.toJSON();
      expect(json.activeTheme).toBe("canonical-dark");
      expect(Array.isArray(json.availableThemes)).toBe(true);
      expect(typeof json.tokenCount).toBe("number");
    });

    it("Given: manager.toDebugTable(), When: called, Then: returns formatted ASCII table with TrueColor ANSI swatches", () => {
      const manager = createThemeManager();
      const table = manager.toDebugTable();

      expect(table).toContain("Category");
      expect(table).toContain("Token");
      expect(table).toContain("Hex");
      expect(table).toContain("Preview");
      expect(table).toContain("matrix.foreground");
      expect(table).toContain("#F8FAFC");
      // Must contain ANSI TrueColor sequence
      expect(table).toContain("\x1b[48;2;");
    });
  });

  describe("8. Offline Purity & Immutability Invariants", () => {
    it("Given: manager exports and getters, When: inspected, Then: all returned structures are deeply frozen", () => {
      const manager = createThemeManager();
      const theme = manager.getActiveTheme();
      expect(Object.isFrozen(theme)).toBe(true);
      expect(Object.isFrozen(theme.tokens)).toBe(true);
      expect(Object.isFrozen(theme.tokens.matrix)).toBe(true);
      expect(Object.isFrozen(theme.ringAlphabet)).toBe(true);
      expect(Object.isFrozen(manager.getAvailableThemes())).toBe(true);
    });
  });
});
