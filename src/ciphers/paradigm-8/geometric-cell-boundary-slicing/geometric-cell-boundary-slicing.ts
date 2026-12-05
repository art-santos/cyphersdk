/**
 * @file geometric-cell-boundary-slicing.ts
 * @module @geometry/matrix-sdk/ciphers/paradigm-8/geometric-cell-boundary-slicing
 * @description
 * Pure functional, deterministic implementation of the Geometric Cell Boundary Slicing Quad
 * (Pigpen Cipher / Freemason's Cipher), operating at Step 38 of the 50-step deciphering lifecycle
 * (Paradigm 8: Hermetic, Steganographic & Kabbalistic Mathematics).
 *
 * Mathematical Foundations:
 * The Pigpen Cipher partitions characters into geometric compartments sliced by orthogonal lines
 * (two 3x3 square grids: one plain, one dotted) and intersecting diagonal lines (two X-grids:
 * one plain, one dotted).
 *
 * Each character in the modular residue ring $\mathbb{Z}/m\mathbb{Z}$ (default $m = 22$ for Hebrew consonantal
 * alphabet, bounded by $2 \le m \le 26$) corresponds bijectively to a 6-tuple of geometric attributes:
 * $$p \leftrightarrow \{ \text{top}, \text{bottom}, \text{left}, \text{right}, \text{hasDot}, \text{isDiagonal} \}$$
 *
 * Grid Slicing Partition:
 * 1. Grid 1 (Cells 0..8): 3x3 orthogonal tic-tac-toe grid, $\text{hasDot} = \text{false}$, $\text{isDiagonal} = \text{false}$.
 * 2. Grid 2 (Cells 9..17): 3x3 orthogonal tic-tac-toe grid, $\text{hasDot} = \text{true}$, $\text{isDiagonal} = \text{false}$.
 * 3. Grid 3 (Cells 18..21): Intersecting diagonal X-grid, $\text{hasDot} = \text{false}$, $\text{isDiagonal} = \text{true}$.
 * 4. Grid 4 (Cells 22..25): Intersecting diagonal X-grid, $\text{hasDot} = \text{true}$, $\text{isDiagonal} = \text{true}$.
 *
 * Modulo Ring $\mathbb{Z}/m\mathbb{Z}$ Invariants:
 * Residues outside $[0, m - 1]$ and negative inputs are canonically normalized using Euclidean modular reduction:
 * $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$$
 *
 * Bijective Roundtrip Algebraic Identity:
 * For all valid plaintext vectors $\mathbf{p} \in (\mathbb{Z}/m\mathbb{Z})^N$:
 * $$\text{decrypt}(\text{encrypt}(\mathbf{p})) \equiv \mathbf{p}$$
 */

import {
  InvalidModulusError,
  ConstraintUnsatisfiableError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
} from "../../../domain/errors/index.ts";
import type {
  PigpenGlyphRecord,
  GeometricBoundaryConfig,
  EncryptResult,
  DecryptResult,
  GeometricCellBoundarySlicingInterface,
} from "./geometric-cell-boundary-slicing.types.ts";

/**
 * Type guard verifying whether an unknown value is a valid GeometricBoundaryConfig record.
 *
 * @param value Unknown value to inspect.
 * @returns True if value is a non-null object that is not an array.
 */
function isConfigObject(value: unknown): value is GeometricBoundaryConfig {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Type guard verifying whether an unknown record conforms to the PigpenGlyphRecord interface.
 *
 * @param record Unknown record to inspect.
 * @returns True if record has all 6 required boolean properties.
 */
function isValidGlyphRecord(record: unknown): record is PigpenGlyphRecord {
  if (typeof record !== "object" || record === null) {
    return false;
  }
  const r = record as Record<string, unknown>;
  return (
    typeof r.top === "boolean" &&
    typeof r.bottom === "boolean" &&
    typeof r.left === "boolean" &&
    typeof r.right === "boolean" &&
    typeof r.hasDot === "boolean" &&
    typeof r.isDiagonal === "boolean"
  );
}

/**
 * Packs a PigpenGlyphRecord into a canonical 6-bit integer bitmask in $[0, 63]$.
 *
 * Bit Allocations:
 * - Bit 0 (1): top boundary
 * - Bit 1 (2): bottom boundary
 * - Bit 2 (4): left boundary
 * - Bit 3 (8): right boundary
 * - Bit 4 (16): hasDot flag
 * - Bit 5 (32): isDiagonal flag
 *
 * Complexity:
 * - Time Complexity: $O(1)$
 * - Space Complexity: $O(1)$
 *
 * @param glyph PigpenGlyphRecord to pack.
 * @returns Packed 6-bit integer scalar in $[0, 63]$.
 */
function packGlyphToBitmask(glyph: PigpenGlyphRecord): number {
  return (
    (glyph.top ? 1 : 0) |
    (glyph.bottom ? 2 : 0) |
    (glyph.left ? 4 : 0) |
    (glyph.right ? 8 : 0) |
    (glyph.hasDot ? 16 : 0) |
    (glyph.isDiagonal ? 32 : 0)
  );
}

/**
 * Unpacks a 6-bit integer bitmask into a deeply frozen PigpenGlyphRecord.
 *
 * Complexity:
 * - Time Complexity: $O(1)$
 * - Space Complexity: $O(1)$
 *
 * @param mask 6-bit integer bitmask in $[0, 63]$.
 * @returns Deeply frozen PigpenGlyphRecord.
 */
function unpackBitmaskToGlyph(mask: number): PigpenGlyphRecord {
  return Object.freeze({
    top: (mask & 1) !== 0,
    bottom: (mask & 2) !== 0,
    left: (mask & 4) !== 0,
    right: (mask & 8) !== 0,
    hasDot: (mask & 16) !== 0,
    isDiagonal: (mask & 32) !== 0,
  });
}

/**
 * Generates the canonical Pigpen grid partition mapping for an alphabet size $m \in [2, 26]$.
 *
 * Layout:
 * - Cells 0..8: 3x3 tic-tac-toe grid (plain, hasDot=false, isDiagonal=false).
 * - Cells 9..17: 3x3 tic-tac-toe grid (dotted, hasDot=true, isDiagonal=false).
 * - Cells 18..21: X-grid chambers (plain, hasDot=false, isDiagonal=true).
 * - Cells 22..25: X-grid chambers (dotted, hasDot=true, isDiagonal=true).
 *
 * Complexity:
 * - Time Complexity: $O(m)$
 * - Space Complexity: $O(m)$
 *
 * @param alphabetSize Number of characters to generate in $[2, 26]$.
 * @returns Deeply frozen array of canonical PigpenGlyphRecord objects.
 */
function generateCanonicalMapping(
  alphabetSize: number
): readonly PigpenGlyphRecord[] {
  const mapping: PigpenGlyphRecord[] = [];

  for (let i = 0; i < alphabetSize; i++) {
    if (i < 9) {
      // Grid 1: 3x3 orthogonal plain
      const r = Math.floor(i / 3);
      const c = i % 3;
      mapping.push(
        Object.freeze({
          top: r > 0,
          bottom: r < 2,
          left: c > 0,
          right: c < 2,
          hasDot: false,
          isDiagonal: false,
        })
      );
    } else if (i < 18) {
      // Grid 2: 3x3 orthogonal dotted
      const k = i - 9;
      const r = Math.floor(k / 3);
      const c = k % 3;
      mapping.push(
        Object.freeze({
          top: r > 0,
          bottom: r < 2,
          left: c > 0,
          right: c < 2,
          hasDot: true,
          isDiagonal: false,
        })
      );
    } else if (i < 22) {
      // Grid 3: X-grid plain
      const k = i - 18;
      mapping.push(
        Object.freeze({
          top: k === 0,
          bottom: k === 2,
          left: k === 3,
          right: k === 1,
          hasDot: false,
          isDiagonal: true,
        })
      );
    } else {
      // Grid 4: X-grid dotted
      const k = i - 22;
      mapping.push(
        Object.freeze({
          top: k === 0,
          bottom: k === 2,
          left: k === 3,
          right: k === 1,
          hasDot: true,
          isDiagonal: true,
        })
      );
    }
  }

  return Object.freeze(mapping);
}

/**
 * Pure functional, deterministic implementation of Geometric Cell Boundary Slicing (Pigpen Cipher).
 *
 * Satisfies the complete contract of `GeometricCellBoundarySlicingInterface` and `Iterable<PigpenGlyphRecord>`.
 *
 * Algorithmic Characteristics:
 * - Deterministic, pure functional transformation with zero external network or DOM dependencies.
 * - Modulo ring $\mathbb{Z}/m\mathbb{Z}$ safe residue reduction ($2 \le m \le 26$).
 * - Deeply frozen immutability on all configuration and output records.
 * - Comprehensive DevEx support including native iterable loops, negative indexing, and SVG/Two.js vector export.
 *
 * @example
 * ```typescript
 * import { GeometricCellBoundarySlicing } from "./geometric-cell-boundary-slicing.ts";
 *
 * const cipher = new GeometricCellBoundarySlicing({ alphabetSize: 22 });
 * const ciphertext = cipher.encrypt([1, 13, 20]);
 * const decrypted = cipher.decrypt(ciphertext);
 * console.log(decrypted); // [1, 13, 20]
 * ```
 */
export class GeometricCellBoundarySlicing
  implements GeometricCellBoundarySlicingInterface, Iterable<PigpenGlyphRecord>
{
  /**
   * Resolved immutable configuration record.
   */
  readonly config: GeometricBoundaryConfig;

  /**
   * Modulus of the alphabet quotient ring $\mathbb{Z}/m\mathbb{Z}$ ($2 \le m \le 26$).
   */
  readonly alphabetSize: number;

  /**
   * Immutable array of resolved PigpenGlyphRecord entries for each alphabet scalar $0 \dots m - 1$.
   */
  readonly alphabetMapping: readonly PigpenGlyphRecord[];

  /**
   * Internal precomputed lookup map from glyph bitmask to character scalar.
   */
  private readonly glyphToCharLookup: ReadonlyMap<number, number>;

  /**
   * Internal precomputed lookup map from glyph bitmask to canonical cell index in $[0, 25]$.
   */
  private readonly canonicalCellLookup: ReadonlyMap<number, number>;

  /**
   * Internal precomputed inverted lookup from canonical cell index to character scalar.
   */
  private readonly cellToPlaintextLookup: readonly (number | undefined)[];

  /**
   * Instantiates a new GeometricCellBoundarySlicing cipher from an optional configuration object.
   *
   * @param config Optional configuration options containing alphabetMapping or alphabetSize.
   */
  constructor(config?: GeometricBoundaryConfig);

  /**
   * Instantiates a new GeometricCellBoundarySlicing cipher directly from a custom alphabet mapping array.
   *
   * @param alphabetMapping Array of custom PigpenGlyphRecord entries.
   */
  constructor(alphabetMapping?: readonly PigpenGlyphRecord[]);

  /**
   * Universal constructor implementation resolving configuration object or mapping array.
   *
   * Complexity:
   * - Time Complexity: $O(m)$ where $m$ is alphabet size.
   * - Space Complexity: $O(m)$ internal lookup tables.
   *
   * @param configOrMapping Configuration record or custom mapping array.
   * @throws {VectorDimensionMismatchError} If configuration parameter is an invalid non-object/non-array.
   * @throws {InvalidModulusError} If alphabetSize is not an integer in $[2, 26]$.
   * @throws {ConstraintUnsatisfiableError} If custom mapping contains malformed records or duplicates.
   */
  constructor(
    configOrMapping?: GeometricBoundaryConfig | readonly PigpenGlyphRecord[]
  ) {
    let resolvedAlphabetSize: number;
    let resolvedMapping: readonly PigpenGlyphRecord[];

    if (Array.isArray(configOrMapping)) {
      if (
        configOrMapping.length > 0 &&
        (typeof configOrMapping[0] !== "object" || configOrMapping[0] === null)
      ) {
        throw new VectorDimensionMismatchError({
          message:
            "Configuration must be an options object or mapping of PigpenGlyphRecords, received non-record array",
          expectedLength: 1,
          actualLength: configOrMapping.length,
        });
      }

      const mapping = configOrMapping as readonly PigpenGlyphRecord[];
      if (mapping.length < 2 || mapping.length > 26) {
        throw new InvalidModulusError({
          message: `Alphabet mapping length must be between 2 and 26, received ${mapping.length}`,
          modulus: mapping.length,
        });
      }

      const seenMasks = new Set<number>();
      const frozenList: PigpenGlyphRecord[] = [];

      for (let i = 0; i < mapping.length; i++) {
        const glyph = mapping[i];
        if (!isValidGlyphRecord(glyph)) {
          throw new ConstraintUnsatisfiableError({
            message: `Element at index ${i} is not a valid PigpenGlyphRecord`,
          });
        }
        const mask = packGlyphToBitmask(glyph);
        if (seenMasks.has(mask)) {
          throw new ConstraintUnsatisfiableError({
            message: `Duplicate PigpenGlyphRecord with bitmask ${mask} at index ${i}`,
          });
        }
        seenMasks.add(mask);
        frozenList.push(
          Object.freeze({
            top: glyph.top,
            bottom: glyph.bottom,
            left: glyph.left,
            right: glyph.right,
            hasDot: glyph.hasDot,
            isDiagonal: glyph.isDiagonal,
          })
        );
      }

      resolvedAlphabetSize = mapping.length;
      resolvedMapping = Object.freeze(frozenList);
      this.config = Object.freeze({ alphabetSize: resolvedAlphabetSize });
    } else if (isConfigObject(configOrMapping)) {
      if (configOrMapping.alphabetMapping !== undefined) {
        if (!Array.isArray(configOrMapping.alphabetMapping)) {
          throw new VectorDimensionMismatchError({
            message: "alphabetMapping must be an array of PigpenGlyphRecord items",
            expectedLength: 1,
            actualLength: 0,
          });
        }

        const mapping = configOrMapping.alphabetMapping;
        if (mapping.length < 2 || mapping.length > 26) {
          throw new InvalidModulusError({
            message: `alphabetMapping length must be between 2 and 26, received ${mapping.length}`,
            modulus: mapping.length,
          });
        }

        const seenMasks = new Set<number>();
        const frozenList: PigpenGlyphRecord[] = [];

        for (let i = 0; i < mapping.length; i++) {
          const glyph = mapping[i];
          if (!isValidGlyphRecord(glyph)) {
            throw new ConstraintUnsatisfiableError({
              message: `Element at index ${i} is not a valid PigpenGlyphRecord`,
            });
          }
          const mask = packGlyphToBitmask(glyph);
          if (seenMasks.has(mask)) {
            throw new ConstraintUnsatisfiableError({
              message: `Duplicate PigpenGlyphRecord with bitmask ${mask} at index ${i}`,
            });
          }
          seenMasks.add(mask);
          frozenList.push(
            Object.freeze({
              top: glyph.top,
              bottom: glyph.bottom,
              left: glyph.left,
              right: glyph.right,
              hasDot: glyph.hasDot,
              isDiagonal: glyph.isDiagonal,
            })
          );
        }

        resolvedAlphabetSize = mapping.length;
        resolvedMapping = Object.freeze(frozenList);
        this.config = Object.freeze({
          alphabetMapping: resolvedMapping,
          alphabetSize: resolvedAlphabetSize,
        });
      } else {
        const rawSize = configOrMapping.alphabetSize ?? 22;
        if (
          typeof rawSize !== "number" ||
          !Number.isFinite(rawSize) ||
          !Number.isInteger(rawSize) ||
          rawSize < 2 ||
          rawSize > 26
        ) {
          throw new InvalidModulusError({
            message: `Alphabet size must be an integer between 2 and 26, received ${String(rawSize)}`,
            modulus:
              typeof rawSize === "number" && Number.isFinite(rawSize)
                ? rawSize
                : 0,
          });
        }
        resolvedAlphabetSize = rawSize;
        resolvedMapping = generateCanonicalMapping(resolvedAlphabetSize);
        this.config = Object.freeze({ alphabetSize: resolvedAlphabetSize });
      }
    } else if (configOrMapping === undefined) {
      resolvedAlphabetSize = 22;
      resolvedMapping = generateCanonicalMapping(22);
      this.config = Object.freeze({ alphabetSize: 22 });
    } else {
      throw new VectorDimensionMismatchError({
        message: "Invalid configuration argument: expected object or mapping array",
        expectedLength: 1,
        actualLength: 0,
      });
    }

    this.alphabetSize = resolvedAlphabetSize;
    this.alphabetMapping = resolvedMapping;

    // Precompute canonical cell lookup for all 26 canonical Pigpen cells
    const fullCanonical = generateCanonicalMapping(26);
    const canonicalMap = new Map<number, number>();
    for (let i = 0; i < fullCanonical.length; i++) {
      canonicalMap.set(packGlyphToBitmask(fullCanonical[i]!), i);
    }
    this.canonicalCellLookup = canonicalMap;

    // Precompute glyph-to-char and cell-to-plaintext lookups
    const charMap = new Map<number, number>();
    const cellPlaintext: (number | undefined)[] = new Array(this.alphabetSize);

    for (let p = 0; p < this.alphabetSize; p++) {
      const glyph = this.alphabetMapping[p]!;
      const mask = packGlyphToBitmask(glyph);
      charMap.set(mask, p);

      const cellIndex = canonicalMap.get(mask) ?? p;
      if (cellIndex < this.alphabetSize) {
        cellPlaintext[cellIndex] = p;
      }
    }

    this.glyphToCharLookup = charMap;
    this.cellToPlaintextLookup = Object.freeze(cellPlaintext);
  }

  /**
   * Static factory method creating a new GeometricCellBoundarySlicing instance.
   *
   * @param config Optional configuration options.
   * @returns Newly instantiated GeometricCellBoundarySlicing instance.
   *
   * @example
   * ```typescript
   * const cipher = GeometricCellBoundarySlicing.create({ alphabetSize: 22 });
   * ```
   */
  public static create(
    config?: GeometricBoundaryConfig
  ): GeometricCellBoundarySlicing {
    return new GeometricCellBoundarySlicing(config);
  }

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector of canonical cell indices.
   *
   * Mathematical Transformation:
   * 1. Normalizes each character $p_i$ modulo $m$ via $\text{safeMod}(p_i, m)$.
   * 2. Retrieves its assigned geometric boundary record $\{ \text{top}, \text{bottom}, \text{left}, \text{right}, \text{hasDot}, \text{isDiagonal} \}$.
   * 3. Emits the corresponding canonical cell index $c_i \in [0, m - 1]$.
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is plaintext vector length.
   * - Space Complexity: $O(N)$ auxiliary allocation for the frozen ciphertext vector.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable array of ciphertext scalars in $[0, m - 1]$.
   * @throws {VectorDimensionMismatchError} If plaintext is not an array.
   * @throws {UnmappedNumberError} If any character scalar is non-finite or non-integer.
   *
   * @example
   * ```typescript
   * const cipher = new GeometricCellBoundarySlicing();
   * const ciphertext = cipher.encrypt([1, 13, 20]);
   * ```
   */
  public encrypt(plaintext: readonly number[]): readonly number[] {
    if (!Array.isArray(plaintext)) {
      throw new VectorDimensionMismatchError({
        message: "Plaintext must be an array of character numbers",
        expectedLength: 1,
        actualLength: 0,
      });
    }

    if (plaintext.length === 0) {
      return Object.freeze([]);
    }

    const result: number[] = new Array(plaintext.length);
    for (let i = 0; i < plaintext.length; i++) {
      const p = plaintext[i]!;
      if (typeof p !== "number" || !Number.isFinite(p) || !Number.isInteger(p)) {
        throw new UnmappedNumberError({
          message: `Plaintext element at index ${i} (${String(p)}) is not a valid integer`,
          value: typeof p === "number" && Number.isFinite(p) ? p : NaN,
          alphabetName: "Pigpen-Z22",
        });
      }

      const norm = this.safeMod(p, this.alphabetSize);
      const glyph = this.alphabetMapping[norm]!;
      const mask = packGlyphToBitmask(glyph);
      const canonicalIndex = this.canonicalCellLookup.get(mask);
      result[i] = canonicalIndex !== undefined ? canonicalIndex : norm;
    }

    return Object.freeze(result);
  }

  /**
   * Decrypts a ciphertext vector of cell indices back into plaintext character scalars.
   *
   * Mathematical Inversion:
   * Maps each canonical cell index $c_i \in [0, m - 1]$ back to the unique plaintext scalar
   * $p_i$ whose geometric cell boundaries match cell $c_i$:
   * $$\text{decrypt}(\text{encrypt}(P)) \equiv P$$
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is ciphertext vector length.
   * - Space Complexity: $O(N)$ auxiliary allocation for recovered plaintext array.
   *
   * @param ciphertext Immutable numerical array of ciphertext letter indices.
   * @returns Deeply frozen immutable array of recovered plaintext scalars in $[0, m - 1]$.
   * @throws {VectorDimensionMismatchError} If ciphertext is not an array.
   * @throws {UnmappedNumberError} If any ciphertext value is out of bounds $[0, m - 1]$ or non-integer.
   *
   * @example
   * ```typescript
   * const plaintext = cipher.decrypt([1, 13, 20]);
   * ```
   */
  public decrypt(ciphertext: readonly number[]): readonly number[] {
    if (!Array.isArray(ciphertext)) {
      throw new VectorDimensionMismatchError({
        message: "Ciphertext must be an array of cell numbers",
        expectedLength: 1,
        actualLength: 0,
      });
    }

    if (ciphertext.length === 0) {
      return Object.freeze([]);
    }

    const result: number[] = new Array(ciphertext.length);
    for (let i = 0; i < ciphertext.length; i++) {
      const c = ciphertext[i]!;
      if (typeof c !== "number" || !Number.isFinite(c) || !Number.isInteger(c)) {
        throw new UnmappedNumberError({
          message: `Ciphertext element at index ${i} (${String(c)}) is not a valid integer`,
          value: typeof c === "number" && Number.isFinite(c) ? c : NaN,
          alphabetName: "Pigpen-Z22",
        });
      }

      if (c < 0 || c >= this.alphabetSize) {
        throw new UnmappedNumberError({
          message: `Ciphertext cell index ${c} at position ${i} is out of bounds [0, ${this.alphabetSize - 1}]`,
          value: c,
          alphabetName: "Pigpen-Z22",
        });
      }

      const plaintextChar = this.cellToPlaintextLookup[c];
      if (plaintextChar === undefined) {
        throw new UnmappedNumberError({
          message: `No plaintext character maps to cell index ${c}`,
          value: c,
          alphabetName: "Pigpen-Z22",
        });
      }

      result[i] = plaintextChar;
    }

    return Object.freeze(result);
  }

  /**
   * Executes a direct functional transformation pipeline (alias for `encrypt`).
   *
   * @param input Numerical vector to transform.
   * @returns Fresh frozen transformed numerical vector.
   *
   * @example
   * ```typescript
   * const transformed = cipher.transform([1, 2, 3]);
   * ```
   */
  public transform(input: readonly number[]): readonly number[] {
    return this.encrypt(input);
  }

  /**
   * Encrypts plaintext and encapsulates the result in an `EncryptResult` contract.
   *
   * @param plaintext Plaintext numerical vector.
   * @returns EncryptResult containing frozen ciphertext vector.
   *
   * @example
   * ```typescript
   * const { ciphertext } = cipher.encryptDetailed([1, 2, 3]);
   * ```
   */
  public encryptDetailed(plaintext: readonly number[]): EncryptResult {
    return Object.freeze({
      ciphertext: this.encrypt(plaintext),
    });
  }

  /**
   * Decrypts ciphertext and encapsulates the result in a `DecryptResult` contract.
   *
   * @param ciphertext Serialized ciphertext vector.
   * @returns DecryptResult containing frozen plaintext vector.
   *
   * @example
   * ```typescript
   * const { plaintext } = cipher.decryptDetailed([1, 2, 3]);
   * ```
   */
  public decryptDetailed(ciphertext: readonly number[]): DecryptResult {
    return Object.freeze({
      plaintext: this.decrypt(ciphertext),
    });
  }

  /**
   * Retrieves the PigpenGlyphRecord corresponding to a character index.
   *
   * Complexity:
   * - Time Complexity: $O(1)$
   * - Space Complexity: $O(1)$
   *
   * @param char Character scalar in $[0, m - 1]$ (normalizes negative values modulo m).
   * @returns Deeply frozen PigpenGlyphRecord.
   * @throws {UnmappedNumberError} If char is non-finite or non-integer.
   *
   * @example
   * ```typescript
   * const glyph = cipher.encodeGlyph(0);
   * ```
   */
  public encodeGlyph(char: number): PigpenGlyphRecord {
    if (
      typeof char !== "number" ||
      !Number.isFinite(char) ||
      !Number.isInteger(char)
    ) {
      throw new UnmappedNumberError({
        message: `Character ${String(char)} is not a valid integer`,
        value: typeof char === "number" && Number.isFinite(char) ? char : NaN,
        alphabetName: "Pigpen-Z22",
      });
    }

    const norm = this.safeMod(char, this.alphabetSize);
    return this.alphabetMapping[norm]!;
  }

  /**
   * Decodes a PigpenGlyphRecord back to its character scalar in $[0, m - 1]$.
   *
   * Complexity:
   * - Time Complexity: $O(1)$
   * - Space Complexity: $O(1)$
   *
   * @param glyph PigpenGlyphRecord to decode.
   * @returns Character scalar in $[0, m - 1]$.
   * @throws {ConstraintUnsatisfiableError} If glyph is malformed.
   * @throws {UnmappedNumberError} If glyph is unmapped in this cipher's alphabet mapping.
   *
   * @example
   * ```typescript
   * const char = cipher.decodeGlyph(cipher.encodeGlyph(0)); // 0
   * ```
   */
  public decodeGlyph(glyph: PigpenGlyphRecord): number {
    if (!isValidGlyphRecord(glyph)) {
      throw new ConstraintUnsatisfiableError({
        message: "Invalid PigpenGlyphRecord structure: expected boolean properties",
      });
    }

    const mask = packGlyphToBitmask(glyph);
    const char = this.glyphToCharLookup.get(mask);
    if (char === undefined) {
      throw new UnmappedNumberError({
        message: `Unmapped glyph with bitmask ${mask}`,
        value: mask,
        alphabetName: "Pigpen-Z22",
      });
    }

    return char;
  }

  /**
   * Encodes an array of character numbers into an array of glyph records.
   *
   * @param plaintext Numerical character array.
   * @returns Deeply frozen array of PigpenGlyphRecord items.
   * @throws {VectorDimensionMismatchError} If plaintext is not an array.
   *
   * @example
   * ```typescript
   * const glyphs = cipher.encodeGlyphs([0, 1, 2]);
   * ```
   */
  public encodeGlyphs(
    plaintext: readonly number[]
  ): readonly PigpenGlyphRecord[] {
    if (!Array.isArray(plaintext)) {
      throw new VectorDimensionMismatchError({
        message: "Plaintext must be an array of numbers",
        expectedLength: 1,
        actualLength: 0,
      });
    }
    const glyphs = plaintext.map((p) => this.encodeGlyph(p));
    return Object.freeze(glyphs);
  }

  /**
   * Decodes an array of glyph records back into character numbers.
   *
   * @param glyphs Array of PigpenGlyphRecord items.
   * @returns Deeply frozen array of character scalars.
   * @throws {VectorDimensionMismatchError} If glyphs is not an array.
   *
   * @example
   * ```typescript
   * const chars = cipher.decodeGlyphs(glyphs);
   * ```
   */
  public decodeGlyphs(
    glyphs: readonly PigpenGlyphRecord[]
  ): readonly number[] {
    if (!Array.isArray(glyphs)) {
      throw new VectorDimensionMismatchError({
        message: "Glyphs must be an array of PigpenGlyphRecord items",
        expectedLength: 1,
        actualLength: 0,
      });
    }
    const chars = glyphs.map((g) => this.decodeGlyph(g));
    return Object.freeze(chars);
  }

  /**
   * Packs a PigpenGlyphRecord into a 6-bit integer bitmask in $[0, 63]$.
   *
   * @param glyph PigpenGlyphRecord to pack.
   * @returns Integer bitmask in $[0, 63]$.
   *
   * @example
   * ```typescript
   * const mask = cipher.glyphToBitmask(glyph);
   * ```
   */
  public glyphToBitmask(glyph: PigpenGlyphRecord): number {
    return packGlyphToBitmask(glyph);
  }

  /**
   * Unpacks a 6-bit integer bitmask in $[0, 63]$ into a PigpenGlyphRecord.
   *
   * @param mask Integer bitmask in $[0, 63]$.
   * @returns Deeply frozen PigpenGlyphRecord.
   *
   * @example
   * ```typescript
   * const glyph = cipher.bitmaskToGlyph(mask);
   * ```
   */
  public bitmaskToGlyph(mask: number): PigpenGlyphRecord {
    return unpackBitmaskToGlyph(mask);
  }

  /**
   * Exports 2D cell wall vector line segments for Two.js / SVG rendering.
   *
   * Coordinate Frame:
   * Orthogonal square cells span $[0, \text{cellSize}] \times [0, \text{cellSize}]$.
   * Diagonal X-cells form chevron chambers centered at $(cx, cy) = (\text{cellSize}/2, \text{cellSize}/2)$.
   *
   * Complexity:
   * - Time Complexity: $O(1)$
   * - Space Complexity: $O(1)$
   *
   * @param char Character scalar to render.
   * @param cellSize Size of the cell in pixels (defaults to 40).
   * @returns Array of line segments `[x1, y1, x2, y2]` and optional dot coordinates `[cx, cy, r]`.
   *
   * @example
   * ```typescript
   * const vectors = cipher.exportCellWallVectors(0, 40);
   * ```
   */
  public exportCellWallVectors(
    char: number,
    cellSize: number = 40
  ): {
    readonly lines: readonly (readonly [number, number, number, number])[];
    readonly dot: readonly [number, number, number] | null;
  } {
    const glyph = this.encodeGlyph(char);
    const lines: (readonly [number, number, number, number])[] = [];
    const dotRadius = Math.max(2, Math.round(cellSize / 12));
    let dot: readonly [number, number, number] | null = null;

    if (!glyph.isDiagonal) {
      if (glyph.top) {
        lines.push(Object.freeze([0, 0, cellSize, 0]));
      }
      if (glyph.bottom) {
        lines.push(Object.freeze([0, cellSize, cellSize, cellSize]));
      }
      if (glyph.left) {
        lines.push(Object.freeze([0, 0, 0, cellSize]));
      }
      if (glyph.right) {
        lines.push(Object.freeze([cellSize, 0, cellSize, cellSize]));
      }
      if (glyph.hasDot) {
        dot = Object.freeze([cellSize / 2, cellSize / 2, dotRadius]);
      }
    } else {
      const cx = cellSize / 2;
      const cy = cellSize / 2;
      const R = cellSize / 2;

      if (glyph.top) {
        lines.push(Object.freeze([cx - R, cy - R, cx, cy]));
        lines.push(Object.freeze([cx, cy, cx + R, cy - R]));
        if (glyph.hasDot) {
          dot = Object.freeze([cx, cy - R / 2, dotRadius]);
        }
      } else if (glyph.bottom) {
        lines.push(Object.freeze([cx - R, cy + R, cx, cy]));
        lines.push(Object.freeze([cx, cy, cx + R, cy + R]));
        if (glyph.hasDot) {
          dot = Object.freeze([cx, cy + R / 2, dotRadius]);
        }
      } else if (glyph.left) {
        lines.push(Object.freeze([cx - R, cy - R, cx, cy]));
        lines.push(Object.freeze([cx, cy, cx - R, cy + R]));
        if (glyph.hasDot) {
          dot = Object.freeze([cx - R / 2, cy, dotRadius]);
        }
      } else if (glyph.right) {
        lines.push(Object.freeze([cx + R, cy - R, cx, cy]));
        lines.push(Object.freeze([cx, cy, cx + R, cy + R]));
        if (glyph.hasDot) {
          dot = Object.freeze([cx + R / 2, cy, dotRadius]);
        }
      }
    }

    return {
      lines: Object.freeze(lines),
      dot,
    };
  }

  /**
   * Generates a Two.js-compatible standalone SVG markup string for a sequence of characters.
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ for string allocation.
   *
   * @param vector Optional array of character scalars to render. If omitted, renders the full alphabet.
   * @param cellSize Size of each glyph cell in pixels (defaults to 40).
   * @returns Valid standalone SVG XML markup string.
   *
   * @example
   * ```typescript
   * const svgMarkup = cipher.toTwoJsSvg([0, 9, 18]);
   * ```
   */
  public toTwoJsSvg(
    vector?: readonly number[],
    cellSize: number = 40
  ): string {
    const items =
      vector ?? Array.from({ length: this.alphabetSize }, (_, i) => i);
    const padding = 10;
    const gap = 10;
    const totalWidth =
      items.length > 0
        ? items.length * (cellSize + gap) - gap + padding * 2
        : padding * 2;
    const totalHeight = cellSize + padding * 2;

    const parts: string[] = [
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalWidth} ${totalHeight}" width="${totalWidth}" height="${totalHeight}">`,
    ];

    for (let i = 0; i < items.length; i++) {
      const char = items[i]!;
      const offsetX = padding + i * (cellSize + gap);
      const offsetY = padding;
      const { lines, dot } = this.exportCellWallVectors(char, cellSize);

      for (const line of lines) {
        parts.push(
          `  <line x1="${offsetX + line[0]}" y1="${offsetY + line[1]}" x2="${offsetX + line[2]}" y2="${offsetY + line[3]}" stroke="black" stroke-width="2" stroke-linecap="round" />`
        );
      }

      if (dot !== null) {
        parts.push(
          `  <circle cx="${offsetX + dot[0]}" cy="${offsetY + dot[1]}" r="${dot[2]}" fill="black" />`
        );
      }
    }

    parts.push("</svg>");
    return parts.join("\n");
  }

  /**
   * Reduces an integer to its canonical non-negative residue in $\mathbb{Z}/m\mathbb{Z}$.
   *
   * Formula:
   * $$\text{safeMod}(n, m) = ((n \pmod m) + m) \pmod m$$
   *
   * @param n Input integer (may be negative).
   * @param m Ring modulus (defaults to instance alphabetSize).
   * @returns Positive residue in $[0, m - 1]$.
   * @throws {InvalidModulusError} If modulus is not an integer $\ge 2$.
   *
   * @example
   * ```typescript
   * cipher.safeMod(-1); // 21 (when m=22)
   * ```
   */
  public safeMod(n: number, m?: number): number {
    const mod = m ?? this.alphabetSize;
    if (
      typeof mod !== "number" ||
      !Number.isFinite(mod) ||
      !Number.isInteger(mod) ||
      mod < 2
    ) {
      throw new InvalidModulusError({
        message: `Modulus must be an integer >= 2, received ${String(mod)}`,
        modulus: typeof mod === "number" && Number.isFinite(mod) ? mod : 0,
      });
    }
    return ((n % mod) + mod) % mod;
  }

  /**
   * Retrieves the glyph for character index with support for negative index offsets.
   *
   * @param index Character index (negative indices count backwards from alphabetSize).
   * @returns Frozen PigpenGlyphRecord or undefined if out of range.
   *
   * @example
   * ```typescript
   * const first = cipher.at(0);
   * const last = cipher.at(-1);
   * ```
   */
  public at(index: number): PigpenGlyphRecord | undefined {
    let normalizedIndex = index;
    if (normalizedIndex < 0) {
      normalizedIndex = this.alphabetSize + normalizedIndex;
    }
    if (normalizedIndex < 0 || normalizedIndex >= this.alphabetSize) {
      return undefined;
    }
    return this.alphabetMapping[normalizedIndex];
  }

  /**
   * Formats the cipher instance into a clean diagnostic summary string.
   *
   * @returns Formatted summary e.g. "GeometricCellBoundarySlicing(alphabetSize=22)".
   */
  public toString(): string {
    return `GeometricCellBoundarySlicing(alphabetSize=${this.alphabetSize})`;
  }

  /**
   * Serializes the cipher state into a JSON-compatible record.
   *
   * @returns Plain object containing alphabetSize and serialized glyph mappings.
   */
  public toJSON(): Record<string, unknown> {
    return {
      alphabetSize: this.alphabetSize,
      alphabetMapping: this.alphabetMapping.map((g) => ({
        top: g.top,
        bottom: g.bottom,
        left: g.left,
        right: g.right,
        hasDot: g.hasDot,
        isDiagonal: g.isDiagonal,
      })),
    };
  }

  /**
   * Generates a diagnostic ASCII table of the alphabet glyph mappings.
   *
   * @param vector Optional vector to display mapped against cell boundaries.
   * @returns Formatted multi-line ASCII string.
   */
  public toDebugTable(vector?: readonly number[]): string {
    const lines: string[] = [
      `=== GeometricCellBoundarySlicing Table (m=${this.alphabetSize}) ===`,
      "Idx | Top | Btm | Lft | Rgt | Dot | Diag",
      "----+-----+-----+-----+-----+-----+-----",
    ];

    for (let i = 0; i < this.alphabetSize; i++) {
      const g = this.alphabetMapping[i]!;
      lines.push(
        `${String(i).padStart(3, " ")} | ${g.top ? " Y " : " - "} | ${g.bottom ? " Y " : " - "} | ${g.left ? " Y " : " - "} | ${g.right ? " Y " : " - "} | ${g.hasDot ? " * " : " - "} | ${g.isDiagonal ? " X " : " - "}`
      );
    }

    if (vector && vector.length > 0) {
      lines.push("");
      lines.push("=== Plaintext Vector Mapping ===");
      lines.push("Pos | Char | Encoded Cell");
      lines.push("----+------+-------------");
      for (let i = 0; i < vector.length; i++) {
        const char = vector[i]!;
        const norm = this.safeMod(char, this.alphabetSize);
        const glyph = this.alphabetMapping[norm]!;
        const canonicalIndex =
          this.canonicalCellLookup.get(packGlyphToBitmask(glyph)) ?? norm;
        lines.push(
          `${String(i).padStart(3, " ")} | ${String(char).padStart(4, " ")} | ${String(canonicalIndex).padStart(12, " ")}`
        );
      }
    }

    return lines.join("\n");
  }

  /**
   * Native iterator over alphabet PigpenGlyphRecord items from 0 to alphabetSize - 1.
   *
   * @returns Generator yielding deeply frozen PigpenGlyphRecord items.
   *
   * @example
   * ```typescript
   * for (const glyph of cipher) {
   *   console.log(glyph);
   * }
   * ```
   */
  public *[Symbol.iterator](): Iterator<PigpenGlyphRecord> {
    for (let i = 0; i < this.alphabetSize; i++) {
      yield this.alphabetMapping[i]!;
    }
  }
}
