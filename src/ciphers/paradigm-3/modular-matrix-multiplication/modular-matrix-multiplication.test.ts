import { describe, it, expect } from "bun:test";
import {
  HillCipher,
  modularMatrixMultiplication,
  decryptModularMatrixMultiplication,
} from "./modular-matrix-multiplication.ts";
import {
  SingularMatrixError,
  MatrixDimensionError,
} from "./modular-matrix-multiplication.types.ts";
import type { Matrix2D } from "./modular-matrix-multiplication.types.ts";

describe("TB-43: Modular Matrix Multiplication Block Cipher Quad (Hill Cipher)", () => {
  // Canonical invertible 2x2 key matrix over Ring Z/22Z:
  // det(K) = (3*5 - 2*7) = 15 - 14 = 1; gcd(1, 22) = 1 -> Invertible
  const canonicalKeyMatrix: Matrix2D = [
    [3, 2],
    [7, 5],
  ];

  describe("Scenario 1: Canonical Invertible Matrix (2x2)", () => {
    it("should compute determinant 1 and exact modular inverse matrix", () => {
      const cipher = new HillCipher(canonicalKeyMatrix, { modulus: 22 });

      expect(cipher.dimension).toBe(2);
      expect(cipher.modulus).toBe(22);
      expect(cipher.determinant).toBe(1);

      // K^{-1} = 1^{-1} * adj(K) = [[5, -2], [-7, 3]] mod 22 = [[5, 20], [15, 3]]
      expect(cipher.inverseMatrix).toEqual([
        [5, 20],
        [15, 3],
      ]);
    });

    it("should encrypt and decrypt single block vector [1, 19] with exact roundtrip", () => {
      const cipher = new HillCipher(canonicalKeyMatrix, { modulus: 22 });
      const vector = [1, 19] as const;

      // c0 = (1*3 + 19*7) mod 22 = (3 + 133) mod 22 = 136 mod 22 = 4
      // c1 = (1*2 + 19*5) mod 22 = (2 + 95) mod 22 = 97 mod 22 = 9
      const encVector = cipher.encryptBlock(vector);
      expect(encVector).toEqual([4, 9]);

      // p0 = (4*5 + 9*15) mod 22 = (20 + 135) mod 22 = 155 mod 22 = 1
      // p1 = (4*20 + 9*3) mod 22 = (80 + 27) mod 22 = 107 mod 22 = 19
      const decVector = cipher.decryptBlock(encVector);
      expect(decVector).toEqual([1, 19]);
    });
  });

  describe("Scenario 2: Singular Matrix Rejection", () => {
    it("should throw SingularMatrixError when det(K) === 0 mod 22", () => {
      // det = 2*2 - 4*1 = 0
      const singularMatrix: Matrix2D = [
        [2, 4],
        [1, 2],
      ];

      expect(() => new HillCipher(singularMatrix, { modulus: 22 })).toThrow(
        SingularMatrixError
      );
    });

    it("should throw SingularMatrixError when gcd(det, modulus) !== 1 (det shares factor 11)", () => {
      // det = 4*3 - 1*1 = 11, gcd(11, 22) = 11 !== 1
      const factor11Matrix: Matrix2D = [
        [4, 1],
        [1, 3],
      ];

      expect(() => new HillCipher(factor11Matrix, { modulus: 22 })).toThrow(
        SingularMatrixError
      );
    });

    it("should throw SingularMatrixError when gcd(det, modulus) !== 1 (det shares factor 2)", () => {
      // det = 3*5 - 1*1 = 14, gcd(14, 22) = 2 !== 1
      const factor2Matrix: Matrix2D = [
        [3, 1],
        [1, 5],
      ];

      expect(() => new HillCipher(factor2Matrix, { modulus: 22 })).toThrow(
        SingularMatrixError
      );
    });

    it("should throw MatrixDimensionError when matrix is non-square or ragged", () => {
      const raggedMatrix: Matrix2D = [
        [1, 2, 3],
        [4, 5],
      ];

      expect(() => new HillCipher(raggedMatrix, { modulus: 22 })).toThrow(
        MatrixDimensionError
      );
    });
  });

  describe("Scenario 3: Bijective Invertibility Roundtrip", () => {
    it("should guarantee exact roundtrip for Hebrew plaintext string", () => {
      const cipher = new HillCipher(canonicalKeyMatrix, { modulus: 22 });
      const plaintext = "בראשית";

      const ciphertext = cipher.encrypt(plaintext);
      const decrypted = cipher.decrypt(ciphertext);

      expect(decrypted).toBe(plaintext);
    });

    it("should guarantee exact roundtrip for numerical vector", () => {
      const cipher = new HillCipher(canonicalKeyMatrix, { modulus: 22 });
      const inputVector = [1, 19, 0, 20, 9, 21] as const;

      const encVector = cipher.encryptVector(inputVector);
      const decVector = cipher.decryptVector(encVector);

      expect(decVector).toEqual([1, 19, 0, 20, 9, 21]);
    });

    it("should guarantee exact roundtrip through standalone functional helpers", () => {
      const plaintext = "בראשית";
      const enc = modularMatrixMultiplication(plaintext, canonicalKeyMatrix, { modulus: 22 });
      const dec = decryptModularMatrixMultiplication(enc, canonicalKeyMatrix, { modulus: 22 });

      expect(dec).toBe(plaintext);

      const vector = [1, 19, 0, 20];
      const encVec = modularMatrixMultiplication(vector, canonicalKeyMatrix, { modulus: 22 });
      const decVec = decryptModularMatrixMultiplication(encVec, canonicalKeyMatrix, { modulus: 22 });

      expect(decVec).toEqual(vector);
    });
  });

  describe("Scenario 4: Affine Bias Vector Support", () => {
    it("should support affine displacement vector b via factory method fromAffine", () => {
      const bias = [1, 2] as const;
      const cipher = HillCipher.fromAffine(canonicalKeyMatrix, bias, 22);

      expect(cipher.bias).toEqual([1, 2]);

      // Block [1, 19]:
      // p * K = [4, 9]
      // (p * K + b) mod 22 = [4+1, 9+2] = [5, 11]
      const encBlock = cipher.encryptBlock([1, 19]);
      expect(encBlock).toEqual([5, 11]);

      // Decrypt: (c - b) * K^{-1} = ([5, 11] - [1, 2]) * K^{-1} = [4, 9] * K^{-1} = [1, 19]
      const decBlock = cipher.decryptBlock(encBlock);
      expect(decBlock).toEqual([1, 19]);
    });

    it("should preserve exact roundtrip with affine bias vector on strings and vectors", () => {
      const cipher = HillCipher.fromAffine(canonicalKeyMatrix, [3, 7], 22);
      const plaintext = "בראשית";

      const enc = cipher.encrypt(plaintext);
      const dec = cipher.decrypt(enc);
      expect(dec).toBe(plaintext);

      const vec = [5, 10, 15, 20];
      const encV = cipher.encryptVector(vec);
      const decV = cipher.decryptVector(encV);
      expect(decV).toEqual(vec);
    });
  });

  describe("Scenario 5: Block Padding Invariant", () => {
    it("should pad vector with padValue (default 0) when length is not divisible by dimension", () => {
      const cipher = new HillCipher(canonicalKeyMatrix, { modulus: 22, padValue: 0 });
      // Length 3 is not divisible by dimension 2 -> padded with 0 to length 4: [1, 19, 7, 0]
      const oddVector = [1, 19, 7];

      const encVector = cipher.encryptVector(oddVector);
      expect(encVector.length).toBe(4);

      // Decrypting the 4-element ciphertext returns the 4-element padded vector
      const decVector = cipher.decryptVector(encVector);
      expect(decVector).toEqual([1, 19, 7, 0]);
    });

    it("should pad with custom padValue when specified in options", () => {
      const cipher = new HillCipher(canonicalKeyMatrix, { modulus: 22, padValue: 5 });
      const oddVector = [1, 19, 7];

      const encVector = cipher.encryptVector(oddVector);
      expect(encVector.length).toBe(4);

      const decVector = cipher.decryptVector(encVector);
      expect(decVector).toEqual([1, 19, 7, 5]);
    });
  });

  describe("Scenario 6: Safe Ring Modulo Invariant", () => {
    it("should strictly confine all matrix and vector residues to [0, modulus - 1]", () => {
      const cipher = new HillCipher(canonicalKeyMatrix, { modulus: 22 });

      for (const row of cipher.inverseMatrix) {
        for (const val of row) {
          expect(val).toBeGreaterThanOrEqual(0);
          expect(val).toBeLessThan(22);
        }
      }

      // Negative values in input vector must be safely normalized modulo 22
      const negativeVector = [-1, -3];
      const enc = cipher.encryptBlock(negativeVector);
      for (const val of enc) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
      }
    });

    it("should handle 3x3 invertible key matrix under modulus 22", () => {
      // 3x3 matrix with det = 1:
      // [1, 0, 0]
      // [0, 3, 2]
      // [0, 7, 5]
      // det = 1 * (15 - 14) = 1
      const key3x3: Matrix2D = [
        [1, 0, 0],
        [0, 3, 2],
        [0, 7, 5],
      ];

      const cipher = new HillCipher(key3x3, { modulus: 22 });
      expect(cipher.dimension).toBe(3);
      expect(cipher.determinant).toBe(1);

      const block = [2, 1, 19];
      const enc = cipher.encryptBlock(block);
      const dec = cipher.decryptBlock(enc);
      expect(dec).toEqual(block);
    });
  });

  describe("Scenario 7: Native Iterable Ergonomics", () => {
    it("should yield key matrix rows when iterated via for...of", () => {
      const cipher = new HillCipher(canonicalKeyMatrix, { modulus: 22 });
      const rows: (readonly number[])[] = [];

      for (const row of cipher) {
        rows.push(row);
      }

      expect(rows).toEqual([...canonicalKeyMatrix]);
    });

    it("should unpack into 2D matrix array via spread operator", () => {
      const cipher = new HillCipher(canonicalKeyMatrix, { modulus: 22 });
      const unpacked = [...cipher];

      expect(unpacked).toEqual([
        [3, 2],
        [7, 5],
      ]);
    });
  });

  describe("Scenario 8: Diagnostic Inspection & ASCII Matrix", () => {
    it("should produce concise summary via toString()", () => {
      const cipher = new HillCipher(canonicalKeyMatrix, { modulus: 22 });

      expect(cipher.toString()).toBe(
        "HillCipher(dim=2x2, det=1, modulus=22, invertible=true)"
      );
    });

    it("should produce formatted ASCII matrix via renderMatrix()", () => {
      const cipher = new HillCipher(canonicalKeyMatrix, { modulus: 22 });
      const rendered = cipher.renderMatrix();

      expect(rendered).toContain("[");
      expect(rendered).toContain("]");
      expect(rendered).toContain("3");
      expect(rendered).toContain("2");
      expect(rendered).toContain("7");
      expect(rendered).toContain("5");
    });

    it("should serialize state via toJSON() with deep immutability", () => {
      const cipher = new HillCipher(canonicalKeyMatrix, { modulus: 22 });
      const json = cipher.toJSON();

      expect(json.dimension).toBe(2);
      expect(json.modulus).toBe(22);
      expect(json.determinant).toBe(1);
      expect(json.keyMatrix).toEqual(canonicalKeyMatrix);
      expect(json.inverseMatrix).toEqual([
        [5, 20],
        [15, 3],
      ]);

      expect(Object.isFrozen(cipher.keyMatrix)).toBe(true);
      expect(Object.isFrozen(cipher.inverseMatrix)).toBe(true);
      expect(Object.isFrozen(cipher.inverseMatrix[0])).toBe(true);
      expect(Object.isFrozen(cipher.inverseMatrix[1])).toBe(true);
    });
  });
});
