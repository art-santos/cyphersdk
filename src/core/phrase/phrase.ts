import { CipherWord } from "../cipher-word/index.ts";
import { WordGroup } from "../word-group/index.ts";
import type { AlphabetTarget, PhraseInterface } from "./phrase.types.ts";

const HEBREW_ALPHABET: readonly string[] = [
  "", // 0 unused for 1-indexed
  "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט", "י", "כ",
  "ל", "מ", "נ", "ס", "ע", "פ", "צ", "ק", "ר", "ש", "ת"
];

const GREEK_ISOPSEPHY: ReadonlyMap<number, string> = new Map([
  [1, "Α"], [2, "Β"], [3, "Γ"], [4, "Δ"], [5, "Ε"], [6, "Ϛ"], [7, "Ζ"], [8, "Η"], [9, "Θ"],
  [10, "Ι"], [20, "Κ"], [30, "Λ"], [40, "Μ"], [50, "Ν"], [60, "Ξ"], [70, "Ο"], [80, "Π"], [90, "Ϙ"],
  [100, "Ρ"], [200, "Σ"], [300, "Τ"], [400, "Υ"], [500, "Φ"], [600, "Χ"], [700, "Ψ"], [800, "Ω"], [900, "ϡ"]
]);

/**
 * Domain entity representing a cryptographic phrase bridging text and 2D matrix representations.
 * Handles Semitic vs. Cartesian reading directions and multi-alphabet isopsephy translations.
 *
 * Mathematical Properties:
 * - Directional Transform: Hebrew Semitic text inverts Cartesian vector indices: $\mathbf{w}_{\text{Hebrew}} = \text{reverse}(\mathbf{w}_{\text{Cartesian}})$
 * - Safe Ring Residues: Ring $\mathbb{Z}/22\mathbb{Z}$ modulo $((n \pmod{22}) + 22) \pmod{22}$
 *
 * Complexity:
 * - Time Complexity: $O(rows \times cols)$ for translation, mapping, and conversion.
 * - Space Complexity: $O(rows \times cols)$ for immutable matrix allocation.
 *
 * @example
 * ```typescript
 * import { Phrase } from "./phrase.ts";
 *
 * const phrase = new Phrase("AB", [[1, 2]]);
 * console.log(phrase.convertToHebrew()); // "בא" (reversed for Semitic RTL)
 * ```
 */
export class Phrase implements PhraseInterface {
  readonly text: string;
  readonly matrix: readonly (readonly number[])[];
  private readonly _words: readonly CipherWord[];

  constructor(text = "", matrix: readonly (readonly number[])[] = []) {
    this.text = text;

    const frozenRows: (readonly number[])[] = [];
    const wordList: CipherWord[] = [];

    if (Array.isArray(matrix)) {
      for (const row of matrix) {
        if (Array.isArray(row)) {
          const frozenRow = Object.freeze(row.slice());
          frozenRows.push(frozenRow);
          wordList.push(new CipherWord(frozenRow));
        }
      }
    }

    this.matrix = Object.freeze(frozenRows);
    this._words = Object.freeze(wordList);
  }

  /**
   * Static factory method to instantiate a Phrase from raw text and matrix.
   */
  static fromText(text: string, matrix: readonly (readonly number[])[]): Phrase {
    return new Phrase(text, matrix);
  }

  /**
   * Static factory method to instantiate a Phrase from text and an existing WordGroup.
   */
  static fromWordGroup(text: string, wordGroup: WordGroup): Phrase {
    return new Phrase(text, wordGroup.toMatrix());
  }

  get wordCount(): number {
    return this.matrix.length;
  }

  get letterCount(): number {
    return this.matrix.reduce((sum, row) => sum + row.length, 0);
  }

  get isEmpty(): boolean {
    return this.matrix.length === 0;
  }

  translateTo(target: AlphabetTarget): string {
    if (this.isEmpty) return "";

    if (target === "hebrew") {
      return this.convertToHebrew();
    }

    if (target === "greek") {
      return this.matrix
        .map(row =>
          row
            .map(num => GREEK_ISOPSEPHY.get(num) ?? String.fromCharCode(64 + (((num - 1) % 24) + 1)))
            .join("")
        )
        .join(" ");
    }

    // Latin default: 1 -> A, 2 -> B, ... 26 -> Z
    return this.matrix
      .map(row =>
        row
          .map(num => String.fromCharCode(65 + (((num - 1) % 26 + 26) % 26)))
          .join("")
      )
      .join(" ");
  }

  convertToHebrew(): string {
    if (this.isEmpty) return "";

    return this.matrix
      .map(row => {
        // Semitic RTL reversal within word row: [1, 2] -> [2, 1]
        const reversed = row.slice().reverse();
        return reversed
          .map(num => {
            const index = ((num - 1) % 22 + 22) % 22 + 1;
            return HEBREW_ALPHABET[index] ?? "";
          })
          .join("");
      })
      .join(" ");
  }

  toWordGroup(): WordGroup {
    return new WordGroup(this.matrix);
  }

  toMatrix(): readonly (readonly number[])[] {
    return this.matrix;
  }

  mapMatrix(fn: (val: number, row: number, col: number) => number): Phrase {
    const newMatrix = this.matrix.map((row, r) =>
      row.map((val, c) => fn(val, r, c))
    );
    return new Phrase(this.text, newMatrix);
  }

  toString(): string {
    return `Phrase("${this.text}", ${this.wordCount} words)`;
  }

  toJSON(): { readonly text: string; readonly matrix: readonly (readonly number[])[] } {
    return {
      text: this.text,
      matrix: this.matrix,
    };
  }

  [Symbol.iterator](): Iterator<CipherWord> {
    return this._words[Symbol.iterator]();
  }
}
