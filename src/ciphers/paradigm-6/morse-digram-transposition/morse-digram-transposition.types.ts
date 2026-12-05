/**
 * Configuration options and domain type contracts for Morse Digram Transposition Quad (Morbit Cipher).
 *
 * Mathematical Foundations:
 * The Morbit Cipher is a classical fractionating substitution cipher based on Morse code.
 * It translates a Morse code transmission stream (dots, dashes, and letter/word separators)
 * into pairwise digrams $(s_{2i}, s_{2i+1}) \in \{\cdot, -, \times\}^2$.
 *
 * Since the ternary Morse alphabet $\mathcal{S} = \{\cdot, -, \times\}$ contains 3 discrete symbols,
 * the cartesian product $\mathcal{S}^2 = \mathcal{S} \times \mathcal{S}$ yields exactly $3^2 = 9$ distinct digram pairs:
 * $$\mathcal{S}^2 = \{(\cdot, \cdot), (\cdot, -), (\cdot, \times), (-, \cdot), (-, -), (-, \times), (\times, \cdot), (\times, -), (\times, \times)\}$$
 *
 * Formal Morbit Mapping:
 * A bijection (key permutation) $\sigma: \mathcal{S}^2 \to \{1, 2, \dots, 9\}$ assigns each of the 9 digram pairs
 * to a distinct decimal digit $d \in \{1, 2, \dots, 9\}$:
 * $$(s_{2i}, s_{2i+1}) \leftrightarrow d \in \{1, 2, \dots, 9\}$$
 *
 * Forward Transformation (Encryption):
 * 1. Plaintext numerical scalar vector $\mathbf{p} = (p_0, p_1, \dots, p_{N-1}) \in (\mathbb{Z}/m\mathbb{Z})^N$
 *    is translated into a concatenated Morse symbol stream:
 *    $$\mathbf{s} = \mu(p_0) \mathbin{\Vert} \times \mathbin{\Vert} \mu(p_1) \mathbin{\Vert} \times \dots \times \mathbin{\Vert} \mu(p_{N-1})$$
 *    where $\mu(p)$ maps a character scalar to its canonical Morse representation and $\times$ separates letters.
 * 2. If the length $|\mathbf{s}|$ is odd, the stream is padded with a separator symbol $\times$ so that $|\mathbf{s}| \equiv 0 \pmod 2$.
 * 3. The symbol stream is grouped into consecutive non-overlapping pairs $(s_{2i}, s_{2i+1})$ for $i \in [0, \frac{|\mathbf{s}|}{2} - 1]$.
 * 4. Each pair is substituted by its corresponding digit via $\sigma$:
 *    $$d_i = \sigma(s_{2i}, s_{2i+1})$$
 * 5. The resulting ciphertext is a stream of decimal digits:
 *    $$\mathbf{c} = (d_0, d_1, \dots, d_{L-1}) \quad \text{where } d_i \in \{1, \dots, 9\}$$
 *
 * Inverse Transformation (Decryption):
 * 1. Each ciphertext digit $d_i$ is inverted via $\sigma^{-1}$ into its assigned digram pair:
 *    $$d_i \mapsto (s_{2i}, s_{2i+1}) = \sigma^{-1}(d_i)$$
 * 2. The digrams are concatenated to reconstruct the original Morse symbol stream $\mathbf{s}$.
 * 3. The Morse stream is split by letter separators $\times$ into individual letter tokens.
 *    Any trailing padding separator $\times$ is cleanly discarded.
 * 4. Each Morse token is inverted through $\mu^{-1}$ to restore the original plaintext scalar:
 *    $$p_k = \mu^{-1}(\mathbf{s}_k)$$
 *
 * Modulo Ring $\mathbb{Z}/m\mathbb{Z}$ Euclidean Residue Normalization:
 * Ring normalization strictly applies Euclidean residue reduction:
 * $$\text{mod}_m(n) = ((n \pmod m) + m) \pmod m \in [0, m - 1]$$
 *
 * @module @geometry/matrix-sdk/ciphers/paradigm-6/morse-digram-transposition
 */

/**
 * Elementary ternary Morse code alphabet symbol.
 * - `"."` represents dot (dit)
 * - `"-"` represents dash (dah)
 * - `"x"` or `"/"` represents separator (space/boundary)
 */
export type MorseSymbol = "." | "-" | "x" | "/";

/**
 * String literal representation of the 9 canonical digram pairs.
 */
export type MorseDigram =
  | ".."
  | ".-"
  | "./"
  | ".x"
  | "-."
  | "--"
  | "-/"
  | "-x"
  | "/."
  | "x."
  | "/-"
  | "x-"
  | "//"
  | "xx";

/**
 * Configuration options record for MorseDigramTransposition.
 */
export interface MorseDigramConfig {
  /**
   * Bijective mapping from 9 possible Morse digrams to digits {1..9}.
   * Digrams: `..`, `.-`, `./` (or `.x`), `-.`, `--`, `-x` (or `-/-`), `x.` (or `/.`), `x-` (or `/-`), `xx` (or `//`).
   */
  readonly digramMapping?: Readonly<Record<string, number>>;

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

  /**
   * Symbol used to pad odd-length Morse streams to even length.
   *
   * @default "x"
   */
  readonly paddingSymbol?: string;

  /**
   * Optional columnar transposition key vector.
   */
  readonly transpositionKey?: readonly number[];
}

/**
 * Result contract encapsulating the immutable ciphertext vector produced by encryption.
 */
export interface EncryptResult {
  /**
   * Immutable numerical ciphertext vector containing Morbit decimal digits $\in \{1..9\}$.
   */
  readonly ciphertext: readonly number[];
}

/**
 * Result contract encapsulating the immutable plaintext vector recovered by decryption.
 */
export interface DecryptResult {
  /**
   * Immutable numerical plaintext vector containing recovered character scalars $\in \mathbb{Z}/m\mathbb{Z}$.
   */
  readonly plaintext: readonly number[];
}

/**
 * Public domain interface defining the complete functional contract of MorseDigramTransposition.
 *
 * Operates at Step 36 of the 50-step deciphering lifecycle (Paradigm 6: Fractionating & Coordinate Ciphers),
 * providing deterministic Morse digram fractionation and permutation over character vectors
 * while strictly preserving algebraic invariants in Ring $\mathbb{Z}/22\mathbb{Z}$.
 */
export interface MorseDigramTranspositionInterface {
  /**
   * Immutable snapshot of the resolved configuration record.
   */
  readonly config: MorseDigramConfig;

  /**
   * Deeply frozen mapping of the 9 Morse digram pairs to digits {1..9}.
   */
  readonly digramMapping: Readonly<Record<string, number>>;

  /**
   * Order of the modular quotient ring $\mathbb{Z}/m\mathbb{Z}$ (defaults to 22).
   */
  readonly modulus: number;

  /**
   * Letter separator token (default "x").
   */
  readonly letterSeparator: string;

  /**
   * Word separator token (default "xx").
   */
  readonly wordSeparator: string;

  /**
   * Symbol used to pad odd-length Morse streams (default "x").
   */
  readonly paddingSymbol: string;

  /**
   * Encrypts a plaintext numerical vector into a ciphertext vector of decimal digits.
   *
   * Transformation Rule:
   * 1. Plaintext scalars $p_i$ are converted to Morse code patterns.
   * 2. Patterns are joined with letter separator $\times$.
   * 3. Stream is padded to even length if odd.
   * 4. Digram pairs $(s_{2i}, s_{2i+1})$ are mapped to digits $d \in \{1..9\}$.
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
   * 1. Each digit is inverted to its 2-symbol digram $d_i \mapsto (s_{2i}, s_{2i+1})$.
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
   * Encodes a Morse string into Morbit digits by grouping into pairs and substituting.
   *
   * @param morse Morse string containing dots, dashes, and separators.
   * @returns Array of decimal digits $\in \{1..9\}$.
   */
  morseToDigits(morse: string): readonly number[];

  /**
   * Decodes an array of Morbit digits back into a Morse string.
   *
   * @param digits Array of decimal digits $\in \{1..9\}$.
   * @returns Reconstructed Morse string.
   */
  digitsToMorse(digits: readonly number[]): string;

  /**
   * Maps a single 2-symbol digram pair to its assigned digit.
   *
   * @param digram 2-character digram string (e.g. `".."` or `".-"`).
   * @returns Assigned decimal digit $\in \{1..9\}$.
   */
  digramToDigit(digram: string): number;

  /**
   * Inverts a decimal digit $\in \{1..9\}$ back to its assigned 2-symbol digram.
   *
   * @param digit Decimal digit in $[1..9]$.
   * @returns Associated 2-character digram string.
   */
  digitToDigram(digit: number): string;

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
   * Retrieves a digram mapping entry by index with negative indexing support.
   *
   * @param index Entry index in $[0..8]$ or $[-9..-1]$.
   * @returns Tuple [digram, digit] or undefined if index is out of bounds.
   */
  at(index: number): readonly [digram: string, digit: number] | undefined;

  /**
   * Formats the cipher instance into a descriptive diagnostic string.
   *
   * @returns Formatted summary string e.g. "MorseDigramTransposition(modulus=22, ...)".
   */
  toString(): string;

  /**
   * Serializes cipher configuration and state into a JSON-compatible record.
   *
   * @returns Plain object containing digramMapping and modulus.
   */
  toJSON(): Record<string, unknown>;

  /**
   * Generates a diagnostic ASCII table of the digram mappings.
   *
   * @returns Multi-line formatted ASCII table.
   */
  toDebugTable(): string;
}
