/**
 * Configuration options and domain type contracts for Morse Homophonic Fractionation Quad (Pollux Cipher).
 *
 * Mathematical Foundations:
 * The Pollux Cipher is a classical fractionating homophonic substitution cipher based on Morse code.
 * It maps the three discrete ternary Morse alphabet symbols—dot ($\cdot$), dash ($-$), and letter/word separator ($\times$)—
 * onto a partitioned set of decimal homophonic digits $D \subset \{0, 1, \dots, 9\}$.
 *
 * Formal Morse Homophonic Mapping:
 * Let $\mathcal{S} = \{\cdot, -, \times\}$ denote the ternary Morse alphabet.
 * Let the set of decimal digits $\mathcal{D} = \{0, 1, \dots, 9\}$ be partitioned into three pairwise disjoint,
 * non-empty subsets:
 * $$D_{\cdot}, D_-, D_{\times} \subset \mathcal{D}$$
 * such that:
 * $$D_{\cdot} \cap D_- = \emptyset, \quad D_{\cdot} \cap D_{\times} = \emptyset, \quad D_- \cap D_{\times} = \emptyset$$
 * and:
 * $$D_{\cdot} \cup D_- \cup D_{\times} = \{0, 1, \dots, 9\}$$
 *
 * Forward Transformation (Encryption):
 * 1. Plaintext numerical scalar vector $\mathbf{p} = (p_0, p_1, \dots, p_{N-1}) \in (\mathbb{Z}/m\mathbb{Z})^N$
 *    is translated into a concatenated Morse symbol stream:
 *    $$\mathbf{s} = \mu(p_0) \mathbin{\Vert} \times \mathbin{\Vert} \mu(p_1) \mathbin{\Vert} \times \dots \times \mathbin{\Vert} \mu(p_{N-1})$$
 *    where $\mu(p)$ maps a character scalar to its canonical Morse representation.
 * 2. Each ternary Morse symbol $s_k \in \mathbf{s}$ is substituted by a homophonic digit:
 *    $$s_k \mapsto d_k \in D_{s_k}$$
 * 3. The resulting ciphertext is a stream of decimal digits:
 *    $$\mathbf{c} = (d_0, d_1, \dots, d_{L-1})$$
 *
 * Inverse Transformation (Decryption):
 * 1. Each ciphertext digit $d_k$ is uniquely inverted back to its Morse symbol via the disjoint partition:
 *    $$d_k \mapsto s_k \in \{\cdot, -, \times\} \quad \text{where } d_k \in D_{s_k}$$
 * 2. The recovered Morse symbol stream $\mathbf{s}$ is tokenized by letter separators $\times$ (and word separators $\times\times$).
 * 3. Each reconstructed Morse code token is inverted through $\mu^{-1}$ to restore the original plaintext scalar:
 *    $$p_i = \mu^{-1}(\mathbf{s}_i)$$
 *
 * Modulo Ring $\mathbb{Z}/m\mathbb{Z}$ Euclidean Residue Normalization:
 * Ring normalization strictly applies Euclidean residue reduction:
 * $$\text{mod}_m(n) = ((n \pmod m) + m) \pmod m \in [0, m - 1]$$
 *
 * @module @geometry/matrix-sdk/ciphers/paradigm-6/morse-homophonic-fractionation
 */

/**
 * Elementary ternary Morse code alphabet symbol.
 * - `"."` represents dot (dit)
 * - `"-"` represents dash (dah)
 * - `"x"` represents separator (space/boundary)
 */
export type MorseSymbol = "." | "-" | "x";

/**
 * Configuration options record for MorseHomophonicFractionation.
 */
export interface MorseHomophonicConfig {
  /**
   * Set of decimal digits $\{0..9\}$ designated as homophones for dot ($\cdot$).
   * Must be disjoint from dashDigits and sepDigits.
   */
  readonly dotDigits: readonly number[];

  /**
   * Set of decimal digits $\{0..9\}$ designated as homophones for dash ($-$).
   * Must be disjoint from dotDigits and sepDigits.
   */
  readonly dashDigits: readonly number[];

  /**
   * Set of decimal digits $\{0..9\}$ designated as homophones for separator ($\times$).
   * Must be disjoint from dotDigits and dashDigits.
   */
  readonly sepDigits: readonly number[];

  /**
   * Order of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$.
   * Must be an integer $\ge 2$.
   *
   * @default 22 (Canonical Classical Hebrew Alphabet Ring)
   */
  readonly modulus?: number;

  /**
   * Optional custom mapping from character scalar indices to Morse code strings.
   * When omitted, defaults to canonical 22-letter Hebrew Morse code table.
   */
  readonly morseTable?: ReadonlyMap<number, string> | Record<number, string>;

  /**
   * Symbol used for letter separation in Morse text representations.
   *
   * @default "x"
   */
  readonly letterSeparator?: string;

  /**
   * Symbol used for word separation in Morse text representations.
   *
   * @default "xx"
   */
  readonly wordSeparator?: string;
}

/**
 * Result contract encapsulating the immutable ciphertext vector produced by encryption.
 */
export interface EncryptResult {
  /**
   * Immutable numerical ciphertext vector containing homophonic decimal digits.
   */
  readonly ciphertext: readonly number[];
}

/**
 * Result contract encapsulating the immutable plaintext vector recovered by decryption.
 */
export interface DecryptResult {
  /**
   * Immutable numerical plaintext vector containing recovered character scalars.
   */
  readonly plaintext: readonly number[];
}

/**
 * Public domain interface defining the complete functional contract of MorseHomophonicFractionation.
 *
 * Operates at Step 36 of the 50-step deciphering lifecycle (Paradigm 6: Fractionating & Coordinate Ciphers),
 * providing deterministic Morse fractionation and homophonic digit substitution over character vectors
 * while strictly preserving algebraic invariants in Ring $\mathbb{Z}/22\mathbb{Z}$.
 */
export interface MorseHomophonicFractionationInterface {
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: MorseHomophonicConfig;

  /**
   * Deeply frozen array of digits assigned to dot ($\cdot$).
   */
  readonly dotDigits: readonly number[];

  /**
   * Deeply frozen array of digits assigned to dash ($-$).
   */
  readonly dashDigits: readonly number[];

  /**
   * Deeply frozen array of digits assigned to separator ($\times$).
   */
  readonly sepDigits: readonly number[];

  /**
   * Order of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$ (defaults to 22).
   */
  readonly modulus: number;

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector of decimal digits.
   *
   * Transformation Rule:
   * 1. Each plaintext scalar $p_i$ is mapped to its Morse string $\mu(p_i)$.
   * 2. Letters are separated by separator symbols $\times$.
   * 3. Each symbol is mapped to a digit $d \in D_s$.
   *
   * Complexity:
   * - Time Complexity: $O(N)$ where $N$ is vector length.
   * - Space Complexity: $O(N)$ for allocated ciphertext vector.
   *
   * @param plaintext Immutable numerical array of plaintext letter indices.
   * @returns Deeply frozen immutable array of ciphertext digits.
   */
  encrypt(plaintext: readonly number[]): readonly number[];

  /**
   * Decrypts a ciphertext vector of decimal digits back into plaintext character scalars.
   *
   * Inversion Rule:
   * 1. Each digit is inverted to its Morse symbol $d_k \mapsto s_k \in \{\cdot, -, \times\}$.
   * 2. Morse symbols are split into letter tokens by separators $\times$.
   * 3. Each token is inverted to its plaintext scalar $p_i = \mu^{-1}(\mathbf{s}_i)$.
   *
   * Complexity:
   * - Time Complexity: $O(L)$ where $L$ is ciphertext length.
   * - Space Complexity: $O(N)$ for recovered plaintext array.
   *
   * @param ciphertext Immutable numerical array of ciphertext digits.
   * @returns Deeply frozen immutable array of recovered plaintext character scalars.
   */
  decrypt(ciphertext: readonly number[]): readonly number[];

  /**
   * Executes a direct functional transformation pipeline (alias for `encrypt`).
   *
   * @param input Numerical vector to transform.
   * @returns Fresh frozen transformed numerical vector.
   */
  transform(input: readonly number[]): readonly number[];

  /**
   * Encrypts plaintext and encapsulates result in an `EncryptResult` contract.
   *
   * @param plaintext Plaintext numerical vector.
   * @returns EncryptResult containing frozen ciphertext vector.
   */
  encryptDetailed(plaintext: readonly number[]): EncryptResult;

  /**
   * Decrypts ciphertext and encapsulates result in a `DecryptResult` contract.
   *
   * @param ciphertext Ciphertext numerical vector.
   * @returns DecryptResult containing frozen plaintext vector.
   */
  decryptDetailed(ciphertext: readonly number[]): DecryptResult;

  /**
   * Encrypts a string text into a ciphertext digit vector.
   *
   * @param text Plaintext text string.
   * @returns Frozen array of ciphertext digits.
   */
  encryptText(text: string): readonly number[];

  /**
   * Decrypts a ciphertext digit vector into a plaintext string.
   *
   * @param ciphertext Ciphertext digit vector.
   * @returns Decoded plaintext string.
   */
  decryptText(ciphertext: readonly number[]): string;

  /**
   * Converts a text string into a Morse code string representation.
   * Words are separated by word separators ("xx"), and letters by "x".
   *
   * @param text Input string.
   * @returns Formatted Morse code string.
   */
  textToMorse(text: string): string;

  /**
   * Converts a Morse code string back into text characters.
   *
   * @param morse Formatted Morse string with "x" and "xx" separators.
   * @returns Decoded plaintext string.
   */
  morseToText(morse: string): string;

  /**
   * Converts a numerical plaintext vector into a Morse code string.
   *
   * @param vector Plaintext scalar vector.
   * @returns Formatted Morse string.
   */
  vectorToMorse(vector: readonly number[]): string;

  /**
   * Inverts a Morse code string back into a numerical plaintext vector.
   *
   * @param morse Formatted Morse string.
   * @returns Recovered numerical vector.
   */
  morseToVector(morse: string): readonly number[];

  /**
   * Encodes a Morse string directly into homophonic digits.
   *
   * @param morse Morse string containing dots, dashes, and separators.
   * @returns Array of decimal digits.
   */
  morseToDigits(morse: string): readonly number[];

  /**
   * Decodes an array of homophonic digits back into a Morse string.
   *
   * @param digits Array of decimal digits.
   * @returns Reconstructed Morse string.
   */
  digitsToMorse(digits: readonly number[]): string;

  /**
   * Projects a single Morse symbol (dot, dash, or sep) to a candidate digit.
   *
   * @param symbol Morse symbol ('.', '-', or 'x').
   * @param index Optional sequence index for deterministic round-robin selection.
   * @returns Selected homophonic digit.
   */
  projectSymbol(symbol: MorseSymbol, index?: number): number;

  /**
   * Inverts a decimal digit back to its assigned Morse symbol.
   *
   * @param digit Decimal digit in [0..9].
   * @returns Associated Morse symbol ('.', '-', or 'x').
   */
  invertDigit(digit: number): MorseSymbol;

  /**
   * Computes the positive Euclidean modular residue for arbitrary numbers in $\mathbb{Z}/m\mathbb{Z}$.
   *
   * Formula:
   * $$((n \pmod m) + m) \pmod m$$
   *
   * @param value Integer or real value to normalize.
   * @param modulus Modular ring base $m$ (defaults to configured modulus).
   * @returns Non-negative Euclidean residue in $[0, m - 1]$.
   */
  safeMod(value: number, modulus?: number): number;

  /**
   * Retrieves a digit partition array by index with negative indexing support.
   * - Index 0 or -3: dotDigits
   * - Index 1 or -2: dashDigits
   * - Index 2 or -1: sepDigits
   *
   * @param index Partition index.
   * @returns Digit array or undefined if index is out of bounds.
   */
  at(index: number): readonly number[] | undefined;

  /**
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * @returns Formatted summary string e.g. "MorseHomophonicFractionation(dotDigits=[...], ...)".
   */
  toString(): string;

  /**
   * Serializes cipher configuration and state into a JSON-compatible record.
   *
   * @returns Plain object containing dotDigits, dashDigits, sepDigits, and modulus.
   */
  toJSON(): Record<string, unknown>;

  /**
   * Generates a diagnostic ASCII table of the digit partitions.
   *
   * @returns Multi-line formatted ASCII table.
   */
  toDebugTable(): string;
}
