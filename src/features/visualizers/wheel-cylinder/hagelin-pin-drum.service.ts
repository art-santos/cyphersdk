/**
 * @file hagelin-pin-drum.service.ts
 * @description The Constructive Proof: Deterministic Hagelin M-209 Pin-Wheel Bank
 * & Drum Lug Engagement Table Visualizer over Ring Z/22Z.
 * Preserves Ring Z/22Z Euclidean reduction: ((n % 22) + 22) % 22.
 *
 * Curry-Howard Role: The Constructive Proof
 * Step 35: Mechanical Pin-Lug Interaction in 50-Step Deciphering Lifecycle
 */

import { deepFreeze } from "../../../shared/deep-freeze.ts";
import { safeMod22, safeModM } from "../../../shared/ring-z22z.ts";
import { ANSI_RESET, hexToRgb, visibleWidth } from "../../../shared/terminal-color.service.ts";
import type {
  DrumBarDefinition,
  HagelinCellColor,
  HagelinCipherIndicesResult,
  HagelinCipherResult,
  HagelinDrumBarRowInfo,
  HagelinLugCellInfo,
  HagelinPinDrumCipher,
  HagelinPinDrumInspectionReport,
  HagelinPinDrumOptions,
  HagelinPinDrumPalette,
  HagelinStepFrame,
  HagelinWheelStatusInfo,
  PinWheelDefinition,
  RenderedHagelinTableOutput,
} from "./hagelin-pin-drum.models.ts";
import { HEBREW_ALPHABET_22 } from "./square-radial-wheel.service.ts";

/**
 * Standard coprime wheel sizes (periods) of the canonical Hagelin M-209 machine.
 */
export const CANONICAL_M209_WHEEL_SIZES = [26, 25, 23, 21, 19, 17] as const;

/**
 * Standard number of movable lug bars on the Hagelin M-209 cylindrical drum.
 */
export const CANONICAL_M209_BARS_COUNT = 27 as const;

/**
 * Map of Hebrew sofit (terminal) letters to their medial base consonants.
 */
export const SOFIT_TO_BASE_MAP: Readonly<Record<string, string>> = Object.freeze({
  "ך": "כ",
  "ם": "מ",
  "ן": "נ",
  "ף": "פ",
  "ץ": "צ",
});

/**
 * Canonical 24-bit TrueColor palette for Hagelin Pin-Drum table rendering.
 */
export const CANONICAL_HAGELIN_PALETTE: HagelinPinDrumPalette = deepFreeze({
  engagedLug: { bg: "#064E3B", fg: "#10B981", bold: true, symbol: "⚡" },
  unengagedLug: { bg: "#082F49", fg: "#38BDF8", bold: false, symbol: "L" },
  emptySlot: { bg: "#0F172A", fg: "#334155", bold: false, symbol: "·" },
  activePin: { bg: "#064E3B", fg: "#34D399", bold: true, symbol: "●" },
  inactivePin: { bg: "#0F172A", fg: "#64748B", bold: false, symbol: "○" },
  actuatedBar: { bg: "#451A03", fg: "#F59E0B", bold: true, symbol: "▶" },
  inactiveBar: { bg: "#0F172A", fg: "#475569", bold: false, symbol: " " },
  header: { bg: "#0369A1", fg: "#7DD3FC", bold: true },
});

/**
 * Canonical default pin-wheel bank for the M-209 with coprime periods.
 */
export const DEFAULT_CANONICAL_WHEELS: readonly PinWheelDefinition[] = deepFreeze(
  CANONICAL_M209_WHEEL_SIZES.map((size, idx) => ({
    size,
    activePins: deepFreeze(
      Array.from({ length: size }, (_, i) => ((i * 7 + idx * 3 + 1) % size) % 2 === 0)
    ),
    initialPosition: 0,
  }))
);

/**
 * Canonical 27 drum bars distributing lugs across 6 pin-wheels.
 */
export const DEFAULT_CANONICAL_BARS: readonly DrumBarDefinition[] = deepFreeze([
  { lugs: [0] },
  { lugs: [0] },
  { lugs: [1] },
  { lugs: [1] },
  { lugs: [2] },
  { lugs: [2] },
  { lugs: [3] },
  { lugs: [3] },
  { lugs: [4] },
  { lugs: [4] },
  { lugs: [5] },
  { lugs: [5] },
  { lugs: [0, 1] },
  { lugs: [0, 1] },
  { lugs: [0, 2] },
  { lugs: [1, 2] },
  { lugs: [1, 3] },
  { lugs: [2, 3] },
  { lugs: [2, 4] },
  { lugs: [3, 4] },
  { lugs: [3, 5] },
  { lugs: [4, 5] },
  { lugs: [0, 5] },
  { lugs: [0, 4] },
  { lugs: [1, 5] },
  { lugs: [0, 3] },
  { lugs: [1, 4] },
]);

/**
 * Colorizes a string using 24-bit TrueColor ANSI escape sequences.
 *
 * @param text The plain text content to format.
 * @param color The styling specification containing fg/bg hex codes and flags.
 * @param enableAnsi Whether ANSI escape sequences should be applied.
 * @returns Styled ANSI string or plain text.
 */
function formatAnsi(text: string, color: HagelinCellColor, enableAnsi: boolean): string {
  if (!enableAnsi) return text;
  let out = "";
  if (color.bold) out += "\x1b[1m";
  if (color.dim) out += "\x1b[2m";
  if (color.fg) {
    const { r, g, b } = hexToRgb(color.fg);
    out += `\x1b[38;2;${r};${g};${b}m`;
  }
  if (color.bg) {
    const { r, g, b } = hexToRgb(color.bg);
    out += `\x1b[48;2;${r};${g};${b}m`;
  }
  out += text + ANSI_RESET;
  return out;
}

/**
 * Evaluates whether a pin is active on a wheel at a specific rotational position.
 * Applies Euclidean reduction: ((pos % size) + size) % size.
 *
 * @param wheel Pin wheel configuration definition.
 * @param position Rotational integer position.
 * @returns True if pin is in active state.
 */
export function isPinActiveAt(wheel: PinWheelDefinition, position: number): boolean {
  const norm = safeModM(position, wheel.size);
  return wheel.activePins[norm] === true;
}

/**
 * Calculates the displacement (number of actuated drum bars) for a given mechanical state.
 *
 * Mathematical Formula:
 * $$s_t = \sum_{b=0}^{B-1} \mathbb{I}(\exists w \in \text{lugs}(b) : \text{pin}_{w, p_w} = \text{active})$$
 *
 * @param wheels Pin wheel bank configurations.
 * @param bars Drum bar specifications.
 * @param positions Current rotational positions of each wheel.
 * @returns Total count of actuated bars in [0, bars.length].
 * @complexity $O(B \times L)$ where B is bar count and L is max lugs per bar (typically <= 2).
 *
 * @example
 * ```typescript
 * import { calculateHagelinDisplacement } from "./hagelin-pin-drum.service.ts";
 * const displacement = calculateHagelinDisplacement(wheels, bars, [0, 1, 2, 3, 4, 5]);
 * ```
 */
export function calculateHagelinDisplacement(
  wheels: readonly PinWheelDefinition[],
  bars: readonly DrumBarDefinition[],
  positions: readonly number[]
): number {
  let actuated = 0;
  for (const bar of bars) {
    let barActuated = false;
    for (const wIdx of bar.lugs) {
      if (wIdx >= 0 && wIdx < wheels.length) {
        const wheel = wheels[wIdx]!;
        const pos = safeModM(positions[wIdx] ?? 0, wheel.size);
        if (wheel.activePins[pos] === true) {
          barActuated = true;
          break;
        }
      }
    }
    if (barActuated) actuated++;
  }
  return actuated;
}

/**
 * Builds diagnostic status information for each wheel in the bank.
 */
function buildWheelStatusList(
  wheels: readonly PinWheelDefinition[],
  positions: readonly number[]
): readonly HagelinWheelStatusInfo[] {
  return deepFreeze(
    wheels.map((w, idx) => {
      const pos = safeModM(positions[idx] ?? 0, w.size);
      const isActive = isPinActiveAt(w, pos);
      const activePinsCount = w.activePins.filter((p) => p === true).length;
      const prev = safeModM(pos - 1, w.size);
      const next = safeModM(pos + 1, w.size);
      const snippet = `${w.activePins[prev] ? "●" : "○"} [${isActive ? "●" : "○"}] ${w.activePins[next] ? "●" : "○"}`;
      return {
        wheelIndex: idx,
        size: w.size,
        position: pos,
        isPinActive: isActive,
        activePinsCount,
        pinTrackSnippet: snippet,
      };
    })
  );
}

/**
 * Builds row metadata for all drum bars given current wheel positions.
 */
function buildDrumBarRows(
  bars: readonly DrumBarDefinition[],
  wheels: readonly PinWheelDefinition[],
  positions: readonly number[],
  palette: HagelinPinDrumPalette
): readonly HagelinDrumBarRowInfo[] {
  return deepFreeze(
    bars.map((bar, barIdx) => {
      const engagedLugs: number[] = [];
      const cells: HagelinLugCellInfo[] = [];

      for (let wIdx = 0; wIdx < wheels.length; wIdx++) {
        const wheel = wheels[wIdx]!;
        const hasLug = bar.lugs.includes(wIdx);
        const isPinActive = isPinActiveAt(wheel, positions[wIdx] ?? 0);
        const isEngaged = hasLug && isPinActive;

        if (isEngaged) {
          engagedLugs.push(wIdx);
        }

        let cellColor: HagelinCellColor;
        let symbol: string;

        if (isEngaged) {
          cellColor = palette.engagedLug;
          symbol = palette.engagedLug.symbol ?? "⚡";
        } else if (hasLug) {
          cellColor = palette.unengagedLug;
          symbol = palette.unengagedLug.symbol ?? "L";
        } else {
          cellColor = palette.emptySlot;
          symbol = palette.emptySlot.symbol ?? "·";
        }

        cells.push({
          wheelIndex: wIdx,
          barIndex: barIdx,
          hasLug,
          isWheelPinActive: isPinActive,
          isEngaged,
          symbol,
          color: cellColor,
        });
      }

      const isActuated = engagedLugs.length > 0;
      const label = `B${barIdx.toString().padStart(2, "0")}`;

      return {
        barIndex: barIdx,
        isActuated,
        lugs: bar.lugs,
        engagedLugs,
        cells,
        label,
      };
    })
  );
}

/**
 * Renders the full Hagelin Pin-Wheel Bank & Drum Lug Engagement Table.
 *
 * @param options Configuration options governing palette, wheels, and bars.
 * @returns Rendered engagement table container with DevEx inspection methods.
 * @complexity $O(B \times W)$ where B is bar count and W is wheel count.
 *
 * @example
 * ```typescript
 * import { renderHagelinPinDrum } from "./hagelin-pin-drum.service.ts";
 * const table = renderHagelinPinDrum({ enableAnsi: true });
 * console.log(table.raw);
 * ```
 */
export function renderHagelinPinDrum(
  options: HagelinPinDrumOptions = {}
): RenderedHagelinTableOutput {
  const wheels = options.wheels ?? DEFAULT_CANONICAL_WHEELS;
  const bars = options.bars ?? DEFAULT_CANONICAL_BARS;
  const defaultPos = wheels.map((w) => w.initialPosition ?? 0);
  const rawPos = options.initialPositions ?? defaultPos;
  const positions = wheels.map((w, i) => safeModM(rawPos[i] ?? 0, w.size));
  const enableAnsi = options.enableAnsi ?? true;

  const palette: HagelinPinDrumPalette = {
    ...CANONICAL_HAGELIN_PALETTE,
    ...(options.customPalette ?? {}),
  };

  const wheelStatuses = buildWheelStatusList(wheels, positions);
  const barRows = buildDrumBarRows(bars, wheels, positions, palette);
  const currentDisplacement = barRows.filter((b) => b.isActuated).length;

  const visibleBarsCount = options.maxVisibleBars ?? bars.length;
  const renderedBars = barRows.slice(0, visibleBarsCount);

  // Formatting visual lines
  const rawLines: string[] = [];
  const plainLines: string[] = [];

  const titleText = " Hagelin M-209 Pin-Wheel Bank & Drum Lug Engagement Table ";
  rawLines.push(formatAnsi(titleText, palette.header, enableAnsi));
  plainLines.push(titleText);

  // Wheels Bank Header
  rawLines.push(
    `WHEEL BANK (${wheels.length} Wheels, Coprime Periods [${wheels.map((w) => w.size).join(", ")}]):`
  );
  plainLines.push(
    `WHEEL BANK (${wheels.length} Wheels, Coprime Periods [${wheels.map((w) => w.size).join(", ")}]):`
  );

  for (const ws of wheelStatuses) {
    const pinColor = ws.isPinActive ? palette.activePin : palette.inactivePin;
    const activeChar = ws.isPinActive ? "ACTIVE ●" : "INACTIVE ○";
    const line = `  W${ws.wheelIndex} (Size ${ws.size.toString().padStart(2)}): Pos ${ws.position.toString().padStart(2)} | Pin: ${formatAnsi(activeChar, pinColor, enableAnsi)} | Rim: ${ws.pinTrackSnippet}`;
    const plain = `  W${ws.wheelIndex} (Size ${ws.size.toString().padStart(2)}): Pos ${ws.position.toString().padStart(2)} | Pin: ${activeChar} | Rim: ${ws.pinTrackSnippet}`;
    rawLines.push(line);
    plainLines.push(plain);
  }

  rawLines.push("");
  plainLines.push("");

  // Table header
  const tableHeaderParts = [" BAR ", " ACT "];
  for (let w = 0; w < wheels.length; w++) {
    tableHeaderParts.push(` W${w} `);
  }
  tableHeaderParts.push(" LUGS ");

  const headerStr = tableHeaderParts.join("|");
  const sepStr = tableHeaderParts.map((p) => "-".repeat(p.length)).join("+");

  rawLines.push(headerStr);
  rawLines.push(sepStr);
  plainLines.push(headerStr);
  plainLines.push(sepStr);

  for (const bar of renderedBars) {
    const actColor = bar.isActuated ? palette.actuatedBar : palette.inactiveBar;
    const actIndicator = bar.isActuated ? " ACT " : " --- ";

    const rowParts = [
      ` ${bar.label} `,
      formatAnsi(actIndicator, actColor, enableAnsi),
    ];

    for (const cell of bar.cells) {
      rowParts.push(`  ${formatAnsi(cell.symbol, cell.color, enableAnsi)}  `);
    }

    const lugList = bar.lugs.length > 0 ? `W${bar.lugs.join(",W")}` : "none";
    rowParts.push(` ${lugList} `);

    rawLines.push(rowParts.join("|"));

    // Plain text row
    const plainParts = [
      ` ${bar.label} `,
      actIndicator,
      ...bar.cells.map((c) => `  ${c.symbol}  `),
      ` ${lugList} `,
    ];
    plainLines.push(plainParts.join("|"));
  }

  const tallySummary = `Displacement: ${currentDisplacement}/${bars.length} bars actuated (s_t = ${currentDisplacement})`;
  rawLines.push(tallySummary);
  plainLines.push(tallySummary);

  const raw = rawLines.join("\n");
  const plainText = plainLines.join("\n");

  return deepFreeze({
    raw,
    plainText,
    wheelCount: wheels.length,
    barCount: bars.length,
    currentDisplacement,
    positions,
    bars: barRows,
    wheels: wheelStatuses,
    options,
    toString(): string {
      return enableAnsi ? raw : plainText;
    },
    toJSON(): Record<string, unknown> {
      return {
        type: "RenderedHagelinTableOutput",
        wheelCount: wheels.length,
        barCount: bars.length,
        currentDisplacement,
        positions,
        bars: barRows.map((b) => ({
          barIndex: b.barIndex,
          isActuated: b.isActuated,
          lugs: b.lugs,
          engagedLugs: b.engagedLugs,
        })),
        wheels: wheelStatuses,
      };
    },
    toDebugTable(): string {
      return [
        "BAR | ACT | LUGS",
        "----+-----+-----",
        ...barRows.map(
          (b) =>
            `${b.label.padStart(3)} | ${(b.isActuated ? "ACT" : "---").padStart(3)} | [${b.lugs.join(", ")}]`
        ),
      ].join("\n");
    },
  });
}

/**
 * Inspects the high-level diagnostic state and metrics of the Hagelin pin-drum assembly.
 *
 * @param options Configuration options.
 * @returns Inspection report object with DevEx methods.
 */
export function inspectHagelinPinDrum(
  options: HagelinPinDrumOptions = {}
): HagelinPinDrumInspectionReport {
  const wheels = options.wheels ?? DEFAULT_CANONICAL_WHEELS;
  const bars = options.bars ?? DEFAULT_CANONICAL_BARS;
  const alphabetSize = options.alphabetSize ?? 22;
  const defaultPos = wheels.map((w) => w.initialPosition ?? 0);
  const rawPos = options.initialPositions ?? defaultPos;
  const positions = wheels.map((w, i) => safeModM(rawPos[i] ?? 0, w.size));

  const wheelStatuses = buildWheelStatusList(wheels, positions);
  const displacement = calculateHagelinDisplacement(wheels, bars, positions);
  const totalLugs = bars.reduce((acc, b) => acc + b.lugs.length, 0);

  let engagedLugsCount = 0;
  for (const bar of bars) {
    for (const w of bar.lugs) {
      if (w < wheels.length && isPinActiveAt(wheels[w]!, positions[w]!)) {
        engagedLugsCount++;
      }
    }
  }

  return deepFreeze({
    wheelCount: wheels.length,
    barCount: bars.length,
    alphabetSize,
    positions,
    currentDisplacement: displacement,
    wheels: wheelStatuses,
    totalLugs,
    engagedLugsCount,
    toString(): string {
      return `HagelinPinDrumInspection(wheels=${wheels.length}, bars=${bars.length}, displacement=${displacement})`;
    },
    toJSON(): Record<string, unknown> {
      return {
        wheelCount: wheels.length,
        barCount: bars.length,
        alphabetSize,
        positions,
        currentDisplacement: displacement,
        totalLugs,
        engagedLugsCount,
      };
    },
    toDebugTable(): string {
      return [
        "WHEEL | SIZE | POS | ACTIVE | TRACK",
        "------+------+-----+--------+------",
        ...wheelStatuses.map(
          (w) =>
            `${w.wheelIndex.toString().padStart(5)} | ${w.size.toString().padStart(4)} | ${w.position.toString().padStart(3)} | ${(w.isPinActive ? "YES" : "NO").padStart(6)} | ${w.pinTrackSnippet}`
        ),
      ].join("\n");
    },
  });
}

/**
 * Simulates a sequence of steps through the Hagelin pin-drum mechanism.
 *
 * @param options Base configuration options.
 * @param stepsCount Number of mechanical steps to simulate.
 * @param plaintext Optional plaintext string for letter mapping.
 * @returns Array of step frames detailing mechanical engagement at each step.
 * @complexity $O(N \times B)$ where N is step count and B is bar count.
 *
 * @example
 * ```typescript
 * import { simulateHagelinSteps } from "./hagelin-pin-drum.service.ts";
 * const frames = simulateHagelinSteps({}, 10, "שלום");
 * ```
 */
export function simulateHagelinSteps(
  options: HagelinPinDrumOptions,
  stepsCount: number,
  plaintext?: string
): readonly HagelinStepFrame[] {
  const wheels = options.wheels ?? DEFAULT_CANONICAL_WHEELS;
  const bars = options.bars ?? DEFAULT_CANONICAL_BARS;
  const defaultPos = wheels.map((w) => w.initialPosition ?? 0);
  const rawPos = options.initialPositions ?? defaultPos;
  const basePositions = wheels.map((w, i) => safeModM(rawPos[i] ?? 0, w.size));
  const alphabet = options.alphabet ?? HEBREW_ALPHABET_22;
  const alphabetSize = options.alphabetSize ?? alphabet.length;
  const palette: HagelinPinDrumPalette = {
    ...CANONICAL_HAGELIN_PALETTE,
    ...(options.customPalette ?? {}),
  };
  const enableAnsi = options.enableAnsi ?? false;

  const frames: HagelinStepFrame[] = [];

  let normalizedPlain = "";
  if (plaintext) {
    for (const ch of plaintext) {
      normalizedPlain += SOFIT_TO_BASE_MAP[ch] ?? ch;
    }
  }

  for (let t = 0; t < stepsCount; t++) {
    const stepPositions = basePositions.map((p, i) => safeModM(p + t, wheels[i]!.size));
    const activePins = wheels.map((w, i) => isPinActiveAt(w, stepPositions[i]!));
    const barRows = buildDrumBarRows(bars, wheels, stepPositions, palette);
    const actuatedBarIndices: number[] = [];

    for (let bIdx = 0; bIdx < barRows.length; bIdx++) {
      if (barRows[bIdx]!.isActuated) {
        actuatedBarIndices.push(bIdx);
      }
    }

    const s_t = actuatedBarIndices.length;

    let pChar: string | undefined;
    let pOrd: number | undefined;
    let cChar: string | undefined;
    let cOrd: number | undefined;

    if (plaintext && t < normalizedPlain.length) {
      pChar = normalizedPlain[t];
      pOrd = alphabet.indexOf(pChar!);
      if (pOrd < 0) pOrd = 0;
      cOrd = safeModM(s_t - pOrd, alphabetSize);
      cChar = alphabet[cOrd];
    }

    const frameText = `Step ${t}: Displacement s_${t}=${s_t} | Plain: ${pChar ?? "-"} (${pOrd ?? "-"}) -> Cipher: ${cChar ?? "-"} (${cOrd ?? "-"})`;

    frames.push({
      step: t,
      positions: stepPositions,
      activePins,
      actuatedBarsCount: s_t,
      actuatedBarIndices,
      plainChar: pChar,
      plainOrdinal: pOrd,
      cipherChar: cChar,
      cipherOrdinal: cOrd,
      bars: barRows,
      raw: frameText,
      plainText: frameText,
    });
  }

  return deepFreeze(frames);
}

/**
 * Concrete implementation of the HagelinPinDrumCipher interface.
 */
class HagelinPinDrumCipherImpl implements HagelinPinDrumCipher {
  readonly options: HagelinPinDrumOptions;
  readonly wheels: readonly PinWheelDefinition[];
  readonly bars: readonly DrumBarDefinition[];
  readonly wheelCount: number;
  readonly barCount: number;
  readonly alphabetSize: number;
  readonly positions: readonly number[];
  readonly currentDisplacement: number;

  constructor(options: HagelinPinDrumOptions = {}, currentPositions?: readonly number[]) {
    this.options = options;
    this.wheels = options.wheels ?? DEFAULT_CANONICAL_WHEELS;
    this.bars = options.bars ?? DEFAULT_CANONICAL_BARS;
    this.wheelCount = this.wheels.length;
    this.barCount = this.bars.length;
    this.alphabetSize = options.alphabetSize ?? 22;

    const defaultPos = this.wheels.map((w) => w.initialPosition ?? 0);
    const rawPos = currentPositions ?? options.initialPositions ?? defaultPos;
    this.positions = deepFreeze(
      this.wheels.map((w, i) => safeModM(rawPos[i] ?? 0, w.size))
    );

    this.currentDisplacement = calculateHagelinDisplacement(
      this.wheels,
      this.bars,
      this.positions
    );
  }

  setPositions(positions: readonly number[]): HagelinPinDrumCipher {
    return new HagelinPinDrumCipherImpl(this.options, positions);
  }

  step(count = 1): HagelinPinDrumCipher {
    const nextPos = this.positions.map((p, i) => safeModM(p + count, this.wheels[i]!.size));
    return new HagelinPinDrumCipherImpl(this.options, nextPos);
  }

  stepBack(count = 1): HagelinPinDrumCipher {
    const prevPos = this.positions.map((p, i) => safeModM(p - count, this.wheels[i]!.size));
    return new HagelinPinDrumCipherImpl(this.options, prevPos);
  }

  generateKeystream(length: number): readonly number[] {
    const stream: number[] = new Array(length);
    for (let t = 0; t < length; t++) {
      const stepPos = this.positions.map((p, i) => safeModM(p + t, this.wheels[i]!.size));
      stream[t] = calculateHagelinDisplacement(this.wheels, this.bars, stepPos);
    }
    return deepFreeze(stream);
  }

  encryptIndices(plaintextIndices: readonly number[]): HagelinCipherIndicesResult {
    const L = plaintextIndices.length;
    const keystream = this.generateKeystream(L);
    const out: number[] = new Array(L);
    const isBeaufort = (this.options.cipherMode ?? "beaufort") === "beaufort";

    for (let t = 0; t < L; t++) {
      const s_t = keystream[t]!;
      const p_t = safeModM(plaintextIndices[t]!, this.alphabetSize);
      out[t] = isBeaufort
        ? safeModM(s_t - p_t, this.alphabetSize)
        : safeModM(p_t + s_t, this.alphabetSize);
    }

    return deepFreeze({ output: out, keystream });
  }

  decryptIndices(ciphertextIndices: readonly number[]): HagelinCipherIndicesResult {
    const L = ciphertextIndices.length;
    const keystream = this.generateKeystream(L);
    const out: number[] = new Array(L);
    const isBeaufort = (this.options.cipherMode ?? "beaufort") === "beaufort";

    for (let t = 0; t < L; t++) {
      const s_t = keystream[t]!;
      const c_t = safeModM(ciphertextIndices[t]!, this.alphabetSize);
      out[t] = isBeaufort
        ? safeModM(s_t - c_t, this.alphabetSize)
        : safeModM(c_t - s_t, this.alphabetSize);
    }

    return deepFreeze({ output: out, keystream });
  }

  encryptText(text: string): HagelinCipherResult {
    if (text.length === 0) {
      return deepFreeze({
        ciphertext: "",
        normalizedInput: "",
        keystream: [],
        outputIndices: [],
      });
    }

    let normalized = "";
    for (const ch of text) {
      normalized += SOFIT_TO_BASE_MAP[ch] ?? ch;
    }

    const alphabet = this.options.alphabet ?? HEBREW_ALPHABET_22;
    const indices: number[] = [];
    for (const ch of normalized) {
      const idx = alphabet.indexOf(ch);
      indices.push(idx >= 0 ? idx : 0);
    }

    const res = this.encryptIndices(indices);
    const cipherChars = res.output.map((i) => alphabet[i] ?? "?").join("");

    return deepFreeze({
      ciphertext: cipherChars,
      normalizedInput: normalized,
      keystream: res.keystream,
      outputIndices: res.output,
    });
  }

  decryptText(text: string): HagelinCipherResult {
    if (text.length === 0) {
      return deepFreeze({
        ciphertext: "",
        plaintext: "",
        normalizedInput: "",
        keystream: [],
        outputIndices: [],
      });
    }

    let normalized = "";
    for (const ch of text) {
      normalized += SOFIT_TO_BASE_MAP[ch] ?? ch;
    }

    const alphabet = this.options.alphabet ?? HEBREW_ALPHABET_22;
    const indices: number[] = [];
    for (const ch of normalized) {
      const idx = alphabet.indexOf(ch);
      indices.push(idx >= 0 ? idx : 0);
    }

    const res = this.decryptIndices(indices);
    const plainChars = res.output.map((i) => alphabet[i] ?? "?").join("");

    return deepFreeze({
      ciphertext: text,
      plaintext: plainChars,
      normalizedInput: normalized,
      keystream: res.keystream,
      outputIndices: res.output,
    });
  }

  render(optionsOverride?: Partial<HagelinPinDrumOptions>): RenderedHagelinTableOutput {
    return renderHagelinPinDrum({
      ...this.options,
      initialPositions: this.positions,
      ...(optionsOverride ?? {}),
    });
  }

  inspect(): HagelinPinDrumInspectionReport {
    return inspectHagelinPinDrum({
      ...this.options,
      initialPositions: this.positions,
    });
  }

  toString(): string {
    return `HagelinPinDrumCipher(wheels=${this.wheelCount}, bars=${this.barCount}, displacement=${this.currentDisplacement})`;
  }

  toJSON(): Record<string, unknown> {
    return {
      type: "HagelinPinDrumCipher",
      wheelCount: this.wheelCount,
      barCount: this.barCount,
      alphabetSize: this.alphabetSize,
      positions: this.positions,
      currentDisplacement: this.currentDisplacement,
    };
  }

  toDebugTable(): string {
    return this.render().toDebugTable();
  }
}

/**
 * Creates an immutable Hagelin M-209 Pin-Drum cipher and visualizer engine instance.
 *
 * @param options Initial configuration options.
 * @returns Configured HagelinPinDrumCipher engine.
 *
 * @example
 * ```typescript
 * import { createHagelinPinDrum } from "./hagelin-pin-drum.service.ts";
 * const machine = createHagelinPinDrum();
 * const { ciphertext } = machine.encryptText("שלום");
 * ```
 */
export function createHagelinPinDrum(
  options?: HagelinPinDrumOptions
): HagelinPinDrumCipher {
  return new HagelinPinDrumCipherImpl(options);
}
