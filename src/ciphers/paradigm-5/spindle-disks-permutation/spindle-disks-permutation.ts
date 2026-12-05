import {
  InvalidModulusError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
} from "../../../domain/errors/index.ts";
import type {
  SpindleDisksPermutationConfig,
  SpindleDisksPermutationInterface,
} from "./spindle-disks-permutation.types.ts";

/**
 * Pure deterministic implementation of the Spindle Disks Permutation cipher (Jefferson Wheel / M-94).
 *
 * Mathematical Principles:
 * The Jefferson Wheel Cipher (standardized as U.S. Army M-94) is a polyalphabetic mechanical
 * permutation cipher operating over the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$
 * (default $m = 22$ for canonical Hebrew alphabet space).
 *
 * A collection of $D$ distinct physical disks each carries a fixed rim permutation $\pi_k$ of
 * the alphabet space $\mathbb{Z}/m\mathbb{Z}$. A spindle order vector $\mathbf{o} = (o_0, o_1, \dots, o_{M-1})$
 * mounts a sequence of these disks onto a central spindle axle of length $M$.
 *
 * Forward Transformation (Encryption):
 * For each character position $j \ge 0$, disk $k = o_{j \pmod M}$ is rotated so that the plaintext
 * character $p_j$ aligns along the reference guide line. The ciphertext character $c_j$ is then
 * read across a uniform rotational row offset $\delta \in [0, m-1]$:
 * $$c_j = \pi_k((\pi_k^{-1}(p_j) + \delta) \pmod m)$$
 *
 * Inversion (Decryption):
 * Plaintext characters are recovered by locating the position of $c_j$ on disk $k$ and subtracting
 * the uniform rotational row offset $\delta$:
 * $$p_j = \pi_k((\pi_k^{-1}(c_j) - \delta) \pmod m)$$
 *
 * Negative residues are strictly normalized using Euclidean residue reduction:
 * $$\text{mod}_m(x) = ((x \pmod m) + m) \pmod m$$
 *
 * Complexity:
 * - Time Complexity: $O(N)$ for message length $N$ using precomputed $O(1)$ inverse disk lookups.
 * - Space Complexity: $O(N)$ auxiliary allocation for immutable frozen output vectors.
 *
 * @example
 * ```typescript
 * import { SpindleDisksPermutation } from "./spindle-disks-permutation.ts";
 *
 * const disk0 = [21, 20, ..., 0]; // 22-element permutation
 * const cipher = new SpindleDisksPermutation({
 *   disks: [disk0],
 *   diskOrder: [0],
 *   offset: 3,
 * });
 * const ciphertext = cipher.encrypt([1, 13, 20]);
 * const plaintext = cipher.decrypt(ciphertext);
 * ```
 */
export class SpindleDisksPermutation
  implements SpindleDisksPermutationInterface, Iterable<number>
{
  /**
   * Resolved immutable configuration record.
   */
  readonly config: SpindleDisksPermutationConfig;

  /**
   * Immutable collection of physical disks with their rim permutations.
   */
  readonly disks: readonly (readonly number[])[];

  /**
   * Immutable assembly sequence of disk indices mounted on the spindle.
   */
  readonly diskOrder: readonly number[];

  /**
   * Resolved uniform rotational row offset $\delta \in [0, m-1]$.
   */
  readonly offset: number;

  /**
   * Modulus of the alphabet quotient ring $\mathbb{Z}/m\mathbb{Z}$.
   */
  readonly alphabetSize: number;

  /**
   * Total number of available physical disks $D = |\text{disks}|$.
   */
  readonly diskCount: number;

  /**
   * Total length of the spindle assembly sequence $M = |\text{diskOrder}|$.
   */
  readonly spindleLength: number;

  /**
   * Precomputed inverse lookup tables where inverseDisks[k][symbol] = position on disk k.
   */
  private readonly inverseDisks: readonly (readonly number[])[];

  /**
   * Instantiates a new SpindleDisksPermutation cipher from a configuration object.
   *
   * @param config Configuration options containing disks, diskOrder, offset, and optional alphabetSize.
   */
  constructor(config: SpindleDisksPermutationConfig);

  /**
   * Instantiates a new SpindleDisksPermutation cipher directly from positional parameters.
   *
   * @param disks Collection of physical disk permutations.
   * @param diskOrder Sequence of disk indices mounted on the spindle.
   * @param offset Rotational row offset $\delta$.
   * @param alphabetSize Optional alphabet ring modulus (defaults to 22).
   */
  constructor(
    disks: readonly (readonly number[])[],
    diskOrder: readonly number[],
    offset: number,
    alphabetSize?: number
  );

  /**
   * Internal constructor implementation resolving configuration or positional parameters.
   *
   * @param configOrDisks Configuration record or array of physical disk permutations.
   * @param maybeDiskOrder Spindle disk order array if positional arguments are used.
   * @param maybeOffset Rotational offset if positional arguments are used.
   * @param maybeAlphabetSize Alphabet size if positional arguments are used.
   * @throws {VectorDimensionMismatchError} If disks or diskOrder is empty or contains out-of-range dimensions.
   * @throws {UnmappedNumberError} If offset or disk elements are non-integer or out of bounds.
   * @throws {InvalidModulusError} If alphabetSize is less than 2 or non-integer.
   */
  constructor(
    configOrDisks:
      | SpindleDisksPermutationConfig
      | readonly (readonly number[])[],
    maybeDiskOrder?: readonly number[],
    maybeOffset?: number,
    maybeAlphabetSize?: number
  ) {
    let rawDisks: readonly (readonly number[])[];
    let rawDiskOrder: readonly number[];
    let rawOffset: number;
    let alphSize: number;

    if (Array.isArray(configOrDisks)) {
      rawDisks = configOrDisks;
      rawDiskOrder = maybeDiskOrder ?? [];
      rawOffset = maybeOffset ?? 0;
      alphSize = maybeAlphabetSize ?? 22;
    } else {
      if (
        !configOrDisks ||
        typeof configOrDisks !== "object" ||
        !("disks" in configOrDisks)
      ) {
        throw new VectorDimensionMismatchError({
          expectedLength: 1,
          actualLength: 0,
          message: "Disks collection must be provided as a non-empty array",
        });
      }
      rawDisks = configOrDisks.disks;
      rawDiskOrder = configOrDisks.diskOrder;
      rawOffset = configOrDisks.offset;
      alphSize = configOrDisks.alphabetSize ?? maybeAlphabetSize ?? 22;
    }

    if (
      typeof alphSize !== "number" ||
      !Number.isFinite(alphSize) ||
      !Number.isInteger(alphSize) ||
      alphSize < 2
    ) {
      throw new InvalidModulusError({
        modulus:
          typeof alphSize === "number" && Number.isFinite(alphSize)
            ? alphSize
            : 0,
        message: `Alphabet size must be an integer >= 2, received ${String(alphSize)}`,
      });
    }

    if (!Array.isArray(rawDisks) || rawDisks.length === 0) {
      throw new VectorDimensionMismatchError({
        expectedLength: 1,
        actualLength: Array.isArray(rawDisks) ? rawDisks.length : 0,
        message: "Disks collection must be a non-empty array",
      });
    }

    if (!Array.isArray(rawDiskOrder) || rawDiskOrder.length === 0) {
      throw new VectorDimensionMismatchError({
        expectedLength: 1,
        actualLength: Array.isArray(rawDiskOrder) ? rawDiskOrder.length : 0,
        message: "Spindle diskOrder must be a non-empty array",
      });
    }

    if (
      typeof rawOffset !== "number" ||
      !Number.isFinite(rawOffset) ||
      !Number.isInteger(rawOffset)
    ) {
      throw new UnmappedNumberError({
        message: `Offset must be a finite integer, received ${String(rawOffset)}`,
        value: typeof rawOffset === "number" ? rawOffset : NaN,
        alphabetName: "Hebrew",
      });
    }

    const normalizedOffset = ((rawOffset % alphSize) + alphSize) % alphSize;

    // Validate each disk
    const frozenDisks: (readonly number[])[] = [];
    const inverseTables: (readonly number[])[] = [];

    for (let d = 0; d < rawDisks.length; d++) {
      const disk = rawDisks[d];
      if (!Array.isArray(disk) || disk.length !== alphSize) {
        throw new VectorDimensionMismatchError({
          expectedLength: alphSize,
          actualLength: Array.isArray(disk) ? disk.length : 0,
          message: `Disk at index ${d} has invalid length: expected ${alphSize}, received ${Array.isArray(disk) ? disk.length : 0}`,
        });
      }

      const seen = new Set<number>();
      const inv: number[] = new Array(alphSize);

      for (let pos = 0; pos < alphSize; pos++) {
        const val = disk[pos];
        if (
          typeof val !== "number" ||
          !Number.isFinite(val) ||
          !Number.isInteger(val) ||
          val < 0 ||
          val >= alphSize
        ) {
          throw new UnmappedNumberError({
            message: `Disk ${d} element at position ${pos} (${String(val)}) is out of bounds for alphabet size ${alphSize}`,
            value: typeof val === "number" && Number.isFinite(val) ? val : NaN,
            alphabetName: "Hebrew",
          });
        }
        if (seen.has(val)) {
          throw new VectorDimensionMismatchError({
            expectedLength: alphSize,
            actualLength: seen.size,
            message: `Disk ${d} is not a valid bijection: duplicate element ${val} found at position ${pos}`,
          });
        }
        seen.add(val);
        inv[val] = pos;
      }

      frozenDisks.push(Object.freeze([...disk]));
      inverseTables.push(Object.freeze(inv));
    }

    // Validate diskOrder entries
    for (let j = 0; j < rawDiskOrder.length; j++) {
      const diskIdx = rawDiskOrder[j];
      if (
        typeof diskIdx !== "number" ||
        !Number.isFinite(diskIdx) ||
        !Number.isInteger(diskIdx) ||
        diskIdx < 0 ||
        diskIdx >= rawDisks.length
      ) {
        throw new VectorDimensionMismatchError({
          expectedLength: rawDisks.length,
          actualLength:
            typeof diskIdx === "number" && Number.isFinite(diskIdx)
              ? diskIdx
              : -1,
          message: `Spindle position ${j} references invalid disk index ${String(diskIdx)} (available disks: 0..${rawDisks.length - 1})`,
        });
      }
    }

    const frozenDiskOrder = Object.freeze([...rawDiskOrder]);
    const frozenDisksCollection = Object.freeze(frozenDisks);

    this.alphabetSize = alphSize;
    this.offset = normalizedOffset;
    this.disks = frozenDisksCollection;
    this.diskOrder = frozenDiskOrder;
    this.diskCount = frozenDisksCollection.length;
    this.spindleLength = frozenDiskOrder.length;
    this.inverseDisks = Object.freeze(inverseTables);

    this.config = Object.freeze({
      disks: frozenDisksCollection,
      diskOrder: frozenDiskOrder,
      offset: normalizedOffset,
      alphabetSize: alphSize,
    });
  }

  /**
   * Static factory method for fluent cipher instantiation via configuration record.
   *
   * @param config Cipher configuration record.
   * @returns Fresh SpindleDisksPermutation instance.
   */
  static create(config: SpindleDisksPermutationConfig): SpindleDisksPermutation;

  /**
   * Static factory method for fluent cipher instantiation via positional parameters.
   *
   * @param disks Collection of physical disk permutations.
   * @param diskOrder Sequence of disk indices mounted on the spindle.
   * @param offset Rotational row offset $\delta$.
   * @param alphabetSize Optional alphabet ring modulus.
   * @returns Fresh SpindleDisksPermutation instance.
   */
  static create(
    disks: readonly (readonly number[])[],
    diskOrder: readonly number[],
    offset: number,
    alphabetSize?: number
  ): SpindleDisksPermutation;

  /**
   * Static factory implementation handling both overloads.
   *
   * @param configOrDisks Configuration record or array of physical disk permutations.
   * @param maybeDiskOrder Disk order array if positional arguments are used.
   * @param maybeOffset Rotational offset if positional arguments are used.
   * @param maybeAlphabetSize Alphabet size if positional arguments are used.
   * @returns Fresh SpindleDisksPermutation instance.
   *
   * @example
   * ```typescript
   * const cipher = SpindleDisksPermutation.create({
   *   disks: CANONICAL_DISKS,
   *   diskOrder: [0, 1, 2],
   *   offset: 3,
   * });
   * ```
   */
  static create(
    configOrDisks:
      | SpindleDisksPermutationConfig
      | readonly (readonly number[])[],
    maybeDiskOrder?: readonly number[],
    maybeOffset?: number,
    maybeAlphabetSize?: number
  ): SpindleDisksPermutation {
    if (
      !Array.isArray(configOrDisks) &&
      typeof configOrDisks === "object" &&
      configOrDisks !== null &&
      "disks" in configOrDisks
    ) {
      const config: SpindleDisksPermutationConfig = configOrDisks;
      return new SpindleDisksPermutation(config);
    }
    const disks: readonly (readonly number[])[] = configOrDisks;
    return new SpindleDisksPermutation(
      disks,
      maybeDiskOrder ?? [],
      maybeOffset ?? 0,
      maybeAlphabetSize
    );
  }

  /**
   * Computes the positive modular residue in Ring $\mathbb{Z}/m\mathbb{Z}$.
   *
   * Formula:
   * $$((x \pmod m) + m) \pmod m$$
   *
   * @param value Integer value to reduce.
   * @returns Normalized positive residue in $[0, m-1]$.
   */
  private safeMod(value: number): number {
    return ((value % this.alphabetSize) + this.alphabetSize) % this.alphabetSize;
  }

  /**
   * Validates that an element is a valid numerical residue within $[0, m-1]$.
   *
   * @param value Candidate character index.
   * @throws {UnmappedNumberError} If value is non-integer, non-finite, or outside $[0, m-1]$.
   */
  private validateElement(value: number): void {
    if (
      typeof value !== "number" ||
      !Number.isFinite(value) ||
      !Number.isInteger(value) ||
      value < 0 ||
      value >= this.alphabetSize
    ) {
      throw new UnmappedNumberError({
        message: `Value ${String(value)} out of bounds for alphabet size ${this.alphabetSize}`,
        value: typeof value === "number" && Number.isFinite(value) ? value : NaN,
        alphabetName: "Hebrew",
      });
    }
  }

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector.
   *
   * Transformation Rule:
   * $$c_j = \pi_{o_{j \pmod M}}((\pi_{o_{j \pmod M}}^{-1}(p_j) + \delta) \pmod m)$$
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ to allocate frozen immutable result vector.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices in $[0, m-1]$.
   * @returns Deeply frozen immutable numerical array of ciphertext letter indices.
   * @throws {UnmappedNumberError} If any element is non-integer, non-finite, or outside $[0, m-1]$.
   *
   * @example
   * ```typescript
   * const ciphertext = cipher.encrypt([1, 13, 20]);
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[] {
    const len = plaintext.length;
    if (len === 0) {
      return Object.freeze([]);
    }

    const result: number[] = new Array(len);
    for (let j = 0; j < len; j++) {
      const p = plaintext[j]!;
      this.validateElement(p);

      const diskIdx = this.diskOrder[j % this.spindleLength]!;
      const disk = this.disks[diskIdx]!;
      const inv = this.inverseDisks[diskIdx]!;

      const pos = inv[p]!;
      const rotatedPos = this.safeMod(pos + this.offset);
      result[j] = disk[rotatedPos]!;
    }

    return Object.freeze(result);
  }

  /**
   * Decrypts a ciphertext numerical vector back into a plaintext vector.
   *
   * Inversion Rule:
   * $$p_j = \pi_{o_{j \pmod M}}((\pi_{o_{j \pmod M}}^{-1}(c_j) - \delta) \pmod m)$$
   *
   * Negative residues are normalized via Euclidean modulo:
   * $$\text{mod}_m(x) = ((x \pmod m) + m) \pmod m$$
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ to allocate frozen immutable result vector.
   *
   * @param ciphertext Immutable numerical array of ciphertext letter indices in $[0, m-1]$.
   * @returns Deeply frozen immutable numerical array of recovered plaintext indices.
   * @throws {UnmappedNumberError} If any element is non-integer, non-finite, or outside $[0, m-1]$.
   *
   * @example
   * ```typescript
   * const plaintext = cipher.decrypt(ciphertext);
   * ```
   */
  decrypt(ciphertext: readonly number[]): readonly number[] {
    const len = ciphertext.length;
    if (len === 0) {
      return Object.freeze([]);
    }

    const result: number[] = new Array(len);
    for (let j = 0; j < len; j++) {
      const c = ciphertext[j]!;
      this.validateElement(c);

      const diskIdx = this.diskOrder[j % this.spindleLength]!;
      const disk = this.disks[diskIdx]!;
      const inv = this.inverseDisks[diskIdx]!;

      const pos = inv[c]!;
      const invertedPos = this.safeMod(pos - this.offset);
      result[j] = disk[invertedPos]!;
    }

    return Object.freeze(result);
  }

  /**
   * Executes a direct functional transformation pipeline (alias for `encrypt`).
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ auxiliary allocation.
   *
   * @param input Numerical vector to transform.
   * @returns Fresh frozen transformed numerical array.
   *
   * @example
   * ```typescript
   * const transformed = cipher.transform([1, 2, 3]).map(x => x % 22);
   * ```
   */
  transform(input: readonly number[]): readonly number[] {
    return this.encrypt(input);
  }

  /**
   * Retrieves the physical disk permutation array for a given disk index $k$.
   *
   * Complexity:
   * - Time Complexity: $O(1)$.
   * - Space Complexity: $O(1)$.
   *
   * @param diskIndex Physical disk index in $[0, D-1]$.
   * @returns Immutable numerical array representing the rim permutation of disk $k$.
   * @throws {VectorDimensionMismatchError} If diskIndex is out of bounds $[0, D-1]$.
   *
   * @example
   * ```typescript
   * const diskPermutation = cipher.getDiskAt(0);
   * ```
   */
  getDiskAt(diskIndex: number): readonly number[] {
    if (
      typeof diskIndex !== "number" ||
      !Number.isFinite(diskIndex) ||
      !Number.isInteger(diskIndex) ||
      diskIndex < 0 ||
      diskIndex >= this.diskCount
    ) {
      throw new VectorDimensionMismatchError({
        expectedLength: this.diskCount,
        actualLength: diskIndex,
        message: `Disk index ${diskIndex} out of bounds for available disks (0..${this.diskCount - 1})`,
      });
    }
    return this.disks[diskIndex]!;
  }

  /**
   * Retrieves the disk index mounted at a specific spindle position $j$.
   *
   * Complexity:
   * - Time Complexity: $O(1)$.
   * - Space Complexity: $O(1)$.
   *
   * @param spindleIndex Spindle position index in $[0, M-1]$.
   * @returns Physical disk index mounted at that spindle slot.
   * @throws {VectorDimensionMismatchError} If spindleIndex is out of bounds $[0, M-1]$.
   *
   * @example
   * ```typescript
   * const diskId = cipher.getDiskOrderAt(0);
   * ```
   */
  getDiskOrderAt(spindleIndex: number): number {
    if (
      typeof spindleIndex !== "number" ||
      !Number.isFinite(spindleIndex) ||
      !Number.isInteger(spindleIndex) ||
      spindleIndex < 0 ||
      spindleIndex >= this.spindleLength
    ) {
      throw new VectorDimensionMismatchError({
        expectedLength: this.spindleLength,
        actualLength: spindleIndex,
        message: `Spindle index ${spindleIndex} out of bounds for spindle length ${this.spindleLength}`,
      });
    }
    return this.diskOrder[spindleIndex]!;
  }

  /**
   * Retrieves the disk index mounted at a spindle position with negative indexing support.
   *
   * Complexity:
   * - Time Complexity: $O(1)$.
   * - Space Complexity: $O(1)$.
   *
   * @param index Spindle index (negative values count backwards from spindleLength $M$).
   * @returns Disk index or undefined if out of range $[-M, M-1]$.
   *
   * @example
   * ```typescript
   * const lastDisk = cipher.at(-1);
   * ```
   */
  at(index: number): number | undefined {
    const len = this.spindleLength;
    const resolvedIndex = index < 0 ? len + index : index;
    if (resolvedIndex < 0 || resolvedIndex >= len) {
      return undefined;
    }
    return this.diskOrder[resolvedIndex];
  }

  /**
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * @returns String summary e.g. "SpindleDisksPermutation(alphabetSize=22, diskCount=3, spindleLength=3, offset=4)".
   */
  toString(): string {
    return `SpindleDisksPermutation(alphabetSize=${this.alphabetSize}, diskCount=${this.diskCount}, spindleLength=${this.spindleLength}, offset=${this.offset})`;
  }

  /**
   * Serializes configuration state into a JSON-compatible record.
   *
   * @returns Plain object containing alphabetSize, diskCount, spindleLength, offset, diskOrder, and disks.
   */
  toJSON(): Record<string, unknown> {
    return {
      alphabetSize: this.alphabetSize,
      diskCount: this.diskCount,
      spindleLength: this.spindleLength,
      offset: this.offset,
      diskOrder: [...this.diskOrder],
      disks: this.disks.map((d) => [...d]),
    };
  }

  /**
   * Generates a diagnostic ASCII table representation of the spindle configuration and mappings.
   *
   * Complexity:
   * - Time Complexity: $O(M)$ where $M$ is spindleLength.
   * - Space Complexity: $O(M)$ string output buffer.
   *
   * @returns Multi-line ASCII table string showing spindle slot, disk index, and forward sample mapping.
   */
  toDebugTable(): string {
    const lines: string[] = [
      `SpindleDisksPermutation (alphabetSize=${this.alphabetSize}, diskCount=${this.diskCount}, spindleLength=${this.spindleLength}, offset=${this.offset})`,
      "Spindle Slot | Disk Index | Sample Mapping (0 -> c)",
      "-------------+------------+------------------------",
    ];

    for (let slot = 0; slot < this.spindleLength; slot++) {
      const diskIdx = this.diskOrder[slot]!;
      const disk = this.disks[diskIdx]!;
      const inv = this.inverseDisks[diskIdx]!;
      const sampleMapped = disk[this.safeMod(inv[0]! + this.offset)]!;

      const slotCol = slot.toString().padStart(12, " ");
      const diskCol = diskIdx.toString().padStart(10, " ");
      const mapCol = sampleMapped.toString().padStart(24, " ");
      lines.push(`${slotCol} | ${diskCol} | ${mapCol}`);
    }

    return lines.join("\n");
  }

  /**
   * Supports native `for...of` iteration over the mounted spindle disk sequence.
   *
   * @returns Iterator yielding physical disk indices in sequential spindle order.
   */
  *[Symbol.iterator](): Iterator<number> {
    yield* this.diskOrder;
  }
}
