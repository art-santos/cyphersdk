/**
 * @file hagelin-pin-drum.models.ts
 * @description The Axioms: Pure TypeScript domain models and algebraic data types
 * for TB-172 Hagelin M-209 Pin-Wheel Bank & Drum Lug Engagement Table Visualizer.
 *
 * Curry-Howard Role: The Axioms
 * Rules: Pure TypeScript types ONLY. Zero runtime code. Zero imports from runtime libraries.
 * Zero external dependencies.
 *
 * Mathematical & Cryptographic Invariants:
 * - Operating over modular quotient ring Z/mZ (default m = 22 for Hebrew alphabet).
 * - Key-wheel bank of pin wheels with coprime periods (standard M-209 sizes [26, 25, 23, 21, 19, 17]).
 * - Cylindrical drum cage with B movable lug bars (standard B = 27).
 * - Bar actuation occurs if at least one installed lug on the bar aligns with an active pin on its wheel.
 * - Total displacement s_t = sum of actuated bars in [0, B].
 * - Reciprocal Beaufort transformation: c_t = ((s_t - p_t) % m + m) % m.
 * - Self-inverting involution: p_t = ((s_t - c_t) % m + m) % m.
 */

/**
 * Individual pin-wheel specification in the Hagelin pin-wheel bank.
 */
export interface PinWheelDefinition {
  /**
   * Total number of pins around the wheel rim (period) S_i >= 1.
   */
  readonly size: number;

  /**
   * Boolean state for each pin position along the rim (true = active/engaged, false = inactive).
   */
  readonly activePins: readonly boolean[];

  /**
   * Initial rotational position p_i(0) in [0, size - 1]. Defaults to 0.
   */
  readonly initialPosition?: number;
}

/**
 * Drum bar specification on the rotating cylindrical cage.
 */
export interface DrumBarDefinition {
  /**
   * Zero-indexed wheel positions where lugs are installed on this bar.
   * Standard M-209 has 0, 1, or 2 lugs per bar.
   */
  readonly lugs: readonly number[];
}

/**
 * 24-bit TrueColor styling specification for visual table elements.
 */
export interface HagelinCellColor {
  readonly bg?: string;
  readonly fg?: string;
  readonly bold?: boolean;
  readonly dim?: boolean;
  readonly symbol?: string;
}

/**
 * Comprehensive color palette defining TrueColor styles for Hagelin visualizer elements.
 */
export interface HagelinPinDrumPalette {
  readonly engagedLug: HagelinCellColor;
  readonly unengagedLug: HagelinCellColor;
  readonly emptySlot: HagelinCellColor;
  readonly activePin: HagelinCellColor;
  readonly inactivePin: HagelinCellColor;
  readonly actuatedBar: HagelinCellColor;
  readonly inactiveBar: HagelinCellColor;
  readonly header: HagelinCellColor;
}

/**
 * Render metadata for an individual cell at the intersection of a drum bar and a wheel column.
 */
export interface HagelinLugCellInfo {
  readonly wheelIndex: number;
  readonly barIndex: number;
  readonly hasLug: boolean;
  readonly isWheelPinActive: boolean;
  readonly isEngaged: boolean;
  readonly symbol: string;
  readonly color: HagelinCellColor;
}

/**
 * Render metadata for a horizontal drum bar row in the engagement table.
 */
export interface HagelinDrumBarRowInfo {
  readonly barIndex: number;
  readonly isActuated: boolean;
  readonly lugs: readonly number[];
  readonly engagedLugs: readonly number[];
  readonly cells: readonly HagelinLugCellInfo[];
  readonly label: string;
}

/**
 * Diagnostic and visual status of a pin-wheel in the bank.
 */
export interface HagelinWheelStatusInfo {
  readonly wheelIndex: number;
  readonly size: number;
  readonly position: number;
  readonly isPinActive: boolean;
  readonly activePinsCount: number;
  readonly pinTrackSnippet: string;
}

/**
 * Configuration options governing Hagelin pin-drum simulation and visualizer rendering.
 */
export interface HagelinPinDrumOptions {
  readonly wheels?: readonly PinWheelDefinition[];
  readonly bars?: readonly DrumBarDefinition[];
  readonly initialPositions?: readonly number[];
  readonly alphabet?: readonly string[];
  readonly alphabetSize?: number;
  readonly enableAnsi?: boolean;
  readonly maxVisibleBars?: number;
  readonly showPinBank?: boolean;
  readonly showLugTable?: boolean;
  readonly showStepSummary?: boolean;
  readonly showBorders?: boolean;
  readonly customPalette?: Partial<HagelinPinDrumPalette>;
  readonly cipherMode?: "beaufort" | "vigenere";
}

/**
 * Raw numerical output from cipher processing.
 */
export interface HagelinCipherIndicesResult {
  readonly output: readonly number[];
  readonly keystream: readonly number[];
}

/**
 * Textual result from cipher encryption or decryption.
 */
export interface HagelinCipherResult {
  readonly ciphertext: string;
  readonly plaintext?: string;
  readonly normalizedInput: string;
  readonly keystream: readonly number[];
  readonly outputIndices: readonly number[];
}

/**
 * Snapshot of a single stepping interaction between wheels, lugs, and keystream generation.
 */
export interface HagelinStepFrame {
  readonly step: number;
  readonly positions: readonly number[];
  readonly activePins: readonly boolean[];
  readonly actuatedBarsCount: number;
  readonly actuatedBarIndices: readonly number[];
  readonly plainChar?: string;
  readonly plainOrdinal?: number;
  readonly cipherChar?: string;
  readonly cipherOrdinal?: number;
  readonly bars: readonly HagelinDrumBarRowInfo[];
  readonly raw: string;
  readonly plainText: string;
}

/**
 * Rendered visual engagement table container with DevEx inspection methods.
 */
export interface RenderedHagelinTableOutput {
  readonly raw: string;
  readonly plainText: string;
  readonly wheelCount: number;
  readonly barCount: number;
  readonly currentDisplacement: number;
  readonly positions: readonly number[];
  readonly bars: readonly HagelinDrumBarRowInfo[];
  readonly wheels: readonly HagelinWheelStatusInfo[];
  readonly options: HagelinPinDrumOptions;

  toString(): string;
  toJSON(): Record<string, unknown>;
  toDebugTable(): string;
}

/**
 * DevEx inspection report interface for high-level mechanical state and metrics.
 */
export interface HagelinPinDrumInspectionReport {
  readonly wheelCount: number;
  readonly barCount: number;
  readonly alphabetSize: number;
  readonly positions: readonly number[];
  readonly currentDisplacement: number;
  readonly wheels: readonly HagelinWheelStatusInfo[];
  readonly totalLugs: number;
  readonly engagedLugsCount: number;

  toString(): string;
  toJSON(): Record<string, unknown>;
  toDebugTable(): string;
}

/**
 * Unified functional interface for manipulating and inspecting the Hagelin M-209 Pin-Drum engine.
 */
export interface HagelinPinDrumCipher {
  readonly options: HagelinPinDrumOptions;
  readonly wheels: readonly PinWheelDefinition[];
  readonly bars: readonly DrumBarDefinition[];
  readonly wheelCount: number;
  readonly barCount: number;
  readonly alphabetSize: number;
  readonly positions: readonly number[];
  readonly currentDisplacement: number;

  setPositions(positions: readonly number[]): HagelinPinDrumCipher;
  step(count?: number): HagelinPinDrumCipher;
  stepBack(count?: number): HagelinPinDrumCipher;
  encryptIndices(plaintextIndices: readonly number[]): HagelinCipherIndicesResult;
  decryptIndices(ciphertextIndices: readonly number[]): HagelinCipherIndicesResult;
  encryptText(text: string): HagelinCipherResult;
  decryptText(text: string): HagelinCipherResult;
  generateKeystream(length: number): readonly number[];
  render(optionsOverride?: Partial<HagelinPinDrumOptions>): RenderedHagelinTableOutput;
  inspect(): HagelinPinDrumInspectionReport;
  toString(): string;
  toJSON(): Record<string, unknown>;
  toDebugTable(): string;
}
