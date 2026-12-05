import {
  InvalidModulusError,
  UnmappedNumberError,
  VectorDimensionMismatchError,
} from "../../../domain/errors/index.ts";
import type {
  WheelCylinder,
  SplitPinTeleprinterConfig,
  SplitPinWheelTeleprinterInterface,
  EncryptResult,
  DecryptResult,
} from "./split-pin-wheel-teleprinter.types.ts";

/**
 * Validates whether an unknown value conforms to the SplitPinTeleprinterConfig record shape.
 */
function isConfigObject(value: unknown): value is SplitPinTeleprinterConfig {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    "chiWheels" in value &&
    "psiWheels" in value &&
    "motorWheels" in value
  );
}

/**
 * Validates and deep freezes a collection of wheel cylinders.
 */
function validateAndFreezeWheels(
  wheels: unknown,
  bankName: string,
  allowEmpty = false
): readonly WheelCylinder[] {
  if (!Array.isArray(wheels)) {
    throw new VectorDimensionMismatchError({
      message: `${bankName} must be an array of WheelCylinder definitions.`,
      expectedLength: 1,
      actualLength: 0,
    });
  }

  if (!allowEmpty && wheels.length === 0) {
    throw new VectorDimensionMismatchError({
      message: `${bankName} cannot be empty.`,
      expectedLength: 1,
      actualLength: 0,
    });
  }

  const frozenWheels: WheelCylinder[] = [];

  for (let w = 0; w < wheels.length; w++) {
    const wheel = wheels[w];
    if (typeof wheel !== "object" || wheel === null) {
      throw new VectorDimensionMismatchError({
        message: `${bankName} wheel at index ${w} is not a valid object.`,
        expectedLength: 1,
        actualLength: 0,
      });
    }

    const { size, pins, position } = wheel as WheelCylinder;

    if (
      typeof size !== "number" ||
      !Number.isFinite(size) ||
      !Number.isInteger(size) ||
      size < 1
    ) {
      throw new InvalidModulusError({
        message: `${bankName} wheel at index ${w} size must be an integer >= 1. Received: ${String(size)}`,
        modulus: typeof size === "number" && Number.isFinite(size) ? size : 0,
      });
    }

    if (!Array.isArray(pins) || pins.length !== size) {
      throw new VectorDimensionMismatchError({
        message: `${bankName} wheel at index ${w} pins length must match size ${size}.`,
        expectedLength: size,
        actualLength: Array.isArray(pins) ? pins.length : 0,
      });
    }

    for (let p = 0; p < pins.length; p++) {
      const pin = pins[p];
      if (
        typeof pin !== "number" ||
        !Number.isInteger(pin) ||
        (pin !== 0 && pin !== 1)
      ) {
        throw new UnmappedNumberError({
          message: `${bankName} wheel at index ${w} pin at ${p} must be 0 or 1.`,
          value: typeof pin === "number" ? pin : NaN,
        });
      }
    }

    if (
      typeof position !== "number" ||
      !Number.isInteger(position) ||
      position < 0 ||
      position >= size
    ) {
      throw new UnmappedNumberError({
        message: `${bankName} wheel at index ${w} position must be within [0, ${size - 1}]. Received: ${String(position)}`,
        value: typeof position === "number" ? position : NaN,
      });
    }

    frozenWheels.push(
      Object.freeze({
        size,
        pins: Object.freeze([...pins]),
        position,
      })
    );
  }

  return Object.freeze(frozenWheels);
}

/**
 * SplitPinWheelTeleprinter provides a deterministic implementation of the 12-wheel
 * Lorenz SZ40/42 stream cipher ("Tunny") over Ring Z/mZ.
 */
export class SplitPinWheelTeleprinter
  implements SplitPinWheelTeleprinterInterface, Iterable<number>
{
  readonly config: SplitPinTeleprinterConfig;
  readonly chiWheels: readonly WheelCylinder[];
  readonly psiWheels: readonly WheelCylinder[];
  readonly motorWheels: readonly WheelCylinder[];
  readonly alphabetSize: number;
  readonly chiWheelCount: number;
  readonly psiWheelCount: number;
  readonly motorWheelCount: number;

  constructor(config: SplitPinTeleprinterConfig);
  constructor(
    chiWheels: readonly WheelCylinder[],
    psiWheels: readonly WheelCylinder[],
    motorWheels: readonly WheelCylinder[],
    alphabetSize?: number
  );
  constructor(
    configOrChi: SplitPinTeleprinterConfig | readonly WheelCylinder[],
    psiParam?: readonly WheelCylinder[],
    motorParam?: readonly WheelCylinder[],
    alphabetSizeParam?: number
  ) {
    let resolvedChi: unknown;
    let resolvedPsi: unknown;
    let resolvedMotor: unknown;
    let resolvedAlphabetSize: unknown;

    if (isConfigObject(configOrChi)) {
      resolvedChi = configOrChi.chiWheels;
      resolvedPsi = configOrChi.psiWheels;
      resolvedMotor = configOrChi.motorWheels;
      resolvedAlphabetSize = configOrChi.alphabetSize ?? 22;
    } else {
      resolvedChi = configOrChi;
      resolvedPsi = psiParam;
      resolvedMotor = motorParam;
      resolvedAlphabetSize = alphabetSizeParam ?? 22;
    }

    if (
      typeof resolvedAlphabetSize !== "number" ||
      !Number.isFinite(resolvedAlphabetSize) ||
      !Number.isInteger(resolvedAlphabetSize) ||
      resolvedAlphabetSize < 2
    ) {
      throw new InvalidModulusError({
        message: `alphabetSize must be an integer >= 2. Received: ${String(resolvedAlphabetSize)}`,
        modulus:
          typeof resolvedAlphabetSize === "number" &&
          Number.isFinite(resolvedAlphabetSize)
            ? resolvedAlphabetSize
            : 0,
      });
    }

    this.alphabetSize = resolvedAlphabetSize;
    this.chiWheels = validateAndFreezeWheels(resolvedChi, "chiWheels", false);
    this.psiWheels = validateAndFreezeWheels(resolvedPsi, "psiWheels", false);
    this.motorWheels = validateAndFreezeWheels(resolvedMotor, "motorWheels", true);

    this.chiWheelCount = this.chiWheels.length;
    this.psiWheelCount = this.psiWheels.length;
    this.motorWheelCount = this.motorWheels.length;

    this.config = Object.freeze({
      chiWheels: this.chiWheels,
      psiWheels: this.psiWheels,
      motorWheels: this.motorWheels,
      alphabetSize: this.alphabetSize,
    });
  }

  static create(config: SplitPinTeleprinterConfig): SplitPinWheelTeleprinter {
    return new SplitPinWheelTeleprinter(config);
  }

  private safeMod(val: number): number {
    return ((val % this.alphabetSize) + this.alphabetSize) % this.alphabetSize;
  }

  getKeystreamAt(step: number): number {
    if (step < 0 || !Number.isInteger(step)) {
      throw new UnmappedNumberError({
        message: `step must be a non-negative integer. Received: ${step}`,
        value: step,
      });
    }

    const chiPos = this.chiWheels.map((w) => w.position);
    const psiPos = this.psiWheels.map((w) => w.position);
    const motorPos = this.motorWheels.map((w) => w.position);

    let currentKeystream = 0;

    for (let s = 0; s <= step; s++) {
      let chiVal = 0;
      for (let i = 0; i < this.chiWheelCount; i++) {
        const wheel = this.chiWheels[i]!;
        const pin = wheel.pins[chiPos[i]!] ?? 0;
        chiVal |= pin << i;
      }

      let psiVal = 0;
      for (let i = 0; i < this.psiWheelCount; i++) {
        const wheel = this.psiWheels[i]!;
        const pin = wheel.pins[psiPos[i]!] ?? 0;
        psiVal |= pin << i;
      }

      currentKeystream = chiVal ^ psiVal;

      if (s === step) {
        break;
      }

      // Advance Chi wheels every step
      for (let i = 0; i < this.chiWheelCount; i++) {
        const wheel = this.chiWheels[i]!;
        chiPos[i] = (chiPos[i]! + 1) % wheel.size;
      }

      // Motor wheel stepping
      if (this.motorWheelCount === 1) {
        const motor0 = this.motorWheels[0]!;
        const motor0Pin = motor0.pins[motorPos[0]!] ?? 0;
        motorPos[0] = (motorPos[0]! + 1) % motor0.size;

        if (motor0Pin === 1) {
          for (let i = 0; i < this.psiWheelCount; i++) {
            const psi = this.psiWheels[i]!;
            psiPos[i] = (psiPos[i]! + 1) % psi.size;
          }
        }
      } else if (this.motorWheelCount >= 2) {
        const motor0 = this.motorWheels[0]!;
        const motor1 = this.motorWheels[1]!;
        const motor0Pin = motor0.pins[motorPos[0]!] ?? 0;
        const motor1Pin = motor1.pins[motorPos[1]!] ?? 0;

        motorPos[0] = (motorPos[0]! + 1) % motor0.size;

        if (motor0Pin === 1) {
          motorPos[1] = (motorPos[1]! + 1) % motor1.size;
        }

        if (motor1Pin === 1) {
          for (let i = 0; i < this.psiWheelCount; i++) {
            const psi = this.psiWheels[i]!;
            psiPos[i] = (psiPos[i]! + 1) % psi.size;
          }
        }
      }
    }

    return currentKeystream;
  }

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
          message: `${context} element at index ${i} is outside [0, ${this.alphabetSize - 1}].`,
          value: typeof val === "number" ? val : NaN,
        });
      }
    }
  }

  encrypt(plaintext: readonly number[]): readonly number[] {
    this.validateVector(plaintext, "encrypt");
    if (plaintext.length === 0) {
      return Object.freeze([]);
    }

    const result = new Array<number>(plaintext.length);
    for (let t = 0; t < plaintext.length; t++) {
      const kt = this.getKeystreamAt(t);
      result[t] = this.safeMod(plaintext[t]! + kt);
    }

    return Object.freeze(result);
  }

  decrypt(ciphertext: readonly number[]): readonly number[] {
    this.validateVector(ciphertext, "decrypt");
    if (ciphertext.length === 0) {
      return Object.freeze([]);
    }

    const result = new Array<number>(ciphertext.length);
    for (let t = 0; t < ciphertext.length; t++) {
      const kt = this.getKeystreamAt(t);
      result[t] = this.safeMod(ciphertext[t]! - kt);
    }

    return Object.freeze(result);
  }

  transform(input: readonly number[]): readonly number[] {
    return this.encrypt(input);
  }

  encryptDetailed(plaintext: readonly number[]): EncryptResult {
    return Object.freeze({
      ciphertext: this.encrypt(plaintext),
    });
  }

  decryptDetailed(ciphertext: readonly number[]): DecryptResult {
    return Object.freeze({
      plaintext: this.decrypt(ciphertext),
    });
  }

  at(index: number): number | undefined {
    let resolvedIndex = index;
    if (resolvedIndex < 0) {
      resolvedIndex = this.alphabetSize + resolvedIndex;
    }
    if (resolvedIndex < 0 || resolvedIndex >= this.alphabetSize) {
      return undefined;
    }
    return this.getKeystreamAt(resolvedIndex);
  }

  [Symbol.iterator](): Iterator<number> {
    let current = 0;
    const max = this.alphabetSize;
    const cipher = this;

    return {
      next(): IteratorResult<number> {
        if (current < max) {
          const value = cipher.getKeystreamAt(current);
          current++;
          return { done: false, value };
        }
        return { done: true, value: undefined };
      },
    };
  }

  toString(): string {
    return `SplitPinWheelTeleprinter(chiWheelCount=${this.chiWheelCount}, psiWheelCount=${this.psiWheelCount}, motorWheelCount=${this.motorWheelCount}, alphabetSize=${this.alphabetSize})`;
  }

  toJSON(): Record<string, unknown> {
    return Object.freeze({
      alphabetSize: this.alphabetSize,
      chiWheelCount: this.chiWheelCount,
      psiWheelCount: this.psiWheelCount,
      motorWheelCount: this.motorWheelCount,
      chiWheels: this.chiWheels,
      psiWheels: this.psiWheels,
      motorWheels: this.motorWheels,
    });
  }

  toDebugTable(steps = 10): string {
    const lines: string[] = [
      `=== SplitPinWheelTeleprinter Simulation (steps=${steps}) ===`,
      "Step | Chi (binary) | Psi (binary) | Motor (binary) | Keystream",
      "----------------------------------------------------------------",
    ];

    for (let s = 0; s < steps; s++) {
      const ks = this.getKeystreamAt(s);
      lines.push(
        `${String(s).padStart(4)} | Chi: W=${this.chiWheelCount} | Psi: W=${this.psiWheelCount} | Motor: M=${this.motorWheelCount} | K=${ks}`
      );
    }

    return lines.join("\n");
  }
}
