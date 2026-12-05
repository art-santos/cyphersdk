/**
 * @file theme-config.models.ts
 * @description The Axioms: Pure TypeScript domain interfaces and algebraic data types
 * for the Customizable User RGB Palette Manager (theme.config.json) (TB-167).
 *
 * Rules: Zero runtime code. Zero imports from runtime libraries. Zero external dependencies.
 */

/**
 * Color configuration for matrix grid cells, foreground text, coordinate labels, and empty cells.
 */
export interface MatrixCellTheme {
  readonly background: string;
  readonly foreground: string;
  readonly coordinate: string;
  readonly empty: string;
}

/**
 * Color configuration for arrow-free word trajectories:
 * - Start node (Emerald ①)
 * - Body node (Deep Mint ②)
 * - End node (Teal/Jade ③)
 */
export interface WordHighlightTheme {
  readonly start: string;
  readonly body: string;
  readonly end: string;
}

/**
 * Color configuration for luminance-driven selective work isolation:
 * - 100% active sub-matrix spotlight
 * - 30% dimmed out-of-scope cells (charcoal/slate)
 * - Consecrated Keystone Cross halo at [1, 2] (warm amber gold)
 * - Inner Sanctuary Throne core cells (celestial blue)
 */
export interface IsolationTheme {
  readonly spotlight: string;
  readonly dimmedBg: string;
  readonly dimmedFg: string;
  readonly keystoneBg: string;
  readonly keystoneFg: string;
  readonly sanctuaryBg: string;
  readonly sanctuaryFg: string;
}

/**
 * Color configuration for terminal window borders, headers, and separators.
 */
export interface BorderTheme {
  readonly primary: string;
  readonly subtle: string;
  readonly highlight: string;
}

/**
 * Color configuration for terminal status badges and indicator pills.
 */
export interface BadgeTheme {
  readonly success: string;
  readonly warning: string;
  readonly error: string;
  readonly info: string;
}

/**
 * Aggregated semantic design tokens for terminal TrueColor rendering.
 */
export interface ThemeTokens {
  readonly matrix: MatrixCellTheme;
  readonly wordHighlight: WordHighlightTheme;
  readonly isolation: IsolationTheme;
  readonly borders: BorderTheme;
  readonly badges: BadgeTheme;
  readonly custom?: Readonly<Record<string, string>>;
}

/**
 * Complete named theme definition including semantic tokens and 22-color Ring Z/22Z alphabet palette.
 */
export interface ThemeDefinition {
  readonly name: string;
  readonly description?: string;
  readonly tokens: ThemeTokens;
  readonly ringAlphabet: readonly string[];
}

/**
 * Partial matrix cell theme for user customization overrides.
 */
export interface PartialMatrixCellTheme {
  readonly background?: string;
  readonly foreground?: string;
  readonly coordinate?: string;
  readonly empty?: string;
}

/**
 * Partial word highlight theme for user customization overrides.
 */
export interface PartialWordHighlightTheme {
  readonly start?: string;
  readonly body?: string;
  readonly end?: string;
}

/**
 * Partial isolation theme for user customization overrides.
 */
export interface PartialIsolationTheme {
  readonly spotlight?: string;
  readonly dimmedBg?: string;
  readonly dimmedFg?: string;
  readonly keystoneBg?: string;
  readonly keystoneFg?: string;
  readonly sanctuaryBg?: string;
  readonly sanctuaryFg?: string;
}

/**
 * Partial border theme for user customization overrides.
 */
export interface PartialBorderTheme {
  readonly primary?: string;
  readonly subtle?: string;
  readonly highlight?: string;
}

/**
 * Partial badge theme for user customization overrides.
 */
export interface PartialBadgeTheme {
  readonly success?: string;
  readonly warning?: string;
  readonly error?: string;
  readonly info?: string;
}

/**
 * Partial theme tokens for user customization overrides.
 */
export interface PartialThemeTokens {
  readonly matrix?: PartialMatrixCellTheme;
  readonly wordHighlight?: PartialWordHighlightTheme;
  readonly isolation?: PartialIsolationTheme;
  readonly borders?: PartialBorderTheme;
  readonly badges?: PartialBadgeTheme;
  readonly custom?: Readonly<Record<string, string>>;
}

/**
 * Partial theme definition for user customization overrides.
 */
export interface PartialThemeDefinition {
  readonly name?: string;
  readonly description?: string;
  readonly tokens?: PartialThemeTokens;
  readonly ringAlphabet?: readonly string[];
}

/**
 * Master configuration file structure corresponding to `theme.config.json`.
 */
export interface ThemeConfigFile {
  readonly version: string;
  readonly activeTheme: string;
  readonly themes: Readonly<Record<string, ThemeDefinition>>;
  readonly overrides?: PartialThemeDefinition;
}

/**
 * DevEx inspection report interface for ThemePaletteManager.
 */
export interface ThemeConfigInspection {
  readonly activeTheme: string;
  readonly availableThemes: readonly string[];
  readonly tokenCount: number;
  readonly ringAlphabetCount: number;

  toString(): string;
  toJSON(): Record<string, unknown>;
  toDebugTable(): string;
}
