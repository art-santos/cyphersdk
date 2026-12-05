/**
 * @file jefferson-spindle.models.ts
 * @description The Axioms: Pure TypeScript type definitions and algebraic data types
 * for TB-171 Jefferson Spindle Multi-Disk Cylinder Visualizer with Cyan/Magenta Bands.
 *
 * Curry-Howard Role: The Axioms
 * Rules: Zero runtime code. Zero imports from runtime libraries. Zero external dependencies.
 *
 * Mathematical Invariants:
 * - Operating over modular quotient ring Z/mZ (default m = 22 for Hebrew alphabet space).
 * - Spindle assembly with M physical disks mounted along a horizontal axle.
 * - Rotational Plain Guide Line highlighted in Vivid Electric Cyan Band.
 * - Rotational Cipher Offset Line at delta offset highlighted in Vivid Magenta Band.
 * - Euclidean modulo reduction: ((n % m) + m) % m.
 */

/**
 * Functional role of a row/band on the Jefferson cylinder.
 */
export type JeffersonBandRole =
  | "plain-cyan"
  | "cipher-magenta"
  | "ambient-slate"
  | "axle-core";

/**
 * 24-bit TrueColor styling specification for a spindle cylinder cell.
 */
export interface JeffersonDiskCellColor {
  readonly bg: string;
  readonly fg: string;
  readonly bold?: boolean;
  readonly dim?: boolean;
  readonly symbol?: string;
}

/**
 * Comprehensive color palette defining TrueColor styles for Jefferson Spindle elements.
 */
export interface JeffersonSpindlePalette {
  readonly guidePlain: JeffersonDiskCellColor;
  readonly cipherOffset: JeffersonDiskCellColor;
  readonly ambientRow: JeffersonDiskCellColor;
  readonly spindleAxle: JeffersonDiskCellColor;
  readonly collarBearing: JeffersonDiskCellColor;
}

/**
 * Render metadata for an individual cell at a specific disk and row on the spindle cylinder.
 */
export interface JeffersonSpindleCellInfo {
  readonly spindlePosition: number;
  readonly diskIndex: number;
  readonly rowIndex: number;
  readonly char: string;
  readonly ordinal: number;
  readonly isGuideRow: boolean;
  readonly isCipherRow: boolean;
  readonly bandRole: JeffersonBandRole;
  readonly color: JeffersonDiskCellColor;
}

/**
 * Render metadata for a horizontal line/row across all disks on the spindle cylinder.
 */
export interface JeffersonSpindleRowInfo {
  readonly rowIndex: number;
  readonly rowOffset: number;
  readonly isGuideRow: boolean;
  readonly isCipherRow: boolean;
  readonly bandRole: JeffersonBandRole;
  readonly label: string;
  readonly chars: readonly string[];
  readonly cells: readonly JeffersonSpindleCellInfo[];
}

/**
 * Configuration options governing Jefferson Spindle cylinder rendering and rotation.
 */
export interface JeffersonSpindleOptions {
  readonly disks?: readonly (readonly string[])[];
  readonly diskOrder?: readonly number[];
  readonly alphabet?: readonly string[];
  readonly rotations?: readonly number[];
  readonly plaintext?: string;
  readonly offset?: number;
  readonly guideRow?: number;
  readonly visibleRows?: number;
  readonly enableAnsi?: boolean;
  readonly cellWidth?: number;
  readonly showAxle?: boolean;
  readonly showDiskIndices?: boolean;
  readonly showRowLabels?: boolean;
  readonly showBorders?: boolean;
  readonly customPalette?: Partial<JeffersonSpindlePalette>;
}

/**
 * Immutable rendered output container with DevEx inspection methods.
 */
export interface RenderedJeffersonSpindleOutput {
  readonly raw: string;
  readonly plainText: string;
  readonly spindleLength: number;
  readonly alphabetSize: number;
  readonly offset: number;
  readonly guideRow: number;
  readonly cipherRow: number;
  readonly plainString: string;
  readonly cipherString: string;
  readonly rows: readonly JeffersonSpindleRowInfo[];
  readonly diskOrder: readonly number[];
  readonly options: JeffersonSpindleOptions;

  toString(): string;
  toJSON(): Record<string, unknown>;
  toDebugTable(): string;
}

/**
 * DevEx inspection report interface for Jefferson Spindle state and metrics.
 */
export interface JeffersonSpindleInspectionReport {
  readonly spindleLength: number;
  readonly alphabetSize: number;
  readonly offset: number;
  readonly guideRow: number;
  readonly cipherRow: number;
  readonly plainString: string;
  readonly cipherString: string;
  readonly diskOrder: readonly number[];
  readonly rotations: readonly number[];
  readonly visibleRowsCount: number;

  toString(): string;
  toJSON(): Record<string, unknown>;
  toDebugTable(): string;
}

/**
 * Functional interface for manipulating and inspecting the Jefferson Spindle Cylinder rotor engine.
 */
export interface JeffersonSpindleCipher {
  readonly options: JeffersonSpindleOptions;
  readonly spindleLength: number;
  readonly alphabetSize: number;
  readonly diskOrder: readonly number[];
  readonly rotations: readonly number[];
  readonly offset: number;
  readonly guideRow: number;
  readonly cipherRow: number;
  readonly plainString: string;
  readonly cipherString: string;

  setPlaintext(text: string): JeffersonSpindleCipher;
  setRotations(rotations: readonly number[]): JeffersonSpindleCipher;
  rotateDisk(spindleIndex: number, delta: number): JeffersonSpindleCipher;
  setOffset(offset: number): JeffersonSpindleCipher;
  stepOffset(delta: number): JeffersonSpindleCipher;
  setDiskOrder(order: readonly number[]): JeffersonSpindleCipher;
  render(): RenderedJeffersonSpindleOutput;
  inspect(): JeffersonSpindleInspectionReport;
  toString(): string;
  toJSON(): Record<string, unknown>;
}
