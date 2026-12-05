/**
 * @file theme-config.schema.ts
 * @description The I/O Propositions: Strict Effect validation schemas for the Customizable User
 * RGB Palette Manager and `theme.config.json` specifications.
 *
 * Rules: Zero business logic. Pure schema declarations and inferred types.
 */

import { Schema } from "effect";
import { HexColorSchema } from "./theme.schema.ts";

/**
 * Validates matrix cell color configuration.
 */
export const MatrixCellThemeSchema = Schema.Struct({
  background: HexColorSchema,
  foreground: HexColorSchema,
  coordinate: HexColorSchema,
  empty: HexColorSchema,
});

/**
 * Inferred type for validated MatrixCellTheme.
 */
export type MatrixCellTheme = Schema.Schema.Type<typeof MatrixCellThemeSchema>;

/**
 * Validates word trajectory node color highlights.
 */
export const WordHighlightThemeSchema = Schema.Struct({
  start: HexColorSchema,
  body: HexColorSchema,
  end: HexColorSchema,
});

/**
 * Inferred type for validated WordHighlightTheme.
 */
export type WordHighlightTheme = Schema.Schema.Type<typeof WordHighlightThemeSchema>;

/**
 * Validates luminance isolation, keystone halo, and inner sanctuary core color styling.
 */
export const IsolationThemeSchema = Schema.Struct({
  spotlight: HexColorSchema,
  dimmedBg: HexColorSchema,
  dimmedFg: HexColorSchema,
  keystoneBg: HexColorSchema,
  keystoneFg: HexColorSchema,
  sanctuaryBg: HexColorSchema,
  sanctuaryFg: HexColorSchema,
});

/**
 * Inferred type for validated IsolationTheme.
 */
export type IsolationTheme = Schema.Schema.Type<typeof IsolationThemeSchema>;

/**
 * Validates terminal border and separator line colors.
 */
export const BorderThemeSchema = Schema.Struct({
  primary: HexColorSchema,
  subtle: HexColorSchema,
  highlight: HexColorSchema,
});

/**
 * Inferred type for validated BorderTheme.
 */
export type BorderTheme = Schema.Schema.Type<typeof BorderThemeSchema>;

/**
 * Validates status badge and pill indicator colors.
 */
export const BadgeThemeSchema = Schema.Struct({
  success: HexColorSchema,
  warning: HexColorSchema,
  error: HexColorSchema,
  info: HexColorSchema,
});

/**
 * Inferred type for validated BadgeTheme.
 */
export type BadgeTheme = Schema.Schema.Type<typeof BadgeThemeSchema>;

/**
 * Validates aggregated terminal design tokens.
 */
export const ThemeTokensSchema = Schema.Struct({
  matrix: MatrixCellThemeSchema,
  wordHighlight: WordHighlightThemeSchema,
  isolation: IsolationThemeSchema,
  borders: BorderThemeSchema,
  badges: BadgeThemeSchema,
  custom: Schema.optional(Schema.Record({ key: Schema.String, value: HexColorSchema })),
});

/**
 * Inferred type for validated ThemeTokens.
 */
export type ThemeTokens = Schema.Schema.Type<typeof ThemeTokensSchema>;

/**
 * Validates Ring Z/22Z alphabet palette: exactly 22 valid hex color codes.
 */
export const RingAlphabetSchema = Schema.Array(HexColorSchema).pipe(
  Schema.filter((arr) => arr.length === 22, {
    message: () => "Ring alphabet palette must contain exactly 22 valid hex colors for Ring Z/22Z",
  })
);

/**
 * Inferred type for validated 22-color Ring Z/22Z alphabet palette.
 */
export type RingAlphabet = Schema.Schema.Type<typeof RingAlphabetSchema>;

/**
 * Validates a complete named theme definition.
 */
export const ThemeDefinitionSchema = Schema.Struct({
  name: Schema.String,
  description: Schema.optional(Schema.String),
  tokens: ThemeTokensSchema,
  ringAlphabet: RingAlphabetSchema,
});

/**
 * Inferred type for validated ThemeDefinition.
 */
export type ThemeDefinition = Schema.Schema.Type<typeof ThemeDefinitionSchema>;

/**
 * Partial matrix cell theme schema for user overrides.
 */
export const PartialMatrixCellThemeSchema = Schema.partialWith(MatrixCellThemeSchema, { exact: true });

/**
 * Partial word highlight theme schema for user overrides.
 */
export const PartialWordHighlightThemeSchema = Schema.partialWith(WordHighlightThemeSchema, { exact: true });

/**
 * Partial isolation theme schema for user overrides.
 */
export const PartialIsolationThemeSchema = Schema.partialWith(IsolationThemeSchema, { exact: true });

/**
 * Partial border theme schema for user overrides.
 */
export const PartialBorderThemeSchema = Schema.partialWith(BorderThemeSchema, { exact: true });

/**
 * Partial badge theme schema for user overrides.
 */
export const PartialBadgeThemeSchema = Schema.partialWith(BadgeThemeSchema, { exact: true });

/**
 * Partial theme tokens schema for user overrides.
 */
export const PartialThemeTokensSchema = Schema.Struct({
  matrix: Schema.optional(PartialMatrixCellThemeSchema),
  wordHighlight: Schema.optional(PartialWordHighlightThemeSchema),
  isolation: Schema.optional(PartialIsolationThemeSchema),
  borders: Schema.optional(PartialBorderThemeSchema),
  badges: Schema.optional(PartialBadgeThemeSchema),
  custom: Schema.optional(Schema.Record({ key: Schema.String, value: HexColorSchema })),
});

/**
 * Partial theme definition schema for user overrides.
 */
export const PartialThemeDefinitionSchema = Schema.Struct({
  name: Schema.optional(Schema.String),
  description: Schema.optional(Schema.String),
  tokens: Schema.optional(PartialThemeTokensSchema),
  ringAlphabet: Schema.optional(Schema.Array(HexColorSchema)),
});

/**
 * Inferred type for validated PartialThemeDefinition.
 */
export type PartialThemeDefinition = Schema.Schema.Type<typeof PartialThemeDefinitionSchema>;

/**
 * Validates the full `theme.config.json` configuration file structure.
 */
export const ThemeConfigFileSchema = Schema.Struct({
  version: Schema.String,
  activeTheme: Schema.String,
  themes: Schema.Record({ key: Schema.String, value: ThemeDefinitionSchema }),
  overrides: Schema.optional(PartialThemeDefinitionSchema),
});

/**
 * Inferred type for validated ThemeConfigFile.
 */
export type ThemeConfigFile = Schema.Schema.Type<typeof ThemeConfigFileSchema>;
