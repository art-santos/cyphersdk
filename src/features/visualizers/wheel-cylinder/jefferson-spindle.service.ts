/**
 * @file jefferson-spindle.service.ts
 * @description The Constructive Proof: Deterministic Jefferson Spindle Multi-Disk
 * Cylinder Visualizer with Cyan/Magenta Bands over Ring Z/22Z.
 * Preserves Ring Z/22Z Euclidean reduction: ((n % 22) + 22) % 22.
 *
 * Curry-Howard Role: The Constructive Proof
 * Step 35: M-94 Spindle Axle Optics in 50-Step Deciphering Lifecycle
 */

import { deepFreeze } from "../../../shared/deep-freeze.ts";
import { safeMod22, safeModM } from "../../../shared/ring-z22z.ts";
import { ANSI_RESET, hexToRgb, visibleWidth } from "../../../shared/terminal-color.service.ts";
import type {
  JeffersonBandRole,
  JeffersonDiskCellColor,
  JeffersonSpindleCellInfo,
  JeffersonSpindleCipher,
  JeffersonSpindleInspectionReport,
  JeffersonSpindleOptions,
  JeffersonSpindlePalette,
  JeffersonSpindleRowInfo,
  RenderedJeffersonSpindleOutput,
} from "./jefferson-spindle.models.ts";
import { HEBREW_ALPHABET_22 } from "./square-radial-wheel.service.ts";

/**
 * Default number of physical disks mounted on the spindle axle.
 */
export const DEFAULT_SPINDLE_LENGTH = 10 as const;

/**
 * Default rotational cipher offset along cylinder rim in Ring Z/22Z.
 */
export const DEFAULT_CIPHER_OFFSET = 3 as const;

/**
 * Default reference guide row where plaintext aligns along the cylinder.
 */
export const DEFAULT_GUIDE_ROW = 0 as const;

/**
 * Default number of circumferential rows rendered in the terminal projection window.
 */
export const DEFAULT_VISIBLE_ROWS = 7 as const;

/**
 * Map of Hebrew sofit (terminal) forms to their base medial consonants.
 */
export const SOFIT_TO_BASE_MAP: Readonly<Record<string, string>> = Object.freeze({
  "ך": "כ",
  "ם": "מ",
  "ן": "נ",
  "ף": "פ",
  "ץ": "צ",
});

/**
 * 10 Canonical 22-letter rim permutations for the Jefferson/M-94 Spindle Cylinder in Ring Z/22Z.
 */
export const CANONICAL_SPINDLE_DISKS_22: readonly (readonly string[])[] = deepFreeze([
  // Disk 0: Standard Alphabet
  HEBREW_ALPHABET_22,
  // Disk 1: Reverse Alphabet
  [...HEBREW_ALPHABET_22].reverse(),
  // Disk 2: Odd-Even Interleave
  [
    "א", "ג", "ה", "ז", "ט", "כ", "מ", "ס", "פ", "ק", "ש",
    "ב", "ד", "ו", "ח", "י", "ל", "נ", "ע", "צ", "ר", "ת",
  ],
  // Disk 3: Atbash Permutation
  [
    "ת", "ש", "ר", "ק", "צ", "פ", "ע", "ס", "נ", "מ", "ל",
    "כ", "י", "ט", "ח", "ז", "ו", "ה", "ד", "ג", "ב", "א",
  ],
  // Disk 4: Albam Permutation
  [
    "ל", "מ", "נ", "ס", "ע", "פ", "צ", "ק", "ר", "ש", "ת",
    "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט", "י", "כ",
  ],
  // Disk 5: Stride 3 coprime permutation (gcd(3, 22) = 1)
  Array.from({ length: 22 }, (_, i) => HEBREW_ALPHABET_22[(i * 3) % 22]!),
  // Disk 6: Stride 5 coprime permutation (gcd(5, 22) = 1)
  Array.from({ length: 22 }, (_, i) => HEBREW_ALPHABET_22[(i * 5) % 22]!),
  // Disk 7: Stride 7 coprime permutation (gcd(7, 22) = 1)
  Array.from({ length: 22 }, (_, i) => HEBREW_ALPHABET_22[(i * 7) % 22]!),
  // Disk 8: Stride 9 coprime permutation (gcd(9, 22) = 1)
  Array.from({ length: 22 }, (_, i) => HEBREW_ALPHABET_22[(i * 9) % 22]!),
  // Disk 9: Stride 13 coprime permutation (gcd(13, 22) = 1)
  Array.from({ length: 22 }, (_, i) => HEBREW_ALPHABET_22[(i * 13) % 22]!),
] as const);

/**
 * Canonical 24-bit TrueColor palette for Jefferson Spindle cylinder rendering.
 * Features Vivid Electric Cyan for Plain Guide Line and Vivid Magenta for Cipher Offset.
 */
export const CANONICAL_JEFFERSON_PALETTE: JeffersonSpindlePalette = deepFreeze({
  guidePlain: { bg: "#082F49", fg: "#38BDF8", bold: true, symbol: "▶" },
  cipherOffset: { bg: "#4A044E", fg: "#F472B6", bold: true, symbol: "★" },
  ambientRow: { bg: "#0F172A", fg: "#94A3B8", bold: false },
  spindleAxle: { bg: "#090D16", fg: "#64748B", bold: true, symbol: "═" },
  collarBearing: { bg: "#1E293B", fg: "#F8FAFC", bold: true, symbol: "◉" },
});

/**
 * Formats text with 24-bit TrueColor ANSI escape sequences.
 */
function formatTrueColor(
  text: string,
  fgHex?: string,
  bgHex?: string,
  bold?: boolean,
  dim?: boolean
): string {
  let seq = (bold ? "\x1b[1m" : "") + (dim ? "\x1b[2m" : "");
  if (bgHex) {
    const [br, bg, bb] = hexToRgb(bgHex);
    seq += `\x1b[48;2;${br};${bg};${bb}m`;
  }
  if (fgHex) {
    const [fr, fg, fb] = hexToRgb(fgHex);
    seq += `\x1b[38;2;${fr};${fg};${fb}m`;
  }
  return seq + text + ANSI_RESET;
}

/**
 * Resolves user palette overrides against canonical defaults.
 */
function resolvePalette(
  custom?: Partial<JeffersonSpindlePalette>
): JeffersonSpindlePalette {
  if (!custom) return CANONICAL_JEFFERSON_PALETTE;
  return deepFreeze({
    guidePlain: {
      ...CANONICAL_JEFFERSON_PALETTE.guidePlain,
      ...custom.guidePlain,
    },
    cipherOffset: {
      ...CANONICAL_JEFFERSON_PALETTE.cipherOffset,
      ...custom.cipherOffset,
    },
    ambientRow: {
      ...CANONICAL_JEFFERSON_PALETTE.ambientRow,
      ...custom.ambientRow,
    },
    spindleAxle: {
      ...CANONICAL_JEFFERSON_PALETTE.spindleAxle,
      ...custom.spindleAxle,
    },
    collarBearing: {
      ...CANONICAL_JEFFERSON_PALETTE.collarBearing,
      ...custom.collarBearing,
    },
  });
}

/**
 * Formats a clean ASCII table.
 */
function formatTable(
  headers: readonly string[],
  rows: readonly (readonly string[])[]
): string {
  const widths = headers.map((h, i) =>
    Math.max(h.length, ...rows.map((r) => r[i]?.length ?? 0))
  );
  const sep = `+${widths.map((w) => "-".repeat(w + 2)).join("+")}+`;
  const head = `| ${headers.map((h, i) => h.padEnd(widths[i]!)).join(" | ")} |`;
  const body = rows.map(
    (r) => `| ${r.map((c, i) => (c ?? "").padEnd(widths[i]!)).join(" | ")} |`
  );
  return [sep, head, sep, ...body, sep].join("\n");
}

/**
 * Retrieves character on a disk's rim at a specific rotation and row offset.
 * Euclidean reduction: `((rotation + offset) % m + m) % m`.
 *
 * @param disk Array of characters representing disk rim permutation.
 * @param rotation Angular rotation index in [0, m-1].
 * @param offset Row offset in Ring Z/mZ.
 * @returns Character present at the offset on the rotated disk rim.
 * @complexity $O(1)$ constant time lookup.
 * @example
 * ```typescript
 * const ch = getDiskRimCharacter(["א", "ב", "ג"], 1, 1);
 * console.log(ch); // "ג"
 * ```
 */
export function getDiskRimCharacter(
  disk: readonly string[],
  rotation: number,
  offset: number
): string {
  const m = disk.length;
  if (m === 0) return "";
  const idx = safeModM(rotation + offset, m);
  return disk[idx] ?? "";
}

/**
 * Calculates minimal non-negative rotation angles in [0, m-1] for each disk to align target characters along guide row.
 * Euclidean formula: `rotation = ((charIndex - guideRow) % m + m) % m`.
 *
 * @param disks Collection of disk permutations mounted on spindle slots.
 * @param plaintext Target plaintext string to align across disks.
 * @param guideRow Target reference row where plaintext should align (defaults to 0).
 * @returns Array of integer rotation steps for each spindle slot.
 * @complexity $O(N \times m)$ where $N$ is text length and $m$ is alphabet size.
 * @example
 * ```typescript
 * const rotations = alignDisksToPlaintext(CANONICAL_SPINDLE_DISKS_22.slice(0, 3), "אבג", 0);
 * console.log(rotations); // [0, 0, 0]
 * ```
 */
export function alignDisksToPlaintext(
  disks: readonly (readonly string[])[],
  plaintext: string,
  guideRow: number = DEFAULT_GUIDE_ROW
): readonly number[] {
  const rotations: number[] = [];
  const chars = Array.from(plaintext);
  for (let i = 0; i < chars.length; i++) {
    const disk = disks[i % disks.length]!;
    const m = disk.length;
    const targetChar = chars[i]!;
    const baseChar = SOFIT_TO_BASE_MAP[targetChar] ?? targetChar;
    let charIndex = disk.indexOf(baseChar);
    if (charIndex === -1) {
      charIndex = disk.indexOf(targetChar);
    }
    if (charIndex === -1) {
      rotations.push(0);
    } else {
      rotations.push(safeModM(charIndex - guideRow, m));
    }
  }
  return deepFreeze(rotations);
}

/**
 * Internal implementation class for JeffersonSpindleCipher.
 */
class JeffersonSpindleCipherImpl implements JeffersonSpindleCipher {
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
  private readonly disks: readonly (readonly string[])[];

  constructor(options?: JeffersonSpindleOptions) {
    this.options = deepFreeze({ ...(options ?? {}) });
    const allDisks = options?.disks ?? CANONICAL_SPINDLE_DISKS_22;
    this.disks = allDisks;
    const alphabet = options?.alphabet ?? HEBREW_ALPHABET_22;
    this.alphabetSize = alphabet.length > 0 ? alphabet.length : 22;

    this.guideRow =
      options?.guideRow !== undefined
        ? safeModM(options.guideRow, this.alphabetSize)
        : DEFAULT_GUIDE_ROW;

    this.offset =
      options?.offset !== undefined
        ? safeModM(options.offset, this.alphabetSize)
        : DEFAULT_CIPHER_OFFSET;

    this.cipherRow = safeModM(this.guideRow + this.offset, this.alphabetSize);

    // Resolve disk order and length
    if (options?.diskOrder && options.diskOrder.length > 0) {
      this.diskOrder = deepFreeze([...options.diskOrder]);
      this.spindleLength = this.diskOrder.length;
    } else if (options?.plaintext && options.plaintext.length > 0) {
      this.spindleLength = Array.from(options.plaintext).length;
      this.diskOrder = deepFreeze(
        Array.from({ length: this.spindleLength }, (_, i) => i % allDisks.length)
      );
    } else if (options?.rotations && options.rotations.length > 0) {
      this.spindleLength = options.rotations.length;
      this.diskOrder = deepFreeze(
        Array.from({ length: this.spindleLength }, (_, i) => i % allDisks.length)
      );
    } else {
      this.spindleLength = DEFAULT_SPINDLE_LENGTH;
      this.diskOrder = deepFreeze(
        Array.from({ length: this.spindleLength }, (_, i) => i % allDisks.length)
      );
    }

    // Resolve rotations
    if (options?.plaintext && options.plaintext.length > 0 && !options.rotations) {
      const mounted = this.diskOrder.map(
        (idx) => allDisks[idx % allDisks.length]!
      );
      this.rotations = alignDisksToPlaintext(
        mounted,
        options.plaintext,
        this.guideRow
      );
    } else if (options?.rotations) {
      this.rotations = deepFreeze(
        Array.from({ length: this.spindleLength }, (_, i) =>
          safeModM(options.rotations?.[i] ?? 0, this.alphabetSize)
        )
      );
    } else {
      this.rotations = deepFreeze(new Array(this.spindleLength).fill(0));
    }

    // Compute strings across guide row and cipher row
    const plainChars: string[] = [];
    const cipherChars: string[] = [];
    for (let pos = 0; pos < this.spindleLength; pos++) {
      const diskIdx = this.diskOrder[pos]!;
      const disk = allDisks[diskIdx % allDisks.length]!;
      const rot = this.rotations[pos]!;
      plainChars.push(getDiskRimCharacter(disk, rot, this.guideRow));
      cipherChars.push(getDiskRimCharacter(disk, rot, this.cipherRow));
    }
    this.plainString =
      options?.plaintext && options.plaintext.length > 0
        ? options.plaintext
        : plainChars.join("");
    this.cipherString = cipherChars.join("");
  }

  setPlaintext(text: string): JeffersonSpindleCipher {
    const chars = Array.from(text);
    const newSpindleLength = chars.length;
    const newDiskOrder = Array.from(
      { length: newSpindleLength },
      (_, i) => this.diskOrder[i % this.diskOrder.length]!
    );
    const mounted = newDiskOrder.map(
      (idx) => this.disks[idx % this.disks.length]!
    );
    const newRotations = alignDisksToPlaintext(mounted, text, this.guideRow);
    return new JeffersonSpindleCipherImpl({
      ...this.options,
      plaintext: text,
      diskOrder: newDiskOrder,
      rotations: newRotations,
    });
  }

  setRotations(rotations: readonly number[]): JeffersonSpindleCipher {
    return new JeffersonSpindleCipherImpl({
      ...this.options,
      plaintext: undefined,
      rotations: rotations.map((r) => safeModM(r, this.alphabetSize)),
    });
  }

  rotateDisk(spindleIndex: number, delta: number): JeffersonSpindleCipher {
    const newRotations = [...this.rotations];
    const current = newRotations[spindleIndex] ?? 0;
    newRotations[spindleIndex] = safeModM(current + delta, this.alphabetSize);
    return new JeffersonSpindleCipherImpl({
      ...this.options,
      plaintext: undefined,
      rotations: newRotations,
    });
  }

  setOffset(offset: number): JeffersonSpindleCipher {
    return new JeffersonSpindleCipherImpl({
      ...this.options,
      offset: safeModM(offset, this.alphabetSize),
    });
  }

  stepOffset(delta: number): JeffersonSpindleCipher {
    return new JeffersonSpindleCipherImpl({
      ...this.options,
      offset: safeModM(this.offset + delta, this.alphabetSize),
    });
  }

  setDiskOrder(order: readonly number[]): JeffersonSpindleCipher {
    return new JeffersonSpindleCipherImpl({
      ...this.options,
      diskOrder: order,
    });
  }

  render(): RenderedJeffersonSpindleOutput {
    return renderJeffersonSpindle(this.options);
  }

  inspect(): JeffersonSpindleInspectionReport {
    return inspectJeffersonSpindle(this.options);
  }

  toString(): string {
    return `JeffersonSpindle(length=${this.spindleLength}, offset=${this.offset}, plain="${this.plainString}", cipher="${this.cipherString}")`;
  }

  toJSON(): Record<string, unknown> {
    return {
      spindleLength: this.spindleLength,
      alphabetSize: this.alphabetSize,
      offset: this.offset,
      guideRow: this.guideRow,
      cipherRow: this.cipherRow,
      plainString: this.plainString,
      cipherString: this.cipherString,
      diskOrder: this.diskOrder,
      rotations: this.rotations,
    };
  }
}

/**
 * Creates an immutable Jefferson Spindle cipher engine.
 * Preserves Euclidean modulo formula: `((n % m) + m) % m`.
 *
 * @param options Configuration options for Jefferson Spindle cylinder.
 * @returns JeffersonSpindleCipher engine instance.
 * @complexity $O(M)$ linear in spindle disk count.
 * @example
 * ```typescript
 * const spindle = createJeffersonSpindle({ offset: 3, plaintext: "שלום" });
 * console.log(spindle.plainString); // "שלום"
 * ```
 */
export function createJeffersonSpindle(
  options?: JeffersonSpindleOptions
): JeffersonSpindleCipher {
  return new JeffersonSpindleCipherImpl(options);
}

/**
 * Renders the multi-disk Jefferson spindle cylinder into TrueColor ANSI and plain text formats.
 * Preserves Ring Z/22Z Euclidean reduction: `((n % 22) + 22) % 22`.
 *
 * @param options Rendering configuration.
 * @returns RenderedJeffersonSpindleOutput container with inspection methods.
 * @complexity $O(M \times V)$ where $M$ is spindle length and $V$ is visible rows count.
 * @example
 * ```typescript
 * const rendered = renderJeffersonSpindle({ plaintext: "שלום", offset: 3 });
 * console.log(rendered.plainText);
 * ```
 */
export function renderJeffersonSpindle(
  options?: JeffersonSpindleOptions
): RenderedJeffersonSpindleOutput {
  const spindle = createJeffersonSpindle(options);
  const palette = resolvePalette(options?.customPalette);
  const enableAnsi = options?.enableAnsi ?? true;
  const cellWidth = Math.max(3, options?.cellWidth ?? 4);
  const showAxle = options?.showAxle ?? true;
  const showDiskIndices = options?.showDiskIndices ?? true;

  const alphabetSize = spindle.alphabetSize;
  const visibleRowsCount = options?.visibleRows ?? DEFAULT_VISIBLE_ROWS;

  // Determine row indices to display
  const rowIndices: number[] = [];
  if (visibleRowsCount >= alphabetSize) {
    for (let r = 0; r < alphabetSize; r++) rowIndices.push(r);
  } else {
    // Generate contiguous rows starting around guideRow
    const startRow = spindle.guideRow;
    for (let i = 0; i < visibleRowsCount; i++) {
      rowIndices.push(safeModM(startRow + i, alphabetSize));
    }
    // Guarantee cipherRow is present
    if (!rowIndices.includes(spindle.cipherRow)) {
      rowIndices[rowIndices.length - 1] = spindle.cipherRow;
    }
  }

  // Build row render records
  const allDisks = options?.disks ?? CANONICAL_SPINDLE_DISKS_22;
  const rows: JeffersonSpindleRowInfo[] = [];

  for (const r of rowIndices) {
    const isGuideRow = r === spindle.guideRow;
    const isCipherRow = r === spindle.cipherRow;
    const rowOffset = safeModM(r - spindle.guideRow, alphabetSize);

    let bandRole: JeffersonBandRole;
    let cellColor: JeffersonDiskCellColor;
    let label: string;

    if (isGuideRow) {
      bandRole = "plain-cyan";
      cellColor = palette.guidePlain;
      label = "▶ PLAIN (Cyan)   ";
    } else if (isCipherRow) {
      bandRole = "cipher-magenta";
      cellColor = palette.cipherOffset;
      label = `★ CIPHER (+${rowOffset} Mag)`;
    } else {
      bandRole = "ambient-slate";
      cellColor = palette.ambientRow;
      label = `  Row +${rowOffset} (Slate) `;
    }

    const chars: string[] = [];
    const cells: JeffersonSpindleCellInfo[] = [];

    for (let pos = 0; pos < spindle.spindleLength; pos++) {
      const diskIdx = spindle.diskOrder[pos]!;
      const disk = allDisks[diskIdx % allDisks.length]!;
      const rot = spindle.rotations[pos]!;
      let char = getDiskRimCharacter(disk, rot, r);
      if (isGuideRow && options?.plaintext) {
        const plainCharsArray = Array.from(options.plaintext);
        if (pos < plainCharsArray.length && plainCharsArray[pos]) {
          char = plainCharsArray[pos]!;
        }
      }
      chars.push(char);

      cells.push(
        deepFreeze({
          spindlePosition: pos,
          diskIndex: diskIdx,
          rowIndex: r,
          char,
          ordinal: safeModM(rot + r, alphabetSize),
          isGuideRow,
          isCipherRow,
          bandRole,
          color: cellColor,
        })
      );
    }

    rows.push(
      deepFreeze({
        rowIndex: r,
        rowOffset,
        isGuideRow,
        isCipherRow,
        bandRole,
        label,
        chars: deepFreeze(chars),
        cells: deepFreeze(cells),
      })
    );
  }

  // Format terminal lines
  const rawLines: string[] = [];
  const plainLines: string[] = [];

  const padCell = (content: string): string => {
    const w = visibleWidth(content);
    const padL = Math.floor((cellWidth - w) / 2);
    const padR = cellWidth - w - padL;
    return " ".repeat(Math.max(0, padL)) + content + " ".repeat(Math.max(0, padR));
  };

  const axleColWidth = (cellWidth + 3) * spindle.spindleLength + 22;

  // Header axle
  if (showAxle) {
    const axleLinePlain = `[AXLE-L] ${"═".repeat(Math.max(10, axleColWidth - 18))} [AXLE-R]`;
    plainLines.push(axleLinePlain);
    rawLines.push(
      enableAnsi
        ? formatTrueColor(
            axleLinePlain,
            palette.spindleAxle.fg,
            palette.spindleAxle.bg,
            palette.spindleAxle.bold
          )
        : axleLinePlain
    );
  }

  // Disk indices header
  if (showDiskIndices) {
    const labelPad = " ".repeat(20);
    const diskHeaderPlain =
      labelPad +
      "│" +
      spindle.diskOrder
        .map((idx) => ` D#${String(idx).padStart(2, "0")} `)
        .join("│") +
      "│";
    plainLines.push(diskHeaderPlain);
    rawLines.push(
      enableAnsi
        ? formatTrueColor(
            diskHeaderPlain,
            palette.collarBearing.fg,
            palette.collarBearing.bg,
            true
          )
        : diskHeaderPlain
    );

    const borderSep =
      "-".repeat(20) +
      "+" +
      spindle.diskOrder.map(() => "-".repeat(cellWidth + 2)).join("+") +
      "+";
    plainLines.push(borderSep);
    rawLines.push(
      enableAnsi
        ? formatTrueColor(borderSep, palette.ambientRow.fg, undefined, false, true)
        : borderSep
    );
  }

  // Rows rendering
  for (const row of rows) {
    const labelPlain = row.label.padEnd(20);

    const formattedPlainCells = row.chars
      .map((ch) => ` ${padCell(ch)} `)
      .join("│");
    const fullRowPlain = `${labelPlain}│${formattedPlainCells}│`;
    plainLines.push(fullRowPlain);

    if (enableAnsi) {
      const color =
        row.bandRole === "plain-cyan"
          ? palette.guidePlain
          : row.bandRole === "cipher-magenta"
          ? palette.cipherOffset
          : palette.ambientRow;

      const labelRaw = formatTrueColor(
        labelPlain,
        color.fg,
        color.bg,
        color.bold,
        color.dim
      );

      const cellsRaw = row.chars
        .map((ch) =>
          formatTrueColor(
            ` ${padCell(ch)} `,
            color.fg,
            color.bg,
            color.bold,
            color.dim
          )
        )
        .join(
          formatTrueColor("│", palette.ambientRow.fg, undefined, false, true)
        );

      const borderPipe = formatTrueColor(
        "│",
        palette.ambientRow.fg,
        undefined,
        false,
        true
      );
      rawLines.push(`${labelRaw}${borderPipe}${cellsRaw}${borderPipe}`);
    } else {
      rawLines.push(fullRowPlain);
    }
  }

  // Footer axle
  if (showAxle) {
    const axleLinePlain = `[AXLE-CORE] ${"═".repeat(Math.max(10, axleColWidth - 24))} [AXLE-CORE]`;
    plainLines.push(axleLinePlain);
    rawLines.push(
      enableAnsi
        ? formatTrueColor(
            axleLinePlain,
            palette.spindleAxle.fg,
            palette.spindleAxle.bg,
            palette.spindleAxle.bold
          )
        : axleLinePlain
    );
  }

  const plainText = plainLines.join("\n");
  const raw = enableAnsi ? rawLines.join("\n") : plainText;

  const output: RenderedJeffersonSpindleOutput = {
    raw,
    plainText,
    spindleLength: spindle.spindleLength,
    alphabetSize: spindle.alphabetSize,
    offset: spindle.offset,
    guideRow: spindle.guideRow,
    cipherRow: spindle.cipherRow,
    plainString: spindle.plainString,
    cipherString: spindle.cipherString,
    rows: deepFreeze(rows),
    diskOrder: spindle.diskOrder,
    options: spindle.options,

    toString(): string {
      return `JeffersonSpindle[length=${this.spindleLength}, offset=${this.offset}]:\n` +
        `  PLAIN (Cyan):   "${this.plainString}"\n` +
        `  CIPHER (Mag):   "${this.cipherString}"\n` +
        this.raw;
    },

    toJSON(): Record<string, unknown> {
      return {
        spindleLength: this.spindleLength,
        alphabetSize: this.alphabetSize,
        offset: this.offset,
        guideRow: this.guideRow,
        cipherRow: this.cipherRow,
        plainString: this.plainString,
        cipherString: this.cipherString,
        diskOrder: this.diskOrder,
        rows: this.rows.map((r) => ({
          rowIndex: r.rowIndex,
          rowOffset: r.rowOffset,
          bandRole: r.bandRole,
          chars: r.chars,
          isGuideRow: r.isGuideRow,
          isCipherRow: r.isCipherRow,
        })),
      };
    },

    toDebugTable(): string {
      const headers = ["ROW", "OFFSET", "ROLE", "CHARS", "BAND"];
      const tableRows = this.rows.map((r) => [
        String(r.rowIndex),
        `+${r.rowOffset}`,
        r.bandRole,
        r.chars.join(" "),
        r.isGuideRow ? "CYAN" : r.isCipherRow ? "MAGENTA" : "SLATE",
      ]);
      return formatTable(headers, tableRows);
    },
  };

  return deepFreeze(output);
}

/**
 * Produces a comprehensive DevEx inspection report of the Jefferson Spindle Cylinder.
 * Preserves Euclidean modulo formula: `((n % m) + m) % m`.
 *
 * @param options Spindle options.
 * @returns JeffersonSpindleInspectionReport report container.
 * @complexity $O(M)$ linear in spindle length.
 * @example
 * ```typescript
 * const report = inspectJeffersonSpindle({ offset: 3, plaintext: "ירושלם" });
 * console.log(report.toDebugTable());
 * ```
 */
export function inspectJeffersonSpindle(
  options?: JeffersonSpindleOptions
): JeffersonSpindleInspectionReport {
  const spindle = createJeffersonSpindle(options);
  const rendered = renderJeffersonSpindle(options);

  const report: JeffersonSpindleInspectionReport = {
    spindleLength: spindle.spindleLength,
    alphabetSize: spindle.alphabetSize,
    offset: spindle.offset,
    guideRow: spindle.guideRow,
    cipherRow: spindle.cipherRow,
    plainString: spindle.plainString,
    cipherString: spindle.cipherString,
    diskOrder: spindle.diskOrder,
    rotations: spindle.rotations,
    visibleRowsCount: rendered.rows.length,

    toString(): string {
      return `JeffersonSpindleInspection[length=${this.spindleLength}, offset=${this.offset}, plain="${this.plainString}", cipher="${this.cipherString}"]`;
    },

    toJSON(): Record<string, unknown> {
      return {
        spindleLength: this.spindleLength,
        alphabetSize: this.alphabetSize,
        offset: this.offset,
        guideRow: this.guideRow,
        cipherRow: this.cipherRow,
        plainString: this.plainString,
        cipherString: this.cipherString,
        diskOrder: this.diskOrder,
        rotations: this.rotations,
        visibleRowsCount: this.visibleRowsCount,
      };
    },

    toDebugTable(): string {
      return formatTable(
        ["PROPERTY", "VALUE"],
        [
          ["SPINDLE LENGTH", String(this.spindleLength)],
          ["CIPHER OFFSET", String(this.offset)],
          ["GUIDE ROW", String(this.guideRow)],
          ["CIPHER ROW", String(this.cipherRow)],
          ["PLAIN STRING", this.plainString],
          ["CIPHER STRING", this.cipherString],
          ["ALPHABET SIZE", String(this.alphabetSize)],
          ["VISIBLE ROWS", String(this.visibleRowsCount)],
          ["DISK ORDER", this.diskOrder.join(", ")],
          ["ROTATIONS", this.rotations.join(", ")],
        ]
      );
    },
  };

  return deepFreeze(report);
}
