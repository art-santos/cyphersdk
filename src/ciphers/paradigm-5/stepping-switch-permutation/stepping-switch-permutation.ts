import {
  InvalidModulusError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
  ConstraintUnsatisfiableError,
} from "../../../domain/errors/index.ts";
import type {
  SteppingSwitchStage,
  SteppingSwitchConfig,
  SteppingSwitchPermutationInterface,
  EncryptResult,
  DecryptResult,
} from "./stepping-switch-permutation.types.ts";

/**
 * Type guard verifying whether an unknown value conforms to the SteppingSwitchConfig shape.
 *
 * @param value Unknown value to inspect.
 * @returns True if value conforms to SteppingSwitchConfig.
 */
function isConfigObject(value: unknown): value is SteppingSwitchConfig {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    "sixesIndices" in value &&
    "stages" in value &&
    "steppingIntervals" in value
  );
}

/**
 * Resolved internal metadata for an individual validated stepping switch stage.
 */
interface ResolvedStage {
  readonly original: SteppingSwitchStage;
  readonly width: number;
  readonly positionsCount: number;
  readonly isWireFirst: boolean;
  readonly initialPosition: number;
}

/**
 * Validates and normalizes the alphabet modulus parameter.
 *
 * @param alphabetSize Raw modulus candidate.
 * @returns Validated positive integer alphabet modulus.
 * @throws {InvalidModulusError} If modulus is not an integer >= 2.
 */
function validateAlphabetSize(alphabetSize: unknown): number {
  if (alphabetSize === undefined) {
    return 22;
  }
  if (
    typeof alphabetSize !== "number" ||
    !Number.isFinite(alphabetSize) ||
    !Number.isInteger(alphabetSize) ||
    alphabetSize < 2
  ) {
    throw new InvalidModulusError({
      message: `alphabetSize must be an integer >= 2. Received: ${String(alphabetSize)}`,
      modulus:
        typeof alphabetSize === "number" && Number.isFinite(alphabetSize)
          ? alphabetSize
          : 0,
    });
  }
  return alphabetSize;
}

/**
 * Validates and freezes the Sixes sub-alphabet index list.
 *
 * @param sixesIndices Raw indices list candidate.
 * @param alphabetSize Modulus of the alphabet ring.
 * @returns Deeply frozen array of unique Sixes indices.
 * @throws {VectorDimensionMismatchError} If sixesIndices is not an array or is empty.
 * @throws {UnmappedNumberError} If any index is out of bounds [0, alphabetSize - 1] or non-integer.
 * @throws {ConstraintUnsatisfiableError} If duplicates exist or Sixes covers the entire alphabet.
 */
function validateAndFreezeSixes(
  sixesIndices: unknown,
  alphabetSize: number
): readonly number[] {
  if (!Array.isArray(sixesIndices)) {
    throw new VectorDimensionMismatchError({
      message: "sixesIndices must be an array.",
      expectedLength: 1,
      actualLength: 0,
    });
  }

  if (sixesIndices.length === 0) {
    throw new VectorDimensionMismatchError({
      message: "sixesIndices cannot be empty.",
      expectedLength: 1,
      actualLength: 0,
    });
  }

  if (sixesIndices.length >= alphabetSize) {
    throw new ConstraintUnsatisfiableError({
      message: `sixesIndices length (${sixesIndices.length}) must be strictly less than alphabetSize (${alphabetSize}) to allow a non-empty Twenties sub-alphabet.`,
    });
  }

  const seen = new Set<number>();
  const cloned: number[] = [];

  for (let i = 0; i < sixesIndices.length; i++) {
    const val = sixesIndices[i];
    if (
      typeof val !== "number" ||
      !Number.isFinite(val) ||
      !Number.isInteger(val) ||
      val < 0 ||
      val >= alphabetSize
    ) {
      throw new UnmappedNumberError({
        message: `sixesIndices element at index ${i} is outside [0, ${alphabetSize - 1}]. Received: ${String(val)}`,
        value: typeof val === "number" ? val : NaN,
      });
    }

    if (seen.has(val)) {
      throw new ConstraintUnsatisfiableError({
        message: `sixesIndices contains duplicate index: ${val}`,
      });
    }

    seen.add(val);
    cloned.push(val);
  }

  return Object.freeze(cloned);
}

/**
 * Validates and deep freezes a collection of stepping switch uniselector stages.
 *
 * @param stages Raw stages input.
 * @param sixesCount Number of characters in the Sixes sub-alphabet.
 * @param twentiesCount Number of characters in the Twenties sub-alphabet.
 * @returns Tuple containing frozen stages and resolved stage metadata.
 * @throws {VectorDimensionMismatchError} If stages is invalid or dimensions do not match sub-alphabets.
 * @throws {UnmappedNumberError} If stage contacts contain invalid or out-of-range values.
 * @throws {ConstraintUnsatisfiableError} If contact wiring at any position is not a bijection.
 */
function validateAndFreezeStages(
  stages: unknown,
  sixesCount: number,
  twentiesCount: number
): {
  readonly frozenStages: readonly SteppingSwitchStage[];
  readonly resolvedStages: readonly ResolvedStage[];
} {
  if (!Array.isArray(stages)) {
    throw new VectorDimensionMismatchError({
      message: "stages must be an array of SteppingSwitchStage objects.",
      expectedLength: 1,
      actualLength: 0,
    });
  }

  if (stages.length === 0) {
    throw new VectorDimensionMismatchError({
      message: "stages cannot be empty.",
      expectedLength: 1,
      actualLength: 0,
    });
  }

  const frozenStages: SteppingSwitchStage[] = [];
  const resolvedStages: ResolvedStage[] = [];

  for (let s = 0; s < stages.length; s++) {
    const stage = stages[s];
    if (typeof stage !== "object" || stage === null) {
      throw new VectorDimensionMismatchError({
        message: `Stage at index ${s} is not a valid object.`,
        expectedLength: 1,
        actualLength: 0,
      });
    }

    const { levels, position } = stage as SteppingSwitchStage;

    if (
      typeof position !== "number" ||
      !Number.isFinite(position) ||
      !Number.isInteger(position) ||
      position < 0
    ) {
      throw new UnmappedNumberError({
        message: `Stage at index ${s} position must be a non-negative integer. Received: ${String(position)}`,
        value: typeof position === "number" ? position : NaN,
      });
    }

    if (!Array.isArray(levels) || levels.length === 0) {
      throw new VectorDimensionMismatchError({
        message: `Stage at index ${s} levels must be a non-empty 2D array.`,
        expectedLength: 1,
        actualLength: Array.isArray(levels) ? levels.length : 0,
      });
    }

    // Verify all rows are non-empty arrays of uniform length
    const expectedColLen = Array.isArray(levels[0]) ? levels[0].length : 0;
    if (expectedColLen === 0) {
      throw new VectorDimensionMismatchError({
        message: `Stage at index ${s} levels contains empty contact rows.`,
        expectedLength: 1,
        actualLength: 0,
      });
    }

    for (let r = 0; r < levels.length; r++) {
      const row = levels[r];
      if (!Array.isArray(row) || row.length !== expectedColLen) {
        throw new VectorDimensionMismatchError({
          message: `Stage at index ${s} has ragged levels matrix at row ${r}. Expected length: ${expectedColLen}, actual: ${Array.isArray(row) ? row.length : 0}`,
          expectedLength: expectedColLen,
          actualLength: Array.isArray(row) ? row.length : 0,
        });
      }
    }

    // Determine width and orientation
    let width = 0;
    let positionsCount = 0;
    let isWireFirst = true;

    if (levels.length === sixesCount) {
      width = sixesCount;
      positionsCount = expectedColLen;
      isWireFirst = true;
    } else if (levels.length === twentiesCount) {
      width = twentiesCount;
      positionsCount = expectedColLen;
      isWireFirst = true;
    } else if (expectedColLen === sixesCount) {
      width = sixesCount;
      positionsCount = levels.length;
      isWireFirst = false;
    } else if (expectedColLen === twentiesCount) {
      width = twentiesCount;
      positionsCount = levels.length;
      isWireFirst = false;
    } else {
      throw new VectorDimensionMismatchError({
        message: `Stage at index ${s} dimensions (${levels.length}x${expectedColLen}) do not match Sixes count (${sixesCount}) or Twenties count (${twentiesCount}).`,
        expectedLength: sixesCount,
        actualLength: levels.length,
      });
    }

    // Verify each rotational position presents a bijective permutation of [0, width - 1]
    for (let p = 0; p < positionsCount; p++) {
      const seen = new Set<number>();
      for (let w = 0; w < width; w++) {
        const contactVal = isWireFirst ? levels[w]![p]! : levels[p]![w]!;
        if (
          typeof contactVal !== "number" ||
          !Number.isFinite(contactVal) ||
          !Number.isInteger(contactVal) ||
          contactVal < 0 ||
          contactVal >= width
        ) {
          throw new UnmappedNumberError({
            message: `Stage at index ${s} contact at pos ${p}, wire ${w} is outside [0, ${width - 1}]. Received: ${String(contactVal)}`,
            value: typeof contactVal === "number" ? contactVal : NaN,
          });
        }
        if (seen.has(contactVal)) {
          throw new ConstraintUnsatisfiableError({
            message: `Stage at index ${s} position ${p} wiring is not a bijective permutation (duplicate contact ${contactVal}).`,
          });
        }
        seen.add(contactVal);
      }
    }

    const frozenLevels = Object.freeze(
      levels.map((row) => Object.freeze([...row]))
    );

    const frozenStage: SteppingSwitchStage = Object.freeze({
      levels: frozenLevels,
      position,
    });

    frozenStages.push(frozenStage);
    resolvedStages.push({
      original: frozenStage,
      width,
      positionsCount,
      isWireFirst,
      initialPosition: position,
    });
  }

  return {
    frozenStages: Object.freeze(frozenStages),
    resolvedStages: Object.freeze(resolvedStages),
  };
}

/**
 * Validates and deep freezes the stepping intervals array.
 *
 * @param steppingIntervals Raw stepping intervals candidate.
 * @returns Deeply frozen array of positive integer stepping intervals.
 * @throws {VectorDimensionMismatchError} If steppingIntervals is not an array.
 * @throws {InvalidModulusError} If any interval is not an integer >= 1.
 */
function validateAndFreezeIntervals(
  steppingIntervals: unknown
): readonly number[] {
  if (!Array.isArray(steppingIntervals)) {
    throw new VectorDimensionMismatchError({
      message: "steppingIntervals must be an array.",
      expectedLength: 1,
      actualLength: 0,
    });
  }

  const cloned: number[] = [];
  for (let i = 0; i < steppingIntervals.length; i++) {
    const val = steppingIntervals[i];
    if (
      typeof val !== "number" ||
      !Number.isFinite(val) ||
      !Number.isInteger(val) ||
      val < 1
    ) {
      throw new InvalidModulusError({
        message: `steppingIntervals at index ${i} must be an integer >= 1. Received: ${String(val)}`,
        modulus: typeof val === "number" && Number.isFinite(val) ? val : 0,
      });
    }
    cloned.push(val);
  }

  return Object.freeze(cloned);
}

/**
 * Evaluates the forward permutation mapping of an individual stepping switch uniselector stage.
 *
 * @param stage Resolved stage metadata and wiring matrices.
 * @param inputWire Zero-indexed input line in [0, width - 1].
 * @param currentPos Current rotational position of the uniselector.
 * @returns Output line in [0, width - 1].
 */
function evaluateForwardStage(
  stage: ResolvedStage,
  inputWire: number,
  currentPos: number
): number {
  const p =
    ((currentPos % stage.positionsCount) + stage.positionsCount) %
    stage.positionsCount;
  if (stage.isWireFirst) {
    return stage.original.levels[inputWire]![p]!;
  }
  return stage.original.levels[p]![inputWire]!;
}

/**
 * Evaluates the backward (inverse) permutation mapping of an individual stepping switch uniselector stage.
 *
 * @param stage Resolved stage metadata and wiring matrices.
 * @param outputWire Zero-indexed output line in [0, width - 1].
 * @param currentPos Current rotational position of the uniselector.
 * @returns Recovered input line in [0, width - 1].
 */
function evaluateBackwardStage(
  stage: ResolvedStage,
  outputWire: number,
  currentPos: number
): number {
  const p =
    ((currentPos % stage.positionsCount) + stage.positionsCount) %
    stage.positionsCount;
  const width = stage.width;

  if (stage.isWireFirst) {
    for (let w = 0; w < width; w++) {
      if (stage.original.levels[w]![p] === outputWire) {
        return w;
      }
    }
  } else {
    for (let w = 0; w < width; w++) {
      if (stage.original.levels[p]![w] === outputWire) {
        return w;
      }
    }
  }

  return outputWire;
}

/**
 * Pure deterministic implementation of Stepping Switch Permutation Quad (Japanese Purple / 97-shiki).
 *
 * Architecture & Step 35 Positioning:
 * Operates at Step 35 of the 50-step deciphering lifecycle (Paradigm 5: Mechanical Rotor,
 * Pin-Wheel & Stepping Machines), providing deterministic encryption and decryption transformations
 * over character vectors while preserving algebraic invariants in Ring $\mathbb{Z}/22\mathbb{Z}$.
 *
 * Dual Isolated Sub-Alphabet Mechanics:
 * Divides the alphabet into two isolated sub-alphabets:
 * 1. Sixes ($\mathcal{S}$): Typically 6 characters (vowels).
 * 2. Twenties ($\mathcal{T}$): Complementary $m - |\mathcal{S}|$ characters (consonants).
 * Characters in Sixes encipher strictly to Sixes; characters in Twenties encipher strictly to Twenties.
 *
 * Stepping Switch Cascade:
 * The Twenties cascade through multiple uniselector stages (Fast, Medium, Slow) advancing
 * non-linearly according to configured stepping intervals.
 *
 * @example
 * ```typescript
 * import { SteppingSwitchPermutation } from "./stepping-switch-permutation.ts";
 *
 * const cipher = new SteppingSwitchPermutation({
 *   sixesIndices: [0, 4, 8, 14, 20],
 *   stages: [...],
 *   steppingIntervals: [1, 25, 625],
 *   alphabetSize: 22,
 * });
 * const ciphertext = cipher.encrypt([0, 4, 1, 2]);
 * const recovered = cipher.decrypt(ciphertext); // [0, 4, 1, 2]
 * ```
 */
export class SteppingSwitchPermutation
  implements SteppingSwitchPermutationInterface, Iterable<number>
{
  /**
   * Resolved immutable configuration record.
   */
  readonly config: SteppingSwitchConfig;

  /**
   * Immutable list of character indices assigned to the Sixes sub-alphabet $\mathcal{S}$.
   */
  readonly sixesIndices: readonly number[];

  /**
   * Immutable collection of stepping switch uniselector stages.
   */
  readonly stages: readonly SteppingSwitchStage[];

  /**
   * Immutable stepping intervals controlling stage rotation rates.
   */
  readonly steppingIntervals: readonly number[];

  /**
   * Order of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$.
   */
  readonly alphabetSize: number;

  /**
   * Number of characters in the Sixes sub-alphabet $|\mathcal{S}|$.
   */
  readonly sixesCount: number;

  /**
   * Number of characters in the Twenties sub-alphabet $|\mathcal{T}|$.
   */
  readonly twentiesCount: number;

  /**
   * Total number of configured stepping switch stages.
   */
  readonly stageCount: number;

  // Internal pre-calculated sub-alphabet sets and stage partitions
  private readonly sixesSet: ReadonlySet<number>;
  private readonly twentiesIndices: readonly number[];
  private readonly sixesStageIndices: readonly number[];
  private readonly twentiesStageIndices: readonly number[];
  private readonly resolvedStages: readonly ResolvedStage[];

  /**
   * Constructs a new SteppingSwitchPermutation instance.
   *
   * @param config Complete configuration options record.
   */
  constructor(config: SteppingSwitchConfig);
  /**
   * Constructs a new SteppingSwitchPermutation instance using positional parameters.
   *
   * @param sixesIndices Indices of Sixes sub-alphabet characters.
   * @param stages Stepping switch uniselector stage definitions.
   * @param steppingIntervals Stepping intervals for each stage.
   * @param alphabetSize Modulus of alphabet ring (default 22).
   */
  constructor(
    sixesIndices: readonly number[],
    stages: readonly SteppingSwitchStage[],
    steppingIntervals: readonly number[],
    alphabetSize?: number
  );
  constructor(
    configOrSixes: SteppingSwitchConfig | readonly number[],
    stagesParam?: readonly SteppingSwitchStage[],
    intervalsParam?: readonly number[],
    alphabetSizeParam?: number
  ) {
    let rawSixes: unknown;
    let rawStages: unknown;
    let rawIntervals: unknown;
    let rawAlphabetSize: unknown;

    if (isConfigObject(configOrSixes)) {
      rawSixes = configOrSixes.sixesIndices;
      rawStages = configOrSixes.stages;
      rawIntervals = configOrSixes.steppingIntervals;
      rawAlphabetSize = configOrSixes.alphabetSize;
    } else {
      rawSixes = configOrSixes;
      rawStages = stagesParam;
      rawIntervals = intervalsParam;
      rawAlphabetSize = alphabetSizeParam;
    }

    this.alphabetSize = validateAlphabetSize(rawAlphabetSize);
    this.sixesIndices = validateAndFreezeSixes(rawSixes, this.alphabetSize);
    this.sixesCount = this.sixesIndices.length;
    this.twentiesCount = this.alphabetSize - this.sixesCount;

    this.sixesSet = new Set(this.sixesIndices);

    // Build Twenties indices in ascending order
    const twenties: number[] = [];
    for (let c = 0; c < this.alphabetSize; c++) {
      if (!this.sixesSet.has(c)) {
        twenties.push(c);
      }
    }
    this.twentiesIndices = Object.freeze(twenties);

    // Validate stages
    const { frozenStages, resolvedStages } = validateAndFreezeStages(
      rawStages,
      this.sixesCount,
      this.twentiesCount
    );
    this.stages = frozenStages;
    this.resolvedStages = resolvedStages;
    this.stageCount = this.stages.length;

    this.steppingIntervals = validateAndFreezeIntervals(rawIntervals);

    // Partition stages into Sixes vs Twenties pipelines
    const sixesStages: number[] = [];
    const twentiesStages: number[] = [];

    for (let s = 0; s < this.stageCount; s++) {
      const res = this.resolvedStages[s]!;
      if (this.sixesCount === this.twentiesCount && this.stageCount >= 2) {
        if (s === 0) {
          sixesStages.push(s);
        } else {
          twentiesStages.push(s);
        }
      } else if (res.width === this.sixesCount) {
        sixesStages.push(s);
      } else if (res.width === this.twentiesCount) {
        twentiesStages.push(s);
      }
    }

    this.sixesStageIndices = Object.freeze(sixesStages);
    this.twentiesStageIndices = Object.freeze(twentiesStages);

    this.config = Object.freeze({
      sixesIndices: this.sixesIndices,
      stages: this.stages,
      steppingIntervals: this.steppingIntervals,
      alphabetSize: this.alphabetSize,
    });
  }

  /**
   * Static factory method creating a new SteppingSwitchPermutation instance.
   *
   * @param config Stepping switch configuration options.
   * @returns Newly initialized immutable SteppingSwitchPermutation instance.
   */
  static create(config: SteppingSwitchConfig): SteppingSwitchPermutation {
    return new SteppingSwitchPermutation(config);
  }

  /**
   * Safe Euclidean modulo ring reduction.
   *
   * @param val Integer to normalize into [0, alphabetSize - 1].
   * @returns Non-negative residue in [0, alphabetSize - 1].
   */
  private safeMod(val: number): number {
    return ((val % this.alphabetSize) + this.alphabetSize) % this.alphabetSize;
  }

  /**
   * Computes the rotational position of stage $k$ at character time step $t \ge 0$.
   *
   * @param stageIndex Index of the stage in `stages`.
   * @param step Non-negative character step $t \ge 0$.
   * @returns Rotational position of stage at step $t$.
   */
  private getStagePositionAt(stageIndex: number, step: number): number {
    const stage = this.resolvedStages[stageIndex]!;
    let interval = 1;

    if (
      this.stages.length === 4 &&
      this.steppingIntervals.length === 3 &&
      stageIndex > 0
    ) {
      interval = this.steppingIntervals[stageIndex - 1] ?? 1;
    } else if (stageIndex < this.steppingIntervals.length) {
      interval = this.steppingIntervals[stageIndex] ?? 1;
    } else if (this.steppingIntervals.length > 0) {
      interval = this.steppingIntervals[0] ?? 1;
    }

    const advance = Math.floor(step / interval);
    return (
      ((stage.initialPosition + advance) % stage.positionsCount) +
      stage.positionsCount
    ) % stage.positionsCount;
  }

  /**
   * Validates an input character vector.
   *
   * @param vector Numerical vector to validate.
   * @param context Operation name for error messages.
   * @throws {VectorDimensionMismatchError} If vector is not an array.
   * @throws {UnmappedNumberError} If any element is non-integer or outside [0, alphabetSize - 1].
   */
  private validateVector(vector: readonly number[], context: string): void {
    if (!Array.isArray(vector)) {
      throw new VectorDimensionMismatchError({
        message: `${context} input must be an array.`,
        expectedLength: 1,
        actualLength: 0,
      });
    }

    for (let i = 0; i < vector.length; i++) {
      const val = vector[i];
      if (
        typeof val !== "number" ||
        !Number.isFinite(val) ||
        !Number.isInteger(val) ||
        val < 0 ||
        val >= this.alphabetSize
      ) {
        throw new UnmappedNumberError({
          message: `${context} element at index ${i} is outside [0, ${this.alphabetSize - 1}]. Received: ${String(val)}`,
          value: typeof val === "number" ? val : NaN,
        });
      }
    }
  }

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable numerical array of ciphertext letter indices.
   */
  encrypt(plaintext: readonly number[]): readonly number[] {
    this.validateVector(plaintext, "encrypt");
    if (plaintext.length === 0) {
      return Object.freeze([]);
    }

    const ciphertext = new Array<number>(plaintext.length);

    for (let t = 0; t < plaintext.length; t++) {
      const p = plaintext[t]!;

      if (this.sixesSet.has(p)) {
        let v = this.sixesIndices.indexOf(p);
        for (let i = 0; i < this.sixesStageIndices.length; i++) {
          const sIdx = this.sixesStageIndices[i]!;
          const stage = this.resolvedStages[sIdx]!;
          const pos = this.getStagePositionAt(sIdx, t);
          v = evaluateForwardStage(stage, v, pos);
        }
        ciphertext[t] = this.sixesIndices[v]!;
      } else {
        let w = this.twentiesIndices.indexOf(p);
        for (let i = 0; i < this.twentiesStageIndices.length; i++) {
          const sIdx = this.twentiesStageIndices[i]!;
          const stage = this.resolvedStages[sIdx]!;
          const pos = this.getStagePositionAt(sIdx, t);
          w = evaluateForwardStage(stage, w, pos);
        }
        ciphertext[t] = this.twentiesIndices[w]!;
      }
    }

    return Object.freeze(ciphertext);
  }

  /**
   * Decrypts a ciphertext numerical vector back into the original plaintext vector.
   *
   * @param ciphertext Immutable numerical array of ciphertext letter indices.
   * @returns Deeply frozen immutable numerical array of recovered plaintext indices.
   */
  decrypt(ciphertext: readonly number[]): readonly number[] {
    this.validateVector(ciphertext, "decrypt");
    if (ciphertext.length === 0) {
      return Object.freeze([]);
    }

    const plaintext = new Array<number>(ciphertext.length);

    for (let t = 0; t < ciphertext.length; t++) {
      const c = ciphertext[t]!;

      if (this.sixesSet.has(c)) {
        let v = this.sixesIndices.indexOf(c);
        for (let i = this.sixesStageIndices.length - 1; i >= 0; i--) {
          const sIdx = this.sixesStageIndices[i]!;
          const stage = this.resolvedStages[sIdx]!;
          const pos = this.getStagePositionAt(sIdx, t);
          v = evaluateBackwardStage(stage, v, pos);
        }
        plaintext[t] = this.sixesIndices[v]!;
      } else {
        let w = this.twentiesIndices.indexOf(c);
        for (let i = this.twentiesStageIndices.length - 1; i >= 0; i--) {
          const sIdx = this.twentiesStageIndices[i]!;
          const stage = this.resolvedStages[sIdx]!;
          const pos = this.getStagePositionAt(sIdx, t);
          w = evaluateBackwardStage(stage, w, pos);
        }
        plaintext[t] = this.twentiesIndices[w]!;
      }
    }

    return Object.freeze(plaintext);
  }

  /**
   * Executes a direct functional transformation pipeline (alias for `encrypt`).
   *
   * @param input Plaintext numerical vector.
   * @returns Deeply frozen transformed numerical array.
   */
  transform(input: readonly number[]): readonly number[] {
    return this.encrypt(input);
  }

  /**
   * Encrypts plaintext and encapsulates result in an `EncryptResult` contract.
   *
   * @param plaintext Plaintext numerical vector.
   * @returns EncryptResult containing frozen ciphertext.
   */
  encryptDetailed(plaintext: readonly number[]): EncryptResult {
    return Object.freeze({
      ciphertext: this.encrypt(plaintext),
    });
  }

  /**
   * Decrypts ciphertext and encapsulates result in a `DecryptResult` contract.
   *
   * @param ciphertext Ciphertext numerical vector.
   * @returns DecryptResult containing frozen plaintext.
   */
  decryptDetailed(ciphertext: readonly number[]): DecryptResult {
    return Object.freeze({
      plaintext: this.decrypt(ciphertext),
    });
  }

  /**
   * Retrieves the enciphered result of character index at step 0 with negative indexing support.
   *
   * @param index Character index in [-alphabetSize, alphabetSize - 1].
   * @returns Enciphered character value or undefined if out of bounds.
   */
  at(index: number): number | undefined {
    let resolvedIndex = index;
    if (resolvedIndex < 0) {
      resolvedIndex = this.alphabetSize + resolvedIndex;
    }
    if (resolvedIndex < 0 || resolvedIndex >= this.alphabetSize) {
      return undefined;
    }
    return this.encrypt([resolvedIndex])[0];
  }

  /**
   * Native Iterable implementation generating enciphered characters for [0..alphabetSize - 1] at step 0.
   */
  [Symbol.iterator](): Iterator<number> {
    let current = 0;
    const max = this.alphabetSize;
    const cipher = this;

    return {
      next(): IteratorResult<number> {
        if (current < max) {
          const value = cipher.encrypt([current])[0]!;
          current++;
          return { done: false, value };
        }
        return { done: true, value: undefined };
      },
    };
  }

  /**
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * @returns String summary e.g. "SteppingSwitchPermutation(...)".
   */
  toString(): string {
    return `SteppingSwitchPermutation(alphabetSize=${this.alphabetSize}, sixesCount=${this.sixesCount}, twentiesCount=${this.twentiesCount}, stageCount=${this.stageCount})`;
  }

  /**
   * Serializes configuration state into a JSON-compatible record.
   *
   * @returns Plain object containing serialized state.
   */
  toJSON(): Record<string, unknown> {
    return Object.freeze({
      alphabetSize: this.alphabetSize,
      sixesIndices: this.sixesIndices,
      sixesCount: this.sixesCount,
      twentiesCount: this.twentiesCount,
      stageCount: this.stageCount,
      steppingIntervals: this.steppingIntervals,
      stages: this.stages,
    });
  }

  /**
   * Generates a diagnostic ASCII matrix representation of the stepping switches.
   *
   * @param steps Optional number of character steps to visualize (default 10).
   * @returns Multi-line ASCII table string.
   */
  toDebugTable(steps = 10): string {
    const lines: string[] = [
      `=== SteppingSwitchPermutation (alphabetSize=${this.alphabetSize}, sixes=${this.sixesCount}, twenties=${this.twentiesCount}, stages=${this.stageCount}) ===`,
      "Step | Stage Positions | Sample Six Enc | Sample Twenty Enc",
      "----------------------------------------------------------------",
    ];

    const sampleSix = this.sixesIndices[0] ?? 0;
    const sampleTwenty = this.twentiesIndices[0] ?? 1;

    for (let s = 0; s < steps; s++) {
      const positions = this.resolvedStages
        .map((_, idx) => this.getStagePositionAt(idx, s))
        .join(", ");
      const encSix = this.encrypt([sampleSix])[0];
      const encTwenty = this.encrypt([sampleTwenty])[0];
      lines.push(
        `${String(s).padStart(4)} | [${positions}] | ${sampleSix} -> ${encSix} | ${sampleTwenty} -> ${encTwenty}`
      );
    }

    return lines.join("\n");
  }
}
