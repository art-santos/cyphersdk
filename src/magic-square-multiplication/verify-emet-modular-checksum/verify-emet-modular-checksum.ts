import {
  EMET_STANDARD_GEMATRIA,
  type EmetModularChecksumResult,
  type VerifyEmetModularChecksumParams,
} from "./verify-emet-modular-checksum.types.ts";

export { EMET_STANDARD_GEMATRIA };

/**
 * Verifies the Emet (אֱמֶת) modular checksum and harmonic invariants.
 *
 * Evaluates the zero-knowledge message authentication code (MAC) properties of Emet:
 * - Computes the square root (rootSquare = Math.sqrt(gematria))
 * - Computes mod 22 (alphabet identity): ((gematria % 22) + 22) % 22
 * - Computes mod 34 (Jupiter magic constant remainder): ((gematria % 34) + 34) % 34
 * - Computes mod 37 (Genesis prime constant remainder): ((gematria % 37) + 37) % 37
 * - Evaluates circular harmonic congruence: mod22Identity === 1 && mod34Jupiter === 33 && mod37Genesis === 34
 *
 * This function is pure, deterministic, and side-effect-free.
 *
 * @param params Optional parameters containing the gematria value to verify (defaults to 441).
 * @returns A deeply frozen EmetModularChecksumResult object.
 * @throws TypeError or RangeError if gematria is not a non-negative finite integer.
 */
export function verifyEmetModularChecksum(
  params?: VerifyEmetModularChecksumParams
): EmetModularChecksumResult {
  const gematria =
    params && "gematria" in params && params.gematria !== undefined
      ? params.gematria
      : EMET_STANDARD_GEMATRIA;

  if (typeof gematria !== "number" || !Number.isFinite(gematria)) {
    throw new TypeError(
      `Invalid gematria: expected a finite number, received ${
        typeof gematria === "object" ? JSON.stringify(gematria) : String(gematria)
      }.`
    );
  }

  if (!Number.isInteger(gematria)) {
    throw new RangeError(
      `Invalid gematria: expected an integer, received ${gematria}.`
    );
  }

  if (gematria < 0) {
    throw new RangeError(
      `Invalid gematria: expected a non-negative integer, received ${gematria}.`
    );
  }

  const rootSquare = Math.sqrt(gematria);
  const mod22Identity = ((gematria % 22) + 22) % 22;
  const mod34Jupiter = ((gematria % 34) + 34) % 34;
  const mod37Genesis = ((gematria % 37) + 37) % 37;

  const isCircularHarmonySatisfied =
    mod22Identity === 1 && mod34Jupiter === 33 && mod37Genesis === 34;

  const res = {
    gematria,
    rootSquare,
    mod22Identity,
    mod34Jupiter,
    mod37Genesis,
    isCircularHarmonySatisfied,
  };

  Object.defineProperty(res, "gematriaEmet", {
    value: gematria,
    enumerable: false,
    writable: false,
    configurable: false,
  });

  Object.defineProperty(res, "mod22Checksum", {
    value: mod22Identity,
    enumerable: false,
    writable: false,
    configurable: false,
  });

  Object.defineProperty(res, "mod34Checksum", {
    value: mod34Jupiter,
    enumerable: false,
    writable: false,
    configurable: false,
  });

  Object.defineProperty(res, "mod37Checksum", {
    value: mod37Genesis,
    enumerable: false,
    writable: false,
    configurable: false,
  });

  Object.defineProperty(res, "isMultiplicativeIdentityMod22", {
    value: mod22Identity === 1,
    enumerable: false,
    writable: false,
    configurable: false,
  });

  Object.defineProperty(res, "isJupiterSubHarmonicMod34", {
    value: mod34Jupiter === 33,
    enumerable: false,
    writable: false,
    configurable: false,
  });

  Object.defineProperty(res, "isGenesisPrimeMod37", {
    value: mod37Genesis === 34,
    enumerable: false,
    writable: false,
    configurable: false,
  });

  return Object.freeze(res) as EmetModularChecksumResult;
}
