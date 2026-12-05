import { Effect } from "effect";
import { InvalidModulusError, UnmappedNumberError } from "../../errors/index.ts";
import type { AlphabetTable, AlphabetVerificationOptions } from "./verify-alphabet-axiom.types.ts";

/**
 * Verifies that an AlphabetTable satisfies canonical alphabet axioms:
 * 1. Valid modulus: $m \ge 2$.
 * 2. Complete domain coverage: every expected index in $\mathcal{D} = \{0, \dots, m-1\}$ (if zero-indexed)
 *    or $\{1, \dots, m\}$ (if 1-indexed) maps to a non-empty character string.
 * 3. Optional bijectivity: $f: \mathcal{D} \to \Sigma$ is bijective ($|f(\mathcal{D})| = |\Sigma| = m$),
 *    ensuring injective character-to-number inverses.
 *
 * Mathematical Ring Constraints:
 * In @geometry/matrix-sdk, Hebrew alphabets operate in Ring $\mathbb{Z}/22\mathbb{Z}$ with safe
 * residue mapping $((n \pmod{22}) + 22) \pmod{22}$.
 *
 * Complexity:
 * - Time Complexity: $O(m)$ where $m$ is alphabet modulus.
 * - Space Complexity: $O(1)$ auxiliary memory.
 *
 * @param table The alphabet table to validate.
 * @param options Optional verification flags (e.g. requireBijection, zeroIndexed).
 * @returns An Effect yielding the validated `AlphabetTable` or failing with a DomainError.
 *
 * @example
 * ```typescript
 * import { Effect } from "effect";
 * import { verifyAlphabetAxiom } from "./verify-alphabet-axiom.ts";
 *
 * const hebrewTable = {
 *   name: "Hebrew22",
 *   modulus: 22,
 *   numToChar: new Map([[1, "א"], [22, "ת"]]),
 *   charToNum: new Map([["א", 1], ["ת", 22]])
 * };
 *
 * const program = verifyAlphabetAxiom(hebrewTable, { requireBijection: true });
 * ```
 */
export const verifyAlphabetAxiom = (
  table: AlphabetTable,
  options?: AlphabetVerificationOptions
): Effect.Effect<AlphabetTable, InvalidModulusError | UnmappedNumberError> =>
  Effect.gen(function* () {
    if (!table || typeof table.modulus !== "number" || table.modulus < 2) {
      return yield* Effect.fail(
        new InvalidModulusError({
          message: `Alphabet modulus must be >= 2, received ${table?.modulus}`,
          modulus: table?.modulus ?? 0,
        })
      );
    }

    const zeroIndexed = options?.zeroIndexed ?? table.zeroIndexed ?? false;
    const startIdx = zeroIndexed ? 0 : 1;
    const endIdx = zeroIndexed ? table.modulus - 1 : table.modulus;

    for (let i = startIdx; i <= endIdx; i++) {
      const char = table.numToChar?.get(i);
      if (!char || typeof char !== "string" || char.length === 0) {
        return yield* Effect.fail(
          new UnmappedNumberError({
            message: `Missing or invalid character mapping for index ${i} in alphabet '${table.name}'`,
            value: i,
            alphabetName: table.name,
          })
        );
      }
    }

    if (options?.requireBijection) {
      if (table.numToChar.size !== table.modulus) {
        return yield* Effect.fail(
          new UnmappedNumberError({
            message: `Bijection violation: numToChar size (${table.numToChar.size}) does not match modulus (${table.modulus})`,
            value: table.numToChar.size,
            alphabetName: table.name,
          })
        );
      }

      if (!table.charToNum || table.charToNum.size !== table.modulus) {
        return yield* Effect.fail(
          new UnmappedNumberError({
            message: `Bijection violation: charToNum size (${table.charToNum?.size ?? 0}) does not match modulus (${table.modulus})`,
            value: table.charToNum?.size ?? 0,
            alphabetName: table.name,
          })
        );
      }

      for (let i = startIdx; i <= endIdx; i++) {
        const char = table.numToChar.get(i)!;
        const reverseIdx = table.charToNum.get(char);
        if (reverseIdx !== i) {
          return yield* Effect.fail(
            new UnmappedNumberError({
              message: `Inversion mismatch for '${char}': forward index ${i} != reverse index ${reverseIdx}`,
              value: i,
              alphabetName: table.name,
            })
          );
        }
      }
    }

    return table;
  });
