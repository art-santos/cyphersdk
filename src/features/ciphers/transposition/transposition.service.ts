/**
 * @file transposition.service.ts
 * @description The Constructive Proof: Core deterministic algorithms for Transposition
 * & Geometric Matrix Rearrangements (Paradigm 7).
 *
 * Implements:
 * 1. Cylinder Helical Transposition (Spartan Scytale):
 *    Row-by-row packing with helical column-by-column unwrap.
 * 2. Columnar Matrix Permutation:
 *    Key-ranked columnar permutation over discrete rectangular matrices.
 * 3. Turning Grille Mask Rotation (Cardan / Fleissner Grille):
 *    Fourfold $90^\circ$ aperture rotations partitioning an $S \times S$ coordinate space.
 *
 * All operations enforce Euclidean safe modulo reduction:
 * $$\text{mod}_m(n) = ((n \pmod m) + m) \pmod m$$
 */

import type {
  CylinderHelicalConfig,
  ColumnarMatrixConfig,
  TurningGrilleConfig,
  TranspositionResult,
  CylinderHelicalCipher,
  ColumnarMatrixCipher,
  TurningGrilleCipher,
} from "./transposition.models.ts";
import { safeMod22 } from "../../../shared/ring-z22z.ts";
import { deepFreeze } from "../../../shared/deep-freeze.ts";

function safeMod(n: number, m: number): number {
  if (m === 22) return safeMod22(n);
  return ((n % m) + m) % m;
}

// ============================================================================
// 1. Cylinder Helical Transposition (Spartan Scytale)
// ============================================================================

class CylinderHelicalCipherImpl implements CylinderHelicalCipher {
  readonly config: CylinderHelicalConfig;
  private readonly m: number;

  constructor(config: CylinderHelicalConfig) {
    this.config = config;
    this.m = config.modulus ?? 22;
  }

  encrypt(plaintext: readonly number[]): TranspositionResult {
    const N = plaintext.length;
    if (N === 0) return deepFreeze({ output: [], rows: 0, cols: this.config.diameter });

    const C = this.config.diameter;
    const R = Math.ceil(N / C);

    // Fill row by row into virtual R x C matrix
    const matrix: (number | undefined)[][] = Array.from({ length: R }, () => new Array(C).fill(undefined));
    for (let i = 0; i < N; i++) {
      const r = Math.floor(i / C);
      const c = i % C;
      matrix[r]![c] = safeMod(plaintext[i]!, this.m);
    }

    // Read column by column
    const output: number[] = [];
    for (let c = 0; c < C; c++) {
      for (let r = 0; r < R; r++) {
        const val = matrix[r]![c];
        if (val !== undefined) {
          output.push(val);
        }
      }
    }

    return deepFreeze({ output, rows: R, cols: C });
  }

  decrypt(ciphertext: readonly number[]): TranspositionResult {
    const N = ciphertext.length;
    if (N === 0) return deepFreeze({ output: [], rows: 0, cols: this.config.diameter });

    const C = this.config.diameter;
    const R = Math.ceil(N / C);
    const fullCols = N % C === 0 ? C : N % C;

    // Determine exact element count for each column
    const colLengths: number[] = new Array(C).fill(0);
    for (let c = 0; c < C; c++) {
      colLengths[c] = c < fullCols ? R : R - 1;
    }

    // Fill column by column
    const matrix: (number | undefined)[][] = Array.from({ length: R }, () => new Array(C).fill(undefined));
    let idx = 0;
    for (let c = 0; c < C; c++) {
      const len = colLengths[c]!;
      for (let r = 0; r < len; r++) {
        if (idx < N) {
          matrix[r]![c] = safeMod(ciphertext[idx]!, this.m);
          idx++;
        }
      }
    }

    // Read row by row
    const output: number[] = [];
    for (let r = 0; r < R; r++) {
      for (let c = 0; c < C; c++) {
        const val = matrix[r]![c];
        if (val !== undefined) {
          output.push(val);
        }
      }
    }

    return deepFreeze({ output, rows: R, cols: C });
  }

  toString(): string {
    return `CylinderHelicalTransposition(diameter=${this.config.diameter}, m=${this.m})`;
  }

  toJSON(): unknown {
    return { type: "CylinderHelicalTransposition", config: this.config };
  }

  toDebugTable(): string {
    return `CylinderHelicalTransposition (diameter=${this.config.diameter}, m=${this.m})`;
  }
}

export function cylinderHelicalTransposition(config: CylinderHelicalConfig): CylinderHelicalCipher {
  return new CylinderHelicalCipherImpl(config);
}

// ============================================================================
// 2. Columnar Matrix Permutation (Single Columnar Transposition)
// ============================================================================

class ColumnarMatrixCipherImpl implements ColumnarMatrixCipher {
  readonly config: ColumnarMatrixConfig;
  private readonly m: number;
  private readonly columnReadOrder: readonly number[];

  constructor(config: ColumnarMatrixConfig) {
    this.config = config;
    this.m = config.modulus ?? 22;

    // Stable rank sort of key to determine column readout order
    const indexedKey = config.key.map((val, idx) => ({ val, idx }));
    indexedKey.sort((a, b) => a.val - b.val || a.idx - b.idx);
    this.columnReadOrder = deepFreeze(indexedKey.map((item) => item.idx));
  }

  encrypt(plaintext: readonly number[]): TranspositionResult {
    const N = plaintext.length;
    const W = this.config.key.length;
    if (N === 0) return deepFreeze({ output: [], rows: 0, cols: W });

    const R = Math.ceil(N / W);
    const padNulls = this.config.padNulls ?? false;
    const nullVal = safeMod(this.config.nullValue ?? 0, this.m);

    // Matrix loading row by row
    const matrix: (number | undefined)[][] = Array.from({ length: R }, () => new Array(W).fill(undefined));
    for (let i = 0; i < R * W; i++) {
      const r = Math.floor(i / W);
      const c = i % W;
      if (i < N) {
        matrix[r]![c] = safeMod(plaintext[i]!, this.m);
      } else if (padNulls) {
        matrix[r]![c] = nullVal;
      }
    }

    // Readout according to column read order
    const output: number[] = [];
    for (const c of this.columnReadOrder) {
      for (let r = 0; r < R; r++) {
        const val = matrix[r]![c];
        if (val !== undefined) {
          output.push(val);
        }
      }
    }

    return deepFreeze({ output, rows: R, cols: W });
  }

  decrypt(ciphertext: readonly number[]): TranspositionResult {
    const N = ciphertext.length;
    const W = this.config.key.length;
    if (N === 0) return deepFreeze({ output: [], rows: 0, cols: W });

    const R = Math.ceil(N / W);
    const fullCols = N % W === 0 ? W : N % W;

    // Calculate length of each physical column
    const colLengths: number[] = new Array(W).fill(0);
    for (let c = 0; c < W; c++) {
      colLengths[c] = this.config.padNulls ? R : (c < fullCols ? R : R - 1);
    }

    // Populate matrix in columnReadOrder sequence
    const matrix: (number | undefined)[][] = Array.from({ length: R }, () => new Array(W).fill(undefined));
    let idx = 0;
    for (const c of this.columnReadOrder) {
      const len = colLengths[c]!;
      for (let r = 0; r < len; r++) {
        if (idx < N) {
          matrix[r]![c] = safeMod(ciphertext[idx]!, this.m);
          idx++;
        }
      }
    }

    // Readout row by row
    const output: number[] = [];
    for (let r = 0; r < R; r++) {
      for (let c = 0; c < W; c++) {
        const val = matrix[r]![c];
        if (val !== undefined) {
          output.push(val);
        }
      }
    }

    return deepFreeze({ output, rows: R, cols: W });
  }

  toString(): string {
    return `ColumnarMatrixPermutation(width=${this.config.key.length}, m=${this.m})`;
  }

  toJSON(): unknown {
    return { type: "ColumnarMatrixPermutation", config: this.config };
  }

  toDebugTable(): string {
    return `ColumnarMatrixPermutation (width=${this.config.key.length}, order=[${this.columnReadOrder.join(", ")}])`;
  }
}

export function columnarMatrixPermutation(config: ColumnarMatrixConfig): ColumnarMatrixCipher {
  return new ColumnarMatrixCipherImpl(config);
}

// ============================================================================
// 3. Turning Grille Mask Rotation (Cardan / Fleissner Grille)
// ============================================================================

class TurningGrilleCipherImpl implements TurningGrilleCipher {
  readonly config: TurningGrilleConfig;
  private readonly m: number;
  private readonly S: number;
  private readonly rotations: readonly (readonly (readonly [number, number])[])[];

  constructor(config: TurningGrilleConfig) {
    this.config = config;
    this.m = config.modulus ?? 22;
    this.S = config.size;

    // Generate 4 rotations: 0, 90, 180, 270 deg
    // R_90(r, c) = [c, S - 1 - r]
    const r0 = config.apertures;
    const r90 = r0.map(([r, c]) => [c, this.S - 1 - r] as const);
    const r180 = r90.map(([r, c]) => [c, this.S - 1 - r] as const);
    const r270 = r180.map(([r, c]) => [c, this.S - 1 - r] as const);

    this.rotations = deepFreeze([r0, r90, r180, r270]);
  }

  encrypt(plaintext: readonly number[]): TranspositionResult {
    const N = plaintext.length;
    const S = this.S;
    const blockSize = S * S;
    const output: number[] = [];

    for (let b = 0; b < Math.max(1, Math.ceil(N / blockSize)); b++) {
      const block = plaintext.slice(b * blockSize, (b + 1) * blockSize);
      const grid: number[][] = Array.from({ length: S }, () => new Array(S).fill(0));
      let pIdx = 0;

      for (const apertureSet of this.rotations) {
        for (const [r, c] of apertureSet) {
          if (pIdx < block.length) {
            grid[r]![c] = safeMod(block[pIdx]!, this.m);
            pIdx++;
          }
        }
      }

      // Readout row by row
      for (let r = 0; r < S; r++) {
        for (let c = 0; c < S; c++) {
          output.push(grid[r]![c]!);
        }
      }
    }

    return deepFreeze({ output: output.slice(0, Math.max(N, blockSize)), rows: S, cols: S });
  }

  decrypt(ciphertext: readonly number[]): TranspositionResult {
    const S = this.S;
    const blockSize = S * S;
    const output: number[] = [];

    for (let b = 0; b < Math.max(1, Math.ceil(ciphertext.length / blockSize)); b++) {
      const block = ciphertext.slice(b * blockSize, (b + 1) * blockSize);
      const grid: number[][] = Array.from({ length: S }, () => new Array(S).fill(0));

      for (let i = 0; i < block.length; i++) {
        const r = Math.floor(i / S);
        const c = i % S;
        grid[r]![c] = safeMod(block[i]!, this.m);
      }

      for (const apertureSet of this.rotations) {
        for (const [r, c] of apertureSet) {
          output.push(grid[r]![c]!);
        }
      }
    }

    return deepFreeze({ output: output.slice(0, ciphertext.length), rows: S, cols: S });
  }

  toString(): string {
    return `TurningGrilleMaskRotation(size=${this.S}, apertures=${this.config.apertures.length})`;
  }

  toJSON(): unknown {
    return { type: "TurningGrilleMaskRotation", config: this.config };
  }

  toDebugTable(): string {
    return `TurningGrilleMaskRotation (size=${this.S}, 4-rotations=${this.rotations.length})`;
  }
}

export function turningGrilleMaskRotation(config: TurningGrilleConfig): TurningGrilleCipher {
  return new TurningGrilleCipherImpl(config);
}
