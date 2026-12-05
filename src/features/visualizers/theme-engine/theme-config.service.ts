/**
 * @file theme-config.service.ts
 * @description The Constructive Proof: Deterministic palette management, JSON theme configuration loading,
 * user overrides merging, Euclidean Ring Z/22Z color lookup, and DevEx inspection primitives.
 *
 * Preserves 100% offline purity, zero mutable state, zero barrel imports, and zero type-checking suppressions.
 */

import { Schema } from "effect";
import { safeMod22 } from "../../../shared/ring-z22z.ts";
import { CANONICAL_Z22_PALETTE, formatTrueColorBg } from "./theme.service.ts";
import {
  ThemeConfigFileSchema,
  ThemeDefinitionSchema,
} from "./theme-config.schema.ts";
import type {
  BadgeTheme,
  BorderTheme,
  IsolationTheme,
  MatrixCellTheme,
  PartialThemeDefinition,
  PartialThemeTokens,
  ThemeConfigFile,
  ThemeConfigInspection,
  ThemeDefinition,
  ThemeTokens,
  WordHighlightTheme,
} from "./theme-config.models.ts";

/**
 * Helper to deep freeze objects and nested properties recursively.
 *
 * @param obj Target object to freeze.
 * @returns Fully frozen target object.
 * @complexity $O(K)$ where $K$ is total nested property count.
 */
function deepFreeze<T>(obj: T): Readonly<T> {
  if (obj === null || typeof obj !== "object" || Object.isFrozen(obj)) {
    return obj;
  }
  Object.freeze(obj);
  for (const key of Object.getOwnPropertyNames(obj)) {
    const value = (obj as Record<string, unknown>)[key];
    if (value !== null && (typeof value === "object" || typeof value === "function")) {
      deepFreeze(value);
    }
  }
  return obj;
}

/**
 * Canonical dark theme with gold keystone halo and celestial blue throne sanctuary.
 */
export const CANONICAL_DARK_THEME: ThemeDefinition = deepFreeze({
  name: "canonical-dark",
  description: "Default canonical 24-bit TrueColor theme with warm amber keystone halo and celestial throne core",
  tokens: {
    matrix: {
      background: "#0F172A",
      foreground: "#F8FAFC",
      coordinate: "#64748B",
      empty: "#1E293B",
    },
    wordHighlight: {
      start: "#10B981",
      body: "#059669",
      end: "#0D9488",
    },
    isolation: {
      spotlight: "#38BDF8",
      dimmedBg: "#090D16",
      dimmedFg: "#334155",
      keystoneBg: "#78350F",
      keystoneFg: "#FDE68A",
      sanctuaryBg: "#1E3A8A",
      sanctuaryFg: "#93C5FD",
    },
    borders: {
      primary: "#475569",
      subtle: "#334155",
      highlight: "#38BDF8",
    },
    badges: {
      success: "#22C55E",
      warning: "#F59E0B",
      error: "#EF4444",
      info: "#3B82F6",
    },
  },
  ringAlphabet: CANONICAL_Z22_PALETTE,
});

/**
 * Cyberpunk neon theme with vivid magenta, cyan, and acid green accents.
 */
export const CYBERPUNK_THEME: ThemeDefinition = deepFreeze({
  name: "cyberpunk",
  description: "High-contrast neon cyberpunk palette with vivid magenta, cyan, and acid green accents",
  tokens: {
    matrix: {
      background: "#0D0221",
      foreground: "#00F0FF",
      coordinate: "#FF007F",
      empty: "#1D0047",
    },
    wordHighlight: {
      start: "#00FF66",
      body: "#00CC44",
      end: "#009933",
    },
    isolation: {
      spotlight: "#FFE600",
      dimmedBg: "#050014",
      dimmedFg: "#3F1D68",
      keystoneBg: "#FF5E00",
      keystoneFg: "#FFF500",
      sanctuaryBg: "#7928CA",
      sanctuaryFg: "#FF0080",
    },
    borders: {
      primary: "#00F0FF",
      subtle: "#54007C",
      highlight: "#FFE600",
    },
    badges: {
      success: "#00FF66",
      warning: "#FFE600",
      error: "#FF003C",
      info: "#00F0FF",
    },
  },
  ringAlphabet: [
    "#FF0055", "#00F0FF", "#FFE600", "#7928CA", "#00FF66",
    "#FF00AA", "#00FFFF", "#FF9900", "#AA00FF", "#33FF00",
    "#FF3366", "#00CCFF", "#FFFF33", "#9933FF", "#66FF33",
    "#FF0066", "#33FFFF", "#FFCC00", "#CC00FF", "#00FF99",
    "#FF6699", "#33CCFF",
  ],
});

/**
 * Monochrome high-contrast grayscale palette for minimal or non-TrueColor environments.
 */
export const MONOCHROME_THEME: ThemeDefinition = deepFreeze({
  name: "monochrome",
  description: "High-legibility grayscale and slate palette for minimal or monochrome terminal environments",
  tokens: {
    matrix: {
      background: "#000000",
      foreground: "#FFFFFF",
      coordinate: "#888888",
      empty: "#222222",
    },
    wordHighlight: {
      start: "#CCCCCC",
      body: "#999999",
      end: "#666666",
    },
    isolation: {
      spotlight: "#FFFFFF",
      dimmedBg: "#111111",
      dimmedFg: "#555555",
      keystoneBg: "#444444",
      keystoneFg: "#EEEEEE",
      sanctuaryBg: "#333333",
      sanctuaryFg: "#DDDDDD",
    },
    borders: {
      primary: "#777777",
      subtle: "#444444",
      highlight: "#CCCCCC",
    },
    badges: {
      success: "#FFFFFF",
      warning: "#AAAAAA",
      error: "#777777",
      info: "#DDDDDD",
    },
  },
  ringAlphabet: [
    "#FFFFFF", "#EEEEEE", "#DDDDDD", "#CCCCCC", "#BBBBBB",
    "#AAAAAA", "#999999", "#888888", "#777777", "#666666",
    "#555555", "#666666", "#777777", "#888888", "#999999",
    "#AAAAAA", "#BBBBBB", "#CCCCCC", "#DDDDDD", "#EEEEEE",
    "#F5F5F5", "#E0E0E0",
  ],
});

/**
 * Builds the default canonical `ThemeConfigFile`.
 *
 * @returns Deeply frozen default ThemeConfigFile instance.
 * @complexity $O(1)$ constant time allocation.
 *
 * @example
 * ```typescript
 * import { getDefaultThemeConfig } from "./theme-config.service.ts";
 *
 * const config = getDefaultThemeConfig();
 * console.log(config.activeTheme); // "canonical-dark"
 * ```
 */
export function getDefaultThemeConfig(): ThemeConfigFile {
  return deepFreeze({
    version: "1.0.0",
    activeTheme: "canonical-dark",
    themes: {
      "canonical-dark": CANONICAL_DARK_THEME,
      "cyberpunk": CYBERPUNK_THEME,
      "monochrome": MONOCHROME_THEME,
    },
  });
}

/**
 * Validates and parses raw unknown data into an immutable `ThemeConfigFile`.
 *
 * @param raw Unknown candidate object or parsed JSON payload.
 * @returns Validated, deeply frozen ThemeConfigFile.
 * @throws {TypeError} If raw input is nullish or not an object.
 * @throws {Error} If validation fails against ThemeConfigFileSchema.
 *
 * @complexity $O(T)$ where $T$ is the total token count across all themes.
 *
 * @example
 * ```typescript
 * import { parseThemeConfig } from "./theme-config.service.ts";
 *
 * const config = parseThemeConfig({
 *   version: "1.0.0",
 *   activeTheme: "canonical-dark",
 *   themes: { "canonical-dark": CANONICAL_DARK_THEME }
 * });
 * ```
 */
export function parseThemeConfig(raw: unknown): ThemeConfigFile {
  if (raw === null || typeof raw !== "object") {
    throw new TypeError(`Expected theme configuration object, received: ${typeof raw}`);
  }
  const decoded = Schema.decodeUnknownSync(ThemeConfigFileSchema)(raw);
  return deepFreeze(decoded as ThemeConfigFile);
}

/**
 * Parses a JSON string and validates it against `ThemeConfigFileSchema`.
 *
 * @param jsonStr UTF-8 JSON string representing theme configuration.
 * @returns Validated, deeply frozen ThemeConfigFile.
 * @throws {TypeError} If input is not a string.
 * @throws {SyntaxError} If JSON syntax is invalid.
 * @throws {Error} If schema validation fails.
 *
 * @complexity $O(N)$ where $N$ is string character length.
 *
 * @example
 * ```typescript
 * import { parseThemeConfigJson } from "./theme-config.service.ts";
 *
 * const config = parseThemeConfigJson('{"version":"1.0.0","activeTheme":"canonical-dark","themes":{}}');
 * ```
 */
export function parseThemeConfigJson(jsonStr: string): ThemeConfigFile {
  if (typeof jsonStr !== "string") {
    throw new TypeError(`Expected JSON string, received: ${typeof jsonStr}`);
  }
  const parsed = JSON.parse(jsonStr) as unknown;
  return parseThemeConfig(parsed);
}

/**
 * Deeply merges user token overrides into a base ThemeTokens structure.
 *
 * @param base Base complete ThemeTokens.
 * @param override Partial token overrides.
 * @returns Merged immutable ThemeTokens.
 * @complexity $O(1)$ bounded constant number of token categories.
 */
function mergeTokens(base: ThemeTokens, override?: PartialThemeTokens): ThemeTokens {
  if (!override) return base;
  return {
    matrix: {
      background: override.matrix?.background ?? base.matrix.background,
      foreground: override.matrix?.foreground ?? base.matrix.foreground,
      coordinate: override.matrix?.coordinate ?? base.matrix.coordinate,
      empty: override.matrix?.empty ?? base.matrix.empty,
    },
    wordHighlight: {
      start: override.wordHighlight?.start ?? base.wordHighlight.start,
      body: override.wordHighlight?.body ?? base.wordHighlight.body,
      end: override.wordHighlight?.end ?? base.wordHighlight.end,
    },
    isolation: {
      spotlight: override.isolation?.spotlight ?? base.isolation.spotlight,
      dimmedBg: override.isolation?.dimmedBg ?? base.isolation.dimmedBg,
      dimmedFg: override.isolation?.dimmedFg ?? base.isolation.dimmedFg,
      keystoneBg: override.isolation?.keystoneBg ?? base.isolation.keystoneBg,
      keystoneFg: override.isolation?.keystoneFg ?? base.isolation.keystoneFg,
      sanctuaryBg: override.isolation?.sanctuaryBg ?? base.isolation.sanctuaryBg,
      sanctuaryFg: override.isolation?.sanctuaryFg ?? base.isolation.sanctuaryFg,
    },
    borders: {
      primary: override.borders?.primary ?? base.borders.primary,
      subtle: override.borders?.subtle ?? base.borders.subtle,
      highlight: override.borders?.highlight ?? base.borders.highlight,
    },
    badges: {
      success: override.badges?.success ?? base.badges.success,
      warning: override.badges?.warning ?? base.badges.warning,
      error: override.badges?.error ?? base.badges.error,
      info: override.badges?.info ?? base.badges.info,
    },
    custom: override.custom
      ? { ...(base.custom ?? {}), ...override.custom }
      : base.custom,
  };
}

/**
 * Deep merges partial user configuration into a base `ThemeConfigFile`.
 *
 * @param base Base complete ThemeConfigFile.
 * @param override Partial theme configuration overrides.
 * @returns Deeply frozen merged ThemeConfigFile.
 * @complexity $O(T)$ where $T$ is the number of theme entries.
 *
 * @example
 * ```typescript
 * import { getDefaultThemeConfig, mergeThemeConfig } from "./theme-config.service.ts";
 *
 * const merged = mergeThemeConfig(getDefaultThemeConfig(), { activeTheme: "cyberpunk" });
 * console.log(merged.activeTheme); // "cyberpunk"
 * ```
 */
export function mergeThemeConfig(
  base: ThemeConfigFile,
  override: Partial<ThemeConfigFile>
): ThemeConfigFile {
  const mergedThemes: Record<string, ThemeDefinition> = { ...base.themes };
  if (override.themes) {
    for (const [key, val] of Object.entries(override.themes)) {
      if (val) {
        mergedThemes[key] = val;
      }
    }
  }

  const result: ThemeConfigFile = {
    version: override.version ?? base.version,
    activeTheme: override.activeTheme ?? base.activeTheme,
    themes: mergedThemes,
    overrides: override.overrides ?? base.overrides,
  };

  return deepFreeze(result);
}

/**
 * Resolves a 24-bit TrueColor hex code from a 22-color Ring Z/22Z palette using Euclidean reduction:
 * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
 *
 * Handles negative indices (e.g., $-1 \equiv 21$) and modulo multiples ($3916 \equiv 0$).
 *
 * @param palette Readonly array of 22 valid hex color codes.
 * @param ordinal Ring index scalar (arbitrary integer).
 * @returns Canonical 24-bit TrueColor hex string from palette.
 * @throws {RangeError} If palette has fewer than 22 colors.
 *
 * @complexity $O(1)$ constant time modular lookup.
 *
 * @example
 * ```typescript
 * import { resolveRingAlphabetColor, CANONICAL_DARK_THEME } from "./theme-config.service.ts";
 *
 * const color = resolveRingAlphabetColor(CANONICAL_DARK_THEME.ringAlphabet, -1);
 * console.log(color === CANONICAL_DARK_THEME.ringAlphabet[21]); // true
 * ```
 */
export function resolveRingAlphabetColor(palette: readonly string[], ordinal: number): string {
  if (!palette || palette.length < 22) {
    throw new RangeError(`Ring palette must contain at least 22 colors, received: ${palette?.length ?? 0}`);
  }
  const index = safeMod22(Math.floor(ordinal));
  const color = palette[index];
  if (!color) {
    return palette[0] ?? "#FFFFFF";
  }
  return color;
}

/**
 * Factory function creating an immutable `ThemePaletteManager` instance.
 *
 * Accepts optional configuration:
 * - `undefined`: loads default canonical theme configuration.
 * - `string`: parses JSON string configuration.
 * - `object`: parses or merges partial/full configuration.
 *
 * @param config Optional configuration payload.
 * @returns Configured ThemePaletteManager instance.
 * @complexity $O(T)$ where $T$ is total theme tokens.
 *
 * @example
 * ```typescript
 * import { createThemeManager } from "./theme-config.service.ts";
 *
 * const manager = createThemeManager();
 * console.log(manager.getActiveThemeName()); // "canonical-dark"
 * ```
 */
export function createThemeManager(config?: unknown): ThemePaletteManager {
  if (config === undefined) {
    return new ThemePaletteManager(getDefaultThemeConfig());
  }
  if (typeof config === "string") {
    return new ThemePaletteManager(parseThemeConfigJson(config));
  }
  if (config !== null && typeof config === "object") {
    const raw = config as Partial<ThemeConfigFile>;
    if (raw.version && raw.activeTheme && raw.themes) {
      return new ThemePaletteManager(parseThemeConfig(raw));
    }
    const merged = mergeThemeConfig(getDefaultThemeConfig(), raw);
    return new ThemePaletteManager(merged);
  }
  throw new TypeError(`Invalid configuration argument: ${typeof config}`);
}

/**
 * ThemePaletteManager: Pure immutable state manager for user terminal TrueColor palettes,
 * theme switching, token lookup, Ring Z/22Z modular access, and DevEx ASCII inspection tables.
 */
export class ThemePaletteManager {
  private readonly _config: ThemeConfigFile;
  private readonly _activeTheme: ThemeDefinition;

  /**
   * Constructs a new ThemePaletteManager instance.
   *
   * @param config Validated master theme configuration.
   * @throws {RangeError} If activeTheme does not exist in themes dictionary.
   */
  public constructor(config: ThemeConfigFile = getDefaultThemeConfig()) {
    const activeName = config.activeTheme;
    const baseTheme = config.themes[activeName];
    if (!baseTheme) {
      throw new RangeError(
        `Active theme "${activeName}" not found in registered themes: [${Object.keys(config.themes).join(", ")}]`
      );
    }

    // Apply global overrides if present
    const effectiveTokens = config.overrides?.tokens
      ? mergeTokens(baseTheme.tokens, config.overrides.tokens)
      : baseTheme.tokens;

    const effectiveRing = config.overrides?.ringAlphabet && config.overrides.ringAlphabet.length === 22
      ? config.overrides.ringAlphabet
      : baseTheme.ringAlphabet;

    this._activeTheme = deepFreeze({
      name: baseTheme.name,
      description: baseTheme.description,
      tokens: effectiveTokens,
      ringAlphabet: effectiveRing,
    });

    this._config = deepFreeze(config);
  }

  /**
   * Retrieves the currently active theme definition.
   *
   * @returns Deeply frozen ThemeDefinition.
   * @complexity $O(1)$ constant time accessor.
   *
   * @example
   * ```typescript
   * const theme = manager.getActiveTheme();
   * console.log(theme.name);
   * ```
   */
  public getActiveTheme(): ThemeDefinition {
    return this._activeTheme;
  }

  /**
   * Retrieves the active theme name.
   *
   * @returns Active theme name string.
   * @complexity $O(1)$.
   */
  public getActiveThemeName(): string {
    return this._config.activeTheme;
  }

  /**
   * Immutably switches active theme.
   *
   * @param themeName Identifier of theme to activate.
   * @returns New ThemePaletteManager instance with updated active theme.
   * @throws {RangeError} If themeName is not registered.
   *
   * @complexity $O(1)$.
   *
   * @example
   * ```typescript
   * const updated = manager.setActiveTheme("cyberpunk");
   * ```
   */
  public setActiveTheme(themeName: string): ThemePaletteManager {
    if (!this._config.themes[themeName]) {
      throw new RangeError(
        `Theme "${themeName}" does not exist in available themes: [${this.getAvailableThemes().join(", ")}]`
      );
    }
    const nextConfig: ThemeConfigFile = {
      ...this._config,
      activeTheme: themeName,
    };
    return new ThemePaletteManager(nextConfig);
  }

  /**
   * Registers a new theme definition into the manager.
   *
   * @param theme Complete ThemeDefinition to register.
   * @returns New ThemePaletteManager containing the registered theme.
   * @throws {Error} If theme definition violates ThemeDefinitionSchema.
   *
   * @complexity $O(K)$ where $K$ is total registered themes count.
   *
   * @example
   * ```typescript
   * const withNew = manager.registerTheme(myTheme);
   * ```
   */
  public registerTheme(theme: ThemeDefinition): ThemePaletteManager {
    Schema.decodeUnknownSync(ThemeDefinitionSchema)(theme);
    const nextThemes = {
      ...this._config.themes,
      [theme.name]: theme,
    };
    const nextConfig: ThemeConfigFile = {
      ...this._config,
      themes: nextThemes,
    };
    return new ThemePaletteManager(nextConfig);
  }

  /**
   * Returns list of all registered theme names.
   *
   * @returns Frozen array of theme name strings.
   * @complexity $O(K)$ where $K$ is theme count.
   */
  public getAvailableThemes(): readonly string[] {
    return Object.freeze(Object.keys(this._config.themes));
  }

  /**
   * Resolves a Ring Z/22Z alphabet color using safe Euclidean reduction:
   * $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
   *
   * @param ordinal Integer letter index (positive, negative, or zero).
   * @returns 24-bit TrueColor hex string from active theme ring palette.
   * @complexity $O(1)$.
   *
   * @example
   * ```typescript
   * const lastLetterColor = manager.getRingColor(-1); // returns ringAlphabet[21]
   * ```
   */
  public getRingColor(ordinal: number): string {
    return resolveRingAlphabetColor(this._activeTheme.ringAlphabet, ordinal);
  }

  /**
   * Retrieves matrix cell colors for the active theme.
   *
   * @returns Frozen MatrixCellTheme record.
   * @complexity $O(1)$.
   */
  public getCellColors(): MatrixCellTheme {
    return this._activeTheme.tokens.matrix;
  }

  /**
   * Retrieves word highlight colors for the active theme.
   *
   * @returns Frozen WordHighlightTheme record.
   * @complexity $O(1)$.
   */
  public getWordHighlightColors(): WordHighlightTheme {
    return this._activeTheme.tokens.wordHighlight;
  }

  /**
   * Retrieves luminance isolation, keystone, and sanctuary colors.
   *
   * @returns Frozen IsolationTheme record.
   * @complexity $O(1)$.
   */
  public getIsolationColors(): IsolationTheme {
    return this._activeTheme.tokens.isolation;
  }

  /**
   * Retrieves terminal border colors.
   *
   * @returns Frozen BorderTheme record.
   * @complexity $O(1)$.
   */
  public getBorderColors(): BorderTheme {
    return this._activeTheme.tokens.borders;
  }

  /**
   * Retrieves terminal badge colors.
   *
   * @returns Frozen BadgeTheme record.
   * @complexity $O(1)$.
   */
  public getBadgeColors(): BadgeTheme {
    return this._activeTheme.tokens.badges;
  }

  /**
   * Resolves a color token via dot-notation path (e.g. `matrix.foreground`, `wordHighlight.start`).
   *
   * @param path Dot-separated token path.
   * @param fallback Optional fallback color hex if token is not resolved.
   * @returns Resolved hex color or fallback.
   * @complexity $O(1)$ constant key lookup.
   *
   * @example
   * ```typescript
   * const fg = manager.getToken("matrix.foreground", "#FFFFFF");
   * ```
   */
  public getToken(path: string, fallback?: string): string {
    const parts = path.split(".");
    if (parts.length === 2) {
      const section = parts[0] as keyof ThemeTokens;
      const key = parts[1];
      if (section && key) {
        const tokens = this._activeTheme.tokens;
        if (section in tokens) {
          const sectionObj = tokens[section] as Record<string, string | undefined> | undefined;
          const val = sectionObj?.[key];
          if (typeof val === "string") {
            return val;
          }
        }
      }
    }
    return fallback ?? "";
  }

  /**
   * Immutably applies user overrides to the current manager state.
   *
   * @param overrides Partial theme definition containing customized tokens.
   * @returns New ThemePaletteManager instance with overrides applied.
   * @complexity $O(1)$ bounded constant token merge.
   *
   * @example
   * ```typescript
   * const customized = manager.applyOverrides({
   *   tokens: { matrix: { foreground: "#00FFCC" } }
   * });
   * ```
   */
  public applyOverrides(overrides: PartialThemeDefinition): ThemePaletteManager {
    const nextOverrides: PartialThemeDefinition = {
      ...this._config.overrides,
      ...overrides,
      tokens: {
        ...(this._config.overrides?.tokens ?? {}),
        ...(overrides.tokens ?? {}),
        matrix: {
          ...(this._config.overrides?.tokens?.matrix ?? {}),
          ...(overrides.tokens?.matrix ?? {}),
        },
        wordHighlight: {
          ...(this._config.overrides?.tokens?.wordHighlight ?? {}),
          ...(overrides.tokens?.wordHighlight ?? {}),
        },
        isolation: {
          ...(this._config.overrides?.tokens?.isolation ?? {}),
          ...(overrides.tokens?.isolation ?? {}),
        },
        borders: {
          ...(this._config.overrides?.tokens?.borders ?? {}),
          ...(overrides.tokens?.borders ?? {}),
        },
        badges: {
          ...(this._config.overrides?.tokens?.badges ?? {}),
          ...(overrides.tokens?.badges ?? {}),
        },
      },
    };

    const nextConfig: ThemeConfigFile = {
      ...this._config,
      overrides: nextOverrides,
    };
    return new ThemePaletteManager(nextConfig);
  }

  /**
   * Exports the complete master configuration file.
   *
   * @returns Frozen ThemeConfigFile object.
   * @complexity $O(1)$.
   */
  public exportConfig(): ThemeConfigFile {
    return this._config;
  }

  /**
   * Serializes current configuration to a JSON string.
   *
   * @param pretty Whether to format with indentation.
   * @returns Formatted JSON string.
   * @complexity $O(N)$ where $N$ is total serialized size.
   */
  public exportJson(pretty: boolean = false): string {
    return JSON.stringify(this._config, null, pretty ? 2 : undefined);
  }

  /**
   * Produces a structured DevEx inspection report.
   *
   * @returns ThemeConfigInspection implementation.
   * @complexity $O(1)$.
   */
  public inspect(): ThemeConfigInspection {
    const self = this;
    return {
      activeTheme: self.getActiveThemeName(),
      availableThemes: self.getAvailableThemes(),
      tokenCount: 18,
      ringAlphabetCount: self._activeTheme.ringAlphabet.length,
      toString(): string {
        return self.toString();
      },
      toJSON(): Record<string, unknown> {
        return self.toJSON();
      },
      toDebugTable(): string {
        return self.toDebugTable();
      },
    };
  }

  /**
   * Returns a concise human-readable summary of the manager state.
   *
   * @returns Summary string.
   * @complexity $O(1)$.
   */
  public toString(): string {
    return `ThemePaletteManager [activeTheme: ${this.getActiveThemeName()}, themes: ${this.getAvailableThemes().length}, ring: ${this._activeTheme.ringAlphabet.length}]`;
  }

  /**
   * Returns a JSON-serializable plain object representation.
   *
   * @returns Serialized object summary.
   * @complexity $O(1)$.
   */
  public toJSON(): Record<string, unknown> {
    return {
      activeTheme: this.getActiveThemeName(),
      availableThemes: this.getAvailableThemes(),
      tokenCount: 18,
      ringAlphabetCount: this._activeTheme.ringAlphabet.length,
    };
  }

  /**
   * Generates a terminal ASCII inspection table displaying all active design tokens
   * alongside 24-bit TrueColor visual ANSI color swatches.
   *
   * @returns Multi-line formatted ASCII table with TrueColor background swatches.
   * @complexity $O(K)$ where $K$ is total design tokens count.
   *
   * @example
   * ```typescript
   * console.log(manager.toDebugTable());
   * ```
   */
  public toDebugTable(): string {
    const t = this._activeTheme.tokens;
    const rows: Array<[category: string, token: string, hex: string]> = [
      ["matrix", "matrix.background", t.matrix.background],
      ["matrix", "matrix.foreground", t.matrix.foreground],
      ["matrix", "matrix.coordinate", t.matrix.coordinate],
      ["matrix", "matrix.empty", t.matrix.empty],
      ["wordHighlight", "wordHighlight.start", t.wordHighlight.start],
      ["wordHighlight", "wordHighlight.body", t.wordHighlight.body],
      ["wordHighlight", "wordHighlight.end", t.wordHighlight.end],
      ["isolation", "isolation.spotlight", t.isolation.spotlight],
      ["isolation", "isolation.dimmedBg", t.isolation.dimmedBg],
      ["isolation", "isolation.dimmedFg", t.isolation.dimmedFg],
      ["isolation", "isolation.keystoneBg", t.isolation.keystoneBg],
      ["isolation", "isolation.keystoneFg", t.isolation.keystoneFg],
      ["isolation", "isolation.sanctuaryBg", t.isolation.sanctuaryBg],
      ["isolation", "isolation.sanctuaryFg", t.isolation.sanctuaryFg],
      ["borders", "borders.primary", t.borders.primary],
      ["borders", "borders.subtle", t.borders.subtle],
      ["borders", "borders.highlight", t.borders.highlight],
      ["badges", "badges.success", t.badges.success],
      ["badges", "badges.warning", t.badges.warning],
      ["badges", "badges.error", t.badges.error],
      ["badges", "badges.info", t.badges.info],
    ];

    const lines: string[] = [
      `+---------------+-------------------------+---------+---------+`,
      `| Category      | Token                   | Hex     | Preview |`,
      `+---------------+-------------------------+---------+---------+`,
    ];

    for (const [cat, tok, hex] of rows) {
      const swatch = `${formatTrueColorBg(hex, "       ")}`;
      const catPadded = cat.padEnd(13);
      const tokPadded = tok.padEnd(23);
      const hexPadded = hex.padEnd(7);
      lines.push(`| ${catPadded} | ${tokPadded} | ${hexPadded} | ${swatch} |`);
    }

    lines.push(`+---------------+-------------------------+---------+---------+`);
    return lines.join("\n");
  }
}
