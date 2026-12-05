import { describe, it, expect } from "bun:test";
import {
  generateHamiltonianSentences,
  REVERSE_ROW_COORDINATES,
  REVERSE_COL_COORDINATES,
  FORWARD_COL_COORDINATES,
  CENTRAL_CORE_COORDINATES,
} from "./generate-hamiltonian-sentences.ts";
import {
  CANONICAL_PHRASES_HEBREW_MATRIX,
  HAMILTONIAN_REVERSE_ROW_LETTERS,
  HAMILTONIAN_REVERSE_COL_LETTERS,
  HAMILTONIAN_FORWARD_COL_LETTERS,
  HAMILTONIAN_CENTRAL_CORE_LETTERS,
  HAMILTONIAN_REVERSE_ROW_HEBREW,
  HAMILTONIAN_REVERSE_COL_HEBREW,
  HAMILTONIAN_FORWARD_COL_HEBREW,
  HAMILTONIAN_CENTRAL_CORE_HEBREW,
} from "./generate-hamiltonian-sentences.types.ts";
import { calculateCoordinateDistance } from "../calculate-coordinate-distance/index.ts";

describe("generateHamiltonianSentences", () => {
  it("should define and export canonical Hamiltonian letter constants", () => {
    expect(HAMILTONIAN_REVERSE_ROW_LETTERS).toBe("מרנףםפאמףמאזנתזף");
    expect(HAMILTONIAN_REVERSE_COL_LETTERS).toBe("נזםףנפאתזמארממףף");
    expect(HAMILTONIAN_FORWARD_COL_LETTERS).toBe("ףףממראמזתאפנףםזנ");
    expect(HAMILTONIAN_CENTRAL_CORE_LETTERS).toBe("זמארנפאת");

    expect(HAMILTONIAN_REVERSE_ROW_LETTERS.length).toBe(16);
    expect(HAMILTONIAN_REVERSE_COL_LETTERS.length).toBe(16);
    expect(HAMILTONIAN_FORWARD_COL_LETTERS.length).toBe(16);
    expect(HAMILTONIAN_CENTRAL_CORE_LETTERS.length).toBe(8);

    expect(HAMILTONIAN_REVERSE_ROW_HEBREW).toBe("הרואח תורוש");
    expect(HAMILTONIAN_REVERSE_COL_HEBREW).toBe("הרואח תודומע");
    expect(HAMILTONIAN_FORWARD_COL_HEBREW).toBe("םינפל תודומע");
    expect(HAMILTONIAN_CENTRAL_CORE_HEBREW).toBe("זכרמ ביבל");
  });

  it("should generate all 4 canonical Hamiltonian sentences with default matrix", () => {
    const result = generateHamiltonianSentences();

    expect(result).toBeDefined();
    expect(result.reverseRow).toBeDefined();
    expect(result.reverseCol).toBeDefined();
    expect(result.forwardCol).toBeDefined();
    expect(result.centralCore).toBeDefined();
  });

  it("should accept matrix as positional argument or parameter object", () => {
    const fromPositional = generateHamiltonianSentences(CANONICAL_PHRASES_HEBREW_MATRIX);
    const fromParams = generateHamiltonianSentences({ matrix: CANONICAL_PHRASES_HEBREW_MATRIX });

    expect(fromPositional.reverseRow.letters).toBe(fromParams.reverseRow.letters);
    expect(fromPositional.reverseCol.letters).toBe(fromParams.reverseCol.letters);
    expect(fromPositional.forwardCol.letters).toBe(fromParams.forwardCol.letters);
    expect(fromPositional.centralCore.letters).toBe(fromParams.centralCore.letters);
  });

  it("should extract exact 16-letter and 8-letter sequences matching invariants", () => {
    const result = generateHamiltonianSentences(CANONICAL_PHRASES_HEBREW_MATRIX);

    expect(result.reverseRow.letters).toBe("מרנףםפאמףמאזנתזף");
    expect(result.reverseRow.coordinates.length).toBe(16);

    expect(result.reverseCol.letters).toBe("נזםףנפאתזמארממףף");
    expect(result.reverseCol.coordinates.length).toBe(16);

    expect(result.forwardCol.letters).toBe("ףףממראמזתאפנףםזנ");
    expect(result.forwardCol.coordinates.length).toBe(16);

    expect(result.centralCore.letters).toBe("זמארנפאת");
    expect(result.centralCore.coordinates.length).toBe(8);
  });

  it("should assert all 16-cell ribbons form complete bijections over the 4x4 matrix", () => {
    const result = generateHamiltonianSentences(CANONICAL_PHRASES_HEBREW_MATRIX);
    const ribbons = [result.reverseRow, result.reverseCol, result.forwardCol];

    for (const ribbon of ribbons) {
      expect(ribbon.coordinates.length).toBe(16);
      const coordSet = new Set(ribbon.coordinates.map((c) => `${c.row},${c.col}`));
      expect(coordSet.size).toBe(16);

      // Every coordinate must be within [0..3] x [0..3]
      for (const c of ribbon.coordinates) {
        expect(c.row).toBeGreaterThanOrEqual(0);
        expect(c.row).toBeLessThanOrEqual(3);
        expect(c.col).toBeGreaterThanOrEqual(0);
        expect(c.col).toBeLessThanOrEqual(3);
      }
    }
  });

  it("should enforce continuous Chebyshev step contiguity (distance <= 1) along each path", () => {
    const result = generateHamiltonianSentences(CANONICAL_PHRASES_HEBREW_MATRIX);
    const paths = [
      result.reverseRow.coordinates,
      result.reverseCol.coordinates,
      result.forwardCol.coordinates,
      result.centralCore.coordinates,
    ];

    for (const path of paths) {
      for (let i = 0; i < path.length - 1; i++) {
        const c1 = path[i];
        const c2 = path[i + 1];
        expect(c1).toBeDefined();
        expect(c2).toBeDefined();
        if (c1 && c2) {
          const dist = calculateCoordinateDistance(c1, c2);
          expect(dist).toBeLessThanOrEqual(1);
        }
      }
    }
  });

  it("should contain coherent constituent Hebrew words with valid coordinates", () => {
    const result = generateHamiltonianSentences(CANONICAL_PHRASES_HEBREW_MATRIX);

    expect(result.reverseRow.constituentWords).toBeDefined();
    expect(result.reverseRow.constituentWords?.length).toBeGreaterThan(0);
    expect(result.reverseRow.hebrewSentence).toContain("מָרָן");

    expect(result.reverseCol.constituentWords).toBeDefined();
    expect(result.reverseCol.constituentWords?.length).toBeGreaterThan(0);
    expect(result.reverseCol.hebrewSentence).toContain("נֶזֶם");

    expect(result.forwardCol.constituentWords).toBeDefined();
    expect(result.forwardCol.constituentWords?.length).toBeGreaterThan(0);
    expect(result.forwardCol.hebrewSentence).toContain("מַמְרֵא");

    expect(result.centralCore.constituentWords).toBeDefined();
    expect(result.centralCore.constituentWords?.length).toBeGreaterThan(0);
    expect(result.centralCore.hebrewSentence).toContain("זָמַר");
  });

  it("should return deeply frozen, immutable objects", () => {
    const result = generateHamiltonianSentences(CANONICAL_PHRASES_HEBREW_MATRIX);
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result.reverseRow)).toBe(true);
    expect(Object.isFrozen(result.reverseRow.coordinates)).toBe(true);
    expect(Object.isFrozen(REVERSE_ROW_COORDINATES)).toBe(true);
    expect(Object.isFrozen(REVERSE_COL_COORDINATES)).toBe(true);
    expect(Object.isFrozen(FORWARD_COL_COORDINATES)).toBe(true);
    expect(Object.isFrozen(CENTRAL_CORE_COORDINATES)).toBe(true);
  });
});
