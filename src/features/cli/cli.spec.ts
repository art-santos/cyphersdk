/**
 * @file cli.spec.ts
 * @description Outside-In BDD Behavioral Specification for Legacy CLI & Digit Converter Modularization (TB-185).
 *
 * Asserts:
 * 1. Ring Z/22Z Euclidean safe reduction invariants across negative, zero, and positive numbers.
 * 2. Invariant conservation: Grand Total 3916, Corner Sum 1690, Anti-Diagonal 92, Main Diagonal 1720.
 * 3. CLI Argument Parsing: flag parsing (--digits, --cipher, --cube, --keystone, --help, etc.),
 *    raw numeric argument extraction, multi-number handling, and option parsing (--verbose, --output, --word, --mirror).
 * 4. Pure CLI Command Execution: deterministic execution of 'help', 'digits', 'numbers', 'cipher', etc.
 * 5. Digit-Wise Zero-Interval Conversion: K zeros strictly equals K words, interval vector calculation,
 *    trailing unsealed digits buffer handling, and cryptographic Pi-101 stream verification.
 * 6. Multilingual 4-Language Mapping: Hebrew (א-ט), Aramaic (א-ט), Greek (α-θ / stigma), Latin (a-i),
 *    digit sum and digital root calculation, and full sentence assembly across all 4 languages.
 * 7. Boundary Words Resolution & Gloss Formatting: pattern generation (forward / reverse),
 *    dictionary matching, compact boundary formatting, and HTML tag sanitization.
 * 8. Comprehensive Report Formatting: formatDigitReport, formatStandardNumberResult.
 * 9. DevEx System Inspection: .toString(), .toJSON(), and .toDebugTable() on CliSystem.
 * 10. Effect Schema validation for CLI and Digit Converter boundary types.
 */

import { describe, expect, it } from "bun:test";
import { Schema } from "effect";
import {
  safeMod22,
  reduceIntervalVectorZ22,
  CANONICAL_GRAND_TOTAL,
  CANONICAL_FOUR_CORNERS,
  CANONICAL_ANTI_DIAGONAL,
  CANONICAL_MAIN_DIAGONAL,
  parseCliArgs,
  executeCliCommand,
  splitByZeroWords,
  formatDigitReport,
  formatStandardNumberResult,
  formatGloss,
  formatCompactBoundary,
  CliSystem,
  createCliSystem,
} from "./cli.service.ts";
import {
  CliParsedCommandSchema,
  DigitConverterOptionsSchema,
  ZeroSplitResultSchema,
  CliExecutionResultSchema,
} from "./cli.schema.ts";
import type {
  CliParsedCommand,
  DigitConverterOptions,
  ZeroSplitResult,
} from "./cli.models.ts";

describe("TB-185: Legacy CLI & Digit Converter Modularization", () => {
  describe("1. Ring Z/22Z Invariants & Euclidean Safe Reduction", () => {
    it("should compute safe Euclidean modulo in [0, 21] across negative numbers", () => {
      expect(safeMod22(-1)).toBe(21);
      expect(safeMod22(-22)).toBe(0);
      expect(safeMod22(-23)).toBe(21);
      expect(safeMod22(-45)).toBe(21);
      expect(safeMod22(-44)).toBe(0);
    });

    it("should compute safe Euclidean modulo for zero and positive numbers", () => {
      expect(safeMod22(0)).toBe(0);
      expect(safeMod22(1)).toBe(1);
      expect(safeMod22(21)).toBe(21);
      expect(safeMod22(22)).toBe(0);
      expect(safeMod22(23)).toBe(1);
      expect(safeMod22(44)).toBe(0);
      expect(safeMod22(3916)).toBe(0); // 3916 = 22 * 178
    });

    it("should reduce an interval vector into Ring Z/22Z residues", () => {
      const intervals = [32, 17, 3, 10, 5, 5, 7, 11];
      const reduced = reduceIntervalVectorZ22(intervals);
      expect(reduced).toEqual([10, 17, 3, 10, 5, 5, 7, 11]);
      for (const val of reduced) {
        expect(val).toBeGreaterThanOrEqual(0);
        expect(val).toBeLessThan(22);
      }
    });

    it("should preserve monorepo grand total and architectural invariants", () => {
      expect(CANONICAL_GRAND_TOTAL).toBe(3916);
      expect(CANONICAL_FOUR_CORNERS).toBe(1690);
      expect(CANONICAL_ANTI_DIAGONAL).toBe(92);
      expect(CANONICAL_MAIN_DIAGONAL).toBe(1720);
      expect(safeMod22(CANONICAL_GRAND_TOTAL)).toBe(0);
      expect(safeMod22(CANONICAL_FOUR_CORNERS)).toBe(18);
      expect(safeMod22(CANONICAL_ANTI_DIAGONAL)).toBe(4);
      expect(safeMod22(CANONICAL_MAIN_DIAGONAL)).toBe(4);
    });
  });

  describe("2. CLI Argument Parsing (parseCliArgs)", () => {
    it("should parse empty args as help command", () => {
      const cmd = parseCliArgs([]);
      expect(cmd.command).toBe("help");
      expect(cmd.verbose).toBe(false);
      expect(cmd.outputFile).toBe("output.txt");
    });

    it("should parse --help and -h flags", () => {
      const cmd1 = parseCliArgs(["--help"]);
      expect(cmd1.command).toBe("help");

      const cmd2 = parseCliArgs(["-h"]);
      expect(cmd2.command).toBe("help");
    });

    it("should parse --digits command with value, verbose, focusWord, and outputFile", () => {
      const cmd = parseCliArgs([
        "--digits",
        "3140150920780",
        "--verbose",
        "--word",
        "2",
        "--output",
        "analysis.txt",
      ]);
      expect(cmd.command).toBe("digits");
      expect(cmd.digitInput).toBe("3140150920780");
      expect(cmd.verbose).toBe(true);
      expect(cmd.focusWord).toBe(2);
      expect(cmd.outputFile).toBe("analysis.txt");
    });

    it("should parse short options: -d, -v, -w, -o", () => {
      const cmd = parseCliArgs(["-d", "120340", "-v", "-w", "1", "-o", "res.txt"]);
      expect(cmd.command).toBe("digits");
      expect(cmd.digitInput).toBe("120340");
      expect(cmd.verbose).toBe(true);
      expect(cmd.focusWord).toBe(1);
      expect(cmd.outputFile).toBe("res.txt");
    });

    it("should parse standard numeric arguments", () => {
      const cmd = parseCliArgs(["25"]);
      expect(cmd.command).toBe("numbers");
      expect(cmd.numbers).toEqual([25]);
    });

    it("should parse multiple numbers", () => {
      const cmd = parseCliArgs(["1", "15", "25", "666", "777", "999"]);
      expect(cmd.command).toBe("numbers");
      expect(cmd.numbers).toEqual([1, 15, 25, 666, 777, 999]);
    });

    it("should route long numeric strings (> 15 digits) to digits command", () => {
      const longNumber = "314159265358979323846";
      const cmd = parseCliArgs([longNumber]);
      expect(cmd.command).toBe("digits");
      expect(cmd.digitInput).toBe(longNumber);
    });

    it("should parse --cipher with optional plaintext and mirror", () => {
      const cmd1 = parseCliArgs(["--cipher", "ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ. ΑΜΗΝ.", "--mirror", "vertical"]);
      expect(cmd1.command).toBe("cipher");
      expect(cmd1.cipherInput).toBe("ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ. ΑΜΗΝ.");
      expect(cmd1.mirrorAxis).toBe("vertical");

      const cmd2 = parseCliArgs(["--cipher"]);
      expect(cmd2.command).toBe("cipher");
      expect(cmd2.cipherInput).toBe("ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ. ΑΜΗΝ.");
      expect(cmd2.mirrorAxis).toBe("horizontal");
    });

    it("should parse specialized pipeline flags: --cube, --keystone, --temple, --phrases, etc.", () => {
      expect(parseCliArgs(["--cube", "LINE1"]).command).toBe("cube");
      expect(parseCliArgs(["--keystone"]).command).toBe("keystone");
      expect(parseCliArgs(["--temple"]).command).toBe("temple");
      expect(parseCliArgs(["--phrases"]).command).toBe("phrases");
      expect(parseCliArgs(["--dual-seal"]).command).toBe("dual-seal");
      expect(parseCliArgs(["--monograph"]).command).toBe("monograph");
      expect(parseCliArgs(["--plot"]).command).toBe("visualizer");
      expect(parseCliArgs(["--visualizer"]).command).toBe("visualizer");
      expect(parseCliArgs(["--tesseract"]).command).toBe("tesseract");
      expect(parseCliArgs(["--colophon", "SAMPLE"]).command).toBe("colophon");
      expect(parseCliArgs(["--serve", "4000"]).command).toBe("serve");
      expect(parseCliArgs(["--mathbox"]).command).toBe("serve");
    });
  });

  describe("3. Pure CLI Command Execution (executeCliCommand)", () => {
    it("should execute 'help' command returning formatted usage text", () => {
      const cmd = parseCliArgs(["--help"]);
      const res = executeCliCommand(cmd);
      expect(res.exitCode).toBe(0);
      expect(res.command).toBe("help");
      expect(res.output).toContain("Usage:");
      expect(res.output).toContain("bun run cli.ts <number>");
      expect(res.output).toContain("Examples:");
    });

    it("should execute 'numbers' command returning gematria breakdown for single and multiple inputs", () => {
      const cmd = parseCliArgs(["25", "42"]);
      const res = executeCliCommand(cmd);
      expect(res.exitCode).toBe(0);
      expect(res.command).toBe("numbers");
      expect(res.output).toContain("Number: 25");
      expect(res.output).toContain("Hebrew:");
      expect(res.output).toContain("Greek:");
      expect(res.output).toContain("Number: 42");
    });

    it("should execute 'digits' command returning zero-interval analysis summary", () => {
      const cmd = parseCliArgs(["--digits", "3140150920780"]);
      const res = executeCliCommand(cmd);
      expect(res.exitCode).toBe(0);
      expect(res.command).toBe("digits");
      expect(res.output).toContain("Digit-Wise Zero-Interval");
      expect(res.output).toContain("Interval Vector:");
      expect(res.output).toContain("Full Hebrew Sentence:");
      expect(res.output).toContain("Full Greek Sentence:");
    });

    it("should handle error when --digits is provided with empty string", () => {
      const cmd: CliParsedCommand = {
        command: "digits",
        rawArgs: ["--digits"],
        verbose: false,
        outputFile: "output.txt",
      };
      const res = executeCliCommand(cmd);
      expect(res.exitCode).toBe(1);
      expect(res.error).toBeDefined();
      expect(res.error).toContain("--digits requires");
    });

    it("should execute 'cipher' command stub returning status", () => {
      const cmd = parseCliArgs(["--cipher", "TEST"]);
      const res = executeCliCommand(cmd);
      expect(res.exitCode).toBe(0);
      expect(res.command).toBe("cipher");
      expect(res.output).toContain("Square Geometric Cipher");
    });

    it("should execute pipeline command summaries (keystone, temple, phrases, tesseract)", () => {
      for (const flag of ["--keystone", "--temple", "--phrases", "--tesseract"]) {
        const cmd = parseCliArgs([flag]);
        const res = executeCliCommand(cmd);
        expect(res.exitCode).toBe(0);
        expect(res.output.length).toBeGreaterThan(0);
      }
    });
  });

  describe("4. Digit-Wise Zero-Interval Conversion (splitByZeroWords)", () => {
    describe("Invariant: K Zeros = Strictly K Words", () => {
      it("should split 4 zeros into strictly 4 words with interval vector [3, 2, 2, 2]", () => {
        const res = splitByZeroWords("3140150920780");
        expect(res.totalZeros).toBe(4);
        expect(res.totalWords).toBe(4);
        expect(res.words.length).toBe(4);
        expect(res.words.map(w => w.chunkIndex)).toEqual([1, 2, 3, 4]);
        expect(res.intervalVector).toEqual([3, 2, 2, 2]);
        expect(res.trailingDigits).toBeUndefined();
      });

      it("should split 10 zeros into strictly 10 words with uniform intervals [2, 2, ...]", () => {
        const tenZerosStr = "120340560780910230450670890120";
        const res = splitByZeroWords(tenZerosStr);
        expect(res.totalZeros).toBe(10);
        expect(res.totalWords).toBe(10);
        expect(res.words.length).toBe(10);
        expect(res.words.map(w => w.chunkIndex)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
        expect(res.intervalVector).toEqual([2, 2, 2, 2, 2, 2, 2, 2, 2, 2]);
      });

      it("should handle single zero as 1 word", () => {
        const res = splitByZeroWords("123450");
        expect(res.totalZeros).toBe(1);
        expect(res.totalWords).toBe(1);
        expect(res.words[0]?.distance).toBe(5);
        expect(res.words[0]?.digits).toBe("12345");
      });

      it("should handle zero zeroes as 0 sealed words with unsealed trailing buffer", () => {
        const res = splitByZeroWords("123456789");
        expect(res.totalZeros).toBe(0);
        expect(res.totalWords).toBe(0);
        expect(res.words.length).toBe(0);
        expect(res.trailingDigits).toBe("123456789");
      });

      it("should handle trailing digits following the final zero", () => {
        const res = splitByZeroWords("12034056");
        expect(res.totalZeros).toBe(2);
        expect(res.totalWords).toBe(2);
        expect(res.trailingDigits).toBe("56");
      });
    });

    describe("Pi First 101 Digits (Real Cryptographic Stream)", () => {
      const PI_101 = "31415926535897932384626433832795028841971693993751058209749445923078164062862089986280348253421170679";

      it("should correctly partition the 8 zero intervals in Pi 101", () => {
        const res = splitByZeroWords(PI_101);
        expect(res.totalZeros).toBe(8);
        expect(res.totalWords).toBe(8);
        expect(res.intervalVector).toEqual([32, 17, 3, 10, 5, 5, 7, 11]);
        expect(res.trailingDigits).toBe("679");
      });

      it("should verify Word 1 has distance 32 (Heart / 32 Paths) and correct letters", () => {
        const res = splitByZeroWords(PI_101);
        const word1 = res.words[0]!;

        expect(word1.distance).toBe(32);
        expect(word1.digits).toBe("31415926535897932384626433832795");
        expect(word1.hebrew.word.startsWith("גאדא")).toBe(true);
        expect(word1.greek.word.startsWith("γαδα")).toBe(true);

        expect(word1.distanceGematria.value).toBe(32);
        expect(word1.distanceGematria.hebrewNumeral).toBe("ל״ב");
        expect(word1.distanceGematria.greekNumeral).toBe("λβʹ");
        expect(word1.distanceGematria.symbolicNote).toContain("32 Paths");
      });

      it("should verify Word 2 has distance 17 (Good) and Word 3 has distance 3 (Father)", () => {
        const res = splitByZeroWords(PI_101);
        const word2 = res.words[1]!;
        expect(word2.distance).toBe(17);
        expect(word2.digits).toBe("28841971693993751");
        expect(word2.distanceGematria.value).toBe(17);
        expect(word2.distanceGematria.symbolicNote).toContain("Good");

        const word3 = res.words[2]!;
        expect(word3.distance).toBe(3);
        expect(word3.digits).toBe("582");
        expect(word3.hebrew.word).toBe("החב");
        expect(word3.greek.word).toBe("εηβ");
        expect(word3.distanceGematria.hebrewNumeral).toBe("ג׳");
        expect(word3.distanceGematria.symbolicNote).toContain("Father");
      });
    });

    describe("Letter Mapping Accuracy & Multi-Language Support", () => {
      it("should map 1 to 9 digits to exact Hebrew, Aramaic, Greek, and Latin unit letters", () => {
        const res = splitByZeroWords("1234567890");
        expect(res.totalWords).toBe(1);
        const w = res.words[0]!;

        expect(w.hebrew.word).toBe("אבגדהוזחט");
        expect(w.aramaic.word).toBe("אבגדהוזחט");
        expect(w.greek.word).toBe("αβγδεϝζηθ");
        expect(w.latin.word).toBe("abcdefghi");
      });

      it("should support Stigma for 6 in Greek when requested via options", () => {
        const res = splitByZeroWords("60", { useStigmaForSix: true });
        expect(res.words[0]?.greek.word).toBe("ϛ");
      });

      it("should compute digit sum and digital root correctly", () => {
        // "3140": digits "314" -> sum 8 -> root 8
        const res1 = splitByZeroWords("3140");
        expect(res1.words[0]!.digitSum).toBe(8);
        expect(res1.words[0]!.digitalRoot).toBe(8);

        // "990": digits "99" -> sum 18 -> root 9
        const res2 = splitByZeroWords("990");
        expect(res2.words[0]!.digitSum).toBe(18);
        expect(res2.words[0]!.digitalRoot).toBe(9);
      });
    });

    describe("Sentence Assembly Across 4 Languages", () => {
      it("should assemble full Hebrew, Aramaic, Greek, and Latin sentences joined by spaces", () => {
        const res = splitByZeroWords("3140150920");
        expect(res.totalWords).toBe(3);
        expect(res.fullHebrewSentence).toBe("גאד אה טב");
        expect(res.fullAramaicSentence).toBe("גאד אה טב");
        expect(res.fullGreekSentence).toBe("γαδ αε θβ");
        expect(res.fullLatinSentence).toBe("cad ae ib");
      });
    });

    describe("Input Sanitization", () => {
      it("should sanitize strings with punctuation, decimals, spaces, dashes", () => {
        const res1 = splitByZeroWords("3.140, 150_ 920");
        expect(res1.totalWords).toBe(3);
        expect(res1.intervalVector).toEqual([3, 2, 2]);

        const res2 = splitByZeroWords(102030n);
        expect(res2.totalWords).toBe(3);
        expect(res2.intervalVector).toEqual([1, 1, 1]);

        const res3 = splitByZeroWords(120340);
        expect(res3.totalWords).toBe(2);
        expect(res3.intervalVector).toEqual([2, 2]);
      });
    });
  });

  describe("5. Boundary Words & Formatting Utilities", () => {
    it("should generate forward and reverse boundary word patterns", () => {
      const res = splitByZeroWords("120");
      expect(res.totalWords).toBe(1);
      const w = res.words[0]!;

      expect(w.hebrew.boundaryWords).toBeDefined();
      expect(w.hebrew.boundaryWords?.forward.pattern).toBe("א...ב");
      expect(w.hebrew.boundaryWords?.reverse.pattern).toBe("ב...א");

      expect(w.greek.boundaryWords).toBeDefined();
      expect(w.greek.boundaryWords?.forward.pattern).toBe("α...β");
      expect(w.greek.boundaryWords?.reverse.pattern).toBe("β...α");

      expect(w.latin.boundaryWords).toBeDefined();
      expect(w.latin.boundaryWords?.forward.pattern).toBe("a...b");
      expect(w.latin.boundaryWords?.reverse.pattern).toBe("b...a");
    });

    it("should format compact boundary word representations", () => {
      const res = splitByZeroWords("120");
      const compact = formatCompactBoundary(res.words[0]?.hebrew.boundaryWords);
      expect(compact).toContain("[א...ב]");
      expect(compact).toContain("[ב...א]");
    });

    it("should format gloss with HTML tag stripping and max length truncation", () => {
      const raw = "<b>Father</b>; head of household; ancestor";
      const clean = formatGloss(raw, 20);
      expect(clean).not.toContain("<b>");
      expect(clean.length).toBeLessThanOrEqual(20);
    });

    it("should format complete text report with formatDigitReport", () => {
      const res = splitByZeroWords("120");
      const report = formatDigitReport(res);

      expect(report).toContain("DIGIT-WISE ZERO-INTERVAL CRYPTOGRAPHIC ANALYSIS REPORT");
      expect(report).toContain("Full Hebrew Sentence:  אב");
      expect(report).toContain("Full Greek Sentence:   αβ");
      expect(report).toContain("--- HEBREW (Word: אב) ---");
      expect(report).toContain("--- ARAMAIC (Word: אב) ---");
      expect(report).toContain("--- GREEK (Word: αβ) ---");
      expect(report).toContain("--- LATIN (Word: ab) ---");
      expect(report).toContain("END OF REPORT");
    });

    it("should format standard number result with formatStandardNumberResult", () => {
      const formatted = formatStandardNumberResult(25);
      expect(formatted).toContain("Number: 25");
      expect(formatted).toContain("Hebrew:");
      expect(formatted).toContain("Greek:");
      expect(formatted).toContain("Breakdown:");
    });
  });

  describe("6. DevEx Inspection Primitives (CliSystem)", () => {
    it("should instantiate CliSystem and provide inspection primitives", () => {
      const sys = createCliSystem();
      expect(sys).toBeInstanceOf(CliSystem);

      const str = sys.toString();
      expect(str).toContain("CliSystem");
      expect(str).toContain("Step 50");

      const json = sys.toJSON();
      expect(json.name).toBe("CliSystem");
      expect(json.step).toBe(50);
      expect(json.ringModulus).toBe(22);

      const table = sys.toDebugTable();
      expect(table).toContain("CLI COMMAND & DIGIT CONVERTER SUBSYSTEM");
      expect(table).toContain("Ring Z/22Z Modulus");
    });

    it("should execute CLI commands through CliSystem instance", () => {
      const sys = createCliSystem();
      const res = sys.execute(["--digits", "120340"]);
      expect(res.exitCode).toBe(0);
      expect(res.command).toBe("digits");
      expect(res.output).toContain("Digit-Wise Zero-Interval");
    });

    it("should split digits directly through CliSystem instance", () => {
      const sys = createCliSystem();
      const res = sys.splitDigits("3140");
      expect(res.totalZeros).toBe(1);
      expect(res.words[0]!.digits).toBe("314");
    });
  });

  describe("7. Boundary Schema Validation (Effect Schemas)", () => {
    it("should validate CliParsedCommand against CliParsedCommandSchema", () => {
      const validCmd: CliParsedCommand = {
        command: "digits",
        rawArgs: ["--digits", "120"],
        digitInput: "120",
        verbose: true,
        outputFile: "out.txt",
      };
      const decoded = Schema.decodeUnknownSync(CliParsedCommandSchema)(validCmd);
      expect(decoded.command).toBe("digits");
      expect(decoded.verbose).toBe(true);
    });

    it("should validate DigitConverterOptions against DigitConverterOptionsSchema", () => {
      const validOpts: DigitConverterOptions = {
        useStigmaForSix: true,
        lookupDictionary: false,
        boundaryWordsLimit: 10,
      };
      const decoded = Schema.decodeUnknownSync(DigitConverterOptionsSchema)(validOpts);
      expect(decoded.useStigmaForSix).toBe(true);
      expect(decoded.boundaryWordsLimit).toBe(10);
    });

    it("should validate ZeroSplitResult against ZeroSplitResultSchema", () => {
      const split = splitByZeroWords("120");
      const decoded = Schema.decodeUnknownSync(ZeroSplitResultSchema)(split);
      expect(decoded.totalZeros).toBe(1);
      expect(decoded.totalWords).toBe(1);
      expect(decoded.intervalVector).toEqual([2]);
    });

    it("should validate CliExecutionResult against CliExecutionResultSchema", () => {
      const execRes = executeCliCommand(parseCliArgs(["--help"]));
      const decoded = Schema.decodeUnknownSync(CliExecutionResultSchema)(execRes);
      expect(decoded.exitCode).toBe(0);
      expect(decoded.command).toBe("help");
    });
  });
});
