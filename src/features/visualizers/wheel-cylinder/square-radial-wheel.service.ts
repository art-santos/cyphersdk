/**
 * @file square-radial-wheel.service.ts
 * @description The Constructive Proof: Deterministic Square Radial Wheel Cipher Renderer
 * (22 sectors around 5x8 perimeter) over Ring Z/22Z.
 * Preserves Ring Z/22Z Euclidean reduction: ((n % 22) + 22) % 22.
 *
 * Curry-Howard Role: The Constructive Proof
 * Step 35: Rotor Machine Dial Geometry in 50-Step Deciphering Lifecycle
 */

import { deepFreeze } from "../../../shared/deep-freeze.ts";
import { safeMod22 } from "../../../shared/ring-z22z.ts";
import { ANSI_RESET, hexToRgb, visibleWidth } from "../../../shared/terminal-color.service.ts";
import type {
  ActiveContactInfo,
  MatrixCoordinate,
  RenderedSquareRadialWheelOutput,
  SectorRenderInfo,
  SquareRadialWheelCellColor,
  SquareRadialWheelCipher,
  SquareRadialWheelInspectionReport,
  SquareRadialWheelOptions,
  SquareRadialWheelPalette,
  WheelCellRenderInfo,
  WheelRole,
} from "./square-radial-wheel.models.ts";

export const WHEEL_ROWS = 5 as const;
export const WHEEL_COLS = 8 as const;
export const WHEEL_TOTAL_CELLS = 40 as const;
export const WHEEL_PERIMETER_CELLS = 22 as const;
export const WHEEL_INTERIOR_ROWS = 3 as const;
export const WHEEL_INTERIOR_COLS = 6 as const;
export const WHEEL_INTERIOR_CELLS = 18 as const;
export const DEFAULT_ACTIVE_CONTACT_SECTOR = 0 as const;
export const CORNER_SECTOR_INDICES: readonly number[] = deepFreeze([0, 7, 11, 18] as const);

export const HEBREW_ALPHABET_22: readonly string[] = deepFreeze([
  "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט", "י",
  "כ", "ל", "מ", "נ", "ס", "ע", "פ", "צ", "ק", "ר",
  "ש", "ת",
] as const);

export const CANONICAL_PERIMETER_COORDINATES: readonly MatrixCoordinate[] = deepFreeze([
  [0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [0, 7],
  [1, 7], [2, 7], [3, 7],
  [4, 7], [4, 6], [4, 5], [4, 4], [4, 3], [4, 2], [4, 1], [4, 0],
  [3, 0], [2, 0], [1, 0],
] as const);

export const CANONICAL_RADIAL_PALETTE: SquareRadialWheelPalette = deepFreeze({
  activeContact: { bg: "#082F49", fg: "#38BDF8", bold: true, symbol: "▶" },
  perimeterSector: { bg: "#0F172A", fg: "#E2E8F0", bold: false },
  cornerSector: { bg: "#1E293B", fg: "#F8FAFC", bold: true },
  interiorHub: { bg: "#030712", fg: "#475569", dim: true, symbol: "·" },
  spindleAxle: { bg: "#090D16", fg: "#64748B", bold: true, symbol: "⚙" },
});

/**
 * Checks if a sector index corresponds to one of the four geometric corners.
 * Formula: `CORNER_SECTOR_INDICES.includes(((sector % 22) + 22) % 22)`.
 * @param sector Sector index in Ring Z/22Z.
 * @returns True if sector is 0, 7, 11, or 18.
 * @complexity $O(1)$
 * @example
 * ```typescript
 * isCornerSector(0); // true
 * ```
 */
export function isCornerSector(sector: number): boolean {
  return CORNER_SECTOR_INDICES.includes(safeMod22(sector));
}

/**
 * Maps a sector index [0, 21] to its 2D Cartesian matrix coordinate [row, col].
 * Euclidean reduction: `norm = ((sector % 22) + 22) % 22`.
 * @param sector Sector index in Ring Z/22Z.
 * @returns Matrix coordinate tuple [row, col].
 * @complexity $O(1)$
 * @example
 * ```typescript
 * getSectorCoordinate(0); // [0, 0]
 * ```
 */
export function getSectorCoordinate(sector: number): MatrixCoordinate {
  const coord = CANONICAL_PERIMETER_COORDINATES[safeMod22(sector)];
  if (!coord) throw new RangeError(`Invalid sector index: ${sector}`);
  return coord;
}

/**
 * Maps a 2D Cartesian matrix coordinate to its clockwise sector index [0, 21].
 * Returns null if the coordinate is inside the 3x6 interior hub.
 * @param row Matrix row [0, 4].
 * @param col Matrix col [0, 7].
 * @returns Sector index [0, 21] or null.
 * @complexity $O(1)$
 * @example
 * ```typescript
 * getCoordinateSector(0, 0); // 0
 * getCoordinateSector(2, 2); // null
 * ```
 */
export function getCoordinateSector(row: number, col: number): number | null {
  if (row === 0 && col >= 0 && col < WHEEL_COLS) return col;
  if (col === WHEEL_COLS - 1 && row >= 1 && row <= 3) return 7 + row;
  if (row === WHEEL_ROWS - 1 && col >= 0 && col < WHEEL_COLS) return 11 + (7 - col);
  if (col === 0 && row >= 1 && row <= 3) return 18 + (4 - row);
  return null;
}

/**
 * Evaluates whether a coordinate belongs to the 22-cell perimeter rim.
 * @param row Matrix row index.
 * @param col Matrix col index.
 * @returns True if on perimeter rim.
 * @complexity $O(1)$
 * @example
 * ```typescript
 * isPerimeterCoordinate(0, 5); // true
 * ```
 */
export function isPerimeterCoordinate(row: number, col: number): boolean {
  return (
    row >= 0 && row < WHEEL_ROWS && col >= 0 && col < WHEEL_COLS &&
    (row === 0 || row === WHEEL_ROWS - 1 || col === 0 || col === WHEEL_COLS - 1)
  );
}

/**
 * Evaluates whether a coordinate belongs to the 18-cell interior hub.
 * @param row Matrix row index.
 * @param col Matrix col index.
 * @returns True if inside 3x6 interior hub.
 * @complexity $O(1)$
 * @example
 * ```typescript
 * isInteriorCore(2, 3); // true
 * ```
 */
export function isInteriorCore(row: number, col: number): boolean {
  return row >= 1 && row <= WHEEL_ROWS - 2 && col >= 1 && col <= WHEEL_COLS - 2;
}

function formatTrueColor(text: string, fgHex?: string, bgHex?: string, bold?: boolean, dim?: boolean): string {
  let seq = (bold ? "\x1b[1m" : "") + (dim ? "\x1b[2m" : "");
  if (bgHex) { const [br, bg, bb] = hexToRgb(bgHex); seq += `\x1b[48;2;${br};${bg};${bb}m`; }
  if (fgHex) { const [fr, fg, fb] = hexToRgb(fgHex); seq += `\x1b[38;2;${fr};${fg};${fb}m`; }
  return seq + text + ANSI_RESET;
}

function resolvePalette(custom?: Partial<SquareRadialWheelPalette>): SquareRadialWheelPalette {
  if (!custom) return CANONICAL_RADIAL_PALETTE;
  return deepFreeze({
    activeContact: { ...CANONICAL_RADIAL_PALETTE.activeContact, ...custom.activeContact },
    perimeterSector: { ...CANONICAL_RADIAL_PALETTE.perimeterSector, ...custom.perimeterSector },
    cornerSector: { ...CANONICAL_RADIAL_PALETTE.cornerSector, ...custom.cornerSector },
    interiorHub: { ...CANONICAL_RADIAL_PALETTE.interiorHub, ...custom.interiorHub },
    spindleAxle: { ...CANONICAL_RADIAL_PALETTE.spindleAxle, ...custom.spindleAxle },
  });
}

function formatTable(headers: readonly string[], rows: readonly (readonly string[])[]): string {
  const widths = headers.map((h, i) => Math.max(h.length, ...rows.map((r) => r[i]?.length ?? 0)));
  const sep = `+${widths.map((w) => "-".repeat(w + 2)).join("+")}+`;
  const head = `| ${headers.map((h, i) => h.padEnd(widths[i]!)).join(" | ")} |`;
  const body = rows.map((r) => `| ${r.map((c, i) => (c ?? "").padEnd(widths[i]!)).join(" | ")} |`);
  return [sep, head, sep, ...body, sep].join("\n");
}

class SquareRadialWheelCipherImpl implements SquareRadialWheelCipher {
  readonly offset: number;
  readonly activeContact: ActiveContactInfo;
  readonly sectors: readonly SectorRenderInfo[];
  readonly options: SquareRadialWheelOptions;

  constructor(options?: SquareRadialWheelOptions) {
    this.options = deepFreeze({ ...(options ?? {}) });
    this.offset = safeMod22(options?.offset ?? 0);
    const contactSector = safeMod22(options?.activeContactSector ?? DEFAULT_ACTIVE_CONTACT_SECTOR);
    const alphabet = options?.alphabet ?? HEBREW_ALPHABET_22;
    const palette = resolvePalette(options?.customPalette);

    const sectorsList: SectorRenderInfo[] = [];
    for (let s = 0; s < WHEEL_PERIMETER_CELLS; s++) {
      const coord = getSectorCoordinate(s);
      const ordinal = safeMod22(s - this.offset);
      const char = alphabet[ordinal] ?? "";
      const isCorner = isCornerSector(s);
      const isActiveContact = s === contactSector;
      const role: WheelRole = isActiveContact ? "active-contact" : isCorner ? "corner" : "perimeter";
      const color = isActiveContact ? palette.activeContact : isCorner ? palette.cornerSector : palette.perimeterSector;
      sectorsList.push(deepFreeze({ sector: s, coordinate: coord, char, ordinal, isCorner, isActiveContact, role, color }));
    }
    this.sectors = deepFreeze(sectorsList);

    const activeInfo = this.sectors[contactSector]!;
    this.activeContact = deepFreeze({
      sector: contactSector,
      coordinate: activeInfo.coordinate,
      char: activeInfo.char,
      ordinal: activeInfo.ordinal,
      color: activeInfo.color,
    });
  }

  step(delta: number): SquareRadialWheelCipher {
    return new SquareRadialWheelCipherImpl({ ...this.options, offset: safeMod22(this.offset + delta) });
  }
  setOffset(newOffset: number): SquareRadialWheelCipher {
    return new SquareRadialWheelCipherImpl({ ...this.options, offset: safeMod22(newOffset) });
  }
  render(): RenderedSquareRadialWheelOutput {
    return renderSquareRadialWheel(this.options);
  }
  toString(): string {
    return `SquareRadialWheel(offset=${this.offset}, contactSector=${this.activeContact.sector}, contactChar='${this.activeContact.char}')`;
  }
  toJSON(): Record<string, unknown> {
    return { offset: this.offset, activeContact: this.activeContact, sectors: this.sectors, dimensions: { rows: WHEEL_ROWS, cols: WHEEL_COLS } };
  }
}

/**
 * Creates an immutable Square Radial Wheel rotor instance.
 * Preserves Euclidean modulo formula: `((n % 22) + 22) % 22`.
 * @param options Configuration options.
 * @returns SquareRadialWheelCipher instance.
 * @complexity $O(1)$ constant time instantiation over 22 sectors.
 * @example
 * ```typescript
 * const wheel = createSquareRadialWheel({ offset: 0 });
 * console.log(wheel.offset); // 0
 * ```
 */
export function createSquareRadialWheel(options?: SquareRadialWheelOptions): SquareRadialWheelCipher {
  return new SquareRadialWheelCipherImpl(options);
}

/**
 * Renders the 5x8 Square Radial Wheel into TrueColor ANSI and plain text formats.
 * Preserves Euclidean modulo formula: `((n % 22) + 22) % 22`.
 * @param options Rendering configuration.
 * @returns RenderedSquareRadialWheelOutput container with inspection methods.
 * @complexity $O(R \times C)$ linear in matrix cell count (40 cells).
 * @example
 * ```typescript
 * const rendered = renderSquareRadialWheel({ offset: 0, enableAnsi: true });
 * console.log(rendered.plainText);
 * ```
 */
export function renderSquareRadialWheel(options?: SquareRadialWheelOptions): RenderedSquareRadialWheelOutput {
  const wheel = createSquareRadialWheel(options);
  const palette = resolvePalette(options?.customPalette);
  const enableAnsi = options?.enableAnsi ?? true;
  const cellWidth = Math.max(3, options?.cellWidth ?? 3);
  const hubLabel = options?.hubLabel;

  const sectorsByCoord = new Map<string, SectorRenderInfo>();
  for (const s of wheel.sectors) sectorsByCoord.set(`${s.coordinate[0]},${s.coordinate[1]}`, s);

  const cells: WheelCellRenderInfo[][] = [];
  const rawLines: string[] = [];
  const plainLines: string[] = [];

  for (let r = 0; r < WHEEL_ROWS; r++) {
    const rowCells: WheelCellRenderInfo[] = [];
    const rawTokens: string[] = [];
    const plainTokens: string[] = [];

    for (let c = 0; c < WHEEL_COLS; c++) {
      const coord: MatrixCoordinate = [r, c];
      const sectorInfo = sectorsByCoord.get(`${r},${c}`);

      let cellInfo: WheelCellRenderInfo;
      if (sectorInfo) {
        cellInfo = deepFreeze({
          coordinate: coord,
          char: sectorInfo.char,
          isPerimeter: true,
          isInterior: false,
          sectorIndex: sectorInfo.sector,
          ordinal: sectorInfo.ordinal,
          role: sectorInfo.role,
          color: sectorInfo.color,
        });
      } else {
        let char = "·";
        if (hubLabel && r === 2) {
          const labelIdx = c - 2;
          if (labelIdx >= 0 && labelIdx < hubLabel.length) char = hubLabel[labelIdx] ?? "·";
        }
        cellInfo = deepFreeze({
          coordinate: coord,
          char,
          isPerimeter: false,
          isInterior: true,
          sectorIndex: null,
          ordinal: null,
          role: "interior-hub" as WheelRole,
          color: palette.interiorHub,
        });
      }
      rowCells.push(cellInfo);

      const ch = cellInfo.char;
      const padLeft = Math.floor((cellWidth - visibleWidth(ch)) / 2);
      const padRight = cellWidth - visibleWidth(ch) - padLeft;
      const paddedPlain = " ".repeat(Math.max(0, padLeft)) + ch + " ".repeat(Math.max(0, padRight));

      plainTokens.push(paddedPlain);
      rawTokens.push(enableAnsi ? formatTrueColor(paddedPlain, cellInfo.color.fg, cellInfo.color.bg, cellInfo.color.bold, cellInfo.color.dim) : paddedPlain);
    }
    cells.push(rowCells);
    rawLines.push(rawTokens.join(" "));
    plainLines.push(plainTokens.join(" "));
  }

  const raw = rawLines.join("\n");
  const plainText = plainLines.join("\n");

  const output: RenderedSquareRadialWheelOutput = {
    raw,
    plainText,
    cells: deepFreeze(cells),
    sectors: wheel.sectors,
    activeContact: wheel.activeContact,
    offset: wheel.offset,
    dimensions: { rows: WHEEL_ROWS, cols: WHEEL_COLS },
    options: wheel.options,

    toString(): string {
      return `SquareRadialWheel[offset=${this.offset}, contact=${this.activeContact.char}]:\n${this.raw}`;
    },
    toJSON(): Record<string, unknown> {
      return { raw: this.raw, plainText: this.plainText, offset: this.offset, activeContact: this.activeContact, dimensions: this.dimensions, sectors: this.sectors };
    },
    toDebugTable(): string {
      const headers = ["SECTOR", "COORD", "GLYPH", "ORDINAL", "ROLE", "COLOR"];
      const rows = this.sectors.map((s) => [String(s.sector), `[${s.coordinate[0]},${s.coordinate[1]}]`, s.char, String(s.ordinal), s.role, `${s.color.bg}/${s.color.fg}`]);
      return formatTable(headers, rows);
    },
  };

  return deepFreeze(output);
}

/**
 * Produces a comprehensive DevEx inspection report of the square radial wheel.
 * Preserves Euclidean modulo formula: `((n % 22) + 22) % 22`.
 * @param options Radial wheel options.
 * @returns SquareRadialWheelInspectionReport report.
 * @complexity $O(1)$
 * @example
 * ```typescript
 * const report = inspectSquareRadialWheel({ offset: 3 });
 * console.log(report.toDebugTable());
 * ```
 */
export function inspectSquareRadialWheel(options?: SquareRadialWheelOptions): SquareRadialWheelInspectionReport {
  const wheel = createSquareRadialWheel(options);

  const report: SquareRadialWheelInspectionReport = {
    offset: wheel.offset,
    activeSector: wheel.activeContact.sector,
    activeGlyph: wheel.activeContact.char,
    activeOrdinal: wheel.activeContact.ordinal,
    perimeterCells: WHEEL_PERIMETER_CELLS,
    interiorCells: WHEEL_INTERIOR_CELLS,
    totalCells: WHEEL_TOTAL_CELLS,
    dimensions: { rows: WHEEL_ROWS, cols: WHEEL_COLS },

    toString(): string {
      return `SquareRadialWheelInspection[offset=${this.offset}, active='${this.activeGlyph}', total=${this.totalCells}]`;
    },
    toJSON(): Record<string, unknown> {
      return { offset: this.offset, activeSector: this.activeSector, activeGlyph: this.activeGlyph, activeOrdinal: this.activeOrdinal, perimeterCells: this.perimeterCells, interiorCells: this.interiorCells, totalCells: this.totalCells, dimensions: this.dimensions };
    },
    toDebugTable(): string {
      return formatTable(["PROPERTY", "VALUE"], [
        ["OFFSET", String(this.offset)], ["ACTIVE SECTOR", String(this.activeSector)], ["ACTIVE GLYPH", this.activeGlyph],
        ["ACTIVE ORDINAL", String(this.activeOrdinal)], ["PERIMETER CELLS", String(this.perimeterCells)],
        ["INTERIOR CELLS", String(this.interiorCells)], ["TOTAL CELLS", String(this.totalCells)],
      ]);
    },
  };

  return deepFreeze(report);
}
