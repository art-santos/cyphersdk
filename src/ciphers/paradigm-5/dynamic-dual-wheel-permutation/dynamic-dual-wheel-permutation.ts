import {
  InvalidModulusError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
  ConstraintUnsatisfiableError,
} from "../../../domain/errors/index.ts";
import type {
  DynamicDualWheelsConfig,
  DynamicDualWheelPermutationInterface,
  EncryptResult,
  DecryptResult,
} from "./dynamic-dual-wheel-permutation.types.ts";

/**
 * Type guard verifying whether an unknown value conforms to the DynamicDualWheelsConfig shape.
 *
 * @param value Unknown value to inspect.
 * @returns True if value conforms to DynamicDualWheelsConfig.
 */
function isConfigObject(value: unknown): value is DynamicDualWheelsConfig {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    "leftAlphabet" in value &&
    "rightAlphabet" in value
  );
}

/**
 * Validates and normalizes the alphabet modulus parameter.
 *
 * Chaocipher nadir extraction occurs at $\lfloor m / 2 \rfloor$ and left wheel insertion
 * occurs at zenith + 2 (index 2). Therefore, $m \ge 4$ is required to provide distinct
 * zenith, insertion, and nadir positions.
 *
 * Complexity:
 * - Time Complexity: $O(1)$.
 * - Space Complexity: $O(1)$.
 *
 * @param alphabetSize Raw modulus candidate.
 * @returns Validated positive integer alphabet modulus.
 * @throws {InvalidModulusError} If modulus is not an integer >= 4.
 */
function validateAlphabetSize(alphabetSize: unknown): number {
  if (alphabetSize === undefined) {
    return 22;
  }
  if (
    typeof alphabetSize !== "number" ||
    !Number.isFinite(alphabetSize) ||
    !Number.isInteger(alphabetSize) ||
    alphabetSize < 4
  ) {
    throw new InvalidModulusError({
      message: `alphabetSize must be an integer >= 4. Received: ${String(alphabetSize)}`,
      modulus:
        typeof alphabetSize === "number" && Number.isFinite(alphabetSize)
          ? alphabetSize
          : 0,
    });
  }
  return alphabetSize;
}

/**
 * Validates and deeply freezes an alphabet wheel permutation array.
 *
 * Mathematical Guarantees:
 * - Ensures the array has length exactly equal to `alphabetSize`.
 * - Ensures every element is an integer in $[0, alphabetSize - 1]$.
 * - Ensures the array is a strict bijection (permutation with zero duplicates).
 *
 * Complexity:
 * - Time Complexity: $O(m)$ where $m$ is alphabetSize.
 * - Space Complexity: $O(m)$ for the frozen copy.
 *
 * @param alphabet Raw alphabet array candidate.
 * @param alphabetSize Validated alphabet ring modulus.
 * @param wheelName Descriptive name for error messages ("leftAlphabet" or "rightAlphabet").
 * @returns Deeply frozen permutation array.
 * @throws {VectorDimensionMismatchError} If alphabet is not an array or has incorrect length.
 * @throws {UnmappedNumberError} If any element is non-integer or out of bounds.
 * @throws {ConstraintUnsatisfiableError} If duplicates exist or the array is not a bijection.
 */
function validateAndFreezeAlphabet(
  alphabet: unknown,
  alphabetSize: number,
  wheelName: string
): readonly number[] {
  if (!Array.isArray(alphabet)) {
    throw new VectorDimensionMismatchError({
      message: `${wheelName} must be an array.`,
      expectedLength: alphabetSize,
      actualLength: 0,
    });
  }

  if (alphabet.length !== alphabetSize) {
    throw new VectorDimensionMismatchError({
      message: `${wheelName} must have length equal to alphabetSize (${alphabetSize}). Received: ${alphabet.length}.`,
      expectedLength: alphabetSize,
      actualLength: alphabet.length,
    });
  }

  const seen = new Set<number>();

  for (let i = 0; i < alphabet.length; i++) {
    const sym = alphabet[i];
    if (
      typeof sym !== "number" ||
      !Number.isFinite(sym) ||
      !Number.isInteger(sym) ||
      sym < 0 ||
      sym >= alphabetSize
    ) {
      throw new UnmappedNumberError({
        message: `${wheelName} contains invalid element at index ${i}: ${String(sym)}. Must be an integer in [0, ${alphabetSize - 1}].`,
        value: typeof sym === "number" ? sym : NaN,
        alphabetName: wheelName,
      });
    }

    if (seen.has(sym)) {
      throw new ConstraintUnsatisfiableError({
        message: `${wheelName} contains duplicate element: ${sym}. Wheel must be a strict permutation.`,
        constraintName: "PermutationBijection",
        details: { wheelName, duplicateValue: sym },
      });
    }
    seen.add(sym);
  }

  return Object.freeze([...alphabet]);
}

/**
 * Pure deterministic implementation of Dynamic Dual Wheel Permutation Quad (Chaocipher).
 *
 * Mathematical Mechanics:
 * Chaocipher employs two dynamic wheels (Left and Right) of size $m$ (default $m=22$ for Hebrew).
 * At each discrete step $t$:
 * 1. Plaintext $p_t$ is located on the Right wheel: $\text{pos} = \pi_{R, t}^{-1}(p_t)$.
 * 2. Ciphertext $c_t$ is read from the Left wheel at $\text{pos}$: $c_t = \pi_{L, t}(\text{pos})$.
 * 3. Right wheel is rotated until $p_t$ is at zenith (index 0). The letter at nadir ($\lfloor m/2 \rfloor$)
 *    is extracted and inserted at zenith + 1 (index 1).
 * 4. Left wheel is rotated until $c_t$ is at zenith (index 0). The letter at nadir ($\lfloor m/2 \rfloor$)
 *    is extracted and inserted at zenith + 2 (index 2).
 *
 * Dynamic Rotor Permutations:
 * $$\pi_{R, t+1} = \text{Permute}_R(\pi_{R, t}, p_t), \quad \pi_{L, t+1} = \text{Permute}_L(\pi_{L, t}, c_t)$$
 *
 * Modulo Ring Safety:
 * All character indices strictly satisfy residue reduction:
 * $$\text{mod}_m(n) = ((n \pmod m) + m) \pmod m$$
 *
 * Complexity:
 * - Time Complexity: $O(N \times m)$ for input message length $N$ and alphabet modulus $m$.
 * - Space Complexity: $O(N + m)$ auxiliary allocation for immutable frozen output vectors.
 *
 * @example
 * ```typescript
 * import { DynamicDualWheelPermutation } from "./dynamic-dual-wheel-permutation.ts";
 *
 * const left = [0, 1, 2, 3, ..., 21];
 * const right = [21, 20, 19, ..., 0];
 * const cipher = new DynamicDualWheelPermutation({ leftAlphabet: left, rightAlphabet: right });
 *
 * const ciphertext = cipher.encrypt([1, 13, 20]);
 * const decrypted = cipher.decrypt(ciphertext); // [1, 13, 20]
 * ```
 */
export class DynamicDualWheelPermutation
  implements DynamicDualWheelPermutationInterface, Iterable<number>
{
  /**
   * Complete immutable configuration record.
   */
  readonly config: DynamicDualWheelsConfig;

  /**
   * Modulus of the alphabet quotient ring $\mathbb{Z}/m\mathbb{Z}$.
   */
  readonly alphabetSize: number;

  /**
   * Immutable initial Left wheel permutation array.
   */
  readonly leftAlphabet: readonly number[];

  /**
   * Immutable initial Right wheel permutation array.
   */
  readonly rightAlphabet: readonly number[];

  /**
   * Instantiates a new DynamicDualWheelPermutation cipher from a configuration object.
   *
   * @param config Configuration options containing leftAlphabet, rightAlphabet, and optional alphabetSize.
   */
  constructor(config: DynamicDualWheelsConfig);

  /**
   * Instantiates a new DynamicDualWheelPermutation cipher directly from positional parameters.
   *
   * @param leftAlphabet Permutation array of the Left cylinder.
   * @param rightAlphabet Permutation array of the Right cylinder.
   * @param alphabetSize Optional alphabet ring modulus (defaults to 22).
   */
  constructor(
    leftAlphabet: readonly number[],
    rightAlphabet: readonly number[],
    alphabetSize?: number
  );

  /**
   * Internal constructor implementation resolving configuration or positional parameters.
   *
   * @param configOrLeft Configuration record or Left wheel permutation array.
   * @param maybeRight Right wheel permutation array if positional arguments are used.
   * @param maybeAlphabetSize Optional alphabet size if positional arguments are used.
   * @throws {VectorDimensionMismatchError} If alphabet arrays are missing or have incorrect lengths.
   * @throws {UnmappedNumberError} If any wheel elements are non-integers or out of bounds.
   * @throws {InvalidModulusError} If alphabetSize is less than 4 or non-integer.
   * @throws {ConstraintUnsatisfiableError} If wheels contain duplicate values.
   */
  constructor(
    configOrLeft: DynamicDualWheelsConfig | readonly number[],
    maybeRight?: readonly number[],
    maybeAlphabetSize?: number
  ) {
    let rawLeft: unknown;
    let rawRight: unknown;
    let rawAlphabetSize: unknown;

    if (isConfigObject(configOrLeft)) {
      rawLeft = configOrLeft.leftAlphabet;
      rawRight = configOrLeft.rightAlphabet;
      rawAlphabetSize = configOrLeft.alphabetSize;
    } else {
      rawLeft = configOrLeft;
      rawRight = maybeRight;
      rawAlphabetSize = maybeAlphabetSize;
    }

    const resolvedAlphabetSize = validateAlphabetSize(rawAlphabetSize);
    const frozenLeft = validateAndFreezeAlphabet(
      rawLeft,
      resolvedAlphabetSize,
      "leftAlphabet"
    );
    const frozenRight = validateAndFreezeAlphabet(
      rawRight,
      resolvedAlphabetSize,
      "rightAlphabet"
    );

    this.alphabetSize = resolvedAlphabetSize;
    this.leftAlphabet = frozenLeft;
    this.rightAlphabet = frozenRight;
    this.config = Object.freeze({
      leftAlphabet: frozenLeft,
      rightAlphabet: frozenRight,
      alphabetSize: resolvedAlphabetSize,
    });
  }

  /**
   * Static factory method to instantiate a new DynamicDualWheelPermutation cipher.
   *
   * Complexity:
   * - Time Complexity: $O(m)$ for wheel validation and cloning.
   * - Space Complexity: $O(m)$ for frozen configuration arrays.
   *
   * @param config Configuration options record.
   * @returns Newly instantiated DynamicDualWheelPermutation instance.
   *
   * @example
   * ```typescript
   * const cipher = DynamicDualWheelPermutation.create({
   *   leftAlphabet: left,
   *   rightAlphabet: right,
   *   alphabetSize: 22,
   * });
   * ```
   */
  static create(config: DynamicDualWheelsConfig): DynamicDualWheelPermutation;

  /**
   * Static factory method to instantiate a new DynamicDualWheelPermutation cipher via positional parameters.
   *
   * @param leftAlphabet Left wheel permutation array.
   * @param rightAlphabet Right wheel permutation array.
   * @param alphabetSize Optional alphabet ring modulus (default 22).
   * @returns Newly instantiated DynamicDualWheelPermutation instance.
   *
   * @example
   * ```typescript
   * const cipher = DynamicDualWheelPermutation.create(left, right, 22);
   * ```
   */
  static create(
    leftAlphabet: readonly number[],
    rightAlphabet: readonly number[],
    alphabetSize?: number
  ): DynamicDualWheelPermutation;

  /**
   * Static factory dispatcher implementation.
   *
   * @param configOrLeft Configuration record or Left wheel array.
   * @param maybeRight Right wheel array if positional arguments are used.
   * @param maybeAlphabetSize Alphabet modulus if positional arguments are used.
   * @returns Newly instantiated DynamicDualWheelPermutation instance.
   */
  static create(
    configOrLeft: DynamicDualWheelsConfig | readonly number[],
    maybeRight?: readonly number[],
    maybeAlphabetSize?: number
  ): DynamicDualWheelPermutation {
    if (isConfigObject(configOrLeft)) {
      return new DynamicDualWheelPermutation(configOrLeft);
    }
    return new DynamicDualWheelPermutation(
      configOrLeft,
      maybeRight ?? [],
      maybeAlphabetSize
    );
  }

  /**
   * Safely reduces an integer into the modular residue ring $\mathbb{Z}/m\mathbb{Z}$.
   *
   * Guarantees non-negative residue:
   * $$\text{safeMod}(n) = ((n \pmod m) + m) \pmod m \in [0, m - 1]$$
   *
   * Complexity:
   * - Time Complexity: $O(1)$.
   * - Space Complexity: $O(1)$.
   *
   * @param value Integer value to normalize.
   * @returns Positive residue in $[0, m - 1]$.
   */
  private safeMod(value: number): number {
    const m = this.alphabetSize;
    return ((value % m) + m) % m;
  }

  /**
   * Validates and normalizes an input symbol vector into the ring $\mathbb{Z}/m\mathbb{Z}$.
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ for normalized vector.
   *
   * @param input Raw input vector.
   * @param name Descriptive parameter name for error reporting.
   * @returns Array of integer residues in $[0, m - 1]$.
   * @throws {VectorDimensionMismatchError} If input is not an array.
   * @throws {UnmappedNumberError} If any element is non-finite or non-integer.
   */
  private validateAndNormalizeInput(
    input: unknown,
    name: string
  ): readonly number[] {
    if (!Array.isArray(input)) {
      throw new VectorDimensionMismatchError({
        message: `${name} must be an array.`,
        expectedLength: 1,
        actualLength: 0,
      });
    }

    const normalized: number[] = new Array<number>(input.length);
    for (let i = 0; i < input.length; i++) {
      const val = input[i];
      if (
        typeof val !== "number" ||
        !Number.isFinite(val) ||
        !Number.isInteger(val)
      ) {
        throw new UnmappedNumberError({
          message: `${name} contains invalid non-integer value at index ${i}: ${String(val)}.`,
          value: typeof val === "number" ? val : NaN,
          alphabetName: name,
        });
      }
      normalized[i] = this.safeMod(val);
    }

    return normalized;
  }

  /**
   * Permutes the Right wheel according to Chaocipher mechanical dynamics.
   *
   * Mathematical Steps:
   * 1. Rotate the wheel cyclically until symbol $p_t$ is at the zenith (index 0).
   * 2. Extract the letter at the nadir position ($\lfloor m / 2 \rfloor$).
   * 3. Insert the extracted nadir letter at position zenith + 1 (index 1), shifting
   *    intermediate letters between index 1 and nadir - 1 rightward by one slot.
   *
   * Complexity:
   * - Time Complexity: $O(m)$ where $m$ is alphabetSize.
   * - Space Complexity: $O(m)$ for the newly permuted array.
   *
   * @param wheel Current Right wheel permutation array.
   * @param symbol Plaintext symbol $p_t$ to align at zenith.
   * @returns Newly permuted Right wheel array.
   */
  private permuteRightWheel(
    wheel: readonly number[],
    symbol: number
  ): readonly number[] {
    const m = this.alphabetSize;
    const idx = wheel.indexOf(symbol);
    // 1. Rotate wheel so symbol is at zenith (index 0)
    const rotated: number[] = new Array<number>(m);
    for (let i = 0; i < m; i++) {
      rotated[i] = wheel[(idx + i) % m]!;
    }

    // 2. Extract letter at nadir position
    const nadirIdx = Math.floor(m / 2);
    const nadirVal = rotated[nadirIdx]!;

    // 3. Remove nadir element and insert at zenith + 1 (index 1)
    const nextWheel: number[] = new Array<number>(m);
    nextWheel[0] = rotated[0]!; // Zenith stays in place
    nextWheel[1] = nadirVal; // Nadir inserted at zenith + 1

    // Shift elements that were between index 1 and nadir - 1 into positions 2 to nadir
    for (let i = 1; i < nadirIdx; i++) {
      nextWheel[i + 1] = rotated[i]!;
    }

    // Elements past nadir remain in their relative positions
    for (let i = nadirIdx + 1; i < m; i++) {
      nextWheel[i] = rotated[i]!;
    }

    return nextWheel;
  }

  /**
   * Permutes the Left wheel according to Chaocipher mechanical dynamics.
   *
   * Mathematical Steps:
   * 1. Rotate the wheel cyclically until symbol $c_t$ is at the zenith (index 0).
   * 2. Extract the letter at the nadir position ($\lfloor m / 2 \rfloor$).
   * 3. Insert the extracted nadir letter at position zenith + 2 (index 2), shifting
   *    intermediate letters between index 2 and nadir - 1 rightward by one slot.
   *
   * Complexity:
   * - Time Complexity: $O(m)$ where $m$ is alphabetSize.
   * - Space Complexity: $O(m)$ for the newly permuted array.
   *
   * @param wheel Current Left wheel permutation array.
   * @param symbol Ciphertext symbol $c_t$ to align at zenith.
   * @returns Newly permuted Left wheel array.
   */
  private permuteLeftWheel(
    wheel: readonly number[],
    symbol: number
  ): readonly number[] {
    const m = this.alphabetSize;
    const idx = wheel.indexOf(symbol);
    // 1. Rotate wheel so symbol is at zenith (index 0)
    const rotated: number[] = new Array<number>(m);
    for (let i = 0; i < m; i++) {
      rotated[i] = wheel[(idx + i) % m]!;
    }

    // 2. Extract letter at nadir position
    const nadirIdx = Math.floor(m / 2);
    const nadirVal = rotated[nadirIdx]!;

    // 3. Remove nadir element and insert at zenith + 2 (index 2)
    const nextWheel: number[] = new Array<number>(m);
    nextWheel[0] = rotated[0]!; // Zenith stays in place
    nextWheel[1] = rotated[1]!; // Zenith + 1 stays in place
    nextWheel[2] = nadirVal; // Nadir inserted at zenith + 2

    // Shift elements that were between index 2 and nadir - 1 into positions 3 to nadir
    for (let i = 2; i < nadirIdx; i++) {
      nextWheel[i + 1] = rotated[i]!;
    }

    // Elements past nadir remain in their relative positions
    for (let i = nadirIdx + 1; i < m; i++) {
      nextWheel[i] = rotated[i]!;
    }

    return nextWheel;
  }

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector.
   *
   * Step-by-Step Algorithm:
   * At each character step $t \ge 0$:
   * 1. Locate plaintext symbol $p_t$ on the current Right wheel: $\text{pos} = \pi_{R, t}^{-1}(p_t)$.
   * 2. Extract ciphertext symbol $c_t$ from the current Left wheel at $\text{pos}$: $c_t = \pi_{L, t}(\text{pos})$.
   * 3. Advance Right wheel state: $\pi_{R, t+1} = \text{Permute}_R(\pi_{R, t}, p_t)$.
   * 4. Advance Left wheel state: $\pi_{L, t+1} = \text{Permute}_L(\pi_{L, t}, c_t)$.
   *
   * Complexity:
   * - Time Complexity: $O(N \times m)$ where $N$ is vector length and $m$ is alphabetSize.
   * - Space Complexity: $O(N + m)$ auxiliary allocation for output vector and rotor state.
   *
   * @param plaintext Input numerical vector in $\mathbb{Z}/m\mathbb{Z}$.
   * @returns Deeply frozen ciphertext vector in $\mathbb{Z}/m\mathbb{Z}$.
   * @throws {VectorDimensionMismatchError} If plaintext is not an array.
   * @throws {UnmappedNumberError} If any character is non-integer or non-finite.
   *
   * @example
   * ```typescript
   * const ciphertext = cipher.encrypt([1, 13, 20]);
   * ```
   */
  encrypt(plaintext: readonly number[]): readonly number[] {
    const normalized = this.validateAndNormalizeInput(plaintext, "plaintext");
    if (normalized.length === 0) {
      return Object.freeze([]);
    }

    let curLeft = this.leftAlphabet;
    let curRight = this.rightAlphabet;
    const ciphertext: number[] = new Array<number>(normalized.length);

    for (let t = 0; t < normalized.length; t++) {
      const p = normalized[t]!;
      const pos = curRight.indexOf(p);
      const c = curLeft[pos]!;
      ciphertext[t] = c;

      curRight = this.permuteRightWheel(curRight, p);
      curLeft = this.permuteLeftWheel(curLeft, c);
    }

    return Object.freeze(ciphertext);
  }

  /**
   * Decrypts a ciphertext numerical vector back into a plaintext vector.
   *
   * Step-by-Step Algorithm:
   * At each character step $t \ge 0$:
   * 1. Locate ciphertext symbol $c_t$ on the current Left wheel: $\text{pos} = \pi_{L, t}^{-1}(c_t)$.
   * 2. Extract plaintext symbol $p_t$ from the current Right wheel at $\text{pos}$: $p_t = \pi_{R, t}(\text{pos})$.
   * 3. Advance Right wheel state: $\pi_{R, t+1} = \text{Permute}_R(\pi_{R, t}, p_t)$.
   * 4. Advance Left wheel state: $\pi_{L, t+1} = \text{Permute}_L(\pi_{L, t}, c_t)$.
   *
   * Algebraic Inversion Guarantee:
   * Because both wheels advance with the exact same $(p_t, c_t)$ pair as during encryption:
   * $$\text{decrypt}(\text{encrypt}(P)) \equiv P$$
   *
   * Complexity:
   * - Time Complexity: $O(N \times m)$ where $N$ is vector length and $m$ is alphabetSize.
   * - Space Complexity: $O(N + m)$ auxiliary allocation for output vector and rotor state.
   *
   * @param ciphertext Enciphered numerical vector in $\mathbb{Z}/m\mathbb{Z}$.
   * @returns Deeply frozen plaintext vector in $\mathbb{Z}/m\mathbb{Z}$.
   * @throws {VectorDimensionMismatchError} If ciphertext is not an array.
   * @throws {UnmappedNumberError} If any character is non-integer or non-finite.
   *
   * @example
   * ```typescript
   * const decrypted = cipher.decrypt(ciphertext);
   * ```
   */
  decrypt(ciphertext: readonly number[]): readonly number[] {
    const normalized = this.validateAndNormalizeInput(ciphertext, "ciphertext");
    if (normalized.length === 0) {
      return Object.freeze([]);
    }

    let curLeft = this.leftAlphabet;
    let curRight = this.rightAlphabet;
    const plaintext: number[] = new Array<number>(normalized.length);

    for (let t = 0; t < normalized.length; t++) {
      const c = normalized[t]!;
      const pos = curLeft.indexOf(c);
      const p = curRight[pos]!;
      plaintext[t] = p;

      curRight = this.permuteRightWheel(curRight, p);
      curLeft = this.permuteLeftWheel(curLeft, c);
    }

    return Object.freeze(plaintext);
  }

  /**
   * Encrypts plaintext and encapsulates result in an `EncryptResult` contract.
   *
   * Complexity:
   * - Time Complexity: $O(N \times m)$.
   * - Space Complexity: $O(N + m)$.
   *
   * @param plaintext Sequence of plaintext symbol indices.
   * @returns EncryptResult containing frozen ciphertext.
   *
   * @example
   * ```typescript
   * const result = cipher.encryptDetailed([1, 13, 20]);
   * console.log(result.ciphertext);
   * ```
   */
  encryptDetailed(plaintext: readonly number[]): EncryptResult {
    return {
      ciphertext: this.encrypt(plaintext),
    };
  }

  /**
   * Decrypts ciphertext and encapsulates result in a `DecryptResult` contract.
   *
   * Complexity:
   * - Time Complexity: $O(N \times m)$.
   * - Space Complexity: $O(N + m)$.
   *
   * @param ciphertext Sequence of ciphertext symbol indices.
   * @returns DecryptResult containing frozen plaintext.
   *
   * @example
   * ```typescript
   * const result = cipher.decryptDetailed(ciphertext);
   * console.log(result.plaintext);
   * ```
   */
  decryptDetailed(ciphertext: readonly number[]): DecryptResult {
    return {
      plaintext: this.decrypt(ciphertext),
    };
  }

  /**
   * Executes a direct functional transformation pipeline (alias for encrypt).
   *
   * Complexity:
   * - Time Complexity: $O(N \times m)$.
   * - Space Complexity: $O(N + m)$.
   *
   * @param input Plaintext numerical vector.
   * @returns Transformed ciphertext vector.
   *
   * @example
   * ```typescript
   * const transformed = cipher.transform([1, 13, 20]).map(v => v % 22);
   * ```
   */
  transform(input: readonly number[]): readonly number[] {
    return this.encrypt(input);
  }

  /**
   * Retrieves an element from the initial Left wheel with negative index support.
   *
   * Complexity:
   * - Time Complexity: $O(1)$.
   * - Space Complexity: $O(1)$.
   *
   * @param index Position index (negative values count backwards from alphabetSize).
   * @returns Number symbol or undefined if out of range.
   *
   * @example
   * ```typescript
   * const firstChar = cipher.at(0);
   * const lastChar = cipher.at(-1);
   * ```
   */
  at(index: number): number | undefined {
    const len = this.alphabetSize;
    const resolvedIndex = index < 0 ? len + index : index;
    if (resolvedIndex < 0 || resolvedIndex >= len) {
      return undefined;
    }
    return this.leftAlphabet[resolvedIndex];
  }

  /**
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * Complexity:
   * - Time Complexity: $O(1)$.
   * - Space Complexity: $O(1)$.
   *
   * @returns String summary e.g. "DynamicDualWheelPermutation(alphabetSize=22)".
   */
  toString(): string {
    return `DynamicDualWheelPermutation(alphabetSize=${this.alphabetSize})`;
  }

  /**
   * Serializes cipher configuration state into a JSON-compatible record.
   *
   * Complexity:
   * - Time Complexity: $O(m)$.
   * - Space Complexity: $O(m)$.
   *
   * @returns Plain object containing alphabetSize, leftAlphabet, and rightAlphabet.
   */
  toJSON(): Record<string, unknown> {
    return {
      alphabetSize: this.alphabetSize,
      leftAlphabet: [...this.leftAlphabet],
      rightAlphabet: [...this.rightAlphabet],
    };
  }

  /**
   * Generates a diagnostic ASCII table representation of initial wheel states and markers.
   *
   * Complexity:
   * - Time Complexity: $O(m)$ where $m$ is alphabetSize.
   * - Space Complexity: $O(m)$ string buffer.
   *
   * @returns Multi-line ASCII table string showing slot, marker (Zenith/Nadir), and wheel values.
   */
  toDebugTable(): string {
    const nadir = Math.floor(this.alphabetSize / 2);
    const lines: string[] = [
      `DynamicDualWheelPermutation (alphabetSize=${this.alphabetSize})`,
      "Slot | Marker | Left Wheel | Right Wheel",
      "-----+--------+------------+------------",
    ];

    for (let slot = 0; slot < this.alphabetSize; slot++) {
      let marker = "      ";
      if (slot === 0) marker = "Zenith";
      else if (slot === 1) marker = "Zen+1 ";
      else if (slot === 2) marker = "Zen+2 ";
      else if (slot === nadir) marker = "Nadir ";

      const slotCol = slot.toString().padStart(4, " ");
      const markerCol = marker.padEnd(6, " ");
      const leftCol = this.leftAlphabet[slot]!.toString().padStart(10, " ");
      const rightCol = this.rightAlphabet[slot]!.toString().padStart(11, " ");

      lines.push(`${slotCol} | ${markerCol} | ${leftCol} | ${rightCol}`);
    }

    return lines.join("\n");
  }

  /**
   * Supports native `for...of` iteration over the initial Left wheel permutation array.
   *
   * @returns Iterator yielding numerical symbols of the Left wheel.
   */
  *[Symbol.iterator](): Iterator<number> {
    yield* this.leftAlphabet;
  }
}
