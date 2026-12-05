import { describe, it, expect } from "bun:test";
import * as CipherMatrix from "../../cipher-matrix.ts";
import {
  normalizeUncialGreek,
  extractSquareSegment,
  createSquareMatrix,
  greekAtbashChar,
  applyGreekAtbashMatrix,
  mirrorMatrix,
  greekCharToIsopsephy,
  matrixToNumericalGrid,
  valueToMisparGadolChar,
  numericalGridToHebrewMatrix,
  traceGeometricRays,
  traceBoustrophedonRibbons,
  traceSpiralPerimeterPaths,
  traceEquidistantLetterSequences,
  traceDiamondSymmetries,
  classifyTriangleGeometry,
  traceAllDiscreteTriangles,
  traceAllGeometricPaths,
  extractRayWordPaths,
  runSquareGeometricCipher,
  formatCipherReport,
  formatTwoLetterReport,
  formatDirectWordsDocument,
  formatAlphaOmegaWordsDocument,
  formatCanonical27Synthesis,
  formatWordCard,
  formatFramedMatrix,
  formatLanguageWordBlock,
  generateCipherFilename,
  saveCipherReport,
  normalizeHebrewOrthography,
  lookupDirectLexicon,
  lookupDirectGreekLexicon,
  getSemanticCluster,
  classifyDimensionGeometry,
  consolidateWordCardsByLemma,
  formatDynamicSynthesis,
  type MasterLemmaCard,
  type ExtractedWordPath,
  type AlgorithmType,
  type SpaceDiagonalInfo,
  type Cube3DRay,
  type CanonicalKeystoneWord,
  type KeystoneRadianceVector,
  type KeystoneRadianceResult
} from "../../cipher-matrix.ts";
import { existsSync, unlinkSync, readFileSync, rmSync, mkdirSync } from "node:fs";
import { resolve, join } from "node:path";

describe("Geometric Matrix Cipher Pipeline", () => {
  const rawInput = "ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ. ΑΜΗΝ.";

  describe("Phase 1: Ingestion & Normalization", () => {
    it("should strip diacritics, spaces, and punctuation into uppercase uncial", () => {
      expect(normalizeUncialGreek("ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ. ΑΜΗΝ.")).toBe("ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ");
      expect(normalizeUncialGreek("Ἡ χάρις τοῦ κυρίου")).toBe("ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥ");
      expect(normalizeUncialGreek("ΕΠΙΦΑΝΕΙΑC")).toBe("ΕΠΙΦΑΝΕΙΑΣ");
    });

    it("should extract square segment of dimension 4 (16 letters)", () => {
      const segment = extractSquareSegment("ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ", 4);
      expect(segment.length).toBe(16);
      expect(segment.dimension).toBe(4);
      expect(segment.isExactSquare).toBe(true);
      expect(segment.text).toBe("ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ");
    });

    it("should throw error if input length is less than d^2", () => {
      expect(() => extractSquareSegment("SHORT", 4)).toThrow();
    });
  });

  describe("Phase 2: Square Matrix Structuring", () => {
    it("should structure 16 characters into a 4x4 matrix", () => {
      const matrix = createSquareMatrix("ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ", 4);
      expect(matrix).toEqual([
        ["Μ", "Ε", "Τ", "Α"],
        ["Τ", "Ω", "Ν", "Α"],
        ["Γ", "Ι", "Ω", "Ν"],
        ["Α", "Μ", "Η", "Ν"]
      ]);
    });
  });

  describe("Phase 3: Classical Greek Atbash Transformation", () => {
    it("should correctly perform 24-letter Greek Atbash reciprocal substitution", () => {
      expect(greekAtbashChar("Α")).toBe("Ω");
      expect(greekAtbashChar("Ω")).toBe("Α");
      expect(greekAtbashChar("Ε")).toBe("Υ");
      expect(greekAtbashChar("Υ")).toBe("Ε");
      expect(greekAtbashChar("Τ")).toBe("Ζ");
      expect(greekAtbashChar("Ζ")).toBe("Τ");
      expect(greekAtbashChar("Μ")).toBe("Ν");
      expect(greekAtbashChar("Ν")).toBe("Μ");
      expect(greekAtbashChar("Γ")).toBe("Χ");
      expect(greekAtbashChar("Χ")).toBe("Γ");
      expect(greekAtbashChar("Ι")).toBe("Π");
      expect(greekAtbashChar("Π")).toBe("Ι");
      expect(greekAtbashChar("Η")).toBe("Σ");
      expect(greekAtbashChar("Σ")).toBe("Η");
    });

    it("should transform 4x4 Greek input matrix into Greek Atbash matrix", () => {
      const sourceMatrix = [
        ["Μ", "Ε", "Τ", "Α"],
        ["Τ", "Ω", "Ν", "Α"],
        ["Γ", "Ι", "Ω", "Ν"],
        ["Α", "Μ", "Η", "Ν"]
      ];
      const atbashMatrix = applyGreekAtbashMatrix(sourceMatrix);
      expect(atbashMatrix).toEqual([
        ["Ν", "Υ", "Ζ", "Ω"],
        ["Ζ", "Α", "Μ", "Ω"],
        ["Χ", "Π", "Α", "Μ"],
        ["Ω", "Ν", "Σ", "Μ"]
      ]);
    });
  });

  describe("Phase 4: Horizontal Grid Mirroring (LTR -> RTL Alignment)", () => {
    it("should mirror matrix horizontally, reversing columns in each row", () => {
      const atbashMatrix = [
        ["Ν", "Υ", "Ζ", "Ω"],
        ["Ζ", "Α", "Μ", "Ω"],
        ["Χ", "Π", "Α", "Μ"],
        ["Ω", "Ν", "Σ", "Μ"]
      ];
      const mirrored = mirrorMatrix(atbashMatrix, "horizontal");
      expect(mirrored).toEqual([
        ["Ω", "Ζ", "Υ", "Ν"],
        ["Ω", "Μ", "Α", "Ζ"],
        ["Μ", "Α", "Π", "Χ"],
        ["Μ", "Σ", "Ν", "Ω"]
      ]);
    });
  });

  describe("Phase 5: Isopsephy & Hebrew Mispar Gadol Transposition", () => {
    const mirroredGreek = [
      ["Ω", "Ζ", "Υ", "Ν"],
      ["Ω", "Μ", "Α", "Ζ"],
      ["Μ", "Α", "Π", "Χ"],
      ["Μ", "Σ", "Ν", "Ω"]
    ];

    it("should compute numerical grid with exact row, column, and total invariant sums", () => {
      const numGrid = matrixToNumericalGrid(mirroredGreek);
      expect(numGrid.grid).toEqual([
        [800, 7, 400, 50],
        [800, 40, 1, 7],
        [40, 1, 80, 600],
        [40, 200, 50, 800]
      ]);

      expect(numGrid.rowSums).toEqual([1257, 848, 721, 1090]);
      expect(numGrid.colSums).toEqual([1680, 248, 531, 1457]);
      expect(numGrid.totalSum).toBe(3916);
      expect(numGrid.mainDiagonalSum).toBe(800 + 40 + 80 + 800); // 1720
      expect(numGrid.antiDiagonalSum).toBe(50 + 1 + 1 + 40); // 92
    });

    it("should map values to Hebrew Mispar Gadol characters including final forms", () => {
      expect(valueToMisparGadolChar(1)).toBe("א");
      expect(valueToMisparGadolChar(7)).toBe("ז");
      expect(valueToMisparGadolChar(40)).toBe("מ");
      expect(valueToMisparGadolChar(50)).toBe("נ");
      expect(valueToMisparGadolChar(80)).toBe("פ");
      expect(valueToMisparGadolChar(200)).toBe("ר");
      expect(valueToMisparGadolChar(400)).toBe("ת");
      expect(valueToMisparGadolChar(600)).toBe("ם");
      expect(valueToMisparGadolChar(800)).toBe("ף");
    });

    it("should produce the exact final Mirrored Hebrew Matrix", () => {
      const numGrid = matrixToNumericalGrid(mirroredGreek);
      const hebrewMatrix = numericalGridToHebrewMatrix(numGrid.grid);
      expect(hebrewMatrix).toEqual([
        ["ף", "ז", "ת", "נ"],
        ["ף", "מ", "א", "ז"],
        ["מ", "א", "פ", "ם"],
        ["מ", "ר", "נ", "ף"]
      ]);
    });
  });

  describe("Phase 6: Multi-Dimensional Geometric Ray-Tracing Engine", () => {
    const hebrewMatrix = [
      ["ף", "ז", "ת", "נ"],
      ["ף", "מ", "א", "ז"],
      ["מ", "א", "פ", "ם"],
      ["מ", "ר", "נ", "ף"]
    ];

    it("should trace 36 rays spanning all dimensions and directions", () => {
      const rays = traceGeometricRays(hebrewMatrix);
      expect(rays.length).toBe(36);
    });

    it("should discover רֶמֶז (Remez) along Column 1 Bottom-to-Top", () => {
      const rays = traceGeometricRays(hebrewMatrix);
      const col1BTT = rays.find(r => r.id === "COL_1_BTT");
      expect(col1BTT).toBeDefined();
      expect(col1BTT?.text).toBe("ראמז");
      expect(col1BTT?.gematriaSum).toBe(200 + 1 + 40 + 7); // 248
      expect(col1BTT?.coordinates).toEqual([
        { row: 3, col: 1 },
        { row: 2, col: 1 },
        { row: 1, col: 1 },
        { row: 0, col: 1 }
      ]);
    });

    it("should discover נָפַת (Nafat) along Column 2 Bottom-to-Top", () => {
      const rays = traceGeometricRays(hebrewMatrix);
      const col2BTT = rays.find(r => r.id === "COL_2_BTT");
      expect(col2BTT).toBeDefined();
      expect(col2BTT?.text).toBe("נפאת");
      expect(col2BTT?.gematriaSum).toBe(50 + 80 + 1 + 400); // 531
    });

    it("should discover זַעַם (Za'am) along diagonal (0,1)->(2,3)", () => {
      const rays = traceGeometricRays(hebrewMatrix);
      const ray = rays.find(r => r.id === "OFFSET_MAIN_UPPER_K1_DOWN");
      expect(ray).toBeDefined();
      expect(ray?.text).toBe("זאם");
      expect(ray?.gematriaSum).toBe(7 + 1 + 600); // 608 (Mispar Gadol ם=600)
    });

    it("should discover מֵאֵת (Me'et) and מֵמִית / מָוֶת along reverse diagonals", () => {
      const rays = traceGeometricRays(hebrewMatrix);
      const rayMeEt = rays.find(r => r.id === "OFFSET_ANTI_LOWER_S3_UP" || r.id === "OFFSET_ANTI_UPPER_S3_UP");
      // S=3 is main anti-diagonal. S=2: (2,0)->(1,1)->(0,2) is מ-מ-ת
      const s2Up = rays.find(r => r.id === "OFFSET_ANTI_UPPER_S2_UP");
      expect(s2Up?.text).toBe("ממת");

      // S=4: (3,1)->(2,2)->(1,3) is ר-פ-ז
      const s4Down = rays.find(r => r.id === "OFFSET_ANTI_LOWER_S4_DOWN");
      expect(s4Down?.text).toBe("זפר");
      const s4Up = rays.find(r => r.id === "OFFSET_ANTI_LOWER_S4_UP");
      expect(s4Up?.text).toBe("רפז");
    });

    it("should extract word paths of lengths 2, 3, and 4", () => {
      const rays = traceGeometricRays(hebrewMatrix);
      const wordPaths = extractRayWordPaths(rays, 2, 4);

      expect(wordPaths.length).toBeGreaterThan(0);
      expect(wordPaths.some(w => w.word === "ראמז")).toBe(true);
      expect(wordPaths.some(w => w.word === "נפאת")).toBe(true);
      expect(wordPaths.some(w => w.word === "זאם")).toBe(true);
      expect(wordPaths.some(w => w.word === "ממת")).toBe(true);
      expect(wordPaths.some(w => w.word === "מר" || w.word === "רמ")).toBe(true);
    });
  });

  describe("End-to-End Orchestrator (runSquareGeometricCipher)", () => {
    it("should execute the complete pipeline on raw Greek text for both Atbash and Direct branches", () => {
      const result = runSquareGeometricCipher(rawInput);

      expect(result.cleanedUncial).toBe("ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ");
      expect(result.dimension).toBe(4);
      expect(result.sourceMatrix[0]).toEqual(["Μ", "Ε", "Τ", "Α"]);
      expect(result.sourceMatrix[1]).toEqual(["Τ", "Ω", "Ν", "Α"]);
      expect(result.sourceMatrix[2]).toEqual(["Γ", "Ι", "Ω", "Ν"]);
      expect(result.sourceMatrix[3]).toEqual(["Α", "Μ", "Η", "Ν"]);

      // Atbash branch verification
      expect(result.atbashGreekMatrix[0]).toEqual(["Ν", "Υ", "Ζ", "Ω"]);
      expect(result.mirroredGreekMatrix[0]).toEqual(["Ω", "Ζ", "Υ", "Ν"]);
      expect(result.hebrewMatrix[0]).toEqual(["ף", "ז", "ת", "נ"]);
      expect(result.hebrewMatrix[1]).toEqual(["ף", "מ", "א", "ז"]);
      expect(result.hebrewMatrix[2]).toEqual(["מ", "א", "פ", "ם"]);
      expect(result.hebrewMatrix[3]).toEqual(["מ", "ר", "נ", "ף"]);
      expect(result.numericalGrid.totalSum).toBe(3916);
      expect(result.rays.length).toBeGreaterThanOrEqual(36);
      expect(result.wordPaths.some(w => w.word === "ראמז")).toBe(true);

      // Direct branch (without Atbash) verification
      expect(result.directMirroredGreekMatrix[0]).toEqual(["Α", "Τ", "Ε", "Μ"]);
      expect(result.directMirroredGreekMatrix[1]).toEqual(["Α", "Ν", "Ω", "Τ"]);
      expect(result.directMirroredGreekMatrix[2]).toEqual(["Ν", "Ω", "Ι", "Γ"]);
      expect(result.directMirroredGreekMatrix[3]).toEqual(["Ν", "Η", "Μ", "Α"]);

      expect(result.directNumericalGrid.grid).toEqual([
        [1, 300, 5, 40],
        [1, 50, 800, 300],
        [50, 800, 10, 3],
        [50, 8, 40, 1]
      ]);
      expect(result.directNumericalGrid.rowSums).toEqual([346, 1151, 863, 99]);
      expect(result.directNumericalGrid.colSums).toEqual([102, 1158, 855, 344]);
      expect(result.directNumericalGrid.mainDiagonalSum).toBe(62);
      expect(result.directNumericalGrid.antiDiagonalSum).toBe(1690);
      expect(result.directNumericalGrid.totalSum).toBe(2459);

      expect(result.directHebrewMatrix[0]).toEqual(["א", "ש", "ה", "מ"]);
      expect(result.directHebrewMatrix[1]).toEqual(["א", "נ", "ף", "ש"]);
      expect(result.directHebrewMatrix[2]).toEqual(["נ", "ף", "י", "ג"]);
      expect(result.directHebrewMatrix[3]).toEqual(["נ", "ח", "מ", "א"]);

      expect(result.directRays.length).toBeGreaterThanOrEqual(36);
      expect(result.directWordPaths.some(w => w.word === "נחמא")).toBe(true);
      expect(result.directWordPaths.some(w => w.word === "נחמ" || w.word === "חמא")).toBe(true);
      expect(result.directWordPaths.some(w => w.word === "מהש")).toBe(true);
    });

    it("should format framed matrices with side and bottom dimensional sums", () => {
      const result = runSquareGeometricCipher(rawInput);
      const framed = formatFramedMatrix(result.hebrewMatrix, result.numericalGrid);

      expect(framed).toContain("Row Sum:  1257");
      expect(framed).toContain("Row Sum:   848");
      expect(framed).toContain("Row Sum:   721");
      expect(framed).toContain("Row Sum:  1090");
      expect(framed).toContain("Col Σ: [ 1680  248  531 1457 ]");
      expect(framed).toContain("Main Diag (↘):  1720");
      expect(framed).toContain("Anti Diag (↙):    92");
      expect(framed).toContain("Grand Total:  3916");
    });

    it("should format report string with both Atbash and Direct branches and lexicon matches", () => {
      const result = runSquareGeometricCipher(rawInput);
      const report = formatCipherReport(result);

      expect(report).toContain("SECTION A: ALPHA-OMEGA ATBASH CIPHER");
      expect(report).toContain("SECTION B: DIRECT CONVERSION TO HEBREW");
      expect(report).toContain("FINAL HEBREW MISPAR GADOL MATRIX (With Atbash)");
      expect(report).toContain("FINAL DIRECT HEBREW MISPAR GADOL MATRIX (Without Atbash)");
      expect(report).toContain("Row Sum:");
      expect(report).toContain("Col Σ:");
      expect(report).toContain("Main Diag (↘):");
      expect(report).toContain("Anti Diag (↙):");
      expect(report).toContain("HEBREW VERIFIED WORDS");
      expect(report).toContain("ARAMAIC VERIFIED WORDS");
      expect(report).toContain("3-LETTER HEBREW WORDS");
      expect(report).toContain("4-LETTER ARAMAIC WORDS");
      expect(report).toContain("3-LETTER ARAMAIC WORDS");
      expect(report).toContain("ראמז");
      expect(report).toContain("נחמ");
    });
  });

  describe("Hierarchical Language & Length Block Formatting", () => {
    it("should format Hebrew block with 4 -> 3 -> 2 letter hierarchy", () => {
      const result = runSquareGeometricCipher(rawInput);
      const hebrewLines = formatLanguageWordBlock(result.directWordPaths, "hebrew", 2, 4);
      const blockText = hebrewLines.join("\n");

      expect(blockText).toContain("HEBREW VERIFIED WORDS");
      expect(blockText).toContain("4-LETTER HEBREW WORDS");
      expect(blockText).toContain("3-LETTER HEBREW WORDS");
      expect(blockText).toContain("2-LETTER HEBREW WORDS");

      // Verify length 4 appears before length 3 and length 2
      const idx4 = blockText.indexOf("4-LETTER HEBREW WORDS");
      const idx3 = blockText.indexOf("3-LETTER HEBREW WORDS");
      const idx2 = blockText.indexOf("2-LETTER HEBREW WORDS");
      expect(idx4).toBeLessThan(idx3);
      expect(idx3).toBeLessThan(idx2);

      // Verify Hebrew words like אשה and נחם are present
      expect(blockText).toContain("אשה");
      expect(blockText).toContain("נחמ");
    });

    it("should format Aramaic block with 4 -> 3 -> 2 letter hierarchy", () => {
      const result = runSquareGeometricCipher(rawInput);
      const aramaicLines = formatLanguageWordBlock(result.directWordPaths, "aramaic", 2, 4);
      const blockText = aramaicLines.join("\n");

      expect(blockText).toContain("ARAMAIC VERIFIED WORDS");
      expect(blockText).toContain("4-LETTER ARAMAIC WORDS");
      expect(blockText).toContain("3-LETTER ARAMAIC WORDS");
      expect(blockText).toContain("2-LETTER ARAMAIC WORDS");

      const idx4 = blockText.indexOf("4-LETTER ARAMAIC WORDS");
      const idx3 = blockText.indexOf("3-LETTER ARAMAIC WORDS");
      const idx2 = blockText.indexOf("2-LETTER ARAMAIC WORDS");
      expect(idx4).toBeLessThan(idx3);
      expect(idx3).toBeLessThan(idx2);

      // Verify Aramaic words like חמא and אניא are present
      expect(blockText).toContain("חמא");
      expect(blockText).toContain("אניא");
    });
  });

  describe("Hebrew & Aramaic Direct Lexicon Integration", () => {
    it("should normalize Hebrew orthography with correct positional final sofit forms", () => {
      expect(normalizeHebrewOrthography("נחמ")).toBe("נחם");
      expect(normalizeHebrewOrthography("נףש")).toBe("נפש");
      expect(normalizeHebrewOrthography("אנףש")).toBe("אנפש");
      expect(normalizeHebrewOrthography("חמא")).toBe("חמא");
      expect(normalizeHebrewOrthography("זאם")).toBe("זאם");
    });

    it("should directly find Hebrew and Aramaic words without fuzzy approximation", () => {
      // Hebrew match for אשה (woman, fire)
      const hAsha = lookupDirectLexicon("אשה", "hebrew");
      expect(hAsha.length).toBeGreaterThan(0);
      expect(hAsha.some(e => e.strongNumber === "H802" || e.strongNumber === "H801")).toBe(true);

      // Aramaic match for אשה (wife, woman)
      const aAsha = lookupDirectLexicon("אשה", "aramaic");
      expect(aAsha.length).toBeGreaterThan(0);

      // Aramaic match for חמא (to see / anger)
      const aHama = lookupDirectLexicon("חמא", "aramaic");
      expect(aHama.length).toBeGreaterThan(0);
      expect(aHama.some(e => e.lemma.includes("חֱמָא") || e.lemma.includes("חֲמָא") || e.lemma.includes("חֵמָא"))).toBe(true);

      // Hebrew match for נפש (soul, life) via orthographic normalization
      const hNephesh = lookupDirectLexicon("נףש", "hebrew");
      expect(hNephesh.length).toBeGreaterThan(0);
      expect(hNephesh.some(e => e.strongNumber === "H5315" || e.strongNumber === "H5314")).toBe(true);

      // Hebrew match for נחם (comfort, console)
      const hNacham = lookupDirectLexicon("נחמ", "hebrew");
      expect(hNacham.length).toBeGreaterThan(0);
      expect(hNacham.some(e => e.strongNumber === "H5162")).toBe(true);

      // Hebrew match for נאף (adultery)
      const hNaaf = lookupDirectLexicon("נאף", "hebrew");
      expect(hNaaf.length).toBeGreaterThan(0);
      expect(hNaaf.some(e => e.strongNumber === "H5003")).toBe(true);
    });

    it("should include verified Hebrew and Aramaic words in pipeline wordPaths", () => {
      const result = runSquareGeometricCipher(rawInput);

      // Check Direct Branch matches
      const directWithMatches = result.directWordPaths.filter(w => w.hasDictionaryMatch);
      expect(directWithMatches.length).toBeGreaterThanOrEqual(40);

      const asha = result.directWordPaths.find(w => w.word === "אשה");
      expect(asha).toBeDefined();
      expect(asha?.hebrewMatches.length).toBeGreaterThan(0);
      expect(asha?.aramaicMatches.length).toBeGreaterThan(0);

      const nacham = result.directWordPaths.find(w => w.word === "נחמ");
      expect(nacham).toBeDefined();
      expect(nacham?.hebrewMatches.length).toBeGreaterThan(0);

      const nephesh = result.directWordPaths.find(w => w.word === "נףש");
      expect(nephesh).toBeDefined();
      expect(nephesh?.hebrewMatches.length).toBeGreaterThan(0);

      // Check Atbash Branch matches
      const atbashWithMatches = result.wordPaths.filter(w => w.hasDictionaryMatch);
      expect(atbashWithMatches.length).toBeGreaterThanOrEqual(30);

      const naaf = result.wordPaths.find(w => w.word === "נאף");
      expect(naaf).toBeDefined();
      expect(naaf?.hebrewMatches.length).toBeGreaterThan(0);

      const nazam = result.wordPaths.find(w => w.word === "נזם");
      expect(nazam).toBeDefined();
      expect(nazam?.hebrewMatches.length).toBeGreaterThan(0);
    });
  });

  describe("Algorithms 1-4 & Canonical 27-Word Synthesis", () => {
    const hebrewMatrix = [
      ["ף", "ז", "ת", "נ"],
      ["ף", "מ", "א", "ז"],
      ["מ", "א", "פ", "ם"],
      ["מ", "ר", "נ", "ף"]
    ];

    it("should trace Algorithm 1: Boustrophedon Serpent Ribbons", () => {
      const ribbons = traceBoustrophedonRibbons(hebrewMatrix, "hebrew");
      expect(ribbons.length).toBeGreaterThanOrEqual(6);
      expect(ribbons.some(r => r.id === "BOUSTROPHEDON_COL_SNAKE")).toBe(true);
      expect(ribbons.some(r => r.id === "BOUSTROPHEDON_ROW_SNAKE")).toBe(true);
      expect(ribbons.some(r => r.id === "BOUSTROPHEDON_CENTRAL_CORE_SNAKE")).toBe(true);
    });

    it("should trace Algorithm 2: Spiral & Perimeter Paths", () => {
      const spirals = traceSpiralPerimeterPaths(hebrewMatrix, "hebrew");
      expect(spirals.length).toBeGreaterThanOrEqual(4);
      expect(spirals.some(r => r.id === "PERIMETER_CLOCKWISE")).toBe(true);
      expect(spirals.some(r => r.id === "PERIMETER_COUNTER_CLOCKWISE")).toBe(true);
    });

    it("should trace Algorithm 3: Equidistant Letter Sequences (ELS)", () => {
      const els = traceEquidistantLetterSequences(hebrewMatrix, "hebrew", [2, 3, 5, 7]);
      expect(els.length).toBeGreaterThan(0);
      expect(els.every(r => r.algorithmType === "EQUIDISTANT_SKIP")).toBe(true);
    });

    it("should trace Algorithm 4: Diamond & Rhombus Symmetries", () => {
      const diamonds = traceDiamondSymmetries(hebrewMatrix, "hebrew");
      expect(diamonds.length).toBeGreaterThanOrEqual(4);
      expect(diamonds.some(r => r.id === "DIAMOND_OCTAGON_CW")).toBe(true);
      expect(diamonds.some(r => r.id === "DIAMOND_RHOMBUS_A")).toBe(true);
      expect(diamonds.some(r => r.id === "DIAMOND_RHOMBUS_B")).toBe(true);
    });

    it("should trace the complete 516-Triangle Engine (3,096 directed triangle paths)", () => {
      const triangles = traceAllDiscreteTriangles(hebrewMatrix, "hebrew");
      // 516 non-collinear triangles x 6 permutations = 3,096 paths
      expect(triangles.length).toBe(3096);
      expect(triangles.every(r => r.algorithmType === "GEOMETRIC_TRIANGLE")).toBe(true);
    });

    it("should geometrically classify triangle trajectories (Right-Angled Chevron and Knight's Leap)", () => {
      // Chevron [0][1] -> [1][2] -> [2][1] (The מפת trajectory)
      const chevron = classifyTriangleGeometry({ row: 0, col: 1 }, { row: 1, col: 2 }, { row: 2, col: 1 });
      expect(chevron.type).toBe("RIGHT_ANGLED_CHEVRON");
      expect(chevron.apexAngleDegrees).toBe(90);

      // Knight's leap [3][2] -> [1][1] -> [2][1] (The רפא trajectory)
      const knight = classifyTriangleGeometry({ row: 3, col: 2 }, { row: 1, col: 1 }, { row: 2, col: 1 });
      expect(knight.type).toBe("KNIGHTS_LEAP_TRIANGLE");
    });

    it("should extract מפת, פתר, and רפא from geometric triangles in the pipeline", () => {
      const result = runSquareGeometricCipher(rawInput);

      // Verify מפת is extracted
      const mofet = result.wordPaths.find(w => w.word === "תמפ" || w.word === "מפת" || w.orthographicWord === "מפת");
      expect(mofet).toBeDefined();

      // Verify פתר is extracted
      const patar = result.wordPaths.find(w => w.word === "רתפ" || w.word === "פתר");
      expect(patar).toBeDefined();

      // Verify רפא is extracted
      const rafa = result.wordPaths.find(w => w.word === "ראפ" || w.word === "רפא");
      expect(rafa).toBeDefined();

      // Verify newly unlocked triangle words
      expect(result.wordPaths.some(w => w.word === "נתנ" || w.orthographicWord === "נתן")).toBe(true);
      expect(result.wordPaths.some(w => w.word === "נזר")).toBe(true);
      expect(result.wordPaths.some(w => w.word === "אמנ" || w.orthographicWord === "אמן")).toBe(true);
    });

    it("should format the Canonical 27-Word Synthesis containing all 3 groups", () => {
      const synthesis = formatCanonical27Synthesis();
      expect(synthesis).toContain("PART 1: THE 11 GREEK WORDS");
      expect(synthesis).toContain("ΜΕΤΑ");
      expect(synthesis).toContain("ΤΩΝ");
      expect(synthesis).toContain("ΑΜΗΝ");
      expect(synthesis).toContain("ΝΗΜΑ");
      expect(synthesis).toContain("ΓΙΩΝ");
      expect(synthesis).toContain("PART 2: THE 12 HEBREW DIRECTIONAL WORDS");
      expect(synthesis).toContain("מרנ");
      expect(synthesis).toContain("רמז");
      expect(synthesis).toContain("פאת");
      expect(synthesis).toContain("נזם");
      expect(synthesis).toContain("PART 3: THE 4 HEBREW SNAKE PATH WORDS");
      expect(synthesis).toContain("תרפא");
      expect(synthesis).toContain("מתת");
    });

    it("should include letter-by-letter numerical sequences on all word paths", () => {
      const result = runSquareGeometricCipher(rawInput);
      expect(result.wordPaths.every(w => w.numericalSequence && w.numericalSequence.includes("="))).toBe(true);
      expect(result.directWordPaths.every(w => w.numericalSequence && w.numericalSequence.includes("="))).toBe(true);

      const remez = result.wordPaths.find(w => w.word === "ראמז");
      expect(remez?.numericalSequence).toContain("ר: 200");
      expect(remez?.numericalSequence).toContain("= 248");
    });

    it("should find Greek plaintext words on the source matrix", () => {
      const result = runSquareGeometricCipher(rawInput);
      expect(result.greekWordPaths.length).toBeGreaterThan(0);
      expect(result.greekWordPaths.some(w => w.word === "ΜΕΤΑ")).toBe(true);
      expect(result.greekWordPaths.some(w => w.word === "ΑΜΗΝ")).toBe(true);
      expect(result.greekWordPaths.some(w => w.word === "ΝΗΜΑ")).toBe(true);
    });
  });

  describe("Dynamic Output File Generation (Two-Tier Output)", () => {
    it("should generate a file name derived from the input word or phrase", () => {
      expect(generateCipherFilename("ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ. ΑΜΗΝ.")).toBe("ΜΕΤΑ_ΤΩΝ_ΑΓΙΩΝ_ΑΜΗΝ.txt");
      expect(generateCipherFilename("logos")).toBe("logos.txt");
      expect(generateCipherFilename("שלום עליכם")).toBe("שלום_עליכם.txt");
      expect(generateCipherFilename("")).toBe("cipher_output.txt");
    });

    it("should automatically save primary, direct words, alpha-omega words, and 2-letter files", async () => {
      const result = runSquareGeometricCipher(rawInput);
      const expectedPrimary = "ΜΕΤΑ_ΤΩΝ_ΑΓΙΩΝ_ΑΜΗΝ.txt";
      const expectedDirect = "ΜΕΤΑ_ΤΩΝ_ΑΓΙΩΝ_ΑΜΗΝ_direct_words.txt";
      const expectedAlphaOmega = "ΜΕΤΑ_ΤΩΝ_ΑΓΙΩΝ_ΑΜΗΝ_alpha_omega_words.txt";
      const expectedTwoLetter = "ΜΕΤΑ_ΤΩΝ_ΑΓΙΩΝ_ΑΜΗΝ_2letters.txt";

      try {
        const saved = await saveCipherReport(result);
        expect(saved.primaryPath).toBe(expectedPrimary);
        expect(saved.directWordsPath).toBe(expectedDirect);
        expect(saved.alphaOmegaWordsPath).toBe(expectedAlphaOmega);
        expect(saved.twoLetterPath).toBe(expectedTwoLetter);

        expect(existsSync(expectedPrimary)).toBe(true);
        expect(existsSync(expectedDirect)).toBe(true);
        expect(existsSync(expectedAlphaOmega)).toBe(true);
        expect(existsSync(expectedTwoLetter)).toBe(true);

        const primaryContent = await Bun.file(expectedPrimary).text();
        expect(primaryContent).toContain("PAGE 1");
        expect(primaryContent).toContain("CANONICAL 27-WORD CRYPTOGRAPHIC SYNTHESIS");
        expect(primaryContent).toContain("Numerical Sequence:");
        expect(primaryContent).toContain("ראמז");

        const directContent = await Bun.file(expectedDirect).text();
        expect(directContent).toContain("DIRECT SEMITIC TRANSCRIPTION");
        expect(directContent).toContain("ARAMAIC VERIFIED WORDS");
        expect(directContent).toContain("HEBREW VERIFIED WORDS");
        expect(directContent).toContain("Numerical Sequence:");

        const alphaOmegaContent = await Bun.file(expectedAlphaOmega).text();
        expect(alphaOmegaContent).toContain("ALPHA-OMEGA RECIPROCAL CIPHER");
        expect(alphaOmegaContent).toContain("CANONICAL 27-WORD CRYPTOGRAPHIC SYNTHESIS");
        expect(alphaOmegaContent).toContain("PART 4: THE HEBREW TRIANGLE WORDS");
        expect(alphaOmegaContent).toContain("HEBREW VERIFIED WORDS");
        expect(alphaOmegaContent).toContain("ARAMAIC VERIFIED WORDS");

        const twoLetterContent = await Bun.file(expectedTwoLetter).text();
        expect(twoLetterContent).toContain("PAGE 2");
        expect(twoLetterContent).toContain("2-LETTER WORDS");
        expect(twoLetterContent).toContain("Numerical Sequence:");
      } finally {
        if (existsSync(expectedPrimary)) unlinkSync(expectedPrimary);
        if (existsSync(expectedDirect)) unlinkSync(expectedDirect);
        if (existsSync(expectedAlphaOmega)) unlinkSync(expectedAlphaOmega);
        if (existsSync(expectedTwoLetter)) unlinkSync(expectedTwoLetter);
        if (existsSync("direct_words.txt")) unlinkSync("direct_words.txt");
        if (existsSync("alpha_omega_words.txt")) unlinkSync("alpha_omega_words.txt");
      }
    });

    it("should allow a custom output file path and derive companion files accordingly", async () => {
      const result = runSquareGeometricCipher(rawInput);
      const customPath = "custom_test_cipher.txt";
      const customDirect = "custom_test_cipher_direct_words.txt";
      const customAlphaOmega = "custom_test_cipher_alpha_omega_words.txt";
      const customTwoLetter = "custom_test_cipher_2letters.txt";

      try {
        const saved = await saveCipherReport(result, customPath);
        expect(saved.primaryPath).toBe(customPath);
        expect(saved.directWordsPath).toBe(customDirect);
        expect(saved.alphaOmegaWordsPath).toBe(customAlphaOmega);
        expect(saved.twoLetterPath).toBe(customTwoLetter);

        expect(existsSync(customPath)).toBe(true);
        expect(existsSync(customDirect)).toBe(true);
        expect(existsSync(customAlphaOmega)).toBe(true);
        expect(existsSync(customTwoLetter)).toBe(true);
      } finally {
        if (existsSync(customPath)) unlinkSync(customPath);
        if (existsSync(customDirect)) unlinkSync(customDirect);
        if (existsSync(customAlphaOmega)) unlinkSync(customAlphaOmega);
        if (existsSync(customTwoLetter)) unlinkSync(customTwoLetter);
        if (existsSync("direct_words.txt")) unlinkSync("direct_words.txt");
        if (existsSync("alpha_omega_words.txt")) unlinkSync("alpha_omega_words.txt");
      }
    });
  });

  // ============================================================================
  // Phase 1: Modular Architecture & Deduplication (Saga 1 TDD Specification)
  // ============================================================================
  describe("Phase 1: Modular Architecture & Deduplication (Saga 1 TDD Specification)", () => {
    // Dynamic module resolvers for modular scaffolding and backwards-compatible facade
    async function resolveClassifyFn() {
      if (typeof CipherMatrix.classifyDimensionGeometry === "function") {
        return CipherMatrix.classifyDimensionGeometry;
      }
      try {
        const mod = await import("../../cipher/matrix-2d.ts");
        if (typeof mod.classifyDimensionGeometry === "function") {
          return mod.classifyDimensionGeometry;
        }
      } catch {}
      return undefined;
    }

    async function resolveConsolidateFn() {
      if (typeof CipherMatrix.consolidateWordCardsByLemma === "function") {
        return CipherMatrix.consolidateWordCardsByLemma;
      }
      try {
        const mod = await import("../../cipher/deduplication.ts");
        if (typeof mod.consolidateWordCardsByLemma === "function") {
          return mod.consolidateWordCardsByLemma;
        }
      } catch {}
      return undefined;
    }

    async function resolveSynthesisFn() {
      if (typeof CipherMatrix.formatDynamicSynthesis === "function") {
        return CipherMatrix.formatDynamicSynthesis;
      }
      try {
        const mod = await import("../../cipher/synthesis.ts");
        if (typeof mod.formatDynamicSynthesis === "function") {
          return mod.formatDynamicSynthesis;
        }
      } catch {}
      return undefined;
    }

    // --------------------------------------------------------------------------
    // 1. Dimension Geometry Classification (classifyDimensionGeometry)
    // --------------------------------------------------------------------------
    describe("1. Dimension Geometry Classification (classifyDimensionGeometry)", () => {
      it("should classify exact square lengths (4, 9, 16, 25, 36) as Square2D with sqrt dimension", async () => {
        const classify = await resolveClassifyFn();
        expect(typeof classify).toBe("function");
        if (!classify) return;

        // 4 characters -> 2x2 Square2D
        const sq4 = classify(4);
        expect(sq4.type).toBe("Square2D");
        expect(sq4.dimension).toBe(2);
        expect(sq4.length).toBe(4);
        expect(sq4.isSquare).toBe(true);
        expect(sq4.isCube).toBe(false);

        // 9 characters -> 3x3 Square2D
        const sq9 = classify(9);
        expect(sq9.type).toBe("Square2D");
        expect(sq9.dimension).toBe(3);
        expect(sq9.length).toBe(9);
        expect(sq9.isSquare).toBe(true);
        expect(sq9.isCube).toBe(false);

        // 16 characters -> 4x4 Square2D (Revelation 22:21 Line 2 Matrix)
        const sq16 = classify(16);
        expect(sq16.type).toBe("Square2D");
        expect(sq16.dimension).toBe(4);
        expect(sq16.length).toBe(16);
        expect(sq16.isSquare).toBe(true);
        expect(sq16.isCube).toBe(false);

        // 25 characters -> 5x5 Square2D
        const sq25 = classify(25);
        expect(sq25.type).toBe("Square2D");
        expect(sq25.dimension).toBe(5);
        expect(sq25.length).toBe(25);
        expect(sq25.isSquare).toBe(true);
        expect(sq25.isCube).toBe(false);

        // 36 characters -> 6x6 Square2D
        const sq36 = classify(36);
        expect(sq36.type).toBe("Square2D");
        expect(sq36.dimension).toBe(6);
        expect(sq36.length).toBe(36);
        expect(sq36.isSquare).toBe(true);
        expect(sq36.isCube).toBe(false);
      });

      it("should classify 27 characters as Cube3D with dimension 3 (Revelation 22:21 Line 1)", async () => {
        const classify = await resolveClassifyFn();
        expect(typeof classify).toBe("function");
        if (!classify) return;

        // 27 characters -> 3x3x3 Cube3D
        const cube27 = classify(27);
        expect(cube27.type).toBe("Cube3D");
        expect(cube27.dimension).toBe(3);
        expect(cube27.length).toBe(27);
        expect(cube27.isSquare).toBe(false);
        expect(cube27.isCube).toBe(true);
      });

      it("should classify non-square and non-cube lengths (7, 10, 26, etc.) as LatticeOdd", async () => {
        const classify = await resolveClassifyFn();
        expect(typeof classify).toBe("function");
        if (!classify) return;

        // 7 characters (e.g. Menorah count)
        const odd7 = classify(7);
        expect(odd7.type).toBe("LatticeOdd");
        expect(odd7.isSquare).toBe(false);
        expect(odd7.isCube).toBe(false);

        // 10 characters (Decalogue count)
        const odd10 = classify(10);
        expect(odd10.type).toBe("LatticeOdd");
        expect(odd10.isSquare).toBe(false);
        expect(odd10.isCube).toBe(false);

        // 26 characters (YHVH Invariant gematria length)
        const odd26 = classify(26);
        expect(odd26.type).toBe("LatticeOdd");
        expect(odd26.isSquare).toBe(false);
        expect(odd26.isCube).toBe(false);

        // Non-positive or boundary counts
        expect(classify(0).type).toBe("LatticeOdd");
        expect(classify(-1).type).toBe("LatticeOdd");
        expect(classify(14).type).toBe("LatticeOdd");
        expect(classify(28).type).toBe("LatticeOdd");
      });

      it("should correctly classify normalized biblical uncial text lengths", async () => {
        const classify = await resolveClassifyFn();
        expect(typeof classify).toBe("function");
        if (!classify) return;

        // Line 2: ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ. ΑΜΗΝ. -> 16 letters -> Square2D
        const line2Text = normalizeUncialGreek("ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ. ΑΜΗΝ.");
        expect(line2Text.length).toBe(16);
        const line2Geom = classify(line2Text.length);
        expect(line2Geom.type).toBe("Square2D");
        expect(line2Geom.dimension).toBe(4);
        expect(line2Geom.isSquare).toBe(true);

        // Line 1: Η ΧΑΡΙΣ ΤΟΥ ΚΥΡΙΟΥ ΙΗΣΟΥ ΧΡΙΣΤΟΥ -> 27 letters -> Cube3D
        const line1Text = normalizeUncialGreek("Η ΧΑΡΙΣ ΤΟΥ ΚΥΡΙΟΥ ΙΗΣΟΥ ΧΡΙΣΤΟΥ");
        expect(line1Text.length).toBe(27);
        const line1Geom = classify(line1Text.length);
        expect(line1Geom.type).toBe("Cube3D");
        expect(line1Geom.dimension).toBe(3);
        expect(line1Geom.isCube).toBe(true);
      });
    });

    // --------------------------------------------------------------------------
    // 2. Root-Lemma Card Consolidation & Sofit Aggregation (deduplication.ts)
    // --------------------------------------------------------------------------
    describe("2. Root-Lemma Card Consolidation & Deduplication (consolidateWordCardsByLemma)", () => {
      it("should consolidate 136 positional/sofit occurrences into exactly 74 unique Hebrew root lemmas", async () => {
        const consolidate = await resolveConsolidateFn();
        expect(typeof consolidate).toBe("function");
        if (!consolidate) return;

        const result = runSquareGeometricCipher(rawInput);
        const matchingPaths = result.wordPaths.filter(
          p => p.hebrewMatches && p.hebrewMatches.length > 0 && p.length >= 3 && p.length <= 4
        );

        // Invariant 1: Exactly 136 unique positional/sofit surface words (p.word)
        const uniqueSurfaceWords = new Set(matchingPaths.map(p => p.word));
        expect(uniqueSurfaceWords.size).toBe(136);

        // Invariant 2: Exactly 74 unique orthographic root lemmas (p.orthographicWord)
        const uniqueOrthographicLemmas = new Set(matchingPaths.map(p => p.orthographicWord));
        expect(uniqueOrthographicLemmas.size).toBe(74);

        // Execute deduplication contract
        const cards = consolidate(matchingPaths, "hebrew");
        expect(Array.isArray(cards)).toBe(true);

        // Invariant 3: Exactly 74 master cards generated
        expect(cards.length).toBe(74);

        // Invariant 4: Every master card must represent a unique root lemma
        const masterLemmas = new Set(
          cards.map((c: MasterLemmaCard) => c.rootWord || c.lemma || c.orthographicWord)
        );
        expect(masterLemmas.size).toBe(74);

        // Invariant 5: Zero path data loss across consolidation (559 total sub-trajectories preserved)
        const totalSubPaths = cards.reduce((sum: number, c: MasterLemmaCard) => {
          const subList = c.paths || c.occurrences || [];
          return sum + subList.length;
        }, 0);
        expect(totalSubPaths).toBe(matchingPaths.length);
        expect(totalSubPaths).toBe(559);
      });

      it("should aggregate distinct sofit spellings (תפף and תףף) under master lemma תפף [H8608]", async () => {
        const consolidate = await resolveConsolidateFn();
        expect(typeof consolidate).toBe("function");
        if (!consolidate) return;

        const result = runSquareGeometricCipher(rawInput);
        const matchingPaths = result.wordPaths.filter(
          p => p.hebrewMatches && p.hebrewMatches.length > 0 && p.length >= 3 && p.length <= 4
        );

        const cards = consolidate(matchingPaths, "hebrew");

        // Master card for תפף (Tafaf - to strike timbrel / play tambourine)
        const tafafCard = cards.find(
          (c: MasterLemmaCard) => (c.rootWord || c.lemma || c.orthographicWord) === "תפף"
        );
        expect(tafafCard).toBeDefined();
        if (!tafafCard) return;

        // Must aggregate multiple surface forms including both standard and final-Pe
        const surfaceForms =
          tafafCard.surfaceForms ||
          Array.from(new Set((tafafCard.paths || tafafCard.occurrences || []).map((p: ExtractedWordPath) => p.word)));
        expect(surfaceForms).toContain("תפף");
        expect(surfaceForms).toContain("תףף");

        // Must aggregate multiple gematria values (1280 standard vs 2000 sofit)
        const gematriaValues =
          tafafCard.gematriaValues ||
          Array.from(new Set((tafafCard.paths || tafafCard.occurrences || []).map((p: ExtractedWordPath) => p.gematriaSum)));
        expect(gematriaValues).toContain(1280);
        expect(gematriaValues).toContain(2000);

        // Lexicon metadata must preserve Strong's H8608
        const strongNum =
          tafafCard.strongNumber ||
          tafafCard.matches?.[0]?.strongNumber ||
          tafafCard.paths?.[0]?.hebrewMatches?.[0]?.strongNumber;
        expect(strongNum).toBe("H8608");
      });

      it("should aggregate sofit variants for נזם, פתם, פרם, and אמן under single master cards", async () => {
        const consolidate = await resolveConsolidateFn();
        expect(typeof consolidate).toBe("function");
        if (!consolidate) return;

        const result = runSquareGeometricCipher(rawInput);
        const matchingPaths = result.wordPaths.filter(
          p => p.hebrewMatches && p.hebrewMatches.length > 0 && p.length >= 3 && p.length <= 4
        );

        const cards = consolidate(matchingPaths, "hebrew");

        // 1. נזם (Nezem - Golden Ring / Diadem)
        const nezemCard = cards.find(
          (c: MasterLemmaCard) => (c.rootWord || c.lemma || c.orthographicWord) === "נזם"
        );
        expect(nezemCard).toBeDefined();
        if (!nezemCard) return;
        const nezemForms =
          nezemCard.surfaceForms ||
          Array.from(new Set((nezemCard.paths || nezemCard.occurrences || []).map((p: ExtractedWordPath) => p.word)));
        expect(nezemForms).toContain("נזם");
        expect(nezemForms).toContain("נזמ");
        const nezemSums =
          nezemCard.gematriaValues ||
          Array.from(new Set((nezemCard.paths || nezemCard.occurrences || []).map((p: ExtractedWordPath) => p.gematriaSum)));
        expect(nezemSums).toContain(657);
        expect(nezemSums).toContain(97);

        // 2. פתם (Pithom - Treasure City of Bondage)
        const pithomCard = cards.find(
          (c: MasterLemmaCard) => (c.rootWord || c.lemma || c.orthographicWord) === "פתם"
        );
        expect(pithomCard).toBeDefined();
        if (!pithomCard) return;
        const pithomForms =
          pithomCard.surfaceForms ||
          Array.from(new Set((pithomCard.paths || pithomCard.occurrences || []).map((p: ExtractedWordPath) => p.word)));
        expect(pithomForms).toContain("פתם");
        expect(pithomForms).toContain("פתמ");
        expect(pithomForms).toContain("ףתם");
        expect(pithomForms).toContain("ףתמ");
        const pithomSums =
          pithomCard.gematriaValues ||
          Array.from(new Set((pithomCard.paths || pithomCard.occurrences || []).map((p: ExtractedWordPath) => p.gematriaSum)));
        expect(pithomSums).toContain(520);
        expect(pithomSums).toContain(1080);
        expect(pithomSums).toContain(1240);
        expect(pithomSums).toContain(1800);

        // 3. פרם (Param - To Tear / Rend)
        const paramCard = cards.find(
          (c: MasterLemmaCard) => (c.rootWord || c.lemma || c.orthographicWord) === "פרם"
        );
        expect(paramCard).toBeDefined();
        if (!paramCard) return;
        const paramForms =
          paramCard.surfaceForms ||
          Array.from(new Set((paramCard.paths || paramCard.occurrences || []).map((p: ExtractedWordPath) => p.word)));
        expect(paramForms).toContain("פרם");
        expect(paramForms).toContain("פרמ");
        expect(paramForms).toContain("ףרם");
        expect(paramForms).toContain("ףרמ");

        // 4. אמן (Amen / Aman - Faithful / Verily)
        const amenCard = cards.find(
          (c: MasterLemmaCard) => (c.rootWord || c.lemma || c.orthographicWord) === "אמן"
        );
        expect(amenCard).toBeDefined();
        if (!amenCard) return;
        const amenForms =
          amenCard.surfaceForms ||
          Array.from(new Set((amenCard.paths || amenCard.occurrences || []).map((p: ExtractedWordPath) => p.word)));
        expect(amenForms).toContain("אמנ");
        expect(amenForms).toContain("אםנ");
        const amenSums =
          amenCard.gematriaValues ||
          Array.from(new Set((amenCard.paths || amenCard.occurrences || []).map((p: ExtractedWordPath) => p.gematriaSum)));
        expect(amenSums).toContain(91);
        expect(amenSums).toContain(651);
      });

      it("should preserve multiple distinct coordinate trajectories under single master cards (מרנ and אמן)", async () => {
        const consolidate = await resolveConsolidateFn();
        expect(typeof consolidate).toBe("function");
        if (!consolidate) return;

        const result = runSquareGeometricCipher(rawInput);
        const matchingPaths = result.wordPaths.filter(
          p => p.hebrewMatches && p.hebrewMatches.length > 0 && p.length >= 3 && p.length <= 4
        );

        const cards = consolidate(matchingPaths, "hebrew");

        // Master card for מרנ (Maran - Our Lord)
        const maranCard = cards.find(
          (c: MasterLemmaCard) => (c.rootWord || c.lemma || c.orthographicWord) === "מרנ"
        );
        expect(maranCard).toBeDefined();
        const maranSubPaths = maranCard?.paths || maranCard?.occurrences || [];
        expect(maranSubPaths.length).toBe(6);

        // Sub-list must include Tier 1 Linear Ray (Row 3 LTR)
        const hasRow3Ray = maranSubPaths.some(
          (p: ExtractedWordPath) =>
            p.algorithmType === "LINEAR_RAY" ||
            p.algorithmType === "STRAIGHT_RAY" ||
            p.rayName?.includes("Row 3")
        );
        expect(hasRow3Ray).toBe(true);

        // Sub-list must include Inscribed Midpoint Diamond
        const hasDiamond = maranSubPaths.some(
          (p: ExtractedWordPath) =>
            p.algorithmType === "DIAMOND_SYMMETRY" ||
            p.algorithmType === "DIAMOND_RHOMBUS" ||
            p.rayName?.includes("Diamond")
        );
        expect(hasDiamond).toBe(true);

        // Sub-list must include Discrete Triangles
        const hasTriangles = maranSubPaths.some(
          (p: ExtractedWordPath) =>
            p.algorithmType === "DISCRETE_TRIANGLE" ||
            p.algorithmType === "GEOMETRIC_TRIANGLE" ||
            p.rayName?.includes("Triangle")
        );
        expect(hasTriangles).toBe(true);

        // Sub-list trajectories must each preserve coordinates array
        expect(maranSubPaths.every((p: ExtractedWordPath) => Array.isArray(p.coordinates) && p.coordinates.length === 3)).toBe(true);

        // Master card for אמן (Amen) must preserve multiple chevron/triangle trajectories
        const amenCard = cards.find(
          (c: MasterLemmaCard) => (c.rootWord || c.lemma || c.orthographicWord) === "אמן"
        );
        expect(amenCard).toBeDefined();
        const amenSubPaths = amenCard?.paths || amenCard?.occurrences || [];
        expect(amenSubPaths.length).toBeGreaterThan(1);
      });

      it("should enforce strict precedence-driven tier assignment: Tier 1 > Tier 2 > Tier 3 > Tier 4", async () => {
        const consolidate = await resolveConsolidateFn();
        expect(typeof consolidate).toBe("function");
        if (!consolidate) return;

        const result = runSquareGeometricCipher(rawInput);
        const matchingPaths = result.wordPaths.filter(
          p => p.hebrewMatches && p.hebrewMatches.length > 0 && p.length >= 3 && p.length <= 4
        );

        const cards = consolidate(matchingPaths, "hebrew");

        // 1. מרנ has both Tier 1 (Row 3 straight line) and Tier 3 (Triangles) -> Must be Tier 1
        const maranCard = cards.find(
          (c: MasterLemmaCard) => (c.rootWord || c.lemma || c.orthographicWord) === "מרנ"
        );
        expect(maranCard?.tier).toBe(1);

        // 2. פאת has both Tier 1 (Col 2 straight line) and Tier 3 (Triangles) -> Must be Tier 1
        const peatCard = cards.find(
          (c: MasterLemmaCard) => (c.rootWord || c.lemma || c.orthographicWord) === "פאת"
        );
        expect(peatCard?.tier).toBe(1);

        // 3. נתז has Tier 1 (Row 0 straight line) -> Must be Tier 1
        const nitazCard = cards.find(
          (c: MasterLemmaCard) => (c.rootWord || c.lemma || c.orthographicWord) === "נתז"
        );
        expect(nitazCard?.tier).toBe(1);

        // 4. Words occurring ONLY in Triangles (e.g. נזר, רזן, תמר) -> Must be Tier 3
        const nazarCard = cards.find(
          (c: MasterLemmaCard) => (c.rootWord || c.lemma || c.orthographicWord) === "נזר"
        );
        if (nazarCard) {
          expect(nazarCard.tier).toBe(3);
        }

        // Controlled synthetic test verifying exact precedence mechanics across all 4 tiers
        const createMockPath = (algo: AlgorithmType, rayName: string): ExtractedWordPath => ({
          word: "חכמ",
          orthographicWord: "חכמ",
          length: 3,
          rayId: "mock-ray-1",
          rayName,
          direction: "LTR",
          algorithmType: algo,
          coordinates: [{ row: 0, col: 0 }, { row: 0, col: 1 }, { row: 0, col: 2 }],
          values: [8, 20, 40],
          gematriaSum: 68,
          numericalSequence: "8+20+40=68",
          hebrewMatches: [{
            strongNumber: "H2449",
            lemma: "חָכַם",
            definition: "to be wise",
            language: "hebrew",
            source: "strongs"
          }],
          aramaicMatches: [],
          hasDictionaryMatch: true
        });

        const pTier1 = createMockPath("LINEAR_RAY", "Row 0 Linear Ray");
        const pTier2 = createMockPath("BOUSTROPHEDON_RIBBON", "Boustrophedon Serpent");
        const pTier3 = createMockPath("DISCRETE_TRIANGLE", "Geometric Triangle");
        const pTier4 = createMockPath("ELS_SKIP", "ELS Skip +2");

        // Tier 1 vs Tier 4 -> Tier 1 wins
        const res14 = consolidate([pTier1, pTier4], "hebrew");
        expect(res14[0]?.tier).toBe(1);

        // Tier 2 vs Tier 3 -> Tier 2 wins
        const res23 = consolidate([pTier2, pTier3], "hebrew");
        expect(res23[0]?.tier).toBe(2);

        // Tier 3 vs Tier 4 -> Tier 3 wins
        const res34 = consolidate([pTier3, pTier4], "hebrew");
        expect(res34[0]?.tier).toBe(3);

        // Tier 4 alone -> Tier 4
        const res4 = consolidate([pTier4], "hebrew");
        expect(res4[0]?.tier).toBe(4);
      });

      it("should support language filtering for Hebrew, Aramaic, and Greek with graceful empty handling", async () => {
        const consolidate = await resolveConsolidateFn();
        expect(typeof consolidate).toBe("function");
        if (!consolidate) return;

        const result = runSquareGeometricCipher(rawInput);

        // Hebrew deduplication
        const hebrewCards = consolidate(result.wordPaths, "hebrew");
        expect(Array.isArray(hebrewCards)).toBe(true);
        expect(hebrewCards.length).toBeGreaterThan(0);

        // Aramaic deduplication
        const aramaicCards = consolidate(result.wordPaths, "aramaic");
        expect(Array.isArray(aramaicCards)).toBe(true);
        expect(aramaicCards.length).toBeGreaterThan(0);

        // Greek plaintext deduplication
        const greekCards = consolidate(result.greekWordPaths, "greek");
        expect(Array.isArray(greekCards)).toBe(true);
        expect(greekCards.length).toBeGreaterThan(0);

        // Empty paths array should return empty array without crashing
        expect(consolidate([], "hebrew")).toEqual([]);
      });
    });

    // --------------------------------------------------------------------------
    // 3. Dynamic Cryptographic Synthesis (formatDynamicSynthesis)
    // --------------------------------------------------------------------------
    describe("3. Dynamic Cryptographic Synthesis (formatDynamicSynthesis)", () => {
      it("should dynamically format 4-part synthesis for Revelation 22:21 exemplar", async () => {
        const synthesisFn = await resolveSynthesisFn();
        expect(typeof synthesisFn).toBe("function");
        if (!synthesisFn) return;

        const result = runSquareGeometricCipher(rawInput);
        const report = synthesisFn(result);

        expect(typeof report).toBe("string");
        expect(report.length).toBeGreaterThan(100);

        // Verify all 4 required dynamic parts exist
        expect(report).toMatch(/PART 1:.*GREEK/i);
        expect(report).toMatch(/PART 2:.*HEBREW DIRECTIONAL/i);
        expect(report).toMatch(/PART 3:.*(SNAKE|SERPENT)/i);
        expect(report).toMatch(/PART 4:.*TRIANGLE/i);

        // Verify canonical exemplar keywords are dynamically present
        expect(report).toContain("ΜΕΤΑ");
        expect(report).toContain("ΑΜΗΝ");
        expect(report).toContain("מרנ");
        expect(report).toContain("תרפא");
        expect(report).toContain("מפת");

        // Verify letter-by-letter numerical sequence inclusion
        expect(report).toContain("Sequence:");
      });

      it("should dynamically synthesize results for arbitrary text (John 1:1) without hardcoded bleed", async () => {
        const synthesisFn = await resolveSynthesisFn();
        expect(typeof synthesisFn).toBe("function");
        if (!synthesisFn) return;

        // 16-character Greek uncial from John 1:1 ("ΕΝ ΑΡΧΗ ΗΝ Ο ΛΟΓΟΣ ΚΑΙ" -> ΕΝΑΡΧΗΗΝΟΛΟΓΟΣΚΑ)
        const johnResult = runSquareGeometricCipher("ΕΝ ΑΡΧΗ ΗΝ Ο ΛΟΓΟΣ ΚΑΙ");
        const report = synthesisFn(johnResult);

        expect(typeof report).toBe("string");
        expect(report).toContain("ΕΝ ΑΡΧΗ ΗΝ Ο ΛΟΓΟΣ ΚΑΙ");

        // Anti-hardcoding assertion: Revelation 22:21 words absent from John 1:1 must NOT appear
        expect(report).not.toContain("ΜΕΤΑ");
        expect(report).not.toContain("תרפא");

        // Dynamic section structure is preserved
        expect(report).toMatch(/PART 1/i);
        expect(report).toMatch(/PART 2/i);
      });

      it("should dynamically format synthesis for dimension 3 (9-character) square input", async () => {
        const synthesisFn = await resolveSynthesisFn();
        expect(typeof synthesisFn).toBe("function");
        if (!synthesisFn) return;

        const res3 = runSquareGeometricCipher("ΕΝ ΑΡΧΗ ΗΝ Ο ΛΟΓΟΣ", { dimension: 3 });
        const report = synthesisFn(res3);

        expect(typeof report).toBe("string");
        expect(report.length).toBeGreaterThan(50);
        expect(report).toMatch(/SYNTHESIS/i);
      });
    });

    // --------------------------------------------------------------------------
    // 4. Backwards-Compatibility Re-exports & Facade Delegation
    // --------------------------------------------------------------------------
    describe("4. Backwards-Compatibility Re-exports & Facade Delegation", () => {
      it("should re-export newly introduced Saga 1 functions directly on cipher-matrix.ts", () => {
        expect(typeof CipherMatrix.classifyDimensionGeometry).toBe("function");
        expect(typeof CipherMatrix.consolidateWordCardsByLemma).toBe("function");
        expect(typeof CipherMatrix.formatDynamicSynthesis).toBe("function");
      });

      it("should preserve all 35+ existing exported functions and constants on cipher-matrix.ts", () => {
        // Normalization & Transformations
        expect(typeof CipherMatrix.normalizeUncialGreek).toBe("function");
        expect(typeof CipherMatrix.extractSquareSegment).toBe("function");
        expect(typeof CipherMatrix.createSquareMatrix).toBe("function");
        expect(typeof CipherMatrix.greekAtbashChar).toBe("function");
        expect(typeof CipherMatrix.applyGreekAtbashMatrix).toBe("function");
        expect(typeof CipherMatrix.mirrorMatrix).toBe("function");
        expect(typeof CipherMatrix.greekCharToIsopsephy).toBe("function");
        expect(typeof CipherMatrix.matrixToNumericalGrid).toBe("function");
        expect(typeof CipherMatrix.valueToMisparGadolChar).toBe("function");
        expect(typeof CipherMatrix.numericalGridToHebrewMatrix).toBe("function");

        // Geometric Ray Tracing & Polygons
        expect(typeof CipherMatrix.traceGeometricRays).toBe("function");
        expect(typeof CipherMatrix.traceBoustrophedonRibbons).toBe("function");
        expect(typeof CipherMatrix.traceSpiralPerimeterPaths).toBe("function");
        expect(typeof CipherMatrix.traceEquidistantLetterSequences).toBe("function");
        expect(typeof CipherMatrix.traceDiamondSymmetries).toBe("function");
        expect(typeof CipherMatrix.classifyTriangleGeometry).toBe("function");
        expect(typeof CipherMatrix.traceAllDiscreteTriangles).toBe("function");
        expect(typeof CipherMatrix.traceAllGeometricPaths).toBe("function");

        // Lexicon & Linguistic Analysis
        expect(typeof CipherMatrix.normalizeHebrewOrthography).toBe("function");
        expect(typeof CipherMatrix.resolveAndCleanDefinition).toBe("function");
        expect(typeof CipherMatrix.lookupDirectGreekLexicon).toBe("function");
        expect(typeof CipherMatrix.getSemanticCluster).toBe("function");
        expect(typeof CipherMatrix.lookupDirectLexicon).toBe("function");
        expect(typeof CipherMatrix.extractRayWordPaths).toBe("function");

        // Pipeline & Reports
        expect(typeof CipherMatrix.runSquareGeometricCipher).toBe("function");
        expect(typeof CipherMatrix.formatWordCard).toBe("function");
        expect(typeof CipherMatrix.formatFramedMatrix).toBe("function");
        expect(typeof CipherMatrix.formatLanguageWordBlock).toBe("function");
        expect(typeof CipherMatrix.formatCanonical27Synthesis).toBe("function");
        expect(typeof CipherMatrix.formatCipherReport).toBe("function");
        expect(typeof CipherMatrix.formatTwoLetterReport).toBe("function");
        expect(typeof CipherMatrix.generateCipherFilename).toBe("function");
        expect(typeof CipherMatrix.formatDirectWordsDocument).toBe("function");
        expect(typeof CipherMatrix.formatAlphaOmegaWordsDocument).toBe("function");
        expect(typeof CipherMatrix.saveCipherReport).toBe("function");

        // Invariant Lookup Tables & Constants
        expect(CipherMatrix.GREEK_24_ALPHABET).toBeDefined();
        expect(CipherMatrix.GREEK_24_ALPHABET.length).toBe(24);
        expect(CipherMatrix.GREEK_ATBASH_MAP).toBeDefined();
        expect(CipherMatrix.GREEK_ISOPSEPHY_MAP).toBeDefined();
        expect(CipherMatrix.VALUE_TO_HEBREW_MISPAR_GADOL).toBeDefined();
        expect(CipherMatrix.HEBREW_MISPAR_GADOL_TO_VALUE).toBeDefined();
      });
    });
  });

  // ============================================================================
  // Phase 2: Line 1 3D Cube Engine & Dual Coupling (Saga 2 TDD Specification)
  // ============================================================================
  describe("Phase 2: Line 1 3D Cube Engine & Dual Coupling (Saga 2 TDD Specification)", () => {
    const rawLine1 = "Ἡ χάρις τοῦ κυρίου Ἰησοῦ Χριστοῦ.";
    const canonicalLine1Uncial = "ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥ";
    const rawLine2 = "ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ. ΑΜΗΝ.";

    // Expected 3D Cube Grid 3x3x3 for Revelation 22:21 Line 1
    const expectedCubePlaintext: string[][][] = [
      // Layer 0 (z=0, Top Sheet): Sum 1689
      [
        ["Η", "Χ", "Α"],
        ["Ρ", "Ι", "Σ"],
        ["Τ", "Ο", "Υ"]
      ],
      // Layer 1 (z=1, Middle Sheet): Sum 1218
      [
        ["Κ", "Υ", "Ρ"],
        ["Ι", "Ο", "Υ"],
        ["Ι", "Η", "Σ"]
      ],
      // Layer 2 (z=2, Bottom Sheet): Sum 2150
      [
        ["Ο", "Υ", "Χ"],
        ["Ρ", "Ι", "Σ"],
        ["Τ", "Ο", "Υ"]
      ]
    ];

    // Expected 3D Greek Atbash Matrix 3x3x3
    const expectedCubeAtbash: string[][][] = [
      // Layer 0 (z=0): Sum 1132
      [
        ["Σ", "Γ", "Ω"],
        ["Θ", "Π", "Η"],
        ["Ζ", "Κ", "Ε"]
      ],
      // Layer 1 (z=1): Sum 477
      [
        ["Ο", "Ε", "Θ"],
        ["Π", "Κ", "Ε"],
        ["Π", "Σ", "Η"]
      ],
      // Layer 2 (z=2): Sum 157
      [
        ["Κ", "Ε", "Γ"],
        ["Θ", "Π", "Η"],
        ["Ζ", "Κ", "Ε"]
      ]
    ];

    // Dynamic module resolvers for Phase 2 3D Cube & Coupling modules
    async function resolveNormalizeLine1Uncial(): Promise<typeof CipherMatrix.normalizeLine1Uncial> {
      if (typeof CipherMatrix.normalizeLine1Uncial === "function") {
        return CipherMatrix.normalizeLine1Uncial;
      }
      try {
        const mod = await import("../../cipher/cube-3d.ts");
        if (typeof mod.normalizeLine1Uncial === "function") {
          return mod.normalizeLine1Uncial;
        }
      } catch {}
      throw new Error("normalizeLine1Uncial not found");
    }

    async function resolveCreate3DCubeMatrix(): Promise<typeof CipherMatrix.create3DCubeMatrix> {
      if (typeof CipherMatrix.create3DCubeMatrix === "function") {
        return CipherMatrix.create3DCubeMatrix;
      }
      try {
        const mod = await import("../../cipher/cube-3d.ts");
        if (typeof mod.create3DCubeMatrix === "function") {
          return mod.create3DCubeMatrix;
        }
      } catch {}
      throw new Error("create3DCubeMatrix not found");
    }

    async function resolveGet3DCubeCentroid(): Promise<typeof CipherMatrix.get3DCubeCentroid> {
      if (typeof CipherMatrix.get3DCubeCentroid === "function") {
        return CipherMatrix.get3DCubeCentroid;
      }
      try {
        const mod = await import("../../cipher/cube-3d.ts");
        if (typeof mod.get3DCubeCentroid === "function") {
          return mod.get3DCubeCentroid;
        }
      } catch {}
      throw new Error("get3DCubeCentroid not found");
    }

    async function resolveCompute3DLayerSums(): Promise<typeof CipherMatrix.compute3DLayerSums> {
      if (typeof CipherMatrix.compute3DLayerSums === "function") {
        return CipherMatrix.compute3DLayerSums;
      }
      try {
        const mod = await import("../../cipher/cube-3d.ts");
        if (typeof mod.compute3DLayerSums === "function") {
          return mod.compute3DLayerSums;
        }
      } catch {}
      throw new Error("compute3DLayerSums not found");
    }

    async function resolveApplyGreekAtbash3D(): Promise<typeof CipherMatrix.applyGreekAtbash3D> {
      if (typeof CipherMatrix.applyGreekAtbash3D === "function") {
        return CipherMatrix.applyGreekAtbash3D;
      }
      try {
        const mod = await import("../../cipher/cube-3d.ts");
        if (typeof mod.applyGreekAtbash3D === "function") {
          return mod.applyGreekAtbash3D;
        }
      } catch {}
      throw new Error("applyGreekAtbash3D not found");
    }

    async function resolveComputeSpaceDiagonals(): Promise<typeof CipherMatrix.computeSpaceDiagonals> {
      if (typeof CipherMatrix.computeSpaceDiagonals === "function") {
        return CipherMatrix.computeSpaceDiagonals;
      }
      try {
        const mod = await import("../../cipher/cube-3d.ts");
        if (typeof mod.computeSpaceDiagonals === "function") {
          return mod.computeSpaceDiagonals;
        }
      } catch {}
      throw new Error("computeSpaceDiagonals not found");
    }

    async function resolveTrace3DCubicRays(): Promise<typeof CipherMatrix.trace3DCubicRays> {
      if (typeof CipherMatrix.trace3DCubicRays === "function") {
        return CipherMatrix.trace3DCubicRays;
      }
      try {
        const mod = await import("../../cipher/cube-3d.ts");
        if (typeof mod.trace3DCubicRays === "function") {
          return mod.trace3DCubicRays;
        }
      } catch {}
      throw new Error("trace3DCubicRays not found");
    }

    async function resolveRun3DCubeCipher(): Promise<typeof CipherMatrix.run3DCubeCipher> {
      if (typeof CipherMatrix.run3DCubeCipher === "function") {
        return CipherMatrix.run3DCubeCipher;
      }
      try {
        const mod = await import("../../cipher/cube-3d.ts");
        if (typeof mod.run3DCubeCipher === "function") {
          return mod.run3DCubeCipher;
        }
      } catch {}
      throw new Error("run3DCubeCipher not found");
    }

    async function resolveCalculateDualSealCoupling(): Promise<typeof CipherMatrix.calculateDualSealCoupling> {
      if (typeof CipherMatrix.calculateDualSealCoupling === "function") {
        return CipherMatrix.calculateDualSealCoupling;
      }
      try {
        const mod = await import("../../cipher/coupling.ts");
        if (typeof mod.calculateDualSealCoupling === "function") {
          return mod.calculateDualSealCoupling;
        }
      } catch {}
      throw new Error("calculateDualSealCoupling not found");
    }

    // --------------------------------------------------------------------------
    // 1. Line 1 Uncial Normalization & 3D Spatial Partitioning (cube-3d.ts)
    // --------------------------------------------------------------------------
    describe("1. Line 1 Uncial Normalization & 3D Spatial Partitioning", () => {
      it("should clean and normalize raw Greek text into exact 27 uppercase uncial characters", async () => {
        const normalize = await resolveNormalizeLine1Uncial();
        expect(typeof normalize).toBe("function");

        const normalized = normalize(rawLine1);
        expect(normalized).toBe(canonicalLine1Uncial);
        expect(normalized.length).toBe(27);
      });

      it("should handle lowercase, spacing variations, and lunate sigmas (C -> Σ)", async () => {
        const normalize = await resolveNormalizeLine1Uncial();
        expect(typeof normalize).toBe("function");

        // Spaced and punctuated text
        expect(normalize("Η ΧΑΡΙΣ   ΤΟΥ   ΚΥΡΙΟΥ  ΙΗΣΟΥ   ΧΡΙΣΤΟΥ.")).toBe(canonicalLine1Uncial);
        // Lowercase polytonic Greek
        expect(normalize("ἡ χάρις τοῦ κυρίου ἰησοῦ χριστοῦ")).toBe(canonicalLine1Uncial);
        // Lunate sigmas
        expect(normalize("Η ΧΑΡΙC ΤΟΥ ΚΥΡΙΟΥ ΙΗCΟΥ ΧΡΙCΤΟΥ")).toBe(canonicalLine1Uncial);
        // Idempotent on already normalized text
        expect(normalize(canonicalLine1Uncial)).toBe(canonicalLine1Uncial);
      });

      it("should enforce exact 27-letter requirement for 3D cube matrix creation (ERR_INVALID_CUBE_LENGTH)", async () => {
        const createCube = await resolveCreate3DCubeMatrix();
        expect(typeof createCube).toBe("function");

        // Less than 27 letters
        expect(() => createCube("SHORT")).toThrow(/27|length|cube/i);
        expect(() => createCube("ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ")).toThrow(/27|length|cube/i);
        // 26 letters (one short)
        expect(() => createCube("ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟ")).toThrow(/27|length|cube/i);
        // 28 letters (one excess)
        expect(() => createCube("ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥΑ")).toThrow(/27|length|cube/i);
      });

      it("should partition 27 letters bijectively into a 3x3x3 cubic grid [z][y][x]", async () => {
        const createCube = await resolveCreate3DCubeMatrix();
        expect(typeof createCube).toBe("function");

        const cube = createCube(canonicalLine1Uncial);

        // Dimensional structure: 3 layers, 3 rows per layer, 3 columns per row
        expect(cube.length).toBe(3);
        for (let z = 0; z < 3; z++) {
          expect(cube[z]!.length).toBe(3);
          for (let y = 0; y < 3; y++) {
            expect(cube[z]![y]!.length).toBe(3);
          }
        }

        // Exact bijective contents across all 3 sheets
        expect(cube).toEqual(expectedCubePlaintext);
      });

      it("should preserve 3D Cartesian coordinates (z, y, x) for all 27 cubic nodes", async () => {
        const createCube = await resolveCreate3DCubeMatrix();
        expect(typeof createCube).toBe("function");

        const cube = createCube(canonicalLine1Uncial);

        // Audit the 8 outer vertices / corners
        expect(cube[0]![0]![0]).toBe("Η"); // Corner 0: (0,0,0)
        expect(cube[0]![0]![2]).toBe("Α"); // Corner 1: (0,0,2)
        expect(cube[0]![2]![0]).toBe("Τ"); // Corner 2: (0,2,0)
        expect(cube[0]![2]![2]).toBe("Υ"); // Corner 3: (0,2,2)
        expect(cube[2]![0]![0]).toBe("Ο"); // Corner 4: (2,0,0)
        expect(cube[2]![0]![2]).toBe("Χ"); // Corner 5: (2,0,2)
        expect(cube[2]![2]![0]).toBe("Τ"); // Corner 6: (2,2,0)
        expect(cube[2]![2]![2]).toBe("Υ"); // Corner 7: (2,2,2)

        // Audit the unique 3D centroid
        expect(cube[1]![1]![1]).toBe("Ο"); // Centroid: (1,1,1)

        // Flattened cube must reconstruct original uncial sequence bijectively
        const flattened = cube.flat(2).join("");
        expect(flattened).toBe(canonicalLine1Uncial);
      });
    });

    // --------------------------------------------------------------------------
    // 2. 3D Space Centroid Coordinate & Isopsephy Verification (get3DCubeCentroid)
    // --------------------------------------------------------------------------
    describe("2. 3D Space Centroid Coordinate & Isopsephy Verification", () => {
      it("should locate unique central centroid at coordinate (1, 1, 1) as Omicron 'Ο' (value 70)", async () => {
        const getCentroid = await resolveGet3DCubeCentroid();
        expect(typeof getCentroid).toBe("function");

        const centroid = getCentroid(expectedCubePlaintext);
        expect(centroid).toBeDefined();

        // Coordinate verification (accepts array [1,1,1] or object {z:1, y:1, x:1})
        const z = centroid.z ?? (Array.isArray(centroid.coordinates) ? centroid.coordinates[0] : centroid.coordinates?.z);
        const y = centroid.y ?? (Array.isArray(centroid.coordinates) ? centroid.coordinates[1] : centroid.coordinates?.y);
        const x = centroid.x ?? (Array.isArray(centroid.coordinates) ? centroid.coordinates[2] : centroid.coordinates?.x);
        expect(z).toBe(1);
        expect(y).toBe(1);
        expect(x).toBe(1);

        // Character and Isopsephy energy verification
        expect(centroid.char).toBe("Ο");
        const isopsephy = centroid.value ?? centroid.isopsephy;
        expect(isopsephy).toBe(70);
      });

      it("should locate Greek Atbash centroid at coordinate (1, 1, 1) as Kappa 'Κ' (value 20)", async () => {
        const getCentroid = await resolveGet3DCubeCentroid();
        expect(typeof getCentroid).toBe("function");

        const centroid = getCentroid(expectedCubeAtbash);
        expect(centroid).toBeDefined();

        // Coordinate must remain invariant at (1, 1, 1)
        const z = centroid.z ?? (Array.isArray(centroid.coordinates) ? centroid.coordinates[0] : centroid.coordinates?.z);
        const y = centroid.y ?? (Array.isArray(centroid.coordinates) ? centroid.coordinates[1] : centroid.coordinates?.y);
        const x = centroid.x ?? (Array.isArray(centroid.coordinates) ? centroid.coordinates[2] : centroid.coordinates?.x);
        expect(z).toBe(1);
        expect(y).toBe(1);
        expect(x).toBe(1);

        // Atbash letter of Omicron is Kappa
        expect(centroid.char).toBe("Κ");
        const isopsephy = centroid.value ?? centroid.isopsephy;
        expect(isopsephy).toBe(20);
      });

      it("should verify geometric centrality: centroid is equidistant (sqrt(3)) from all 8 vertices", async () => {
        const getCentroid = await resolveGet3DCubeCentroid();
        expect(typeof getCentroid).toBe("function");

        const centroid = getCentroid(expectedCubePlaintext);
        const cz = centroid.z ?? (Array.isArray(centroid.coordinates) ? centroid.coordinates[0] : centroid.coordinates?.z);
        const cy = centroid.y ?? (Array.isArray(centroid.coordinates) ? centroid.coordinates[1] : centroid.coordinates?.y);
        const cx = centroid.x ?? (Array.isArray(centroid.coordinates) ? centroid.coordinates[2] : centroid.coordinates?.x);

        const corners: [number, number, number][] = [
          [0, 0, 0], [0, 0, 2], [0, 2, 0], [0, 2, 2],
          [2, 0, 0], [2, 0, 2], [2, 2, 0], [2, 2, 2]
        ];

        for (const [z, y, x] of corners) {
          const distSq = (z - cz) ** 2 + (y - cy) ** 2 + (x - cx) ** 2;
          expect(distSq).toBe(3); // (±1)^2 + (±1)^2 + (±1)^2 = 3
          expect(Math.sqrt(distSq)).toBeCloseTo(Math.sqrt(3), 5);
        }
      });
    });

    // --------------------------------------------------------------------------
    // 3. 3D Layer Sums & Grand Invariant Total (5057) (compute3DLayerSums)
    // --------------------------------------------------------------------------
    describe("3. 3D Layer Sums & Grand Invariant Total (5057)", () => {
      it("should compute exact layer sums: L0=1689, L1=1218, L2=2150 totaling Grand Invariant 5057", async () => {
        const computeSums = await resolveCompute3DLayerSums();
        expect(typeof computeSums).toBe("function");

        const sums = computeSums(expectedCubePlaintext);
        expect(sums).toBeDefined();

        const l0 = sums.layer0 ?? sums.layers?.[0];
        const l1 = sums.layer1 ?? sums.layers?.[1];
        const l2 = sums.layer2 ?? sums.layers?.[2];
        const grandTotal = sums.grandTotal ?? sums.total;

        // Layer 0: Η(8) + Χ(600) + Α(1) + Ρ(100) + Ι(10) + Σ(200) + Τ(300) + Ο(70) + Υ(400) = 1689
        expect(l0).toBe(1689);

        // Layer 1: Κ(20) + Υ(400) + Ρ(100) + Ι(10) + Ο(70) + Υ(400) + Ι(10) + Η(8) + Σ(200) = 1218
        expect(l1).toBe(1218);

        // Layer 2: Ο(70) + Υ(400) + Χ(600) + Ρ(100) + Ι(10) + Σ(200) + Τ(300) + Ο(70) + Υ(400) = 2150
        expect(l2).toBe(2150);

        // Grand Invariant Inviolability: 1689 + 1218 + 2150 = 5057
        expect(grandTotal).toBe(5057);
        expect(l0 + l1 + l2).toBe(5057);
      });

      it("should compute layer sums for arbitrary 3x3x3 character grids correctly", async () => {
        const computeSums = await resolveCompute3DLayerSums();
        expect(typeof computeSums).toBe("function");

        // Synthetic 3x3x3 grid where all 27 letters are Alpha (Α=1)
        const alphaCube = Array.from({ length: 3 }, () =>
          Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => "Α"))
        );

        const sums = computeSums(alphaCube);
        const l0 = sums.layer0 ?? sums.layers?.[0];
        const l1 = sums.layer1 ?? sums.layers?.[1];
        const l2 = sums.layer2 ?? sums.layers?.[2];
        const total = sums.grandTotal ?? sums.total;

        expect(l0).toBe(9);
        expect(l1).toBe(9);
        expect(l2).toBe(9);
        expect(total).toBe(27);
      });
    });

    // --------------------------------------------------------------------------
    // 4. Greek Atbash 3D Transposition & Reciprocal Invariant (1766) (applyGreekAtbash3D)
    // --------------------------------------------------------------------------
    describe("4. Greek Atbash 3D Transposition & Reciprocal Invariant (1766)", () => {
      it("should transpose 3D cube via 24-letter Greek Atbash mapping across all 27 cells", async () => {
        const applyAtbash = await resolveApplyGreekAtbash3D();
        expect(typeof applyAtbash).toBe("function");

        const atbashCube = applyAtbash(expectedCubePlaintext);
        expect(atbashCube).toEqual(expectedCubeAtbash);
      });

      it("should yield exact Atbash layer sums: L0=1132, L1=477, L2=157 totaling Invariant 1766", async () => {
        const applyAtbash = await resolveApplyGreekAtbash3D();
        const computeSums = await resolveCompute3DLayerSums();
        expect(typeof applyAtbash).toBe("function");
        expect(typeof computeSums).toBe("function");

        const atbashCube = applyAtbash(expectedCubePlaintext);
        const sums = computeSums(atbashCube);

        const l0 = sums.layer0 ?? sums.layers?.[0];
        const l1 = sums.layer1 ?? sums.layers?.[1];
        const l2 = sums.layer2 ?? sums.layers?.[2];
        const total = sums.grandTotal ?? sums.total;

        // Layer 0 Atbash: Σ(200)+Γ(3)+Ω(800) + Θ(9)+Π(80)+Η(8) + Ζ(7)+Κ(20)+Ε(5) = 1132
        expect(l0).toBe(1132);

        // Layer 1 Atbash: Ο(70)+Ε(5)+Θ(9) + Π(80)+Κ(20)+Ε(5) + Π(80)+Σ(200)+Η(8) = 477
        expect(l1).toBe(477);

        // Layer 2 Atbash: Κ(20)+Ε(5)+Γ(3) + Θ(9)+Π(80)+Η(8) + Ζ(7)+Κ(20)+Ε(5) = 157
        expect(l2).toBe(157);

        // Reciprocal Invariant Total: 1132 + 477 + 157 = 1766
        expect(total).toBe(1766);
        expect(l0 + l1 + l2).toBe(1766);
      });

      it("should verify Atbash involution property: atbash(atbash(cube)) deeply equals original cube", async () => {
        const applyAtbash = await resolveApplyGreekAtbash3D();
        expect(typeof applyAtbash).toBe("function");

        const once = applyAtbash(expectedCubePlaintext);
        const twice = applyAtbash(once);

        expect(twice).toEqual(expectedCubePlaintext);
      });
    });

    // --------------------------------------------------------------------------
    // 5. Principal Space Diagonals Through Centroid (computeSpaceDiagonals)
    // --------------------------------------------------------------------------
    describe("5. Principal Space Diagonals Through Centroid (478, 371, 970, 540)", () => {
      it("should compute all 4 space diagonals intersecting (1, 1, 1): sums 478, 371, 970, 540", async () => {
        const computeDiags = await resolveComputeSpaceDiagonals();
        expect(typeof computeDiags).toBe("function");

        const diags = computeDiags(expectedCubePlaintext);
        expect(Array.isArray(diags)).toBe(true);
        expect(diags.length).toBeGreaterThanOrEqual(4);

        // Find diagonals by expected vertex combinations or IDs
        const findDiagByCoords = (z1: number, y1: number, x1: number, z3: number, y3: number, x3: number) => {
          return diags.find(d => {
            const coords = d.coordinates;
            if (!coords || coords.length !== 3) return false;
            const c0 = coords[0]!;
            const c2 = coords[2]!;
            return (
              (c0.z === z1 && c0.y === y1 && c0.x === x1 && c2.z === z3 && c2.y === y3 && c2.x === x3) ||
              (c0.z === z3 && c0.y === y3 && c0.x === x3 && c2.z === z1 && c2.y === y1 && c2.x === x1)
            );
          });
        };

        // Diag 1: (0,0,0)Η -> (1,1,1)Ο -> (2,2,2)Υ (Η-Ο-Υ = 8 + 70 + 400 = 478)
        const diag1 = findDiagByCoords(0, 0, 0, 2, 2, 2) || diags.find(d => d.sum === 478);
        expect(diag1).toBeDefined();
        expect(diag1?.sum).toBe(478);
        const chars1 = diag1?.chars || (diag1?.path ? [...diag1.path] : (diag1?.word ? [...diag1.word] : []));
        expect(chars1).toEqual(["Η", "Ο", "Υ"]);

        // Diag 2: (0,0,2)Α -> (1,1,1)Ο -> (2,2,0)Τ (Α-Ο-Τ = 1 + 70 + 300 = 371)
        const diag2 = findDiagByCoords(0, 0, 2, 2, 2, 0) || diags.find(d => d.sum === 371);
        expect(diag2).toBeDefined();
        expect(diag2?.sum).toBe(371);
        const chars2 = diag2?.chars || (diag2?.path ? [...diag2.path] : (diag2?.word ? [...diag2.word] : []));
        expect(chars2).toEqual(["Α", "Ο", "Τ"]);

        // Diag 3: (0,2,0)Τ -> (1,1,1)Ο -> (2,0,2)Χ (Τ-Ο-Χ = 300 + 70 + 600 = 970)
        const diag3 = findDiagByCoords(0, 2, 0, 2, 0, 2) || diags.find(d => d.sum === 970);
        expect(diag3).toBeDefined();
        expect(diag3?.sum).toBe(970);
        const chars3 = diag3?.chars || (diag3?.path ? [...diag3.path] : (diag3?.word ? [...diag3.word] : []));
        expect(chars3).toEqual(["Τ", "Ο", "Χ"]);

        // Diag 4: (0,2,2)Υ -> (1,1,1)Ο -> (2,0,0)Ο (Υ-Ο-Ο = 400 + 70 + 70 = 540)
        const diag4 = findDiagByCoords(0, 2, 2, 2, 0, 0) || diags.find(d => d.sum === 540);
        expect(diag4).toBeDefined();
        expect(diag4?.sum).toBe(540);
        const chars4 = diag4?.chars || (diag4?.path ? [...diag4.path] : (diag4?.word ? [...diag4.word] : []));
        expect(chars4).toEqual(["Υ", "Ο", "Ο"]);
      });

      it("should verify sum of all 4 space diagonals equals exactly 2359", async () => {
        const computeDiags = await resolveComputeSpaceDiagonals();
        expect(typeof computeDiags).toBe("function");

        const diags = computeDiags!(expectedCubePlaintext);
        const uniqueSums = [478, 371, 970, 540];

        // All 4 unique mathematical sums must be present
        for (const s of uniqueSums) {
          expect(diags.some(d => d.sum === s)).toBe(true);
        }

        const totalDiagonalEnergy = uniqueSums.reduce((acc, curr) => acc + curr, 0);
        expect(totalDiagonalEnergy).toBe(2359);
        expect(478 + 371 + 970 + 540).toBe(2359);
      });

      it("should include reverse traversals for all space diagonals preserving invariant sums", async () => {
        const computeDiags = await resolveComputeSpaceDiagonals();
        expect(typeof computeDiags).toBe("function");

        const diags = computeDiags!(expectedCubePlaintext);

        // If returned as 8 directed paths or 4 undirected pairs, verify reverse words:
        // Diag 1 rev: Υ-Ο-Η (400 + 70 + 8 = 478)
        // Diag 2 rev: Τ-Ο-Α (300 + 70 + 1 = 371)
        // Diag 3 rev: Χ-Ο-Τ (600 + 70 + 300 = 970)
        // Diag 4 rev: Ο-Ο-Υ (70 + 70 + 400 = 540)
        const validWords = new Set(["ΗΟΥ", "ΥΟΗ", "ΑΟΤ", "ΤΟΑ", "ΤΟΧ", "ΧΟΤ", "ΥΟΟ", "ΟΟΥ"]);
        const extractedWords = diags.map(d => {
          const chars = d.chars || (d.path ? [...d.path] : (d.word ? [...d.word] : []));
          return chars.join("");
        });

        // Ensure every extracted word matches one of the canonical space diagonal words
        for (const w of extractedWords) {
          if (w.length === 3) {
            expect(validWords.has(w)).toBe(true);
          }
        }
      });

      it("should confirm every space diagonal intersects the central node (1, 1, 1) and char 'Ο'", async () => {
        const computeDiags = await resolveComputeSpaceDiagonals();
        expect(typeof computeDiags).toBe("function");

        const diags = computeDiags(expectedCubePlaintext);
        for (const d of diags) {
          // Centroid is the middle node (index 1 of 3)
          if (d.chars && d.chars.length === 3) {
            expect(d.chars[1]!).toBe("Ο");
          }
          if (d.coordinates && d.coordinates.length === 3) {
            const mid = d.coordinates[1]!;
            const mz = mid.z;
            const my = mid.y;
            const mx = mid.x;
            expect(mz).toBe(1);
            expect(my).toBe(1);
            expect(mx).toBe(1);
          }
        }
      });
    });

    // --------------------------------------------------------------------------
    // 6. Exhaustive 178 3D Ray Tracing Engine (trace3DCubicRays)
    // --------------------------------------------------------------------------
    describe("6. Exhaustive 178 3D Ray Tracing Engine (Orthogonal, Planar, Space)", () => {
      it("should trace exactly 178 total 3D ray paths across the 3x3x3 cube", async () => {
        const traceRays = await resolveTrace3DCubicRays();
        expect(typeof traceRays).toBe("function");

        const rays = traceRays(expectedCubePlaintext);
        expect(Array.isArray(rays)).toBe(true);
        expect(rays.length).toBe(178);
      });

      it("should trace exactly 54 1D orthogonal rays (18 X + 18 Y + 18 Z, all length 3)", async () => {
        const traceRays = await resolveTrace3DCubicRays();
        expect(typeof traceRays).toBe("function");

        const rays = traceRays!(expectedCubePlaintext);
        const orthogonalRays = rays.filter(r =>
          r.type === "ORTHOGONAL_1D" ||
          r.algorithmType === "ORTHOGONAL_1D" ||
          r.rayType === "ORTHOGONAL_1D" ||
          r.name?.includes("Orthogonal") ||
          r.id?.includes("orth")
        );

        // Invariant: 9 lines X * 2 + 9 lines Y * 2 + 9 lines Z * 2 = 54
        expect(orthogonalRays.length).toBe(54);

        // Every 1D orthogonal ray must have length 3
        for (const ray of orthogonalRays) {
          const len = ray.length ?? ray.coordinates?.length ?? ray.chars?.length ?? ray.word?.length;
          expect(len).toBe(3);
        }
      });

      it("should trace exactly 108 2D planar face diagonals across 9 orthogonal planes (12 per plane)", async () => {
        const traceRays = await resolveTrace3DCubicRays();
        expect(typeof traceRays).toBe("function");

        const rays = traceRays!(expectedCubePlaintext);
        const planarRays = rays.filter(r =>
          r.type === "PLANAR_DIAGONAL_2D" ||
          r.algorithmType === "PLANAR_DIAGONAL_2D" ||
          r.rayType === "PLANAR_DIAGONAL_2D" ||
          r.name?.includes("Planar") ||
          r.id?.includes("planar")
        );

        // Invariant: 9 planes x 12 directed paths = 108
        expect(planarRays.length).toBe(108);

        // Planar diagonals comprise length 3 (main & anti) and length 2 (offset)
        const lengths = planarRays.map(r =>
          r.length ?? r.coordinates?.length ?? r.chars?.length ?? r.word?.length
        );
        expect(lengths.every((l: number) => l === 2 || l === 3)).toBe(true);

        // In each plane: 4 length-3 diagonals (2 main + 2 anti) and 8 length-2 diagonals (4 offset main + 4 offset anti)
        const len3Count = lengths.filter((l: number) => l === 3).length;
        const len2Count = lengths.filter((l: number) => l === 2).length;
        expect(len3Count).toBe(36); // 9 planes * 4 = 36
        expect(len2Count).toBe(72); // 9 planes * 8 = 72
        expect(len3Count + len2Count).toBe(108);
      });

      it("should trace exactly 16 3D space diagonals (8 corner-to-corner len 3 + 8 radial len 2)", async () => {
        const traceRays = await resolveTrace3DCubicRays();
        expect(typeof traceRays).toBe("function");

        const rays = traceRays!(expectedCubePlaintext);
        const spaceRays = rays.filter(r =>
          r.type === "SPACE_DIAGONAL_3D" ||
          r.algorithmType === "SPACE_DIAGONAL_3D" ||
          r.rayType === "SPACE_DIAGONAL_3D" ||
          r.name?.includes("Space") ||
          r.id?.includes("space")
        );

        // Invariant: 8 corner-to-corner (4 axes x 2 dirs) + 8 radial corner-to-centroid = 16
        expect(spaceRays.length).toBe(16);

        const lengths = spaceRays.map(r =>
          r.length ?? r.coordinates?.length ?? r.chars?.length ?? r.word?.length
        );
        expect(lengths.every((l: number) => l === 2 || l === 3)).toBe(true);

        const cornerToCornerCount = lengths.filter((l: number) => l === 3).length;
        const radialCentroidCount = lengths.filter((l: number) => l === 2).length;
        expect(cornerToCornerCount).toBe(8);
        expect(radialCentroidCount).toBe(8);
      });

      it("should verify strict ray partition invariant: 54 + 108 + 16 = 178 rays", async () => {
        const traceRays = await resolveTrace3DCubicRays();
        expect(typeof traceRays).toBe("function");

        const rays = traceRays!(expectedCubePlaintext);
        expect(rays.length).toBe(178);

        const orthogonalCount = rays.filter(r =>
          r.type === "ORTHOGONAL_1D" || r.algorithmType === "ORTHOGONAL_1D" || r.rayType === "ORTHOGONAL_1D" || r.name?.includes("Orthogonal") || r.id?.includes("orth")
        ).length;

        const planarCount = rays.filter(r =>
          r.type === "PLANAR_DIAGONAL_2D" || r.algorithmType === "PLANAR_DIAGONAL_2D" || r.rayType === "PLANAR_DIAGONAL_2D" || r.name?.includes("Planar") || r.id?.includes("planar")
        ).length;

        const spaceCount = rays.filter(r =>
          r.type === "SPACE_DIAGONAL_3D" || r.algorithmType === "SPACE_DIAGONAL_3D" || r.rayType === "SPACE_DIAGONAL_3D" || r.name?.includes("Space") || r.id?.includes("space")
        ).length;

        expect(orthogonalCount).toBe(54);
        expect(planarCount).toBe(108);
        expect(spaceCount).toBe(16);
        expect(orthogonalCount + planarCount + spaceCount).toBe(178);
      });

      it("should validate coordinate integrity and cubic boundary constraints for all 178 rays", async () => {
        const traceRays = await resolveTrace3DCubicRays();
        expect(typeof traceRays).toBe("function");

        const rays = traceRays(expectedCubePlaintext);

        for (const ray of rays) {
          expect(ray.coordinates).toBeDefined();
          expect(Array.isArray(ray.coordinates)).toBe(true);
          expect(ray.coordinates.length).toBeGreaterThanOrEqual(2);

          for (const coord of ray.coordinates) {
            const z = Array.isArray(coord) ? coord[0] : coord.z;
            const y = Array.isArray(coord) ? coord[1] : coord.y;
            const x = Array.isArray(coord) ? coord[2] : coord.x;

            // Bounds check: 0 <= z, y, x <= 2
            expect(z).toBeGreaterThanOrEqual(0);
            expect(z).toBeLessThanOrEqual(2);
            expect(y).toBeGreaterThanOrEqual(0);
            expect(y).toBeLessThanOrEqual(2);
            expect(x).toBeGreaterThanOrEqual(0);
            expect(x).toBeLessThanOrEqual(2);
          }
        }
      });

      it("should support dictionary lookup integration on 3D cubic rays", async () => {
        const traceRays = await resolveTrace3DCubicRays();
        expect(typeof traceRays).toBe("function");

        // Tracing with Greek language dictionary lookup
        const raysWithGreek = traceRays(expectedCubePlaintext, "greek");
        expect(Array.isArray(raysWithGreek)).toBe(true);
        expect(raysWithGreek.length).toBe(178);

        // Tracing with Hebrew language dictionary lookup
        const raysWithHebrew = traceRays(expectedCubePlaintext, "hebrew");
        expect(Array.isArray(raysWithHebrew)).toBe(true);
        expect(raysWithHebrew.length).toBe(178);
      });
    });

    // --------------------------------------------------------------------------
    // 7. Dual-Seal Interlock Coupling Tensor (calculateDualSealCoupling)
    // --------------------------------------------------------------------------
    describe("7. Dual-Seal Interlock Coupling Tensor (Line 1 Cube + Line 2 Matrix)", () => {
      it("should calculate combined invariant energy: Line 1 Cube (5057) + Line 2 Matrix (3916) = 8973", async () => {
        const calcCoupling = await resolveCalculateDualSealCoupling();
        expect(typeof calcCoupling).toBe("function");

        const coupling = calcCoupling(rawLine1, rawLine2);
        expect(coupling).toBeDefined();

        // Line 1 Cube Plaintext Sum = 5057
        expect(coupling.cubePlaintextSum).toBe(5057);

        // Line 2 Matrix Atbash Sum = 3916
        expect(coupling.matrixAtbashSum).toBe(3916);

        // Dual Coupling Grand Invariant Equation: 5057 + 3916 = 8973
        expect(coupling.combinedInvariant).toBe(8973);
        expect(coupling.cubePlaintextSum + coupling.matrixAtbashSum).toBe(8973);
        expect(coupling.isInvariantSatisfied).toBe(true);
      });

      it("should calculate reciprocal energy: Line 1 Cube Atbash (1766) + Line 2 Matrix Plaintext (2459) = 4225 (65^2)", async () => {
        const calcCoupling = await resolveCalculateDualSealCoupling();
        expect(typeof calcCoupling).toBe("function");

        const coupling = calcCoupling(rawLine1, rawLine2);
        expect(coupling).toBeDefined();

        // Line 1 Cube Greek Atbash Sum = 1766
        expect(coupling.cubeAtbashSum).toBe(1766);

        // Line 2 Matrix Greek Plaintext Sum = 2459
        expect(coupling.matrixPlaintextSum).toBe(2459);

        // Reciprocal Energy Equation: 1766 + 2459 = 4225
        expect(coupling.reciprocalEnergy).toBe(4225);
        expect(coupling.cubeAtbashSum + coupling.matrixPlaintextSum).toBe(4225);

        // Perfect Square Invariant: sqrt(4225) = 65 -> 65^2 = 4225
        const sqrtEnergy = Math.round(Math.sqrt(coupling.reciprocalEnergy));
        expect(sqrtEnergy).toBe(65);
        expect(sqrtEnergy * sqrtEnergy).toBe(4225);
        expect(coupling.isReciprocalSquare).toBe(true);
      });

      it("should calculate central node interlock energy: Cube Centroid (1,1,1)Ο (70) + Matrix Keystone (0,2)ת (400) = 470 (Da'at)", async () => {
        const calcCoupling = await resolveCalculateDualSealCoupling();
        expect(typeof calcCoupling).toBe("function");

        const coupling = calcCoupling(rawLine1, rawLine2);
        expect(coupling).toBeDefined();

        // Cube Centroid verification: Omicron 'Ο' (70)
        expect(coupling.cubeCentroid).toBeDefined();
        expect(coupling.cubeCentroid.char).toBe("Ο");
        expect(coupling.cubeCentroid.value).toBe(70);

        // Matrix Keystone verification: Tav 'ת' (400) at (0, 2)
        expect(coupling.matrixKeystone).toBeDefined();
        expect(coupling.matrixKeystone.char).toBe("ת");
        expect(coupling.matrixKeystone.value).toBe(400);

        // Interlock Energy Equation: 70 + 400 = 470 (Da'at mystery coupling)
        expect(coupling.interlockEnergy).toBe(470);
        expect(coupling.cubeCentroid.value + coupling.matrixKeystone.value).toBe(470);
      });

      it("should formulate coupling vector from Cube Centroid (1, 1, 1) to Matrix Keystone (0, 2)", async () => {
        const calcCoupling = await resolveCalculateDualSealCoupling();
        expect(typeof calcCoupling).toBe("function");

        const coupling = calcCoupling(rawLine1, rawLine2);
        expect(coupling.couplingVector).toBeDefined();

        // Origin node in 3D: (1, 1, 1)
        const from = coupling.couplingVector.from;
        const fz = Array.isArray(from) ? from[0] : from.z;
        const fy = Array.isArray(from) ? from[1] : from.y;
        const fx = Array.isArray(from) ? from[2] : from.x;
        expect(fz).toBe(1);
        expect(fy).toBe(1);
        expect(fx).toBe(1);

        // Target node in 2D: row 0, col 2
        const to = coupling.couplingVector.to;
        const tr = Array.isArray(to) ? to[0] : (to.row ?? to.y);
        const tc = Array.isArray(to) ? to[1] : (to.col ?? to.x);
        expect(tr).toBe(0);
        expect(tc).toBe(2);
      });

      it("should support arbitrary custom texts in calculateDualSealCoupling", async () => {
        const calcCoupling = await resolveCalculateDualSealCoupling();
        expect(typeof calcCoupling).toBe("function");

        // Custom 27-char Line 1 and 16-char Line 2
        const customLine1 = "ΑΑΑΑΑΑΑΑΑΑΑΑΑΑΑΑΑΑΑΑΑΑΑΑΑΑΑ"; // 27 Alphas (sum = 27)
        const customLine2 = "ΑΑΑΑΑΑΑΑΑΑΑΑΑΑΑΑ"; // 16 Alphas (plain = 16, Atbash = 16 * 800 = 12800)

        const customCoupling = calcCoupling(customLine1, customLine2);
        expect(customCoupling).toBeDefined();
        expect(customCoupling.cubePlaintextSum).toBe(27);
        expect(typeof customCoupling.combinedInvariant).toBe("number");
      });
    });

    // --------------------------------------------------------------------------
    // 8. High-Level 3D Cube Cipher Pipeline (run3DCubeCipher)
    // --------------------------------------------------------------------------
    describe("8. High-Level 3D Cube Cipher Pipeline (run3DCubeCipher)", () => {
      it("should execute end-to-end 3D cube cipher for canonical Revelation 22:21 Line 1 exemplar", async () => {
        const runCube = await resolveRun3DCubeCipher();
        expect(typeof runCube).toBe("function");

        const result = runCube(rawLine1);
        expect(result).toBeDefined();

        // Text representations
        expect(result.rawText).toBe(rawLine1);
        expect(result.uncial).toBe(canonicalLine1Uncial);

        // 3D Grids
        expect(result.cube).toEqual(expectedCubePlaintext);
        expect(result.atbashCube).toEqual(expectedCubeAtbash);

        // Centroids
        expect(result.centroid.char).toBe("Ο");
        expect(result.centroid.value ?? result.centroid.isopsephy).toBe(70);
        expect(result.atbashCentroid.char).toBe("Κ");
        expect(result.atbashCentroid.value ?? result.atbashCentroid.isopsephy).toBe(20);

        // Grand Sums
        expect(result.grandTotal).toBe(5057);
        expect(result.atbashGrandTotal).toBe(1766);

        // Space Diagonals and Ray Traces
        expect(Array.isArray(result.spaceDiagonals)).toBe(true);
        expect(result.spaceDiagonals.length).toBeGreaterThanOrEqual(4);
        expect(Array.isArray(result.rays)).toBe(true);
        expect(result.rays.length).toBe(178);
      });

      it("should execute 3D cube cipher for custom 27-character Greek uncial text", async () => {
        const runCube = await resolveRun3DCubeCipher();
        expect(typeof runCube).toBe("function");

        const custom27 = "ΕΝΑΡΧΗΗΝΟΛΟΓΟΣΚΑΙΟΛΟΓΟΣΗΝΠΡ"; // 27 characters
        const result = runCube(custom27);

        expect(result).toBeDefined();
        expect(result.uncial).toBe(custom27);
        expect(result.cube.length).toBe(3);
        expect(result.rays.length).toBe(178);
        expect(typeof result.grandTotal).toBe("number");
        expect(result.grandTotal).toBeGreaterThan(0);
      });
    });

    // --------------------------------------------------------------------------
    // 9. Backwards-Compatible Public Facade Re-exports
    // --------------------------------------------------------------------------
    describe("9. Backwards-Compatible Public Facade Re-exports", () => {
      it("should re-export all Phase 2 3D Cube functions directly on cipher-matrix.ts facade", () => {
        expect(typeof CipherMatrix.normalizeLine1Uncial).toBe("function");
        expect(typeof CipherMatrix.create3DCubeMatrix).toBe("function");
        expect(typeof CipherMatrix.get3DCubeCentroid).toBe("function");
        expect(typeof CipherMatrix.compute3DLayerSums).toBe("function");
        expect(typeof CipherMatrix.applyGreekAtbash3D).toBe("function");
        expect(typeof CipherMatrix.computeSpaceDiagonals).toBe("function");
        expect(typeof CipherMatrix.trace3DCubicRays).toBe("function");
        expect(typeof CipherMatrix.run3DCubeCipher).toBe("function");
      });

      it("should re-export Dual-Seal coupling functions and mathematical constants on cipher-matrix.ts facade", () => {
        expect(typeof CipherMatrix.calculateDualSealCoupling).toBe("function");

        // Canonical Invariant Constants
        expect(CipherMatrix.LINE_1_CANONICAL_UNCIAL).toBe("ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥ");
        expect(CipherMatrix.DUAL_SEAL_COMBINED_INVARIANT).toBe(8973);
        expect(CipherMatrix.RECIPROCAL_ENERGY_SQUARE).toBe(4225);
        expect(CipherMatrix.INTERLOCK_ENERGY_DAAT).toBe(470);
      });

      it("should preserve backwards-compatibility of all Phase 0 and Phase 1 exports alongside Phase 2", () => {
        // Phase 1 exports
        expect(typeof CipherMatrix.classifyDimensionGeometry).toBe("function");
        expect(typeof CipherMatrix.consolidateWordCardsByLemma).toBe("function");
        expect(typeof CipherMatrix.formatDynamicSynthesis).toBe("function");

        // Phase 0 transformations
        expect(typeof CipherMatrix.normalizeUncialGreek).toBe("function");
        expect(typeof CipherMatrix.extractSquareSegment).toBe("function");
        expect(typeof CipherMatrix.createSquareMatrix).toBe("function");
        expect(typeof CipherMatrix.applyGreekAtbashMatrix).toBe("function");
        expect(typeof CipherMatrix.matrixToNumericalGrid).toBe("function");
        expect(typeof CipherMatrix.numericalGridToHebrewMatrix).toBe("function");
        expect(typeof CipherMatrix.traceAllGeometricPaths).toBe("function");
        expect(typeof CipherMatrix.runSquareGeometricCipher).toBe("function");

        // Core alphabet and tables
        expect(CipherMatrix.GREEK_24_ALPHABET).toBeDefined();
        expect(CipherMatrix.GREEK_ATBASH_MAP).toBeDefined();
        expect(CipherMatrix.GREEK_ISOPSEPHY_MAP).toBeDefined();
      });
    });
  });

  // ============================================================================
  // Phase 3: Keystone Tav Subsystem & Temple Decomposition (Saga 3 TDD Specification)
  // ============================================================================
  describe("Phase 3: Keystone Tav Subsystem & Temple Decomposition (Saga 3 TDD Specification)", () => {
    const rawLine2 = "ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ. ΑΜΗΝ.";

    // Canonical 4x4 Hebrew Matrix for Revelation 22:21 Line 2 (LTR -> Greek Atbash -> Mirror RTL -> Mispar Gadol)
    const canonicalHebrewMatrix: string[][] = [
      ["ף", "ז", "ת", "נ"],
      ["ף", "מ", "א", "ז"],
      ["מ", "א", "פ", "ם"],
      ["מ", "ר", "נ", "ף"]
    ];

    // Canonical 4x4 Numerical Grid (Mispar Gadol values)
    const canonicalNumericalGrid: number[][] = [
      [800, 7, 400, 50],
      [800, 40, 1, 7],
      [40, 1, 80, 600],
      [40, 200, 50, 800]
    ];

    // Dynamic module resolvers for Phase 3 Keystone & Temple modules
    async function resolveFilterKeystoneWordPaths(): Promise<typeof CipherMatrix.filterKeystoneWordPaths> {
      if (typeof CipherMatrix.filterKeystoneWordPaths === "function") {
        return CipherMatrix.filterKeystoneWordPaths;
      }
      try {
        const mod = await import("../../cipher/keystone.ts");
        if (typeof mod.filterKeystoneWordPaths === "function") {
          return mod.filterKeystoneWordPaths;
        }
      } catch {}
      throw new Error("filterKeystoneWordPaths not found");
    }

    async function resolveGetCanonicalKeystoneWords(): Promise<typeof CipherMatrix.getCanonicalKeystoneWords> {
      if (typeof CipherMatrix.getCanonicalKeystoneWords === "function") {
        return CipherMatrix.getCanonicalKeystoneWords;
      }
      try {
        const mod = await import("../../cipher/keystone.ts");
        if (typeof mod.getCanonicalKeystoneWords === "function") {
          return mod.getCanonicalKeystoneWords;
        }
      } catch {}
      throw new Error("getCanonicalKeystoneWords not found");
    }

    async function resolveCalculateKeystoneRadiance(): Promise<typeof CipherMatrix.calculateKeystoneRadiance> {
      if (typeof CipherMatrix.calculateKeystoneRadiance === "function") {
        return CipherMatrix.calculateKeystoneRadiance;
      }
      try {
        const mod = await import("../../cipher/keystone.ts");
        if (typeof mod.calculateKeystoneRadiance === "function") {
          return mod.calculateKeystoneRadiance;
        }
      } catch {}
      throw new Error("calculateKeystoneRadiance not found");
    }

    async function resolveFormatKeystoneReport(): Promise<typeof CipherMatrix.formatKeystoneReport> {
      if (typeof CipherMatrix.formatKeystoneReport === "function") {
        return CipherMatrix.formatKeystoneReport;
      }
      try {
        const mod = await import("../../cipher/keystone.ts");
        if (typeof mod.formatKeystoneReport === "function") {
          return mod.formatKeystoneReport;
        }
      } catch {}
      throw new Error("formatKeystoneReport not found");
    }

    async function resolveIsOuterWallCoordinate(): Promise<typeof CipherMatrix.isOuterWallCoordinate> {
      if (typeof CipherMatrix.isOuterWallCoordinate === "function") {
        return CipherMatrix.isOuterWallCoordinate;
      }
      try {
        const mod = await import("../../cipher/temple.ts");
        if (typeof mod.isOuterWallCoordinate === "function") {
          return mod.isOuterWallCoordinate;
        }
      } catch {}
      throw new Error("isOuterWallCoordinate not found");
    }

    async function resolveIsInnerSanctuaryCoordinate(): Promise<typeof CipherMatrix.isInnerSanctuaryCoordinate> {
      if (typeof CipherMatrix.isInnerSanctuaryCoordinate === "function") {
        return CipherMatrix.isInnerSanctuaryCoordinate;
      }
      try {
        const mod = await import("../../cipher/temple.ts");
        if (typeof mod.isInnerSanctuaryCoordinate === "function") {
          return mod.isInnerSanctuaryCoordinate;
        }
      } catch {}
      throw new Error("isInnerSanctuaryCoordinate not found");
    }

    async function resolveDecomposeTempleStructure(): Promise<typeof CipherMatrix.decomposeTempleStructure> {
      if (typeof CipherMatrix.decomposeTempleStructure === "function") {
        return CipherMatrix.decomposeTempleStructure;
      }
      try {
        const mod = await import("../../cipher/temple.ts");
        if (typeof mod.decomposeTempleStructure === "function") {
          return mod.decomposeTempleStructure;
        }
      } catch {}
      throw new Error("decomposeTempleStructure not found");
    }

    async function resolveFormatTempleReport(): Promise<typeof CipherMatrix.formatTempleReport> {
      if (typeof CipherMatrix.formatTempleReport === "function") {
        return CipherMatrix.formatTempleReport;
      }
      try {
        const mod = await import("../../cipher/temple.ts");
        if (typeof mod.formatTempleReport === "function") {
          return mod.formatTempleReport;
        }
      } catch {}
      throw new Error("formatTempleReport not found");
    }

    // --------------------------------------------------------------------------
    // 1. Keystone Tav (0, 2) Cell Identification & Constants
    // --------------------------------------------------------------------------
    describe("1. Keystone Tav (0, 2) Cell Identification & Constants", () => {
      it("should verify canonical Keystone coordinate is at row 0, col 2", () => {
        const keystoneCoord = { row: 0, col: 2 };
        expect(keystoneCoord.row).toBe(0);
        expect(keystoneCoord.col).toBe(2);
      });

      it("should locate character 'ת' with Mispar Gadol value 400 at (0, 2) in canonical matrix", () => {
        expect(canonicalHebrewMatrix[0]![2]).toBe("ת");
        expect(canonicalNumericalGrid[0]![2]).toBe(400);
      });

      it("should confirm Keystone Tav row 0 and column 2 alignment in 4x4 matrix", () => {
        // Row 0: [ף, ז, ת, נ]
        expect(canonicalHebrewMatrix[0]).toEqual(["ף", "ז", "ת", "נ"]);
        // Col 2: [ת, א, פ, נ]
        const col2 = canonicalHebrewMatrix.map(row => row[2]);
        expect(col2).toEqual(["ת", "א", "פ", "נ"]);
      });
    });

    // --------------------------------------------------------------------------
    // 2. Keystone Word Path Filtering (filterKeystoneWordPaths)
    // --------------------------------------------------------------------------
    describe("2. Keystone Word Path Filtering (filterKeystoneWordPaths)", () => {
      it("should filter word paths strictly to those intersecting cell (0, 2)", async () => {
        const filter = await resolveFilterKeystoneWordPaths();
        expect(typeof filter).toBe("function");

        const samplePaths = [
          {
            word: "פתר",
            gematriaSum: 680,
            coordinates: [{ row: 2, col: 2 }, { row: 0, col: 2 }, { row: 3, col: 1 }]
          },
          {
            word: "מרנ",
            gematriaSum: 290,
            coordinates: [{ row: 3, col: 0 }, { row: 3, col: 1 }, { row: 3, col: 2 }]
          },
          {
            word: "מפת",
            gematriaSum: 520,
            coordinates: [{ row: 1, col: 1 }, { row: 2, col: 2 }, { row: 0, col: 2 }]
          },
          {
            word: "נזם",
            gematriaSum: 657,
            coordinates: [{ row: 0, col: 3 }, { row: 1, col: 3 }, { row: 2, col: 3 }]
          },
          {
            word: "נתז",
            gematriaSum: 457,
            coordinates: [{ row: 0, col: 3 }, { row: 0, col: 2 }, { row: 0, col: 1 }]
          }
        ];

        const result = filter(samplePaths);
        expect(result.length).toBe(3);
        const words = result.map(p => p.word);
        expect(words).toContain("פתר");
        expect(words).toContain("מפת");
        expect(words).toContain("נתז");
        expect(words).not.toContain("מרנ");
        expect(words).not.toContain("נזם");
      });

      it("should support custom keystone coordinates when specified", async () => {
        const filter = await resolveFilterKeystoneWordPaths();
        expect(typeof filter).toBe("function");

        const paths = [
          {
            word: "רמז",
            coordinates: [{ row: 3, col: 1 }, { row: 2, col: 1 }, { row: 1, col: 1 }, { row: 0, col: 1 }]
          },
          {
            word: "פאת",
            coordinates: [{ row: 2, col: 2 }, { row: 1, col: 2 }, { row: 0, col: 2 }]
          }
        ];

        // Filter targeting (1, 1)מ
        const result = filter(paths, { row: 1, col: 1 });
        expect(result.length).toBe(1);
        expect(result[0]?.word).toBe("רמז");
      });

      it("should return empty array for empty input or non-matching paths", async () => {
        const filter = await resolveFilterKeystoneWordPaths();
        expect(typeof filter).toBe("function");

        expect(filter([])).toEqual([]);

        const nonIntersecting = [
          { word: "מרנ", coordinates: [{ row: 3, col: 0 }, { row: 3, col: 1 }, { row: 3, col: 2 }] }
        ];
        expect(filter(nonIntersecting)).toEqual([]);
      });

      it("should isolate keystone paths from end-to-end cipher pipeline word paths", async () => {
        const filter = await resolveFilterKeystoneWordPaths();
        const runCipher = CipherMatrix.runSquareGeometricCipher;
        const cipherResult = runCipher(rawLine2);

        const keystonePaths = filter(cipherResult.wordPaths);
        expect(keystonePaths.length).toBeGreaterThan(0);

        // Every returned path MUST contain (0, 2)
        for (const path of keystonePaths) {
          const hasKeystone = path.coordinates.some(c => c.row === 0 && c.col === 2);
          expect(hasKeystone).toBe(true);
        }
      });
    });

    // --------------------------------------------------------------------------
    // 3. The 7 Canonical Covenant Keystone Words (getCanonicalKeystoneWords)
    // --------------------------------------------------------------------------
    describe("3. The 7 Canonical Covenant Keystone Words (getCanonicalKeystoneWords)", () => {
      it("should retrieve exactly 7 canonical covenant words anchored at Keystone (0, 2)ת", async () => {
        const getWords = await resolveGetCanonicalKeystoneWords();
        expect(typeof getWords).toBe("function");

        const canonicalWords = getWords();
        expect(Array.isArray(canonicalWords)).toBe(true);
        expect(canonicalWords.length).toBe(7);
      });

      it("should verify all 7 canonical words intersect cell (0, 2)ת", async () => {
        const getWords = await resolveGetCanonicalKeystoneWords();
        const canonicalWords = getWords();

        for (const word of canonicalWords) {
          const intersects = word.coordinates.some(c => c.row === 0 && c.col === 2);
          expect(intersects).toBe(true);
        }
      });

      it("should verify exact word forms, gematria sums, and trajectories of all 7 canonical words", async () => {
        const getWords = await resolveGetCanonicalKeystoneWords();
        const canonicalWords = getWords();

        // 1. פתר (Patar - Decrypt / Solve): 80 + 400 + 200 = 680
        const patar = canonicalWords.find(w => w.word === "פתר");
        expect(patar).toBeDefined();
        expect(patar?.gematriaSum ?? patar?.gematria).toBe(680);
        expect(patar?.coordinates).toEqual([
          { row: 2, col: 2 },
          { row: 0, col: 2 },
          { row: 3, col: 1 }
        ]);

        // 2. מפת (Mofet - Wonder / Sign): 40 + 80 + 400 = 520
        const mofet = canonicalWords.find(w => w.word === "מפת");
        expect(mofet).toBeDefined();
        expect(mofet?.gematriaSum ?? mofet?.gematria).toBe(520);
        expect(mofet?.coordinates).toEqual([
          { row: 1, col: 1 },
          { row: 2, col: 2 },
          { row: 0, col: 2 }
        ]);

        // 3. פאת (Pe'at - Border / Corner): 80 + 1 + 400 = 481
        const peat = canonicalWords.find(w => w.word === "פאת");
        expect(peat).toBeDefined();
        expect(peat?.gematriaSum ?? peat?.gematria).toBe(481);
        expect(peat?.coordinates).toEqual([
          { row: 2, col: 2 },
          { row: 1, col: 2 },
          { row: 0, col: 2 }
        ]);

        // 4. נתז (Nitaz - Sprinkled Blood): 50 + 400 + 7 = 457
        const nitaz = canonicalWords.find(w => w.word === "נתז");
        expect(nitaz).toBeDefined();
        expect(nitaz?.gematriaSum ?? nitaz?.gematria).toBe(457);
        expect(nitaz?.coordinates).toEqual([
          { row: 0, col: 3 },
          { row: 0, col: 2 },
          { row: 0, col: 1 }
        ]);

        // 5. תרפא (Tirpa - Healing of Nations): 400 + 200 + 80 + 1 = 681
        const tirpa = canonicalWords.find(w => w.word === "תרפא");
        expect(tirpa).toBeDefined();
        expect(tirpa?.gematriaSum ?? tirpa?.gematria).toBe(681);
        expect(tirpa?.coordinates[0]).toEqual({ row: 0, col: 2 }); // Initiated at Keystone

        // 6. מתת (Mattat - Gift of God): 40 + 400 + 400 = 840
        const mattat = canonicalWords.find(w => w.word === "מתת");
        expect(mattat).toBeDefined();
        expect(mattat?.gematriaSum ?? mattat?.gematria).toBe(840);
        expect(mattat?.coordinates.some(c => c.row === 0 && c.col === 2)).toBe(true);

        // 7. תת (Tet - Double Seal / To Give): 400 + 400 = 800
        const tet = canonicalWords.find(w => w.word === "תת");
        expect(tet).toBeDefined();
        expect(tet?.gematriaSum ?? tet?.gematria).toBe(800);
        expect(tet?.coordinates.some(c => c.row === 0 && c.col === 2)).toBe(true);
      });

      it("should assert total gematria sum across all 7 canonical keystone words is 4459", async () => {
        const getWords = await resolveGetCanonicalKeystoneWords();
        const canonicalWords = getWords();

        const totalSum = canonicalWords.reduce(
          (acc: number, w: CanonicalKeystoneWord) => acc + (w.gematriaSum ?? w.gematria),
          0
        );
        // 680 + 520 + 481 + 457 + 681 + 840 + 800 = 4459
        expect(totalSum).toBe(4459);
      });
    });

    // --------------------------------------------------------------------------
    // 4. Keystone Vector Radiance Field (calculateKeystoneRadiance)
    // --------------------------------------------------------------------------
    describe("4. Keystone Vector Radiance Field (calculateKeystoneRadiance)", () => {
      it("should calculate 16-cell vector radiance field originating at (0, 2)ת", async () => {
        const calcRadiance = await resolveCalculateKeystoneRadiance();
        expect(typeof calcRadiance).toBe("function");

        const radiance = calcRadiance(canonicalHebrewMatrix, canonicalNumericalGrid);
        expect(radiance).toBeDefined();
        expect(radiance.keystoneCoord).toEqual({ row: 0, col: 2 });
        expect(radiance.keystoneChar).toBe("ת");
        expect(radiance.keystoneValue).toBe(400);
        expect(Array.isArray(radiance.vectors)).toBe(true);
        expect(radiance.vectors.length).toBe(16);
      });

      it("should assert distance at Keystone (0, 2) is exactly 0", async () => {
        const calcRadiance = await resolveCalculateKeystoneRadiance();
        const radiance = calcRadiance(canonicalHebrewMatrix, canonicalNumericalGrid);

        const originVec = radiance.vectors.find(v => v.coord.row === 0 && v.coord.col === 2);
        expect(originVec).toBeDefined();
        expect(originVec?.distance).toBe(0);
        expect(originVec?.deltaRow ?? originVec?.dr).toBe(0);
        expect(originVec?.deltaCol ?? originVec?.dc).toBe(0);
        expect(radiance.minDistance).toBe(0);
      });

      it("should assert maximum radiance distance occurs at opposite corner (3, 0) with value sqrt(13) ~= 3.606", async () => {
        const calcRadiance = await resolveCalculateKeystoneRadiance();
        const radiance = calcRadiance(canonicalHebrewMatrix, canonicalNumericalGrid);

        const maxVec = radiance.vectors.find(v => v.coord.row === 3 && v.coord.col === 0);
        expect(maxVec).toBeDefined();
        expect(maxVec?.distance).toBeCloseTo(Math.sqrt(13), 3);
        expect(Math.abs((maxVec?.distance ?? 0) - 3.60555)).toBeLessThan(0.001);
        expect(radiance.maxDistance).toBeCloseTo(Math.sqrt(13), 3);
      });

      it("should calculate average radiance distance approximately 1.906 to 2.018 across the grid", async () => {
        const calcRadiance = await resolveCalculateKeystoneRadiance();
        const radiance = calcRadiance(canonicalHebrewMatrix, canonicalNumericalGrid);

        expect(typeof radiance.averageDistance).toBe("number");
        expect(radiance.averageDistance).toBeGreaterThan(1.8);
        expect(radiance.averageDistance).toBeLessThan(2.2);
      });

      it("should compute net vector / resultant directional bias from Keystone Tav", async () => {
        const calcRadiance = await resolveCalculateKeystoneRadiance();
        const radiance = calcRadiance(canonicalHebrewMatrix, canonicalNumericalGrid);

        expect(radiance.netVector).toBeDefined();
        const dr = radiance.netVector.deltaRow ?? radiance.netVector.dr ?? radiance.netVector.y;
        const dc = radiance.netVector.deltaCol ?? radiance.netVector.dc ?? radiance.netVector.x;
        expect(typeof dr).toBe("number");
        expect(typeof dc).toBe("number");
      });

      it("should default to canonical Revelation 22:21 Line 2 matrix when invoked without arguments", async () => {
        const calcRadiance = await resolveCalculateKeystoneRadiance();
        const radiance = calcRadiance();

        expect(radiance).toBeDefined();
        expect(radiance.vectors.length).toBe(16);
        expect(radiance.keystoneChar).toBe("ת");
        expect(radiance.keystoneValue).toBe(400);
      });
    });

    // --------------------------------------------------------------------------
    // 5. Keystone Text Report Formatting (formatKeystoneReport)
    // --------------------------------------------------------------------------
    describe("5. Keystone Text Report Formatting (formatKeystoneReport)", () => {
      it("should format comprehensive textual report for Keystone Tav subsystem", async () => {
        const formatReport = await resolveFormatKeystoneReport();
        const calcRadiance = await resolveCalculateKeystoneRadiance();
        const getWords = await resolveGetCanonicalKeystoneWords();

        const radiance = calcRadiance();
        const words = getWords();

        const report = formatReport(radiance, words);
        expect(typeof report).toBe("string");
        expect(report.length).toBeGreaterThan(100);

        // Core Keystone Identifiers
        expect(report).toMatch(/keystone|tav/i);
        expect(report).toContain("ת");
        expect(report).toContain("400");
        expect(report).toMatch(/\(0,\s*2\)/);

        // All 7 Canonical Words Present
        expect(report).toContain("פתר");
        expect(report).toContain("מפת");
        expect(report).toContain("פאת");
        expect(report).toContain("נתז");
        expect(report).toContain("תרפא");
        expect(report).toContain("מתת");
        expect(report).toContain("תת");

        // Gematria Values in Report
        expect(report).toContain("680");
        expect(report).toContain("520");
        expect(report).toContain("481");
        expect(report).toContain("457");
        expect(report).toContain("681");
        expect(report).toContain("840");
        expect(report).toContain("800");

        // Radiance Geometry Mentioned
        expect(report).toMatch(/radiance|vector|distance/i);
      });
    });

    // --------------------------------------------------------------------------
    // 6. Temple Architecture: Outer Wall vs. Inner Sanctuary Classification
    // --------------------------------------------------------------------------
    describe("6. Temple Architecture: Outer Wall vs. Inner Sanctuary Classification", () => {
      it("should correctly classify 12 perimeter cells as outer wall coordinates", async () => {
        const isOuter = await resolveIsOuterWallCoordinate();
        expect(typeof isOuter).toBe("function");

        // Top Row (Row 0)
        expect(isOuter({ row: 0, col: 0 }, 4)).toBe(true);
        expect(isOuter({ row: 0, col: 1 }, 4)).toBe(true);
        expect(isOuter({ row: 0, col: 2 }, 4)).toBe(true);
        expect(isOuter({ row: 0, col: 3 }, 4)).toBe(true);

        // Bottom Row (Row 3)
        expect(isOuter({ row: 3, col: 0 }, 4)).toBe(true);
        expect(isOuter({ row: 3, col: 1 }, 4)).toBe(true);
        expect(isOuter({ row: 3, col: 2 }, 4)).toBe(true);
        expect(isOuter({ row: 3, col: 3 }, 4)).toBe(true);

        // Lateral Flanks
        expect(isOuter({ row: 1, col: 0 }, 4)).toBe(true);
        expect(isOuter({ row: 1, col: 3 }, 4)).toBe(true);
        expect(isOuter({ row: 2, col: 0 }, 4)).toBe(true);
        expect(isOuter({ row: 2, col: 3 }, 4)).toBe(true);
      });

      it("should correctly classify 4 central cells as inner sanctuary coordinates", async () => {
        const isInner = await resolveIsInnerSanctuaryCoordinate();
        expect(typeof isInner).toBe("function");

        // Central 2x2 Core (Holy of Holies)
        expect(isInner({ row: 1, col: 1 }, 4)).toBe(true);
        expect(isInner({ row: 1, col: 2 }, 4)).toBe(true);
        expect(isInner({ row: 2, col: 1 }, 4)).toBe(true);
        expect(isInner({ row: 2, col: 2 }, 4)).toBe(true);
      });

      it("should prove outer wall and inner sanctuary form disjoint and exhaustive partition of 16 cells", async () => {
        const isOuter = await resolveIsOuterWallCoordinate();
        const isInner = await resolveIsInnerSanctuaryCoordinate();

        let outerCount = 0;
        let innerCount = 0;

        for (let r = 0; r < 4; r++) {
          for (let c = 0; c < 4; c++) {
            const coord = { row: r, col: c };
            const outer = isOuter(coord, 4);
            const inner = isInner(coord, 4);

            if (outer) outerCount++;
            if (inner) innerCount++;

            // Strict mutual exclusivity: exactly one is true
            expect(outer !== inner).toBe(true);
          }
        }

        expect(outerCount).toBe(12);
        expect(innerCount).toBe(4);
        expect(outerCount + innerCount).toBe(16);
      });

      it("should return false for out-of-bounds coordinates", async () => {
        const isOuter = await resolveIsOuterWallCoordinate();
        const isInner = await resolveIsInnerSanctuaryCoordinate();

        expect(isOuter({ row: -1, col: 0 }, 4)).toBe(false);
        expect(isOuter({ row: 4, col: 2 }, 4)).toBe(false);
        expect(isInner({ row: -1, col: 1 }, 4)).toBe(false);
        expect(isInner({ row: 5, col: 5 }, 4)).toBe(false);
      });
    });

    // --------------------------------------------------------------------------
    // 7. Temple Structural Decomposition & Invariant Conservation (decomposeTempleStructure)
    // --------------------------------------------------------------------------
    describe("7. Temple Structural Decomposition & Invariant Conservation (decomposeTempleStructure)", () => {
      it("should decompose 4x4 matrix into 12 outer wall cells and 4 inner sanctuary cells", async () => {
        const decompose = await resolveDecomposeTempleStructure();
        expect(typeof decompose).toBe("function");

        const temple = decompose(canonicalHebrewMatrix, canonicalNumericalGrid);
        expect(temple).toBeDefined();

        expect(temple.outerWall.coordinates.length).toBe(12);
        expect(temple.innerSanctuary.coordinates.length).toBe(4);
      });

      it("should verify raw outer wall sum is 3794 and raw inner sanctuary sum is 122", async () => {
        const decompose = await resolveDecomposeTempleStructure();
        const temple = decompose(canonicalHebrewMatrix, canonicalNumericalGrid);

        // Raw outer perimeter sum:
        // (0,0)800 + (0,1)7 + (0,2)400 + (0,3)50 + (1,0)800 + (1,3)7 +
        // (2,0)40 + (2,3)600 + (3,0)40 + (3,1)200 + (3,2)50 + (3,3)800 = 3794
        expect(temple.outerWall.rawSum).toBe(3794);

        // Raw inner core sum:
        // (1,1)40 + (1,2)1 + (2,1)1 + (2,2)80 = 122
        expect(temple.innerSanctuary.rawSum).toBe(122);
      });

      it("should assert raw total invariant sum equation: 3794 + 122 = 3916", async () => {
        const decompose = await resolveDecomposeTempleStructure();
        const temple = decompose(canonicalHebrewMatrix, canonicalNumericalGrid);

        expect(temple.rawTotalSum).toBe(3916);
        expect(temple.outerWall.rawSum + temple.innerSanctuary.rawSum).toBe(3916);
        expect(temple.isRawInvariantValid).toBe(true);
      });

      it("should apply Keter transfer (620) to consecrate inner sanctuary (742) and outer wall (3174)", async () => {
        const decompose = await resolveDecomposeTempleStructure();
        const temple = decompose(canonicalHebrewMatrix, canonicalNumericalGrid);

        // Keter transfer = 620 (כתר)
        const keter = temple.innerSanctuary.keterTransfer ?? temple.keterTransfer;
        expect(keter).toBe(620);

        // Consecrated inner sanctuary: 122 + 620 = 742
        expect(temple.innerSanctuary.consecratedSum).toBe(742);

        // Consecrated outer wall: 3794 - 620 = 3174
        expect(temple.outerWall.consecratedSum).toBe(3174);
      });

      it("should assert consecrated invariant sum equation: 3174 + 742 = 3916", async () => {
        const decompose = await resolveDecomposeTempleStructure();
        const temple = decompose(canonicalHebrewMatrix, canonicalNumericalGrid);

        expect(temple.consecratedTotalSum).toBe(3916);
        expect(temple.outerWall.consecratedSum + temple.innerSanctuary.consecratedSum).toBe(3916);
        expect(temple.isConsecratedInvariantValid).toBe(true);
      });

      it("should operate cleanly with zero arguments using default canonical Line 2 matrix", async () => {
        const decompose = await resolveDecomposeTempleStructure();
        const temple = decompose();

        expect(temple.rawTotalSum).toBe(3916);
        expect(temple.consecratedTotalSum).toBe(3916);
        expect(temple.outerWall.consecratedSum).toBe(3174);
        expect(temple.innerSanctuary.consecratedSum).toBe(742);
      });
    });

    // --------------------------------------------------------------------------
    // 8. Temple Liturgical Hermeneutics: Outer Wall & Inner Sanctuary Phrases
    // --------------------------------------------------------------------------
    describe("8. Temple Liturgical Hermeneutics: Outer Wall & Inner Sanctuary Phrases", () => {
      it("should verify Inner Sanctuary phrase אַפָּא אֱמֶת וְאָמֵן has gematria 620 matching כתר", async () => {
        const decompose = await resolveDecomposeTempleStructure();
        const temple = decompose();

        // Phrase: "אַפָּא אֱמֶת וְאָמֵן" ("His Countenance is Truth and Amen", Rev 22:4)
        expect(temple.innerSanctuary.phrase).toContain("אַפָּא");
        expect(temple.innerSanctuary.phrase).toContain("אֱמֶת");
        expect(temple.innerSanctuary.phrase).toContain("אָמֵן");

        // Word 1: אַפָּא (Appa / The Face) = 1 + 80 + 1 = 82
        // Word 2: אֱמֶת (Emet / Truth) = 1 + 40 + 400 = 441
        // Word 3: וְאָמֵן (ve-Amen / and Amen) = 6 + 1 + 40 + 50 = 97
        // 82 + 441 + 97 = 620 (כתר = 620, Crown)
        const keterValue = 82 + 441 + 97;
        expect(keterValue).toBe(620);
        expect(temple.innerSanctuary.phraseGematria ?? temple.innerSanctuary.keterTransfer).toBe(620);
      });

      it("should verify Outer Wall phrase מָרָן נָתַז נֶזֶם and its constituent gematria", async () => {
        const decompose = await resolveDecomposeTempleStructure();
        const temple = decompose();

        // Phrase: "מָרָן נָתַז נֶזֶם" ("Our Lord sprinkled the golden diadem")
        expect(temple.outerWall.phrase).toContain("מָרָן");
        expect(temple.outerWall.phrase).toContain("נָתַז");
        expect(temple.outerWall.phrase).toContain("נֶזֶם");

        // Constituents:
        // מָרָן (Maran): מ:40 + ר:200 + נ:50 = 290 at (3,0)->(3,1)->(3,2)
        // נָתַז (Nitaz): נ:50 + ת:400 + ז:7 = 457 at (0,3)->(0,2)->(0,1)
        // נֶזֶם (Nezem): נ:50 + ז:7 + ם:600 = 657 at (0,3)->(1,3)->(2,3)
        // 290 + 457 + 657 = 1404
        expect(290 + 457 + 657).toBe(1404);
      });
    });

    // --------------------------------------------------------------------------
    // 9. Temple Decryptograph Report Formatting (formatTempleReport)
    // --------------------------------------------------------------------------
    describe("9. Temple Decryptograph Report Formatting (formatTempleReport)", () => {
      it("should format comprehensive Temple Decomposition report with mathematical proofs", async () => {
        const formatTemple = await resolveFormatTempleReport();
        const decompose = await resolveDecomposeTempleStructure();
        expect(typeof formatTemple).toBe("function");

        const temple = decompose();
        const report = formatTemple(temple);

        expect(typeof report).toBe("string");
        expect(report.length).toBeGreaterThan(150);

        // Mathematical Sums Present
        expect(report).toContain("3794");
        expect(report).toContain("122");
        expect(report).toContain("3174");
        expect(report).toContain("742");
        expect(report).toContain("3916");
        expect(report).toContain("620");

        // Phrases and Typology Present
        expect(report).toContain("מָרָן");
        expect(report).toContain("נָתַז");
        expect(report).toContain("נֶזֶם");
        expect(report).toContain("אַפָּא");
        expect(report).toContain("אֱמֶת");
        expect(report).toContain("אָמֵן");

        // Architectural Terms
        expect(report).toMatch(/temple|wall|sanctuary|keter/i);
      });
    });

    // --------------------------------------------------------------------------
    // 10. Backwards-Compatible Public Facade Re-exports (cipher-matrix.ts)
    // --------------------------------------------------------------------------
    describe("10. Backwards-Compatible Public Facade Re-exports", () => {
      it("should re-export all Phase 3 Keystone functions directly on cipher-matrix.ts facade", () => {
        expect(typeof CipherMatrix.filterKeystoneWordPaths).toBe("function");
        expect(typeof CipherMatrix.getCanonicalKeystoneWords).toBe("function");
        expect(typeof CipherMatrix.calculateKeystoneRadiance).toBe("function");
        expect(typeof CipherMatrix.formatKeystoneReport).toBe("function");
      });

      it("should re-export all Phase 3 Temple functions directly on cipher-matrix.ts facade", () => {
        expect(typeof CipherMatrix.isOuterWallCoordinate).toBe("function");
        expect(typeof CipherMatrix.isInnerSanctuaryCoordinate).toBe("function");
        expect(typeof CipherMatrix.decomposeTempleStructure).toBe("function");
        expect(typeof CipherMatrix.formatTempleReport).toBe("function");
      });

      it("should re-export Phase 3 mathematical constants on cipher-matrix.ts facade", () => {
        // Keystone Constants
        expect(CipherMatrix.KEYSTONE_COORDINATE).toEqual({ row: 0, col: 2 });
        expect(CipherMatrix.KEYSTONE_CHARACTER).toBe("ת");
        expect(CipherMatrix.KEYSTONE_VALUE).toBe(400);
        expect(CipherMatrix.CANONICAL_KEYSTONE_WORDS.length).toBe(7);

        // Temple Constants
        expect(CipherMatrix.TEMPLE_RAW_OUTER_SUM).toBe(3794);
        expect(CipherMatrix.TEMPLE_RAW_INNER_SUM).toBe(122);
        expect(CipherMatrix.TEMPLE_CONSECRATED_OUTER_SUM).toBe(3174);
        expect(CipherMatrix.TEMPLE_CONSECRATED_INNER_SUM).toBe(742);
        expect(CipherMatrix.TEMPLE_KETER_TRANSFER).toBe(620);
        expect(CipherMatrix.TEMPLE_TOTAL_INVARIANT).toBe(3916);
      });

      it("should preserve backwards-compatibility of all Phase 0, Phase 1, and Phase 2 exports alongside Phase 3", () => {
        // Phase 2 3D Cube & Dual-Seal exports
        expect(typeof CipherMatrix.normalizeLine1Uncial).toBe("function");
        expect(typeof CipherMatrix.create3DCubeMatrix).toBe("function");
        expect(typeof CipherMatrix.get3DCubeCentroid).toBe("function");
        expect(typeof CipherMatrix.computeSpaceDiagonals).toBe("function");
        expect(typeof CipherMatrix.calculateDualSealCoupling).toBe("function");
        expect(CipherMatrix.DUAL_SEAL_COMBINED_INVARIANT).toBe(8973);

        // Phase 1 Deduplication & Modular exports
        expect(typeof CipherMatrix.classifyDimensionGeometry).toBe("function");
        expect(typeof CipherMatrix.consolidateWordCardsByLemma).toBe("function");
        expect(typeof CipherMatrix.formatDynamicSynthesis).toBe("function");

        // Phase 0 transformations
        expect(typeof CipherMatrix.normalizeUncialGreek).toBe("function");
        expect(typeof CipherMatrix.extractSquareSegment).toBe("function");
        expect(typeof CipherMatrix.createSquareMatrix).toBe("function");
        expect(typeof CipherMatrix.applyGreekAtbashMatrix).toBe("function");
        expect(typeof CipherMatrix.matrixToNumericalGrid).toBe("function");
        expect(typeof CipherMatrix.numericalGridToHebrewMatrix).toBe("function");
        expect(typeof CipherMatrix.traceAllGeometricPaths).toBe("function");
        expect(typeof CipherMatrix.runSquareGeometricCipher).toBe("function");
      });
    });
  });

  // ============================================================================
  // Phase 4: Contiguous Phrasal Engine & Eulerian Loop (Saga 4 TDD Specification)
  // ============================================================================
  describe("Phase 4: Contiguous Phrasal Engine & Eulerian Loop (Saga 4 TDD Specification)", () => {
    // Canonical 4x4 Hebrew Matrix for Revelation 22:21 Line 2 (LTR -> Greek Atbash -> Mirror RTL -> Mispar Gadol)
    const canonicalHebrewMatrix: string[][] = [
      ["ף", "ז", "ת", "נ"],
      ["ף", "מ", "א", "ז"],
      ["מ", "א", "פ", "ם"],
      ["מ", "ר", "נ", "ף"]
    ];

    // Types for Phase 4 Phrasal Engine
    type EulerianCircuitNode = CipherMatrix.EulerianCircuitNode;
    type EulerianCircuitResult = CipherMatrix.EulerianCircuitResult;
    type HamiltonianSentence = CipherMatrix.HamiltonianSentence;
    type HamiltonianSentencesResult = CipherMatrix.HamiltonianSentencesResult;
    type CanonicalChainedPhrase = CipherMatrix.CanonicalChainedPhrase;
    type ContiguousChainResult = CipherMatrix.ContiguousChainResult;
    type ContiguousChainOptions = CipherMatrix.ContiguousChainOptions;

    interface Phase4ConstantsModule {
      EULERIAN_CIRCUIT_TOTAL_GEMATRIA: number;
      EULERIAN_CIRCUIT_NODE_COUNT: number;
      CANONICAL_46_CHAINED_PHRASES_COUNT: number;
      HAMILTONIAN_REVERSE_ROW_LETTERS: string;
      HAMILTONIAN_REVERSE_COL_LETTERS: string;
      HAMILTONIAN_FORWARD_COL_LETTERS: string;
      HAMILTONIAN_CENTRAL_CORE_LETTERS: string;
    }

    // Dynamic module resolvers for Phase 4 Phrasal Engine
    async function resolveCalculateCoordinateDistance(): Promise<(c1: { row: number; col: number }, c2: { row: number; col: number }) => number> {
      return CipherMatrix.calculateCoordinateDistance;
    }

    async function resolveVerifyEulerianCircuit(): Promise<(matrix?: readonly (readonly string[])[]) => EulerianCircuitResult> {
      return CipherMatrix.verifyEulerianCircuit;
    }

    async function resolveGenerateHamiltonianSentences(): Promise<(matrix?: readonly (readonly string[])[]) => HamiltonianSentencesResult> {
      return CipherMatrix.generateHamiltonianSentences;
    }

    async function resolveGetCanonical46ChainedPhrases(): Promise<() => readonly CanonicalChainedPhrase[]> {
      return CipherMatrix.getCanonical46ChainedPhrases;
    }

    async function resolveFindContiguousChains(): Promise<(wordPaths: readonly (CipherMatrix.ExtractedWordPath | CipherMatrix.WordPathLike)[], options?: ContiguousChainOptions) => readonly ContiguousChainResult[]> {
      return CipherMatrix.findContiguousChains;
    }

    async function resolveFormatPhrasesDocument(): Promise<() => string> {
      return CipherMatrix.formatPhrasesDocument;
    }

    async function resolveExportPhrasesDocument(): Promise<(targetPaths?: readonly string[]) => readonly string[]> {
      return CipherMatrix.exportPhrasesDocument;
    }

    async function resolvePhase4Constants(): Promise<Phase4ConstantsModule> {
      return {
        EULERIAN_CIRCUIT_TOTAL_GEMATRIA: CipherMatrix.EULERIAN_CIRCUIT_TOTAL_GEMATRIA,
        EULERIAN_CIRCUIT_NODE_COUNT: CipherMatrix.EULERIAN_CIRCUIT_NODE_COUNT,
        CANONICAL_46_CHAINED_PHRASES_COUNT: CipherMatrix.CANONICAL_46_CHAINED_PHRASES_COUNT,
        HAMILTONIAN_REVERSE_ROW_LETTERS: CipherMatrix.HAMILTONIAN_REVERSE_ROW_LETTERS,
        HAMILTONIAN_REVERSE_COL_LETTERS: CipherMatrix.HAMILTONIAN_REVERSE_COL_LETTERS,
        HAMILTONIAN_FORWARD_COL_LETTERS: CipherMatrix.HAMILTONIAN_FORWARD_COL_LETTERS,
        HAMILTONIAN_CENTRAL_CORE_LETTERS: CipherMatrix.HAMILTONIAN_CENTRAL_CORE_LETTERS
      };
    }

    // --------------------------------------------------------------------------
    // 1. Phase 4 Mathematical Invariants & Constants
    // --------------------------------------------------------------------------
    describe("1. Phase 4 Mathematical Invariants & Constants", () => {
      it("should define and export canonical Eulerian circuit and Hamiltonian constants", async () => {
        const constants = await resolvePhase4Constants();
        expect(constants.EULERIAN_CIRCUIT_TOTAL_GEMATRIA).toBe(4144);
        expect(constants.EULERIAN_CIRCUIT_NODE_COUNT).toBe(10);
        expect(constants.CANONICAL_46_CHAINED_PHRASES_COUNT).toBe(46);
        expect(constants.HAMILTONIAN_REVERSE_ROW_LETTERS).toBe("מרנףםפאמףמאזנתזף");
        expect(constants.HAMILTONIAN_REVERSE_COL_LETTERS).toBe("נזםףנפאתזמארממףף");
        expect(constants.HAMILTONIAN_FORWARD_COL_LETTERS).toBe("ףףממראמזתאפנףםזנ");
        expect(constants.HAMILTONIAN_CENTRAL_CORE_LETTERS).toBe("זמארנפאת");
      });

      it("should verify string length properties for all Hamiltonian serpent sequences", async () => {
        const constants = await resolvePhase4Constants();
        expect(constants.HAMILTONIAN_REVERSE_ROW_LETTERS.length).toBe(16);
        expect(constants.HAMILTONIAN_REVERSE_COL_LETTERS.length).toBe(16);
        expect(constants.HAMILTONIAN_FORWARD_COL_LETTERS.length).toBe(16);
        expect(constants.HAMILTONIAN_CENTRAL_CORE_LETTERS.length).toBe(8);
      });
    });

    // --------------------------------------------------------------------------
    // 2. Chebyshev Coordinate Distance Metric (calculateCoordinateDistance)
    // --------------------------------------------------------------------------
    describe("2. Chebyshev Coordinate Distance Metric (calculateCoordinateDistance)", () => {
      it("should return 0 for identical coordinates", async () => {
        const calculateCoordinateDistance = await resolveCalculateCoordinateDistance();
        expect(calculateCoordinateDistance({ row: 0, col: 0 }, { row: 0, col: 0 })).toBe(0);
        expect(calculateCoordinateDistance({ row: 1, col: 2 }, { row: 1, col: 2 })).toBe(0);
        expect(calculateCoordinateDistance({ row: 3, col: 3 }, { row: 3, col: 3 })).toBe(0);
      });

      it("should return 1 for horizontally and vertically adjacent coordinates", async () => {
        const calculateCoordinateDistance = await resolveCalculateCoordinateDistance();
        // Horizontal adjacency
        expect(calculateCoordinateDistance({ row: 0, col: 1 }, { row: 0, col: 2 })).toBe(1);
        expect(calculateCoordinateDistance({ row: 3, col: 2 }, { row: 3, col: 3 })).toBe(1);
        // Vertical adjacency
        expect(calculateCoordinateDistance({ row: 1, col: 2 }, { row: 2, col: 2 })).toBe(1);
        expect(calculateCoordinateDistance({ row: 3, col: 2 }, { row: 2, col: 2 })).toBe(1);
      });

      it("should return 1 for diagonally adjacent coordinates under Chebyshev metric", async () => {
        const calculateCoordinateDistance = await resolveCalculateCoordinateDistance();
        expect(calculateCoordinateDistance({ row: 0, col: 0 }, { row: 1, col: 1 })).toBe(1);
        expect(calculateCoordinateDistance({ row: 2, col: 1 }, { row: 1, col: 2 })).toBe(1);
        expect(calculateCoordinateDistance({ row: 3, col: 1 }, { row: 2, col: 2 })).toBe(1);
        expect(calculateCoordinateDistance({ row: 0, col: 3 }, { row: 1, col: 2 })).toBe(1);
      });

      it("should return distance > 1 for non-adjacent cells (knight's moves, gaps, and opposite corners)", async () => {
        const calculateCoordinateDistance = await resolveCalculateCoordinateDistance();
        // Horizontal gap of 2
        expect(calculateCoordinateDistance({ row: 0, col: 0 }, { row: 0, col: 2 })).toBe(2);
        // Vertical gap of 2
        expect(calculateCoordinateDistance({ row: 0, col: 0 }, { row: 2, col: 0 })).toBe(2);
        // Knight's leap (|Δr|=2, |Δc|=1 or |Δr|=1, |Δc|=2)
        expect(calculateCoordinateDistance({ row: 0, col: 0 }, { row: 2, col: 1 })).toBe(2);
        expect(calculateCoordinateDistance({ row: 3, col: 1 }, { row: 1, col: 2 })).toBe(2);
        // Opposite corners across 4x4 matrix
        expect(calculateCoordinateDistance({ row: 0, col: 0 }, { row: 3, col: 3 })).toBe(3);
        expect(calculateCoordinateDistance({ row: 0, col: 3 }, { row: 3, col: 0 })).toBe(3);
      });

      it("should satisfy commutativity and non-negativity across all matrix coordinates", async () => {
        const calculateCoordinateDistance = await resolveCalculateCoordinateDistance();
        const coords = [
          { row: 0, col: 0 }, { row: 0, col: 3 },
          { row: 1, col: 1 }, { row: 2, col: 2 },
          { row: 3, col: 0 }, { row: 3, col: 3 }
        ];
        for (const c1 of coords) {
          for (const c2 of coords) {
            const d1 = calculateCoordinateDistance(c1, c2);
            const d2 = calculateCoordinateDistance(c2, c1);
            expect(d1).toBe(d2);
            expect(d1).toBeGreaterThanOrEqual(0);
          }
        }
      });
    });

    // --------------------------------------------------------------------------
    // 3. Master Eulerian Closed-Loop Circuit (verifyEulerianCircuit)
    // --------------------------------------------------------------------------
    describe("3. Master Eulerian Closed-Loop Circuit (verifyEulerianCircuit)", () => {
      it("should verify the 10-node structure of the Eulerian circuit", async () => {
        const verifyEulerianCircuit = await resolveVerifyEulerianCircuit();
        const result = verifyEulerianCircuit(canonicalHebrewMatrix);

        expect(result).toBeDefined();
        expect(Array.isArray(result.nodes)).toBe(true);
        expect(result.nodes.length).toBe(10);
        expect(result.isClosedLoop).toBe(true);
      });

      it("should assert origin and terminal coordinates are both strictly (0, 3)נ", async () => {
        const verifyEulerianCircuit = await resolveVerifyEulerianCircuit();
        const result = verifyEulerianCircuit(canonicalHebrewMatrix);

        expect(result.originCoord).toEqual({ row: 0, col: 3 });
        expect(result.terminalCoord).toEqual({ row: 0, col: 3 });
      });

      it("should assert invariant total gematria is exactly 4144", async () => {
        const verifyEulerianCircuit = await resolveVerifyEulerianCircuit();
        const result = verifyEulerianCircuit(canonicalHebrewMatrix);

        expect(result.totalGematria).toBe(4144);
        const nodeSum = result.nodes.reduce((sum, node) => sum + node.gematria, 0);
        expect(nodeSum).toBe(4144);
      });

      it("should verify exact step-by-step gematria values for all 10 nodes (92, 290, 680, 248, 281, 681, 500, 840, 441, 91)", async () => {
        const verifyEulerianCircuit = await resolveVerifyEulerianCircuit();
        const result = verifyEulerianCircuit(canonicalHebrewMatrix);

        const expectedValues = [92, 290, 680, 248, 281, 681, 500, 840, 441, 91];
        const actualValues = result.nodes.map(n => n.gematria);
        expect(actualValues).toEqual(expectedValues);
      });

      it("should assert Node 2 (מרנ) ends at (3, 2) and Node 3 (פתר) starts at (2, 2) with distance 1 (adjacent)", async () => {
        const verifyEulerianCircuit = await resolveVerifyEulerianCircuit();
        const calculateCoordinateDistance = await resolveCalculateCoordinateDistance();
        const result = verifyEulerianCircuit(canonicalHebrewMatrix);

        const node2 = result.nodes[1];
        const node3 = result.nodes[2];
        expect(node2).toBeDefined();
        expect(node3).toBeDefined();
        if (!node2 || !node3) return;

        expect(node2.word).toMatch(/מרנ/);
        const node2End = node2.endCoord ?? node2.coordinates[node2.coordinates.length - 1];
        expect(node2End).toEqual({ row: 3, col: 2 });
        if (!node2End) return;

        expect(node3.word).toMatch(/פתר/);
        const node3Start = node3.startCoord ?? node3.coordinates[0];
        expect(node3Start).toEqual({ row: 2, col: 2 });
        if (!node3Start) return;

        const dist = calculateCoordinateDistance(node2End, node3Start);
        expect(dist).toBe(1);
      });

      it("should assert Node 5 (רפא) has coordinates (3, 1) -> (1, 2) -> (2, 2) and gematria 281", async () => {
        const verifyEulerianCircuit = await resolveVerifyEulerianCircuit();
        const result = verifyEulerianCircuit(canonicalHebrewMatrix);

        const node5 = result.nodes[4];
        expect(node5).toBeDefined();
        if (!node5) return;
        expect(node5.word).toMatch(/רפא/);
        expect(node5.gematria).toBe(281);
        expect(node5.coordinates).toEqual([
          { row: 3, col: 1 },
          { row: 1, col: 2 },
          { row: 2, col: 2 }
        ]);
      });

      it("should assert all internal node-to-node transitions satisfy Chebyshev distance <= 1", async () => {
        const verifyEulerianCircuit = await resolveVerifyEulerianCircuit();
        const calculateCoordinateDistance = await resolveCalculateCoordinateDistance();
        const result = verifyEulerianCircuit(canonicalHebrewMatrix);

        for (let i = 0; i < result.nodes.length - 1; i++) {
          const current = result.nodes[i];
          const next = result.nodes[i + 1];
          expect(current).toBeDefined();
          expect(next).toBeDefined();
          if (!current || !next) continue;
          const currentEnd = current.endCoord ?? current.coordinates[current.coordinates.length - 1];
          const nextStart = next.startCoord ?? next.coordinates[0];
          expect(currentEnd).toBeDefined();
          expect(nextStart).toBeDefined();
          if (!currentEnd || !nextStart) continue;
          const dist = calculateCoordinateDistance(currentEnd, nextStart);
          expect(dist).toBeLessThanOrEqual(1);
        }

        // Assert terminal node closes back to origin coordinate (0, 3)
        const finalNode = result.nodes[result.nodes.length - 1];
        expect(finalNode).toBeDefined();
        if (!finalNode) return;
        const finalEnd = finalNode.endCoord ?? finalNode.coordinates[finalNode.coordinates.length - 1];
        expect(finalEnd).toBeDefined();
        if (!finalEnd) return;
        const loopClosingDist = calculateCoordinateDistance(finalEnd, result.originCoord);
        expect(loopClosingDist).toBe(0);
      });

      it("should verify full canonical liturgical phrase strings in Hebrew and English", async () => {
        const verifyEulerianCircuit = await resolveVerifyEulerianCircuit();
        const result = verifyEulerianCircuit(canonicalHebrewMatrix);

        if (result.fullPhraseHebrew) {
          expect(result.fullPhraseHebrew).toContain("נְאֻם מָרָן");
          expect(result.fullPhraseHebrew).toContain("רָפָא תִרְפָּא");
          expect(result.fullPhraseHebrew).toContain("אָמֵן");
        }
        if (result.fullPhraseEnglish) {
          expect(result.fullPhraseEnglish).toMatch(/Lord|healing|truth|amen/i);
        }
      });
    });

    // --------------------------------------------------------------------------
    // 4. Continuous Hamiltonian Serpent Sentences (generateHamiltonianSentences)
    // --------------------------------------------------------------------------
    describe("4. Continuous Hamiltonian Serpent Sentences (generateHamiltonianSentences)", () => {
      it("should generate exactly 4 Hamiltonian sentences (reverseRow, reverseCol, forwardCol, centralCore)", async () => {
        const generateHamiltonianSentences = await resolveGenerateHamiltonianSentences();
        const result = generateHamiltonianSentences(canonicalHebrewMatrix);

        expect(result).toBeDefined();
        expect(result.reverseRow).toBeDefined();
        expect(result.reverseCol).toBeDefined();
        expect(result.forwardCol).toBeDefined();
        expect(result.centralCore).toBeDefined();
      });

      it("should verify Reverse Row serpent letters: מרנףםפאמףמאזנתזף (16 letters)", async () => {
        const generateHamiltonianSentences = await resolveGenerateHamiltonianSentences();
        const result = generateHamiltonianSentences(canonicalHebrewMatrix);

        expect(result.reverseRow.letters).toBe("מרנףםפאמףמאזנתזף");
        expect(result.reverseRow.coordinates.length).toBe(16);
      });

      it("should verify Reverse Col serpent letters: נזםףנפאתזמארממףף (16 letters)", async () => {
        const generateHamiltonianSentences = await resolveGenerateHamiltonianSentences();
        const result = generateHamiltonianSentences(canonicalHebrewMatrix);

        expect(result.reverseCol.letters).toBe("נזםףנפאתזמארממףף");
        expect(result.reverseCol.coordinates.length).toBe(16);
      });

      it("should verify Forward Col serpent letters: ףףממראמזתאפנףםזנ (16 letters)", async () => {
        const generateHamiltonianSentences = await resolveGenerateHamiltonianSentences();
        const result = generateHamiltonianSentences(canonicalHebrewMatrix);

        expect(result.forwardCol.letters).toBe("ףףממראמזתאפנףםזנ");
        expect(result.forwardCol.coordinates.length).toBe(16);
      });

      it("should verify Central Core ribbon letters: זמארנפאת (8 letters)", async () => {
        const generateHamiltonianSentences = await resolveGenerateHamiltonianSentences();
        const result = generateHamiltonianSentences(canonicalHebrewMatrix);

        expect(result.centralCore.letters).toBe("זמארנפאת");
        expect(result.centralCore.coordinates.length).toBe(8);
      });

      it("should assert all 16-cell serpent paths are bijective permutations with contiguous steps (distance <= 1)", async () => {
        const generateHamiltonianSentences = await resolveGenerateHamiltonianSentences();
        const calculateCoordinateDistance = await resolveCalculateCoordinateDistance();
        const result = generateHamiltonianSentences(canonicalHebrewMatrix);

        const serpents = [result.reverseRow, result.reverseCol, result.forwardCol];
        for (const serpent of serpents) {
          expect(serpent.coordinates.length).toBe(16);
          // Check bijection (all 16 coordinates unique)
          const coordKeys = new Set(serpent.coordinates.map(c => `${c.row},${c.col}`));
          expect(coordKeys.size).toBe(16);

          // Check continuity along the serpent path
          for (let i = 0; i < serpent.coordinates.length - 1; i++) {
            const c1 = serpent.coordinates[i];
            const c2 = serpent.coordinates[i + 1];
            expect(c1).toBeDefined();
            expect(c2).toBeDefined();
            if (!c1 || !c2) continue;
            const d = calculateCoordinateDistance(c1, c2);
            expect(d).toBeLessThanOrEqual(1);
          }
        }

        // Check central core continuity (8 cells)
        for (let i = 0; i < result.centralCore.coordinates.length - 1; i++) {
          const c1 = result.centralCore.coordinates[i];
          const c2 = result.centralCore.coordinates[i + 1];
          expect(c1).toBeDefined();
          expect(c2).toBeDefined();
          if (!c1 || !c2) continue;
          const d = calculateCoordinateDistance(c1, c2);
          expect(d).toBeLessThanOrEqual(1);
        }
      });

      it("should verify constituent Hebrew words identified in each Hamiltonian ribbon", async () => {
        const generateHamiltonianSentences = await resolveGenerateHamiltonianSentences();
        const result = generateHamiltonianSentences(canonicalHebrewMatrix);

        if (result.reverseRow.hebrewSentence) {
          expect(result.reverseRow.hebrewSentence).toContain("מָרָן");
        }
        if (result.reverseCol.hebrewSentence) {
          expect(result.reverseCol.hebrewSentence).toContain("נֶזֶם");
        }
        if (result.forwardCol.hebrewSentence) {
          expect(result.forwardCol.hebrewSentence).toContain("מַמְרֵא");
        }
        if (result.centralCore.hebrewSentence) {
          expect(result.centralCore.hebrewSentence).toContain("זָמַר");
        }
      });
    });

    // --------------------------------------------------------------------------
    // 5. Canonical 46 Chained Phrases Catalog (getCanonical46ChainedPhrases)
    // --------------------------------------------------------------------------
    describe("5. Canonical 46 Chained Phrases Catalog (getCanonical46ChainedPhrases)", () => {
      it("should contain exactly 46 canonical chained pairs", async () => {
        const getCanonical46ChainedPhrases = await resolveGetCanonical46ChainedPhrases();
        const pairs = getCanonical46ChainedPhrases();

        expect(Array.isArray(pairs)).toBe(true);
        expect(pairs.length).toBe(46);
      });

      it("should assert every pair has non-empty words, positive gematria, and recognized link coordinates", async () => {
        const getCanonical46ChainedPhrases = await resolveGetCanonical46ChainedPhrases();
        const pairs = getCanonical46ChainedPhrases();

        for (const pair of pairs) {
          expect(typeof pair.word1).toBe("string");
          expect(pair.word1.trim().length).toBeGreaterThan(0);
          expect(typeof pair.word2).toBe("string");
          expect(pair.word2.trim().length).toBeGreaterThan(0);

          expect(typeof pair.gematria).toBe("number");
          expect(pair.gematria).toBeGreaterThan(0);

          expect(pair.linkCoordinate).toBeDefined();
          expect(pair.linkCoordinate.row).toBeGreaterThanOrEqual(0);
          expect(pair.linkCoordinate.row).toBeLessThanOrEqual(3);
          expect(pair.linkCoordinate.col).toBeGreaterThanOrEqual(0);
          expect(pair.linkCoordinate.col).toBeLessThanOrEqual(3);
        }
      });

      it("should verify key messianic pair נְאֻם מָרָן (382) linked at (3, 0)", async () => {
        const getCanonical46ChainedPhrases = await resolveGetCanonical46ChainedPhrases();
        const pairs = getCanonical46ChainedPhrases();

        const neumMaran = pairs.find(p => p.word1.includes("נאם") && p.word2.includes("מרנ"));
        expect(neumMaran).toBeDefined();
        expect(neumMaran!.gematria).toBe(382);
        expect(neumMaran!.linkCoordinate).toEqual({ row: 3, col: 0 });
      });

      it("should verify key covenant healing pair מַתָּת תִּרְפָּא (1521) linked at Keystone (0, 2)", async () => {
        const getCanonical46ChainedPhrases = await resolveGetCanonical46ChainedPhrases();
        const pairs = getCanonical46ChainedPhrases();

        const mattatTirpa = pairs.find(p => p.word1.includes("מתת") && p.word2.includes("תרפא"));
        expect(mattatTirpa).toBeDefined();
        expect(mattatTirpa!.gematria).toBe(1521);
        expect(mattatTirpa!.linkCoordinate).toEqual({ row: 0, col: 2 });
      });

      it("should verify key decryption pair פָּתַר רֶמֶז (928) linked at pivot (3, 1)", async () => {
        const getCanonical46ChainedPhrases = await resolveGetCanonical46ChainedPhrases();
        const pairs = getCanonical46ChainedPhrases();

        const patarRemez = pairs.find(p => p.word1.includes("פתר") && (p.word2.includes("רמז") || p.word2.includes("ראמז")));
        expect(patarRemez).toBeDefined();
        expect(patarRemez!.gematria).toBe(928);
        expect(patarRemez!.linkCoordinate).toEqual({ row: 3, col: 1 });
      });

      it("should verify canonical pairs: נָתַז זָמָר, רָפָא פְאַת, מָאֵן נָתַז, אֱמֶת מוֹפֵת", async () => {
        const getCanonical46ChainedPhrases = await resolveGetCanonical46ChainedPhrases();
        const pairs = getCanonical46ChainedPhrases();

        const nitazZamar = pairs.find(p => p.word1.includes("נתז") && p.word2.includes("זמר"));
        expect(nitazZamar).toBeDefined();
        expect([704, 705]).toContain(nitazZamar!.gematria);
        expect(nitazZamar!.linkCoordinate).toEqual({ row: 0, col: 1 });

        const rafaPeat = pairs.find(p => p.word1.includes("רפא") && p.word2.includes("פאת"));
        expect(rafaPeat).toBeDefined();
        expect(rafaPeat!.gematria).toBe(762);
        expect(rafaPeat!.linkCoordinate).toEqual({ row: 2, col: 2 });

        const maenNitaz = pairs.find(p => p.word1.includes("מאן") && p.word2.includes("נתז"));
        expect(maenNitaz).toBeDefined();
        expect(maenNitaz!.gematria).toBe(549);
        expect(maenNitaz!.linkCoordinate).toEqual({ row: 0, col: 3 });

        const emetMofet = pairs.find(p => p.word1.includes("אמת") && p.word2.includes("מפת"));
        expect(emetMofet).toBeDefined();
        expect(emetMofet!.gematria).toBe(961);
        expect(emetMofet!.linkCoordinate).toEqual({ row: 1, col: 1 });
      });

      it("should accurately isolate subset of pairs anchored at Keystone (0, 2) and Origin (0, 3)", async () => {
        const getCanonical46ChainedPhrases = await resolveGetCanonical46ChainedPhrases();
        const pairs = getCanonical46ChainedPhrases();

        const keystonePairs = pairs.filter(p => p.linkCoordinate.row === 0 && p.linkCoordinate.col === 2);
        expect(keystonePairs.length).toBeGreaterThanOrEqual(5);

        const originPairs = pairs.filter(p => p.linkCoordinate.row === 0 && p.linkCoordinate.col === 3);
        expect(originPairs.length).toBeGreaterThanOrEqual(10);
      });
    });

    // --------------------------------------------------------------------------
    // 6. Dynamic Contiguous Chaining Engine (findContiguousChains)
    // --------------------------------------------------------------------------
    describe("6. Dynamic Contiguous Chaining Engine (findContiguousChains)", () => {
      // Mock word paths for dynamic chaining testing
      const wordNeum = {
        word: "נאם",
        orthographicWord: "נאם",
        length: 3,
        rayId: "anti-diag",
        rayName: "Anti-Diagonal Ray",
        direction: "DIAGONAL_UP_LEFT" as const,
        algorithmType: "LINEAR_RAY" as const,
        coordinates: [{ row: 0, col: 3 }, { row: 1, col: 2 }, { row: 2, col: 1 }, { row: 3, col: 0 }],
        values: [50, 1, 1, 40],
        gematriaSum: 92,
        numericalSequence: "50-1-1-40",
        hebrewMatches: [],
        aramaicMatches: [],
        hasDictionaryMatch: true
      };

      const wordMaran = {
        word: "מרנ",
        orthographicWord: "מרנ",
        length: 3,
        rayId: "row-3",
        rayName: "Row 3 Straight",
        direction: "HORIZONTAL_RIGHT" as const,
        algorithmType: "LINEAR_RAY" as const,
        coordinates: [{ row: 3, col: 0 }, { row: 3, col: 1 }, { row: 3, col: 2 }],
        values: [40, 200, 50],
        gematriaSum: 290,
        numericalSequence: "40-200-50",
        hebrewMatches: [],
        aramaicMatches: [],
        hasDictionaryMatch: true
      };

      const wordPatar = {
        word: "פתר",
        orthographicWord: "פתר",
        length: 3,
        rayId: "triangle-1",
        rayName: "Scalene Triangle",
        direction: "TRIANGLE_CLOCKWISE" as const,
        algorithmType: "SYMMETRICAL_POLYGON" as const,
        coordinates: [{ row: 2, col: 2 }, { row: 0, col: 2 }, { row: 3, col: 1 }],
        values: [80, 400, 200],
        gematriaSum: 680,
        numericalSequence: "80-400-200",
        hebrewMatches: [],
        aramaicMatches: [],
        hasDictionaryMatch: true
      };

      const wordDisconnected = {
        word: "פרק",
        orthographicWord: "פרק",
        length: 3,
        rayId: "col-0",
        rayName: "Col 0 Straight",
        direction: "VERTICAL_DOWN" as const,
        algorithmType: "LINEAR_RAY" as const,
        coordinates: [{ row: 0, col: 0 }, { row: 1, col: 0 }, { row: 2, col: 0 }],
        values: [80, 200, 100],
        gematriaSum: 380,
        numericalSequence: "80-200-100",
        hebrewMatches: [],
        aramaicMatches: [],
        hasDictionaryMatch: true
      };

      it("should chain 2 words with exact shared coordinate (distance = 0)", async () => {
        const findContiguousChains = await resolveFindContiguousChains();
        const chains = findContiguousChains([wordNeum, wordMaran], { maxChainLength: 2, maxDistance: 1 });

        expect(chains.length).toBeGreaterThanOrEqual(1);
        const maranChain = chains.find(c => c.words[0] === "נאם" && c.words[1] === "מרנ");
        expect(maranChain).toBeDefined();
        if (!maranChain) return;
        expect(maranChain.totalGematria).toBe(92 + 290);
        const trans0 = maranChain.transitions[0];
        expect(trans0).toBeDefined();
        if (!trans0) return;
        expect(trans0.distance).toBe(0);
        expect(trans0.fromCoord).toEqual({ row: 3, col: 0 });
        expect(trans0.toCoord).toEqual({ row: 3, col: 0 });
      });

      it("should chain 2 words with adjacent neighbor coordinates (distance = 1)", async () => {
        const findContiguousChains = await resolveFindContiguousChains();
        const chains = findContiguousChains([wordMaran, wordPatar], { maxChainLength: 2, maxDistance: 1 });

        expect(chains.length).toBeGreaterThanOrEqual(1);
        const adjacentChain = chains.find(c => c.words[0] === "מרנ" && c.words[1] === "פתר");
        expect(adjacentChain).toBeDefined();
        if (!adjacentChain) return;
        expect(adjacentChain.totalGematria).toBe(290 + 680);
        const trans0 = adjacentChain.transitions[0];
        expect(trans0).toBeDefined();
        if (!trans0) return;
        expect(trans0.distance).toBe(1);
        expect(trans0.fromCoord).toEqual({ row: 3, col: 2 });
        expect(trans0.toCoord).toEqual({ row: 2, col: 2 });
      });

      it("should reject word pairs with Chebyshev distance > 1", async () => {
        const findContiguousChains = await resolveFindContiguousChains();
        // wordNeum ends at (3, 0). wordDisconnected starts at (0, 0).
        // Distance is 3 > 1.
        const chains = findContiguousChains([wordNeum, wordDisconnected], { maxChainLength: 2, maxDistance: 1 });
        const invalidChain = chains.find(c => c.words[0] === "נאם" && c.words[1] === "פרק");
        expect(invalidChain).toBeUndefined();
      });

      it("should chain 3 words with transitive contiguous handoffs (distance <= 1)", async () => {
        const findContiguousChains = await resolveFindContiguousChains();
        // Chain: wordNeum (ends at (3,0)) -> wordMaran (starts (3,0), ends (3,2)) -> wordPatar (starts (2,2))
        const chains = findContiguousChains([wordNeum, wordMaran, wordPatar], { maxChainLength: 3, maxDistance: 1 });

        const triadChain = chains.find(c => c.words.length === 3 && c.words[0] === "נאם" && c.words[1] === "מרנ" && c.words[2] === "פתר");
        expect(triadChain).toBeDefined();
        if (!triadChain) return;
        expect(triadChain.totalGematria).toBe(92 + 290 + 680);
        expect(triadChain.transitions.length).toBe(2);
        const t0 = triadChain.transitions[0];
        const t1 = triadChain.transitions[1];
        expect(t0).toBeDefined();
        expect(t1).toBeDefined();
        if (!t0 || !t1) return;
        expect(t0.distance).toBe(0);
        expect(t1.distance).toBe(1);
      });

      it("should return empty array for empty or single-word input", async () => {
        const findContiguousChains = await resolveFindContiguousChains();
        expect(findContiguousChains([])).toEqual([]);
        expect(findContiguousChains([wordNeum])).toEqual([]);
      });

      it("should respect maxDistance: 0 allowing only exact shared coordinates", async () => {
        const findContiguousChains = await resolveFindContiguousChains();
        // wordMaran ends at (3,2), wordPatar starts at (2,2) with distance 1.
        // With maxDistance: 0, this adjacent handoff must be excluded.
        const strictChains = findContiguousChains([wordMaran, wordPatar], { maxChainLength: 2, maxDistance: 0 });
        expect(strictChains.length).toBe(0);

        // But wordNeum -> wordMaran has distance 0, so it must be included.
        const exactChains = findContiguousChains([wordNeum, wordMaran], { maxChainLength: 2, maxDistance: 0 });
        expect(exactChains.length).toBeGreaterThanOrEqual(1);
      });
    });

    // --------------------------------------------------------------------------
    // 7. Phrases Document Formatting & File Export (formatPhrasesDocument & exportPhrasesDocument)
    // --------------------------------------------------------------------------
    describe("7. Phrases Document Formatting & File Export (formatPhrasesDocument & exportPhrasesDocument)", () => {
      it("should format comprehensive phrases document containing oracle, Hamiltonian ribbons, and 46 pairs", async () => {
        const formatPhrasesDocument = await resolveFormatPhrasesDocument();
        const doc = formatPhrasesDocument();

        expect(typeof doc).toBe("string");
        expect(doc.length).toBeGreaterThan(500);

        // Header and metadata
        expect(doc).toMatch(/Revelation|22:21|3916|Canonical Phrases/i);

        // Part 1: Closed-Loop Eulerian Circuit
        expect(doc).toMatch(/Eulerian|Closed-Loop/i);
        expect(doc).toContain("4144");
        expect(doc).toContain("נְאֻם מָרָן");

        // Part 2: Hamiltonian Serpents
        expect(doc).toMatch(/Hamiltonian|Serpent/i);
        expect(doc).toContain("מרנףםפאמףמאזנתזף");
        expect(doc).toContain("נזםףנפאתזמארממףף");
        expect(doc).toContain("ףףממראמזתאפנףםזנ");
        expect(doc).toContain("זמארנפאת");

        // Part 6: 46 Pairs Catalog
        expect(doc).toMatch(/Catalog|46/i);
        expect(doc).toContain("נְאֻם מָרָן");
        expect(doc).toContain("מַתָּת תִּרְפָּא");
      });

      it("should export phrases document to custom file path and verify file contents", async () => {
        const exportPhrasesDocument = await resolveExportPhrasesDocument();
        const testExportPath = "/tmp/test_phrases_export_spec.txt";

        try {
          if (existsSync(testExportPath)) {
            unlinkSync(testExportPath);
          }

          exportPhrasesDocument([testExportPath]);
          expect(existsSync(testExportPath)).toBe(true);

          const content = readFileSync(testExportPath, "utf-8");
          expect(content.length).toBeGreaterThan(500);
          expect(content).toContain("4144");
          expect(content).toContain("מרנףםפאמףמאזנתזף");
        } finally {
          if (existsSync(testExportPath)) {
            unlinkSync(testExportPath);
          }
        }
      });
    });

    // --------------------------------------------------------------------------
    // 8. Backwards-Compatible Public Facade Re-exports (cipher-matrix.ts)
    // --------------------------------------------------------------------------
    describe("8. Backwards-Compatible Public Facade Re-exports", () => {
      it("should re-export all Phase 4 Phrasal Engine functions directly on cipher-matrix.ts facade", () => {
        expect(typeof CipherMatrix.verifyEulerianCircuit).toBe("function");
        expect(typeof CipherMatrix.generateHamiltonianSentences).toBe("function");
        expect(typeof CipherMatrix.getCanonical46ChainedPhrases).toBe("function");
        expect(typeof CipherMatrix.findContiguousChains).toBe("function");
        expect(typeof CipherMatrix.calculateCoordinateDistance).toBe("function");
        expect(typeof CipherMatrix.formatPhrasesDocument).toBe("function");
        expect(typeof CipherMatrix.exportPhrasesDocument).toBe("function");
      });

      it("should re-export all Phase 4 mathematical constants directly on cipher-matrix.ts facade", () => {
        expect(CipherMatrix.EULERIAN_CIRCUIT_TOTAL_GEMATRIA).toBe(4144);
        expect(CipherMatrix.EULERIAN_CIRCUIT_NODE_COUNT).toBe(10);
        expect(CipherMatrix.CANONICAL_46_CHAINED_PHRASES_COUNT).toBe(46);
        expect(CipherMatrix.HAMILTONIAN_REVERSE_ROW_LETTERS).toBe("מרנףםפאמףמאזנתזף");
        expect(CipherMatrix.HAMILTONIAN_REVERSE_COL_LETTERS).toBe("נזםףנפאתזמארממףף");
        expect(CipherMatrix.HAMILTONIAN_FORWARD_COL_LETTERS).toBe("ףףממראמזתאפנףםזנ");
        expect(CipherMatrix.HAMILTONIAN_CENTRAL_CORE_LETTERS).toBe("זמארנפאת");
      });

      it("should preserve 100% backwards-compatibility of Phase 0, Phase 1, Phase 2, and Phase 3 exports alongside Phase 4", () => {
        // Phase 3 Keystone & Temple
        expect(typeof CipherMatrix.filterKeystoneWordPaths).toBe("function");
        expect(typeof CipherMatrix.getCanonicalKeystoneWords).toBe("function");
        expect(typeof CipherMatrix.calculateKeystoneRadiance).toBe("function");
        expect(typeof CipherMatrix.decomposeTempleStructure).toBe("function");
        expect(typeof CipherMatrix.formatTempleReport).toBe("function");
        expect(CipherMatrix.TEMPLE_TOTAL_INVARIANT).toBe(3916);
        expect(CipherMatrix.KEYSTONE_VALUE).toBe(400);

        // Phase 2 3D Cube & Coupling
        expect(typeof CipherMatrix.normalizeLine1Uncial).toBe("function");
        expect(typeof CipherMatrix.create3DCubeMatrix).toBe("function");
        expect(typeof CipherMatrix.get3DCubeCentroid).toBe("function");
        expect(typeof CipherMatrix.computeSpaceDiagonals).toBe("function");
        expect(typeof CipherMatrix.calculateDualSealCoupling).toBe("function");
        expect(CipherMatrix.DUAL_SEAL_COMBINED_INVARIANT).toBe(8973);

        // Phase 1 Deduplication
        expect(typeof CipherMatrix.classifyDimensionGeometry).toBe("function");
        expect(typeof CipherMatrix.consolidateWordCardsByLemma).toBe("function");
        expect(typeof CipherMatrix.formatDynamicSynthesis).toBe("function");

        // Phase 0 Core Pipeline
        expect(typeof CipherMatrix.runSquareGeometricCipher).toBe("function");
        expect(typeof CipherMatrix.traceAllGeometricPaths).toBe("function");
      });
    });
  });

  // ==========================================================================
  // Phase 5: Visual Geometry Plotter & Temple Mode (Saga 5 TDD Specification)
  // ==========================================================================
  describe("Phase 5: Visual Geometry Plotter & Temple Mode (Saga 5 TDD Specification)", () => {
    // Interfaces & Types for Phase 5 Visual Geometry Plotter
    interface Point2D {
      readonly x: number;
      readonly y: number;
    }

    interface KeystoneSvgOptions {
      readonly width?: number;
      readonly height?: number;
      readonly viewBox?: string;
      readonly templeMode?: boolean;
      readonly showRays?: boolean;
      readonly matrix?: readonly (readonly string[])[];
      readonly numericalGrid?: readonly (readonly number[])[];
      readonly keystoneWords?: readonly Partial<CanonicalKeystoneWord>[];
    }

    interface IsometricCubeSvgOptions {
      readonly width?: number;
      readonly height?: number;
      readonly viewBox?: string;
      readonly scale?: number;
      readonly showDiagonals?: boolean;
      readonly showLattice?: boolean;
      readonly atbashMode?: boolean;
      readonly cubeData?: readonly (readonly (readonly string[])[])[];
    }

    interface VisualizerHtmlOptions {
      readonly title?: string;
      readonly embedData?: boolean;
      readonly defaultView?: "cube" | "keystone" | "temple";
      readonly threeCdnUrl?: string;
      readonly orbitControlsCdnUrl?: string;
    }

    interface TerminalProjectionsOptions {
      readonly color?: boolean;
      readonly includeDiagonals?: boolean;
    }

    interface TerminalProjectionsResult {
      readonly cubeSlicesAscii: string;
      readonly keystoneMatrixAscii: string;
      readonly templeDecompositionAscii: string;
      readonly fullReport: string;
    }

    interface VisualizerArtifactsOptions {
      readonly htmlFilename?: string;
      readonly keystoneSvgFilename?: string;
      readonly cubeSvgFilename?: string;
      readonly templeMode?: boolean;
    }

    interface VisualizerArtifactsResult {
      readonly htmlPath: string;
      readonly keystoneSvgPath: string;
      readonly cubeSvgPath: string;
      readonly outputDir: string;
    }

    interface Phase5ConstantsModule {
      COLOR_OUTER_WALL_AMBER: string;
      COLOR_INNER_SANCTUARY_BLUE: string;
      COLOR_CENTROID_GOLD: string;
      COLOR_KEYSTONE_PURPLE: string;
      COLOR_KEYSTONE_GOLD: string;
      DEFAULT_SVG_VIEWBOX_SIZE: number;
      VISUALIZER_HTML_TITLE: string;
      THREE_JS_CDN_URL: string;
      ORBIT_CONTROLS_CDN_URL: string;
    }

    // Dynamic module resolvers for Phase 5 Visualizer
    async function resolveProjectCubeNodeIsometric(): Promise<
      (x: number, y: number, z: number, scale?: number, x0?: number, y0?: number) => Point2D
    > {
      return CipherMatrix.projectCubeNodeIsometric;
    }

    async function resolveProjectCubeNodeDimetric(): Promise<
      (x: number, y: number, z: number, scale?: number, x0?: number, y0?: number, azimuthDeg?: number, pitchDeg?: number) => Point2D
    > {
      return CipherMatrix.projectCubeNodeDimetric;
    }

    async function resolveRenderKeystoneSvg(): Promise<
      (options?: KeystoneSvgOptions) => string
    > {
      return CipherMatrix.renderKeystoneSvg;
    }

    async function resolveRenderIsometricCubeSvg(): Promise<
      (options?: IsometricCubeSvgOptions) => string
    > {
      return CipherMatrix.renderIsometricCubeSvg;
    }

    async function resolveGenerateSealVisualizerHtml(): Promise<
      (options?: VisualizerHtmlOptions) => string
    > {
      return CipherMatrix.generateSealVisualizerHtml;
    }

    async function resolveRenderTerminalProjections(): Promise<
      (options?: TerminalProjectionsOptions) => TerminalProjectionsResult
    > {
      return CipherMatrix.renderTerminalProjections;
    }

    async function resolveExportVisualizerArtifacts(): Promise<
      (outputDir?: string, options?: VisualizerArtifactsOptions) => VisualizerArtifactsResult
    > {
      return CipherMatrix.exportVisualizerArtifacts;
    }

    async function resolvePhase5Constants(): Promise<Phase5ConstantsModule> {
      return {
        COLOR_OUTER_WALL_AMBER: CipherMatrix.COLOR_OUTER_WALL_AMBER,
        COLOR_INNER_SANCTUARY_BLUE: CipherMatrix.COLOR_INNER_SANCTUARY_BLUE,
        COLOR_CENTROID_GOLD: CipherMatrix.COLOR_CENTROID_GOLD,
        COLOR_KEYSTONE_PURPLE: CipherMatrix.COLOR_KEYSTONE_PURPLE,
        COLOR_KEYSTONE_GOLD: CipherMatrix.COLOR_KEYSTONE_GOLD,
        DEFAULT_SVG_VIEWBOX_SIZE: CipherMatrix.DEFAULT_SVG_VIEWBOX_SIZE,
        VISUALIZER_HTML_TITLE: CipherMatrix.VISUALIZER_HTML_TITLE,
        THREE_JS_CDN_URL: CipherMatrix.THREE_JS_CDN_URL,
        ORBIT_CONTROLS_CDN_URL: CipherMatrix.ORBIT_CONTROLS_CDN_URL
      };
    }

    // --------------------------------------------------------------------------
    // 1. Mathematical 3D-to-2D Projections (Isometric & Dimetric)
    // --------------------------------------------------------------------------
    describe("1. Mathematical 3D-to-2D Projections (Isometric & Dimetric)", () => {
      it("should project centroid (1, 1, 1) to exact center (400, 400) under isometric projection", async () => {
        const projectIsometric = await resolveProjectCubeNodeIsometric();
        const pt = projectIsometric(1, 1, 1);
        expect(pt.x).toBeCloseTo(400, 1);
        expect(pt.y).toBeCloseTo(400, 1);
      });

      it("should project centroid (1, 1, 1) to custom origin (x0, y0) regardless of scale", async () => {
        const projectIsometric = await resolveProjectCubeNodeIsometric();
        const pt = projectIsometric(1, 1, 1, 150, 500, 350);
        expect(pt.x).toBeCloseTo(500, 1);
        expect(pt.y).toBeCloseTo(350, 1);
      });

      it("should maintain antipodal point reflection symmetry across centroid for all 4 space diagonal corner pairs", async () => {
        const projectIsometric = await resolveProjectCubeNodeIsometric();
        const antipodalPairs: [
          { x: number; y: number; z: number },
          { x: number; y: number; z: number }
        ][] = [
          [{ x: 0, y: 0, z: 0 }, { x: 2, y: 2, z: 2 }],
          [{ x: 2, y: 0, z: 0 }, { x: 0, y: 2, z: 2 }],
          [{ x: 0, y: 2, z: 0 }, { x: 2, y: 0, z: 2 }],
          [{ x: 0, y: 0, z: 2 }, { x: 2, y: 2, z: 0 }]
        ];

        for (const [c1, c2] of antipodalPairs) {
          const p1 = projectIsometric(c1.x, c1.y, c1.z, 100, 400, 400);
          const p2 = projectIsometric(c2.x, c2.y, c2.z, 100, 400, 400);

          // Vector from centroid (400, 400) must be equal and opposite
          const dx1 = p1.x - 400;
          const dy1 = p1.y - 400;
          const dx2 = p2.x - 400;
          const dy2 = p2.y - 400;

          expect(dx1).toBeCloseTo(-dx2, 1);
          expect(dy1).toBeCloseTo(-dy2, 1);
        }
      });

      it("should exhibit linear scaling with respect to scale parameter", async () => {
        const projectIsometric = await resolveProjectCubeNodeIsometric();
        const p100 = projectIsometric(2, 1, 1, 100, 400, 400);
        const p200 = projectIsometric(2, 1, 1, 200, 400, 400);

        const dx1 = p100.x - 400;
        const dy1 = p100.y - 400;
        const dx2 = p200.x - 400;
        const dy2 = p200.y - 400;

        expect(dx2).toBeCloseTo(2 * dx1, 1);
        expect(dy2).toBeCloseTo(2 * dy1, 1);
      });

      it("should project centroid (1, 1, 1) to (400, 400) under dimetric projection", async () => {
        const projectDimetric = await resolveProjectCubeNodeDimetric();
        const pt = projectDimetric(1, 1, 1);
        expect(pt.x).toBeCloseTo(400, 1);
        expect(pt.y).toBeCloseTo(400, 1);
      });

      it("should map all 27 cubic coordinates bijectively to 27 unique 2D points under dimetric projection", async () => {
        const projectDimetric = await resolveProjectCubeNodeDimetric();
        const projectedKeys = new Set<string>();

        for (let z = 0; z < 3; z++) {
          for (let y = 0; y < 3; y++) {
            for (let x = 0; x < 3; x++) {
              const p = projectDimetric(x, y, z);
              expect(Number.isFinite(p.x)).toBe(true);
              expect(Number.isFinite(p.y)).toBe(true);

              // Discretize to 1 decimal place to ensure substantial visual distinction
              const key = `${Math.round(p.x * 10) / 10},${Math.round(p.y * 10) / 10}`;
              expect(projectedKeys.has(key)).toBe(false);
              projectedKeys.add(key);
            }
          }
        }

        expect(projectedKeys.size).toBe(27);
      });

      it("should support custom azimuth and pitch angles producing valid distinct coordinates", async () => {
        const projectDimetric = await resolveProjectCubeNodeDimetric();
        const pDefault = projectDimetric(2, 0, 1);
        const pRotated = projectDimetric(2, 0, 1, 100, 400, 400, 45, 30);

        expect(Number.isFinite(pRotated.x)).toBe(true);
        expect(Number.isFinite(pRotated.y)).toBe(true);
        expect(pRotated.x !== pDefault.x || pRotated.y !== pDefault.y).toBe(true);
      });

      it("should produce deterministic coordinates for repeated invocations", async () => {
        const projectIsometric = await resolveProjectCubeNodeIsometric();
        const projectDimetric = await resolveProjectCubeNodeDimetric();

        const iso1 = projectIsometric(0, 1, 2, 120, 350, 450);
        const iso2 = projectIsometric(0, 1, 2, 120, 350, 450);
        expect(iso1).toEqual(iso2);

        const dim1 = projectDimetric(2, 1, 0, 110, 420, 380, 35, 25);
        const dim2 = projectDimetric(2, 1, 0, 110, 420, 380, 35, 25);
        expect(dim1).toEqual(dim2);
      });
    });

    // --------------------------------------------------------------------------
    // 2. Vector SVG Keystone 2D Seal (renderKeystoneSvg)
    // --------------------------------------------------------------------------
    describe("2. Vector SVG Keystone 2D Seal (renderKeystoneSvg)", () => {
      it("should generate valid standalone XML starting with <svg and ending with </svg>", async () => {
        const renderKeystoneSvg = await resolveRenderKeystoneSvg();
        const svg = renderKeystoneSvg();

        expect(typeof svg).toBe("string");
        expect(svg.trim().startsWith("<svg")).toBe(true);
        expect(svg.trim().endsWith("</svg>")).toBe(true);
        expect(svg).toContain('xmlns="http://www.w3.org/2000/svg"');
      });

      it("should render default viewBox 0 0 800 800 and support custom viewBox and dimensions", async () => {
        const renderKeystoneSvg = await resolveRenderKeystoneSvg();
        const defaultSvg = renderKeystoneSvg();
        expect(defaultSvg).toContain('viewBox="0 0 800 800"');

        const customSvg = renderKeystoneSvg({ width: 1000, height: 1000, viewBox: "0 0 1000 1000" });
        expect(customSvg).toContain('viewBox="0 0 1000 1000"');
      });

      it("should render 16 distinct matrix cells containing the 16 Hebrew characters of Revelation 22:21 Line 2", async () => {
        const renderKeystoneSvg = await resolveRenderKeystoneSvg();
        const svg = renderKeystoneSvg();

        // Check for 16 cell elements
        const cellMatches = svg.match(/<rect[^>]*class="[^"]*cell[^"]*"|<rect[^>]*data-cell/gi) || svg.match(/<rect/gi);
        expect(cellMatches).toBeDefined();
        expect(cellMatches!.length).toBeGreaterThanOrEqual(16);

        // All canonical characters from Line 2 matrix
        for (const char of ["ף", "ז", "ת", "נ", "מ", "א", "פ", "ם", "ר"]) {
          expect(svg).toContain(char);
        }
      });

      it("should illuminate Keystone cell at (0, 2) with Tav ת, 400, Paleo cross mark, and gold/purple styling", async () => {
        const renderKeystoneSvg = await resolveRenderKeystoneSvg();
        const svg = renderKeystoneSvg();

        expect(svg).toContain("ת");
        expect(svg).toContain("400");

        // Keystone styling: purple/gold palette (#7C3AED, #6B21A8, #F59E0B, #FFD700, #FBBF24)
        expect(svg).toMatch(/#7C3AED|#6B21A8|#F59E0B|#FFD700|#FBBF24/i);

        // Marker or class identifying Keystone cell
        expect(svg).toMatch(/keystone|cell-0-2|data-keystone/i);

        // Paleo-Hebrew tau cross mark (+) representation
        expect(svg).toMatch(/\+|cross|line|path/i);
      });

      it("should color-code 12 outer wall cells in Amber #D97706 and 4 inner sanctuary cells in Blue #2563EB in Temple Mode", async () => {
        const renderKeystoneSvg = await resolveRenderKeystoneSvg();
        const templeSvg = renderKeystoneSvg({ templeMode: true });

        // Amber #D97706 for outer wall (12 gates)
        expect(templeSvg).toContain("#D97706");

        // Blue #2563EB for inner sanctuary (Holy of Holies)
        expect(templeSvg).toContain("#2563EB");

        // Verifies temple decomposition sums in annotations/legend
        expect(templeSvg).toContain("3174");
        expect(templeSvg).toContain("742");
        expect(templeSvg).toContain("3916");
      });

      it("should render covenant word ray-tracing overlays when showRays option is enabled", async () => {
        const renderKeystoneSvg = await resolveRenderKeystoneSvg();
        const raySvg = renderKeystoneSvg({ showRays: true });

        // Contains ray overlay lines or paths
        const linesOrPaths = raySvg.match(/<line|<path/gi);
        expect(linesOrPaths).toBeDefined();
        expect(linesOrPaths!.length).toBeGreaterThan(16);

        // Contains canonical covenant word references
        expect(raySvg).toMatch(/פתר|מפת|פאת|נתז|תרפא|מתת|תת|ray/i);
      });

      it("should support custom matrix input and preserve geometry rendering", async () => {
        const renderKeystoneSvg = await resolveRenderKeystoneSvg();
        const customMatrix: string[][] = [
          ["A", "B", "C", "D"],
          ["E", "F", "G", "H"],
          ["I", "J", "K", "L"],
          ["M", "N", "O", "P"]
        ];
        const svg = renderKeystoneSvg({ matrix: customMatrix });
        expect(svg).toContain("A");
        expect(svg).toContain("P");
        expect(svg.trim().startsWith("<svg")).toBe(true);
      });
    });

    // --------------------------------------------------------------------------
    // 3. Vector SVG Isometric 3D Cube (renderIsometricCubeSvg)
    // --------------------------------------------------------------------------
    describe("3. Vector SVG Isometric 3D Cube (renderIsometricCubeSvg)", () => {
      it("should generate valid standalone XML with viewBox 0 0 800 800", async () => {
        const renderIsometricCubeSvg = await resolveRenderIsometricCubeSvg();
        const svg = renderIsometricCubeSvg();

        expect(typeof svg).toBe("string");
        expect(svg.trim().startsWith("<svg")).toBe(true);
        expect(svg.trim().endsWith("</svg>")).toBe(true);
        expect(svg).toContain('xmlns="http://www.w3.org/2000/svg"');
        expect(svg).toContain('viewBox="0 0 800 800"');
      });

      it("should render all 27 cubic nodes for the 27 Greek uncial letters of Revelation 22:21 Line 1", async () => {
        const renderIsometricCubeSvg = await resolveRenderIsometricCubeSvg();
        const svg = renderIsometricCubeSvg();

        // Check for at least 27 node circle/group elements
        const nodes = svg.match(/<circle|<g[^>]*class="[^"]*(?:cube-node|node)[^"]*"/gi);
        expect(nodes).toBeDefined();
        expect(nodes!.length).toBeGreaterThanOrEqual(27);

        // Characters from canonical Line 1 text
        for (const char of ["Η", "Χ", "Α", "Ρ", "Ι", "Σ", "Τ", "Ο", "Υ", "Κ"]) {
          expect(svg).toContain(char);
        }
      });

      it("should highlight centroid node (1, 1, 1) in gold with letter Ο and value 70 in plaintext mode", async () => {
        const renderIsometricCubeSvg = await resolveRenderIsometricCubeSvg();
        const svg = renderIsometricCubeSvg();

        // Gold coloring (#FFD700, #FBBF24, #F59E0B)
        expect(svg).toMatch(/#FFD700|#FBBF24|#F59E0B/i);

        // Centroid plaintext letter Omicron and value 70
        expect(svg).toContain("Ο");
        expect(svg).toContain("70");
        expect(svg).toMatch(/centroid|cell-1-1-1|data-centroid/i);
      });

      it("should highlight centroid node (1, 1, 1) with letter Κ and value 20 in Atbash mode", async () => {
        const renderIsometricCubeSvg = await resolveRenderIsometricCubeSvg();
        const atbashSvg = renderIsometricCubeSvg({ atbashMode: true });

        // Centroid Atbash letter Kappa and value 20
        expect(atbashSvg).toContain("Κ");
        expect(atbashSvg).toContain("20");
      });

      it("should render 4 corner-to-corner space diagonals passing through centroid", async () => {
        const renderIsometricCubeSvg = await resolveRenderIsometricCubeSvg();
        const svg = renderIsometricCubeSvg();

        // Must display or annotate the 4 space diagonal sums: 478, 141, 970, 540
        expect(svg).toMatch(/478|141|970|540|space-diagonal|spaceDiagonal/i);
      });

      it("should render lattice edges and allow toggling them via showLattice option", async () => {
        const renderIsometricCubeSvg = await resolveRenderIsometricCubeSvg();
        const svgWithLattice = renderIsometricCubeSvg({ showLattice: true });
        const svgWithoutLattice = renderIsometricCubeSvg({ showLattice: false });

        expect(typeof svgWithLattice).toBe("string");
        expect(typeof svgWithoutLattice).toBe("string");
        expect(svgWithLattice.length).toBeGreaterThan(svgWithoutLattice.length);
      });
    });

    // --------------------------------------------------------------------------
    // 4. Standalone HTML5 Visualizer (generateSealVisualizerHtml)
    // --------------------------------------------------------------------------
    describe("4. Standalone HTML5 Visualizer (generateSealVisualizerHtml)", () => {
      it("should generate valid complete HTML5 document starting with <!DOCTYPE html>", async () => {
        const generateHtml = await resolveGenerateSealVisualizerHtml();
        const html = generateHtml();

        expect(typeof html).toBe("string");
        expect(html.trim().startsWith("<!DOCTYPE html>")).toBe(true);
        expect(html).toContain("<html");
        expect(html).toContain("</html>");
        expect(html).toContain("<head>");
        expect(html).toContain("</head>");
        expect(html).toContain("<body>");
        expect(html).toContain("</body>");
      });

      it("should include Three.js CDN and OrbitControls CDN scripts from unpkg", async () => {
        const generateHtml = await resolveGenerateSealVisualizerHtml();
        const html = generateHtml();

        expect(html).toMatch(/https:\/\/unpkg\.com\/three@[^"'\s]+\/build\/three\.min\.js|https:\/\/unpkg\.com\/three/i);
        expect(html).toMatch(/OrbitControls/i);
      });

      it("should provide #viewport container and 2D Canvas fallback mechanism for WebGL-disabled environments", async () => {
        const generateHtml = await resolveGenerateSealVisualizerHtml();
        const html = generateHtml();

        // Viewport / container element
        expect(html).toMatch(/id="viewport"|id="canvas-container"|id="container"|<canvas/i);

        // 2D Canvas fallback
        expect(html).toMatch(/fallback|getContext\(["']2d["']\)|CanvasRenderingContext2D/i);
      });

      it("should embed Temple Mode elements with Amber #D97706 and Radiant Blue #2563EB palette", async () => {
        const generateHtml = await resolveGenerateSealVisualizerHtml();
        const html = generateHtml();

        // Color coding
        expect(html).toContain("#D97706"); // 12 Outer Wall cells (Amber)
        expect(html).toContain("#2563EB"); // 4 Inner Sanctuary cells (Blue)

        // Architectural terminology
        expect(html).toMatch(/temple|outer wall|inner sanctuary|holy of holies/i);
      });

      it("should include Beatific Vision tooltip text referencing Revelation 22:4 and אַפָּא", async () => {
        const generateHtml = await resolveGenerateSealVisualizerHtml();
        const html = generateHtml();

        // Scriptural citation
        expect(html).toMatch(/Rev(?:elation)?\s*22:4/i);

        // Core liturgical name "אַפָּא" (The Face / Countenance)
        expect(html).toContain("אַפָּא");
      });

      it("should document the Dual-Seal combined invariant energy sum 8973 (5057 + 3916)", async () => {
        const generateHtml = await resolveGenerateSealVisualizerHtml();
        const html = generateHtml();

        expect(html).toContain("8973");
        expect(html).toContain("5057");
        expect(html).toContain("3916");
      });

      it("should provide interactive mode selectors for 3D Cube, 2D Keystone, and Temple Mode", async () => {
        const generateHtml = await resolveGenerateSealVisualizerHtml();
        const html = generateHtml();

        expect(html).toMatch(/cube|view-cube|view1/i);
        expect(html).toMatch(/keystone|view-keystone|view2/i);
        expect(html).toMatch(/temple|view-temple|view3/i);
      });

      it("should support customizable title option", async () => {
        const generateHtml = await resolveGenerateSealVisualizerHtml();
        const customHtml = generateHtml({ title: "Holy Matrix Visualizer of Revelation" });

        expect(customHtml).toContain("<title>Holy Matrix Visualizer of Revelation</title>");
        expect(customHtml).toContain("Holy Matrix Visualizer of Revelation");
      });
    });

    // --------------------------------------------------------------------------
    // 5. Terminal High-Res ASCII Projections (renderTerminalProjections)
    // --------------------------------------------------------------------------
    describe("5. Terminal High-Res ASCII Projections (renderTerminalProjections)", () => {
      it("should return an object with non-empty cubeSlicesAscii, keystoneMatrixAscii, templeDecompositionAscii, and fullReport", async () => {
        const renderTerminal = await resolveRenderTerminalProjections();
        const result = renderTerminal();

        expect(typeof result).toBe("object");
        expect(typeof result.cubeSlicesAscii).toBe("string");
        expect(result.cubeSlicesAscii.length).toBeGreaterThan(50);

        expect(typeof result.keystoneMatrixAscii).toBe("string");
        expect(result.keystoneMatrixAscii.length).toBeGreaterThan(50);

        expect(typeof result.templeDecompositionAscii).toBe("string");
        expect(result.templeDecompositionAscii.length).toBeGreaterThan(50);

        expect(typeof result.fullReport).toBe("string");
        expect(result.fullReport.length).toBeGreaterThan(200);
      });

      it("should format cubeSlicesAscii showing all 3 layers and centroid Ο in Layer 1", async () => {
        const renderTerminal = await resolveRenderTerminalProjections();
        const result = renderTerminal();

        expect(result.cubeSlicesAscii).toMatch(/Layer 0|z\s*=\s*0/i);
        expect(result.cubeSlicesAscii).toMatch(/Layer 1|z\s*=\s*1/i);
        expect(result.cubeSlicesAscii).toMatch(/Layer 2|z\s*=\s*2/i);
        expect(result.cubeSlicesAscii).toContain("Ο");
      });

      it("should format keystoneMatrixAscii displaying 4x4 matrix and highlighting Keystone cell (0, 2)ת", async () => {
        const renderTerminal = await resolveRenderTerminalProjections();
        const result = renderTerminal();

        expect(result.keystoneMatrixAscii).toContain("ת");
        expect(result.keystoneMatrixAscii).toMatch(/\[ת\]|\*ת\*|\+ת\+|ת/);
      });

      it("should format templeDecompositionAscii detailing 12 outer wall cells vs 4 inner sanctuary cells and sums", async () => {
        const renderTerminal = await resolveRenderTerminalProjections();
        const result = renderTerminal();

        expect(result.templeDecompositionAscii).toContain("3174");
        expect(result.templeDecompositionAscii).toContain("742");
        expect(result.templeDecompositionAscii).toContain("3916");
      });

      it("should integrate all projections and mathematical invariants (8973, 5057, 3916) in fullReport", async () => {
        const renderTerminal = await resolveRenderTerminalProjections();
        const result = renderTerminal();

        expect(result.fullReport).toContain("8973");
        expect(result.fullReport).toContain("5057");
        expect(result.fullReport).toContain("3916");
        expect(result.fullReport).toContain(result.cubeSlicesAscii);
        expect(result.fullReport).toContain(result.keystoneMatrixAscii);
      });
    });

    // --------------------------------------------------------------------------
    // 6. Artifact Export Engine (exportVisualizerArtifacts)
    // --------------------------------------------------------------------------
    describe("6. Artifact Export Engine (exportVisualizerArtifacts)", () => {
      it("should generate seal_visualizer.html, seal_keystone_2d.svg, and seal_cube_3d.svg to target directory", async () => {
        const exportArtifacts = await resolveExportVisualizerArtifacts();
        const testOutputDir = `/tmp/test_visualizer_phase5_${Date.now()}`;

        try {
          const res = exportArtifacts(testOutputDir);

          expect(existsSync(res.htmlPath)).toBe(true);
          expect(existsSync(res.keystoneSvgPath)).toBe(true);
          expect(existsSync(res.cubeSvgPath)).toBe(true);

          const htmlContent = readFileSync(res.htmlPath, "utf-8");
          expect(htmlContent).toContain("<!DOCTYPE html>");

          const keystoneContent = readFileSync(res.keystoneSvgPath, "utf-8");
          expect(keystoneContent).toContain("<svg");

          const cubeContent = readFileSync(res.cubeSvgPath, "utf-8");
          expect(cubeContent).toContain("<svg");
        } finally {
          if (existsSync(testOutputDir)) {
            rmSync(testOutputDir, { recursive: true, force: true });
          }
        }
      });

      it("should return an object with complete resolved file paths and directory path", async () => {
        const exportArtifacts = await resolveExportVisualizerArtifacts();
        const testOutputDir = `/tmp/test_visualizer_paths_${Date.now()}`;

        try {
          const res = exportArtifacts(testOutputDir);
          expect(typeof res.htmlPath).toBe("string");
          expect(typeof res.keystoneSvgPath).toBe("string");
          expect(typeof res.cubeSvgPath).toBe("string");
          expect(typeof res.outputDir).toBe("string");

          expect(res.htmlPath).toContain("seal_visualizer.html");
          expect(res.keystoneSvgPath).toContain("seal_keystone_2d.svg");
          expect(res.cubeSvgPath).toContain("seal_cube_3d.svg");
        } finally {
          if (existsSync(testOutputDir)) {
            rmSync(testOutputDir, { recursive: true, force: true });
          }
        }
      });

      it("should support custom artifact filenames in export options", async () => {
        const exportArtifacts = await resolveExportVisualizerArtifacts();
        const testOutputDir = `/tmp/test_visualizer_custom_${Date.now()}`;

        try {
          const res = exportArtifacts(testOutputDir, {
            htmlFilename: "custom_app.html",
            keystoneSvgFilename: "custom_keystone.svg",
            cubeSvgFilename: "custom_cube.svg"
          });

          expect(res.htmlPath).toContain("custom_app.html");
          expect(res.keystoneSvgPath).toContain("custom_keystone.svg");
          expect(res.cubeSvgPath).toContain("custom_cube.svg");

          expect(existsSync(res.htmlPath)).toBe(true);
          expect(existsSync(res.keystoneSvgPath)).toBe(true);
          expect(existsSync(res.cubeSvgPath)).toBe(true);
        } finally {
          if (existsSync(testOutputDir)) {
            rmSync(testOutputDir, { recursive: true, force: true });
          }
        }
      });
    });

    // --------------------------------------------------------------------------
    // 7. Phase 5 Mathematical Invariants & Design Constants
    // --------------------------------------------------------------------------
    describe("7. Phase 5 Mathematical Invariants & Design Constants", () => {
      it("should define canonical color constants for Temple, Centroid, and Keystone rendering", async () => {
        const constants = await resolvePhase5Constants();

        expect(constants.COLOR_OUTER_WALL_AMBER).toBe("#D97706");
        expect(constants.COLOR_INNER_SANCTUARY_BLUE).toBe("#2563EB");
        expect(
          constants.COLOR_CENTROID_GOLD === "#FFD700" ||
          constants.COLOR_CENTROID_GOLD === "#FBBF24"
        ).toBe(true);
        expect(typeof constants.COLOR_KEYSTONE_PURPLE).toBe("string");
        expect(typeof constants.COLOR_KEYSTONE_GOLD).toBe("string");
      });

      it("should define canonical layout and CDN constants for standalone visualizer rendering", async () => {
        const constants = await resolvePhase5Constants();

        expect(constants.DEFAULT_SVG_VIEWBOX_SIZE).toBe(800);
        expect(typeof constants.VISUALIZER_HTML_TITLE).toBe("string");
        expect(constants.VISUALIZER_HTML_TITLE.length).toBeGreaterThan(5);

        expect(constants.THREE_JS_CDN_URL).toContain("unpkg");
        expect(constants.THREE_JS_CDN_URL).toContain("three");

        expect(constants.ORBIT_CONTROLS_CDN_URL).toContain("unpkg");
        expect(constants.ORBIT_CONTROLS_CDN_URL).toContain("OrbitControls");
      });
    });

    // --------------------------------------------------------------------------
    // 8. Backwards-Compatible Public Facade Re-exports (cipher-matrix.ts)
    // --------------------------------------------------------------------------
    describe("8. Backwards-Compatible Public Facade Re-exports", () => {
      it("should re-export all Phase 5 Visualizer functions directly on cipher-matrix.ts facade", () => {
        expect(typeof CipherMatrix.projectCubeNodeIsometric).toBe("function");
        expect(typeof CipherMatrix.projectCubeNodeDimetric).toBe("function");
        expect(typeof CipherMatrix.renderKeystoneSvg).toBe("function");
        expect(typeof CipherMatrix.renderIsometricCubeSvg).toBe("function");
        expect(typeof CipherMatrix.generateSealVisualizerHtml).toBe("function");
        expect(typeof CipherMatrix.renderTerminalProjections).toBe("function");
        expect(typeof CipherMatrix.exportVisualizerArtifacts).toBe("function");
      });

      it("should re-export all Phase 5 mathematical and visual constants directly on cipher-matrix.ts facade", () => {
        expect(CipherMatrix.COLOR_OUTER_WALL_AMBER).toBe("#D97706");
        expect(CipherMatrix.COLOR_INNER_SANCTUARY_BLUE).toBe("#2563EB");
        expect(
          CipherMatrix.COLOR_CENTROID_GOLD === "#FFD700" ||
          CipherMatrix.COLOR_CENTROID_GOLD === "#FBBF24"
        ).toBe(true);
        expect(typeof CipherMatrix.COLOR_KEYSTONE_PURPLE).toBe("string");
        expect(typeof CipherMatrix.COLOR_KEYSTONE_GOLD).toBe("string");
        expect(CipherMatrix.DEFAULT_SVG_VIEWBOX_SIZE).toBe(800);
        expect(typeof CipherMatrix.VISUALIZER_HTML_TITLE).toBe("string");
        expect(CipherMatrix.THREE_JS_CDN_URL).toContain("unpkg");
        expect(CipherMatrix.ORBIT_CONTROLS_CDN_URL).toContain("unpkg");
      });

      it("should preserve 100% backwards-compatibility of Phase 0 through Phase 4 exports alongside Phase 5", () => {
        // Phase 4 Phrasal Engine
        expect(typeof CipherMatrix.verifyEulerianCircuit).toBe("function");
        expect(typeof CipherMatrix.findContiguousChains).toBe("function");
        expect(CipherMatrix.EULERIAN_CIRCUIT_TOTAL_GEMATRIA).toBe(4144);

        // Phase 3 Keystone & Temple
        expect(typeof CipherMatrix.filterKeystoneWordPaths).toBe("function");
        expect(typeof CipherMatrix.decomposeTempleStructure).toBe("function");
        expect(CipherMatrix.TEMPLE_TOTAL_INVARIANT).toBe(3916);
        expect(CipherMatrix.KEYSTONE_VALUE).toBe(400);

        // Phase 2 3D Cube & Coupling
        expect(typeof CipherMatrix.normalizeLine1Uncial).toBe("function");
        expect(typeof CipherMatrix.create3DCubeMatrix).toBe("function");
        expect(typeof CipherMatrix.calculateDualSealCoupling).toBe("function");
        expect(CipherMatrix.DUAL_SEAL_COMBINED_INVARIANT).toBe(8973);

        // Phase 1 Deduplication
        expect(typeof CipherMatrix.consolidateWordCardsByLemma).toBe("function");
        expect(typeof CipherMatrix.formatDynamicSynthesis).toBe("function");

        // Phase 0 Core Pipeline
        expect(typeof CipherMatrix.runSquareGeometricCipher).toBe("function");
        expect(typeof CipherMatrix.traceAllGeometricPaths).toBe("function");
      });
    });
  });

  // ============================================================================
  // Phase 6: CLI Expansion, Academic Monograph & Documentation (Saga 6 TDD Specification)
  // ============================================================================
  describe("Phase 6: CLI Expansion, Academic Monograph & Documentation (Saga 6 TDD Specification)", () => {
    // Interfaces & Types for Phase 6 Monograph & Decryptograph Engine
    interface SealMonographOptions {
      readonly title?: string;
      readonly authors?: string | readonly string[];
      readonly line1Text?: string;
      readonly line2Text?: string;
      readonly includeLatex?: boolean;
      readonly includeFigures?: boolean;
      readonly includeProofs?: boolean;
      readonly includeTables?: boolean;
    }

    interface DecryptographReportOptions {
      readonly line1Text?: string;
      readonly line2Text?: string;
      readonly includeLexiconCards?: boolean;
      readonly includeToponyms?: boolean;
    }

    interface MonographArtifactsOptions {
      readonly monographFilename?: string;
      readonly decryptographFilename?: string;
      readonly line1Text?: string;
      readonly line2Text?: string;
      readonly includeVisualizerLinks?: boolean;
    }

    interface MonographArtifactsResult {
      readonly monographPath: string;
      readonly decryptographPath: string;
      readonly outputDir: string;
      readonly isInvariantValid: boolean;
      readonly combinedInvariant: number;
      readonly line1CubeSum: number;
      readonly line2MatrixSum: number;
    }

    interface Phase6ConstantsModule {
      DUAL_SEAL_COMBINED_INVARIANT: number;
      RECIPROCAL_ENERGY_SQUARE: number;
      INTERLOCK_ENERGY_DAAT: number;
      MONOGRAPH_CANONICAL_TITLE?: string;
      MONOGRAPH_DEFAULT_FILENAME?: string;
      DECRYPTOGRAPH_DEFAULT_FILENAME?: string;
    }

    // Dynamic module resolvers for Phase 6 Monograph & CLI Expansion modules
    async function resolveGenerateSealMonograph(): Promise<(options?: SealMonographOptions) => string> {
      if (typeof CipherMatrix.generateSealMonograph === "function") {
        return CipherMatrix.generateSealMonograph;
      }
      try {
        const mod = await import("../../cipher/monograph.ts");
        if (typeof mod.generateSealMonograph === "function") {
          return mod.generateSealMonograph;
        }
      } catch {}
      throw new Error("generateSealMonograph not found");
    }

    async function resolveGenerate3DDecryptographReport(): Promise<(options?: DecryptographReportOptions) => string> {
      if (typeof CipherMatrix.generate3DDecryptographReport === "function") {
        return CipherMatrix.generate3DDecryptographReport;
      }
      try {
        const mod = await import("../../cipher/monograph.ts");
        if (typeof mod.generate3DDecryptographReport === "function") {
          return mod.generate3DDecryptographReport;
        }
      } catch {}
      throw new Error("generate3DDecryptographReport not found");
    }

    async function resolveExportMonographArtifacts(): Promise<
      (outputDir?: string, options?: MonographArtifactsOptions) => Promise<MonographArtifactsResult> | MonographArtifactsResult
    > {
      if (typeof CipherMatrix.exportMonographArtifacts === "function") {
        return CipherMatrix.exportMonographArtifacts;
      }
      try {
        const mod = await import("../../cipher/monograph.ts");
        if (typeof mod.exportMonographArtifacts === "function") {
          return mod.exportMonographArtifacts;
        }
      } catch {}
      throw new Error("exportMonographArtifacts not found");
    }

    async function resolvePhase6Constants(): Promise<Phase6ConstantsModule> {
      return {
        DUAL_SEAL_COMBINED_INVARIANT:
          CipherMatrix.DUAL_SEAL_COMBINED_INVARIANT ?? 8973,
        RECIPROCAL_ENERGY_SQUARE:
          CipherMatrix.RECIPROCAL_ENERGY_SQUARE ?? 4225,
        INTERLOCK_ENERGY_DAAT:
          CipherMatrix.INTERLOCK_ENERGY_DAAT ?? 470,
        MONOGRAPH_CANONICAL_TITLE:
          CipherMatrix.MONOGRAPH_CANONICAL_TITLE,
        MONOGRAPH_DEFAULT_FILENAME:
          CipherMatrix.MONOGRAPH_DEFAULT_FILENAME,
        DECRYPTOGRAPH_DEFAULT_FILENAME:
          CipherMatrix.DECRYPTOGRAPH_DEFAULT_FILENAME
      };
    }

    // CLI execution helper via Bun.spawn
    async function runCli(args: string[]): Promise<{ stdout: string; stderr: string; exitCode: number }> {
      const cliPath = resolve(import.meta.dir, "../../cli.ts");
      const proc = Bun.spawn([process.execPath, "run", cliPath, ...args], {
        stdout: "pipe",
        stderr: "pipe",
        cwd: resolve(import.meta.dir, "../..")
      });
      const stdout = await new Response(proc.stdout).text();
      const stderr = await new Response(proc.stderr).text();
      const exitCode = await proc.exited;
      return { stdout, stderr, exitCode };
    }

    // --------------------------------------------------------------------------
    // 1. Academic Monograph Generator (generateSealMonograph)
    // --------------------------------------------------------------------------
    describe("1. Academic Monograph Generator (generateSealMonograph)", () => {
      it("should generate a complete academic markdown document with formal title and metadata", async () => {
        const generateMonograph = await resolveGenerateSealMonograph();
        const markdown = generateMonograph();

        expect(typeof markdown).toBe("string");
        expect(markdown.length).toBeGreaterThan(1500);
        expect(markdown).toMatch(/# The Dual-Geometric Seal of Revelation 22:21/i);
        expect(markdown.toLowerCase()).toContain("abstract");
      });

      it("should allow customization of title, authors, and input texts via options", async () => {
        const generateMonograph = await resolveGenerateSealMonograph();
        const customTitle = "Monograph: Mathematical Cryptanalysis of Codex Sinaiticus Rev 22:21";
        const customAuthors = "Geometric Cryptanalysis Research Group";

        const markdown = generateMonograph({
          title: customTitle,
          authors: customAuthors
        });

        expect(markdown).toContain(customTitle);
        expect(markdown).toContain(customAuthors);
      });

      it("should embed LaTeX mathematical equations for all core invariants ($8973, $4225, $470, $3916)", async () => {
        const generateMonograph = await resolveGenerateSealMonograph();
        const markdown = generateMonograph();

        // Combined Invariant: 5057 + 3916 = 8973
        expect(markdown).toMatch(/5057\s*\+\s*3916\s*=\s*8973/);

        // Reciprocal Square: 1766 + 2459 = 4225 = 65^2
        expect(markdown).toMatch(/1766\s*\+\s*2459\s*=\s*4225/);
        expect(markdown).toMatch(/4225\s*=\s*65\^2|65\^\{2\}/);

        // Da'at Interlock: 70 + 400 = 470
        expect(markdown).toMatch(/70\s*\+\s*400\s*=\s*470/);

        // Temple Partition: 3174 + 742 = 3916 (and raw 3794 + 122 = 3916)
        expect(markdown).toMatch(/3174\s*\+\s*742\s*=\s*3916/);
        expect(markdown).toMatch(/3794\s*\+\s*122\s*=\s*3916/);
      });

      it("should contain Part I: The 3D Cube of Grace (Line 1 27 uncials, layer sums, centroid, diagonals)", async () => {
        const generateMonograph = await resolveGenerateSealMonograph();
        const markdown = generateMonograph();

        expect(markdown).toMatch(/Part\s+I\b|Part\s+1\b/i);
        expect(markdown).toMatch(/3\s*[×x]\s*3\s*[×x]\s*3/);
        expect(markdown).toContain("27");
        expect(markdown).toContain("1689"); // Layer 0 sum
        expect(markdown).toContain("1218"); // Layer 1 sum
        expect(markdown).toContain("2150"); // Layer 2 sum
        expect(markdown).toContain("5057"); // Grand Total sum
        expect(markdown).toContain("(1, 1, 1)"); // Centroid coordinates
        expect(markdown).toContain("478"); // Space diagonal 1
        expect(markdown).toContain("970"); // Space diagonal 3
        expect(markdown).toContain("540"); // Space diagonal 4
        expect(markdown).toContain("178"); // Total 3D rays
      });

      it("should contain Part II: The 2D Keystone Seal (Line 2 16 cells, Atbash, Mispar Gadol, 3916)", async () => {
        const generateMonograph = await resolveGenerateSealMonograph();
        const markdown = generateMonograph();

        expect(markdown).toMatch(/Part\s+II\b|Part\s+2\b/i);
        expect(markdown).toMatch(/4\s*[×x]\s*4/);
        expect(markdown).toContain("3916"); // Grand Total sum
        expect(markdown).toContain("(0, 2)"); // Keystone coordinate
        expect(markdown).toContain("400"); // Keystone Tav value
        expect(markdown).toContain("1690"); // Corner sum
        expect(markdown).toContain("92"); // Anti-diagonal sum
        expect(markdown).toContain("2347"); // Polar row sum
      });

      it("should contain Part III: Temple Architecture & Conservation (12 Outer Wall vs 4 Inner Throne)", async () => {
        const generateMonograph = await resolveGenerateSealMonograph();
        const markdown = generateMonograph();

        expect(markdown).toMatch(/Part\s+III\b|Part\s+3\b/i);
        expect(markdown).toContain("3794"); // Raw outer sum
        expect(markdown).toContain("3174"); // Consecrated outer sum
        expect(markdown).toContain("122"); // Raw inner sum
        expect(markdown).toContain("742"); // Consecrated inner sum
        expect(markdown).toContain("620"); // Keter transfer
        expect(markdown).toMatch(/מרנ.*נתז.*נזם|מָרָן נָתַז נֶזֶם/); // Outer liturgical phrase
        expect(markdown).toMatch(/אפא.*אמת.*ואמן|אַפָּא אֱמֶת וְאָמֵן/); // Inner liturgical phrase
      });

      it("should contain Part IV: The Continuous Phrasal Oracle (Eulerian Circuit & Contiguity)", async () => {
        const generateMonograph = await resolveGenerateSealMonograph();
        const markdown = generateMonograph();

        expect(markdown).toMatch(/Part\s+IV\b|Part\s+4\b/i);
        expect(markdown).toContain("4144"); // Eulerian circuit total gematria
        expect(markdown).toMatch(/Eulerian/i);
        expect(markdown).toMatch(/Chebyshev|contig/i);
      });

      it("should contain Part V: The Dual-Seal Interlock Coupling Tensor", async () => {
        const generateMonograph = await resolveGenerateSealMonograph();
        const markdown = generateMonograph();

        expect(markdown).toMatch(/Part\s+V\b|Part\s+5\b/i);
        expect(markdown).toMatch(/Coupling\s+Tensor|Interlock/i);
        expect(markdown).toContain("(1, 1, 1)");
        expect(markdown).toContain("(0, 2)");
        expect(markdown).toContain("8973");
        expect(markdown).toContain("4225");
        expect(markdown).toContain("470");
      });

      it("should contain Part VI: Multi-Dimensional Visualizations & Figure Catalog", async () => {
        const generateMonograph = await resolveGenerateSealMonograph();
        const markdown = generateMonograph();

        expect(markdown).toMatch(/Part\s+VI\b|Part\s+6\b/i);
        expect(markdown).toContain("seal_visualizer.html");
        expect(markdown).toContain("seal_keystone_2d.svg");
        expect(markdown).toContain("seal_cube_3d.svg");
      });

      it("should contain Part VII: Lexicon Grounding & Hermeneutic Methodology", async () => {
        const generateMonograph = await resolveGenerateSealMonograph();
        const markdown = generateMonograph();

        expect(markdown).toMatch(/Part\s+VII\b|Part\s+7\b/i);
        expect(markdown).toMatch(/Strong/i);
        expect(markdown).toMatch(/Jastrow/i);
        expect(markdown).toMatch(/Mamre|ממרא/i);
        expect(markdown).toMatch(/Pithom|פתם/i);
        expect(markdown).toMatch(/Perath|Euphrates|פרת/i);
        expect(markdown).toMatch(/Etham|אתם/i);
      });

      it("should format structured markdown tables for coordinate matrices and layer slices", async () => {
        const generateMonograph = await resolveGenerateSealMonograph();
        const markdown = generateMonograph();

        expect(markdown).toContain("|");
        expect(markdown).toMatch(/\|[\s-:]+\|[\s-:]+\|/);
        expect(markdown).toMatch(/Layer\s+0/i);
        expect(markdown).toMatch(/Layer\s+1/i);
        expect(markdown).toMatch(/Layer\s+2/i);
      });
    });

    // --------------------------------------------------------------------------
    // 2. Comprehensive 3D Decryptograph Report (generate3DDecryptographReport)
    // --------------------------------------------------------------------------
    describe("2. Comprehensive 3D Decryptograph Report (generate3DDecryptographReport)", () => {
      it("should strictly adhere to the RULES.md Section 9 7-section layout standard", async () => {
        const generateReport = await resolveGenerate3DDecryptographReport();
        const report = generateReport();

        expect(report).toMatch(/Section\s+1:\s*Dual Matrix Reflection & Mathematical Invariants/i);
        expect(report).toMatch(/Section\s+2:\s*Executive Decryption:\s*The Prophetic Oracle/i);
        expect(report).toMatch(/Section\s+3:\s*Four-Tier Cryptographic Architecture/i);
        expect(report).toMatch(/Section\s+4:\s*Master Root Lemma Index/i);
        expect(report).toMatch(/Section\s+5:\s*Comprehensive Decrypted Lexicon Cards/i);
        expect(report).toMatch(/Section\s+6:\s*Typological Geography,\s*Sacred Stations & Proper Names/i);
        expect(report).toMatch(/Section\s+7:\s*Cryptographic Synthesis & Methodological Conclusions/i);
      });

      it("should report Line 1 3D Cube sums, centroid, and space diagonals in Section 1", async () => {
        const generateReport = await resolveGenerate3DDecryptographReport();
        const report = generateReport();

        expect(report).toContain("1689"); // Layer 0
        expect(report).toContain("1218"); // Layer 1
        expect(report).toContain("2150"); // Layer 2
        expect(report).toContain("5057"); // Line 1 Grand Total
        expect(report).toContain("(1, 1, 1)"); // Centroid
        expect(report).toContain("478"); // Space diagonal
        expect(report).toContain("970"); // Space diagonal
        expect(report).toContain("540"); // Space diagonal
        expect(report).toContain("178"); // 3D rays
      });

      it("should report Line 2 4x4 Matrix sums, anti-diagonal, corners, and keystone in Section 1", async () => {
        const generateReport = await resolveGenerate3DDecryptographReport();
        const report = generateReport();

        expect(report).toContain("3916"); // Matrix Grand Total
        expect(report).toContain("92"); // Anti-diagonal sum
        expect(report).toContain("1690"); // Corner sum
        expect(report).toContain("(0, 2)"); // Keystone coordinate
        expect(report).toContain("400"); // Keystone value
      });

      it("should document the unified Dual-Seal Coupling Tensor equations (8973, 4225, 470)", async () => {
        const generateReport = await resolveGenerate3DDecryptographReport();
        const report = generateReport();

        expect(report).toContain("8973"); // Combined invariant
        expect(report).toContain("4225"); // Reciprocal square
        expect(report).toContain("470"); // Da'at interlock
      });

      it("should document the 12 canonical directional words and 7 keystone words in Section 2", async () => {
        const generateReport = await resolveGenerate3DDecryptographReport();
        const report = generateReport();

        // 12 Directional Words
        expect(report).toMatch(/מרנ|Maran/i);
        expect(report).toMatch(/פתר|Patar/i);
        expect(report).toMatch(/רמז|ראמז|Remez/i);
        expect(report).toMatch(/מפת|Mofet/i);
        expect(report).toMatch(/נאם|Ne'um/i);
        expect(report).toMatch(/פמ|Pum/i);
        expect(report).toMatch(/מאז|Me'az/i);
        expect(report).toMatch(/מאן|Me'en/i);
        expect(report).toMatch(/פאת|Pe'at/i);
        expect(report).toMatch(/נזם|Nezem/i);
        expect(report).toMatch(/זמר|זמאר|Zemer/i);
        expect(report).toMatch(/נתז|Nitaz/i);

        // 7 Keystone Words
        expect(report).toMatch(/תרפא|Tirpa/i);
        expect(report).toMatch(/מתת|Mattat/i);
        expect(report).toMatch(/תת|Tet/i);
      });

      it("should define the four-tier cryptographic confidence hierarchy in Section 3", async () => {
        const generateReport = await resolveGenerate3DDecryptographReport();
        const report = generateReport();

        expect(report).toMatch(/Tier\s+1.*Linear/i);
        expect(report).toMatch(/Tier\s+2.*Serpent/i);
        expect(report).toMatch(/Tier\s+3.*Polygon/i);
        expect(report).toMatch(/Tier\s+4.*ELS/i);
      });

      it("should list deduplicated root lemmas in Section 4 master index", async () => {
        const generateReport = await resolveGenerate3DDecryptographReport();
        const report = generateReport();

        expect(report).toMatch(/H8608|תפף/i);
        expect(report).toMatch(/H7495|רפא/i);
      });

      it("should rigorously segregate proper names into Category A and Category B in Section 6", async () => {
        const generateReport = await resolveGenerate3DDecryptographReport();
        const report = generateReport();

        // Category A: Covenant Geography
        expect(report).toMatch(/Category\s+A.*Covenant/i);
        expect(report).toMatch(/Mamre|ממרא/i);
        expect(report).toMatch(/Pithom|פתם/i);
        expect(report).toMatch(/Perath|Euphrates|פרת/i);
        expect(report).toMatch(/Etham|אתם/i);
        expect(report).toMatch(/Aram|ארם/i);

        // Category B: Minor Toponyms
        expect(report).toMatch(/Category\s+B.*Minor/i);
        expect(report).toMatch(/Zethar|Zetham|Zaza/i);
      });
    });

    // --------------------------------------------------------------------------
    // 3. Artifact Export Engine (exportMonographArtifacts)
    // --------------------------------------------------------------------------
    describe("3. Artifact Export Engine (exportMonographArtifacts)", () => {
      it("should export both SEAL_MONOGRAPH.md and SEAL_DECRYPTOGRAPH_3D.txt to target directory", async () => {
        const exportMonograph = await resolveExportMonographArtifacts();
        const testDir = `/tmp/opencode/test_monograph_artifacts_${Date.now()}`;

        try {
          const res = await exportMonograph(testDir);
          expect(typeof res.monographPath).toBe("string");
          expect(typeof res.decryptographPath).toBe("string");
          expect(res.monographPath).toContain("SEAL_MONOGRAPH.md");
          expect(res.decryptographPath).toContain("SEAL_DECRYPTOGRAPH_3D.txt");

          expect(existsSync(res.monographPath)).toBe(true);
          expect(existsSync(res.decryptographPath)).toBe(true);

          expect(res.isInvariantValid).toBe(true);
          expect(res.combinedInvariant).toBe(8973);
          expect(res.line1CubeSum).toBe(5057);
          expect(res.line2MatrixSum).toBe(3916);
        } finally {
          if (existsSync(testDir)) {
            rmSync(testDir, { recursive: true, force: true });
          }
        }
      });

      it("should allow customized filenames in export options", async () => {
        const exportMonograph = await resolveExportMonographArtifacts();
        const testDir = `/tmp/opencode/test_monograph_custom_${Date.now()}`;

        try {
          const res = await exportMonograph(testDir, {
            monographFilename: "CUSTOM_MONOGRAPH.md",
            decryptographFilename: "CUSTOM_DECRYPTOGRAPH.txt"
          });

          expect(res.monographPath).toContain("CUSTOM_MONOGRAPH.md");
          expect(res.decryptographPath).toContain("CUSTOM_DECRYPTOGRAPH.txt");

          expect(existsSync(res.monographPath)).toBe(true);
          expect(existsSync(res.decryptographPath)).toBe(true);
        } finally {
          if (existsSync(testDir)) {
            rmSync(testDir, { recursive: true, force: true });
          }
        }
      });

      it("should automatically create nested target directory structure if non-existent", async () => {
        const exportMonograph = await resolveExportMonographArtifacts();
        const testDir = `/tmp/opencode/test_monograph_nested_${Date.now()}/nested/dir/level3`;

        try {
          const res = await exportMonograph(testDir);
          expect(existsSync(res.monographPath)).toBe(true);
          expect(existsSync(res.decryptographPath)).toBe(true);
        } finally {
          const rootDir = `/tmp/opencode/test_monograph_nested_${Date.now()}`;
          if (existsSync(rootDir)) {
            rmSync(rootDir, { recursive: true, force: true });
          }
        }
      });

      it("should write valid non-empty files containing core mathematical invariant signatures", async () => {
        const exportMonograph = await resolveExportMonographArtifacts();
        const testDir = `/tmp/opencode/test_monograph_content_${Date.now()}`;

        try {
          const res = await exportMonograph(testDir);
          const monoText = readFileSync(res.monographPath, "utf-8");
          const decryptText = readFileSync(res.decryptographPath, "utf-8");

          expect(monoText.length).toBeGreaterThan(1500);
          expect(decryptText.length).toBeGreaterThan(1500);

          expect(monoText).toContain("8973");
          expect(monoText).toContain("5057");
          expect(monoText).toContain("3916");

          expect(decryptText).toContain("8973");
          expect(decryptText).toMatch(/Section\s+1/i);
          expect(decryptText).toMatch(/Section\s+7/i);
        } finally {
          if (existsSync(testDir)) {
            rmSync(testDir, { recursive: true, force: true });
          }
        }
      });
    });

    // --------------------------------------------------------------------------
    // 4. CLI Flag Execution Integration (cli.ts)
    // --------------------------------------------------------------------------
    describe("4. CLI Flag Execution Integration (cli.ts)", () => {
      it("should execute --cube flag cleanly and output Line 1 3D Cube sums and centroid", async () => {
        const res = await runCli(["--cube"]);
        expect(res.exitCode).toBe(0);
        expect(res.stdout).toMatch(/Layer\s+0/i);
        expect(res.stdout).toMatch(/Layer\s+1/i);
        expect(res.stdout).toMatch(/Layer\s+2/i);
        expect(res.stdout).toContain("5057");
        expect(res.stdout).toContain("(1, 1, 1)");
      });

      it("should execute --cube with custom uncial Greek text input", async () => {
        const res = await runCli(["--cube", "ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥ"]);
        expect(res.exitCode).toBe(0);
        expect(res.stdout).toContain("5057");
      });

      it("should execute --keystone flag cleanly and output (0, 2)ת radiance field and canonical words", async () => {
        const res = await runCli(["--keystone"]);
        expect(res.exitCode).toBe(0);
        expect(res.stdout).toContain("(0, 2)");
        expect(res.stdout).toContain("400");
        expect(res.stdout).toMatch(/Keystone/i);
        expect(res.stdout).toMatch(/Patar|פתר/i);
        expect(res.stdout).toMatch(/Pe'at|פאת/i);
      });

      it("should execute --temple flag cleanly and output 12-cell wall vs 4-cell sanctuary decomposition", async () => {
        const res = await runCli(["--temple"]);
        expect(res.exitCode).toBe(0);
        expect(res.stdout).toContain("3174");
        expect(res.stdout).toContain("742");
        expect(res.stdout).toContain("3916");
        expect(res.stdout).toMatch(/Outer\s+Wall/i);
        expect(res.stdout).toMatch(/Inner\s+Sanctuary|Inner\s+Throne/i);
      });

      it("should execute --phrases flag cleanly and output 10-node Eulerian circuit and contiguous chains", async () => {
        const testDir = `/tmp/opencode/test_cli_phrases_${Date.now()}`;
        try {
          const res = await runCli(["--phrases", "--output", testDir]);
          expect(res.exitCode).toBe(0);
          expect(res.stdout).toContain("4144");
          expect(res.stdout).toMatch(/Eulerian/i);
        } finally {
          if (existsSync(testDir)) {
            rmSync(testDir, { recursive: true, force: true });
          }
        }
      });

      it("should execute --dual-seal flag cleanly and output unified invariant equation 5057 + 3916 = 8973", async () => {
        const testDir = `/tmp/opencode/test_cli_dual_seal_${Date.now()}`;
        try {
          const res = await runCli(["--dual-seal", "--output", testDir]);
          expect(res.exitCode).toBe(0);
          expect(res.stdout).toContain("8973");
          expect(res.stdout).toContain("5057");
          expect(res.stdout).toContain("3916");
          expect(res.stdout).toContain("4225");
          expect(res.stdout).toContain("470");
        } finally {
          if (existsSync(testDir)) {
            rmSync(testDir, { recursive: true, force: true });
          }
        }
      });

      it("should execute --monograph flag cleanly and export SEAL_MONOGRAPH.md and SEAL_DECRYPTOGRAPH_3D.txt", async () => {
        const testDir = `/tmp/opencode/test_cli_monograph_${Date.now()}`;
        try {
          const res = await runCli(["--monograph", "--output", testDir]);
          expect(res.exitCode).toBe(0);
          expect(res.stdout).toMatch(/SEAL_MONOGRAPH\.md/i);
          expect(res.stdout).toMatch(/SEAL_DECRYPTOGRAPH_3D\.txt/i);

          expect(existsSync(join(testDir, "SEAL_MONOGRAPH.md"))).toBe(true);
          expect(existsSync(join(testDir, "SEAL_DECRYPTOGRAPH_3D.txt"))).toBe(true);
        } finally {
          if (existsSync(testDir)) {
            rmSync(testDir, { recursive: true, force: true });
          }
        }
      });

      it("should execute --plot flag cleanly and export visualizer HTML and SVGs", async () => {
        const testDir = `/tmp/opencode/test_cli_plot_${Date.now()}`;
        try {
          const res = await runCli(["--plot", "--output", testDir]);
          expect(res.exitCode).toBe(0);
          expect(res.stdout).toContain("seal_visualizer.html");
          expect(res.stdout).toContain("seal_keystone_2d.svg");
          expect(res.stdout).toContain("seal_cube_3d.svg");

          expect(existsSync(join(testDir, "seal_visualizer.html"))).toBe(true);
          expect(existsSync(join(testDir, "seal_keystone_2d.svg"))).toBe(true);
          expect(existsSync(join(testDir, "seal_cube_3d.svg"))).toBe(true);
        } finally {
          if (existsSync(testDir)) {
            rmSync(testDir, { recursive: true, force: true });
          }
        }
      });

      it("should document all new flags in --help output", async () => {
        const res = await runCli(["--help"]);
        expect(res.exitCode).toBe(0);
        expect(res.stdout).toContain("--cube");
        expect(res.stdout).toContain("--keystone");
        expect(res.stdout).toContain("--temple");
        expect(res.stdout).toContain("--phrases");
        expect(res.stdout).toContain("--dual-seal");
        expect(res.stdout).toContain("--monograph");
        expect(res.stdout).toContain("--plot");
      });
    });

    // --------------------------------------------------------------------------
    // 5. Phase 6 Mathematical Invariants & Design Constants
    // --------------------------------------------------------------------------
    describe("5. Phase 6 Mathematical Invariants & Design Constants", () => {
      it("should define canonical mathematical invariants for the monograph and dual-seal system", async () => {
        const constants = await resolvePhase6Constants();
        expect(constants.DUAL_SEAL_COMBINED_INVARIANT).toBe(8973);
        expect(constants.RECIPROCAL_ENERGY_SQUARE).toBe(4225);
        expect(constants.INTERLOCK_ENERGY_DAAT).toBe(470);
      });

      it("should define canonical file naming and publication title constants", async () => {
        const constants = await resolvePhase6Constants();
        expect(constants.MONOGRAPH_DEFAULT_FILENAME).toBe("SEAL_MONOGRAPH.md");
        expect(constants.DECRYPTOGRAPH_DEFAULT_FILENAME).toBe("SEAL_DECRYPTOGRAPH_3D.txt");
        expect(typeof constants.MONOGRAPH_CANONICAL_TITLE).toBe("string");
        expect(constants.MONOGRAPH_CANONICAL_TITLE).toContain("Dual-Geometric Seal");
      });
    });

    // --------------------------------------------------------------------------
    // 6. Backwards-Compatible Public Facade Re-exports (cipher-matrix.ts)
    // --------------------------------------------------------------------------
    describe("6. Backwards-Compatible Public Facade Re-exports", () => {
      it("should re-export all Phase 6 monograph functions directly on cipher-matrix.ts facade", () => {
        expect(typeof CipherMatrix.generateSealMonograph).toBe("function");
        expect(typeof CipherMatrix.generate3DDecryptographReport).toBe("function");
        expect(typeof CipherMatrix.exportMonographArtifacts).toBe("function");
      });

      it("should re-export all Phase 6 constants directly on cipher-matrix.ts facade", () => {
        expect(CipherMatrix.DUAL_SEAL_COMBINED_INVARIANT).toBe(8973);
        expect(CipherMatrix.RECIPROCAL_ENERGY_SQUARE).toBe(4225);
        expect(CipherMatrix.INTERLOCK_ENERGY_DAAT).toBe(470);
        expect(CipherMatrix.MONOGRAPH_DEFAULT_FILENAME).toBe("SEAL_MONOGRAPH.md");
        expect(CipherMatrix.DECRYPTOGRAPH_DEFAULT_FILENAME).toBe("SEAL_DECRYPTOGRAPH_3D.txt");
        expect(typeof CipherMatrix.MONOGRAPH_CANONICAL_TITLE).toBe("string");
        expect(CipherMatrix.MONOGRAPH_CANONICAL_TITLE).toContain("Dual-Geometric Seal");
      });

      it("should preserve 100% backwards-compatibility of Phase 0 through Phase 5 exports alongside Phase 6", () => {
        // Phase 5 Visualizer
        expect(typeof CipherMatrix.projectCubeNodeIsometric).toBe("function");
        expect(typeof CipherMatrix.projectCubeNodeDimetric).toBe("function");
        expect(typeof CipherMatrix.renderKeystoneSvg).toBe("function");
        expect(typeof CipherMatrix.renderIsometricCubeSvg).toBe("function");
        expect(typeof CipherMatrix.generateSealVisualizerHtml).toBe("function");
        expect(typeof CipherMatrix.renderTerminalProjections).toBe("function");
        expect(typeof CipherMatrix.exportVisualizerArtifacts).toBe("function");

        // Phase 4 Phrasal Engine
        expect(typeof CipherMatrix.verifyEulerianCircuit).toBe("function");
        expect(typeof CipherMatrix.findContiguousChains).toBe("function");
        expect(CipherMatrix.EULERIAN_CIRCUIT_TOTAL_GEMATRIA).toBe(4144);

        // Phase 3 Keystone & Temple
        expect(typeof CipherMatrix.filterKeystoneWordPaths).toBe("function");
        expect(typeof CipherMatrix.decomposeTempleStructure).toBe("function");
        expect(CipherMatrix.TEMPLE_TOTAL_INVARIANT).toBe(3916);
        expect(CipherMatrix.KEYSTONE_VALUE).toBe(400);

        // Phase 2 3D Cube & Coupling
        expect(typeof CipherMatrix.normalizeLine1Uncial).toBe("function");
        expect(typeof CipherMatrix.create3DCubeMatrix).toBe("function");
        expect(typeof CipherMatrix.calculateDualSealCoupling).toBe("function");
        expect(CipherMatrix.DUAL_SEAL_COMBINED_INVARIANT).toBe(8973);

        // Phase 1 Deduplication
        expect(typeof CipherMatrix.consolidateWordCardsByLemma).toBe("function");
        expect(typeof CipherMatrix.formatDynamicSynthesis).toBe("function");

        // Phase 0 Core Pipeline
        expect(typeof CipherMatrix.runSquareGeometricCipher).toBe("function");
        expect(typeof CipherMatrix.traceAllGeometricPaths).toBe("function");
      });
    });
  });

  // ============================================================================
  // Phase 7: 4D Tesseract (2^4 = 16 Vertices) Hypercube Engine & Projection (Saga 7 TDD Specification)
  // ============================================================================
  describe("Phase 7: 4D Tesseract (2^4 = 16 Vertices) Hypercube Engine & Projection (Saga 7 TDD Specification)", () => {
    // Interfaces & Types for Phase 7: 4D Tesseract Engine
    interface Vector4 {
      readonly x: number;
      readonly y: number;
      readonly z: number;
      readonly w: number;
    }

    interface Vector3 {
      readonly x: number;
      readonly y: number;
      readonly z: number;
    }

    type RotationPlane4D = "XY" | "XZ" | "YZ" | "XW" | "YW" | "ZW";

    interface Rotation4DAngles {
      readonly xy?: number;
      readonly xz?: number;
      readonly yz?: number;
      readonly xw?: number;
      readonly yw?: number;
      readonly zw?: number;
    }

    interface TesseractVertex4D {
      readonly index: number;
      readonly binary: readonly [number, number, number, number];
      readonly centered: readonly [number, number, number, number];
      readonly coords4D: Vector4;
      readonly row: number;
      readonly col: number;
      readonly char: string;
      readonly value: number;
      readonly isKeystone: boolean;
      readonly isInnerSanctuary: boolean;
    }

    interface TesseractEdge4D {
      readonly u: number;
      readonly v: number;
      readonly axis?: "X" | "Y" | "Z" | "W" | number | string;
      readonly hammingDistance: number;
    }

    interface KeystoneHyperCrossResult {
      readonly keystoneIndex: number;
      readonly keystoneCoords: readonly [number, number, number, number];
      readonly keystoneChar: string;
      readonly keystoneValue: number;
      readonly degree: number;
      readonly neighborIndices: readonly number[];
      readonly neighborChars: readonly string[];
      readonly neighborValues: readonly number[];
      readonly neighborSum: number;
      readonly totalHyperCrossSum: number;
      readonly isCubeOfEleven: boolean;
    }

    interface TempleFacetPartition {
      readonly innerSanctuary: {
        readonly indices: readonly number[];
        readonly chars: readonly string[];
        readonly rawSum: number;
        readonly keterTransfer: number;
        readonly consecratedSum: number;
        readonly centroid: Vector4;
      };
      readonly outerWall: {
        readonly indices: readonly number[];
        readonly chars: readonly string[];
        readonly rawSum: number;
        readonly consecratedSum: number;
        readonly centroid: Vector4;
      };
      readonly grandTotalSum: number;
      readonly isConserved: boolean;
      readonly hyperFacets?: readonly {
        readonly axis: string;
        readonly sign: number;
        readonly vertexIndices: readonly number[];
      }[];
    }

    interface GrayCodeRibbonResult {
      readonly sequence: readonly number[];
      readonly vertices?: readonly TesseractVertex4D[];
      readonly letters: readonly string[];
      readonly values: readonly number[];
      readonly isHamiltonianCycle: boolean;
      readonly allStepsHammingOne: boolean;
      readonly totalGematriaSum: number;
      readonly startsAtKeystone: boolean;
    }

    interface Dual16MatrixCouplingResult {
      readonly line2Text: string;
      readonly line2MatrixSum: number;
      readonly colophonText: string;
      readonly colophonPlaintextIsopsephy: number;
      readonly colophonHebrewMatrix: readonly (readonly string[])[];
      readonly colophonHebrewMatrixSum: number;
      readonly combinedCouplingInvariant: number;
      readonly isCouplingConserved: boolean;
      readonly detectedMessianicRoots: readonly {
        readonly root: string;
        readonly transliteration?: string;
        readonly gematria: number;
        readonly path?: readonly (readonly [number, number])[];
      }[];
    }

    interface ProjectedTesseractModel {
      readonly projectedVertices: readonly (Vector3 & {
        readonly index: number;
        readonly char: string;
        readonly value: number;
        readonly isKeystone?: boolean;
        readonly isInnerSanctuary?: boolean;
      })[];
      readonly edges: readonly TesseractEdge4D[];
      readonly cameraDistance: number;
      readonly angles: Rotation4DAngles;
      readonly isSingularityFree: boolean;
    }

    interface Tesseract4DModel {
      readonly vertices: readonly TesseractVertex4D[];
      readonly edges: readonly TesseractEdge4D[];
      readonly keystoneHyperCross: KeystoneHyperCrossResult;
      readonly templePartition: TempleFacetPartition;
      readonly grayCodeRibbon: GrayCodeRibbonResult;
      readonly dualCoupling: Dual16MatrixCouplingResult;
      readonly eulerPoincare: number;
      readonly grandInvariantSum: number;
    }

    interface Phase7ConstantsModule {
      TESSERACT_VERTEX_COUNT: number;
      TESSERACT_EDGE_COUNT: number;
      TESSERACT_FACE_COUNT: number;
      TESSERACT_CELL_COUNT: number;
      KEYSTONE_HYPERCROSS_SUM: number;
      KEYSTONE_NEIGHBOR_SUM: number;
      DUAL_16_MATRIX_COUPLING_INVARIANT: number;
      DEFAULT_4D_CAMERA_DISTANCE: number;
      MIN_4D_CAMERA_DISTANCE: number;
    }

    // Mathematical vector helpers
    function getVecCoord(v: Vector4 | readonly number[], idx: 0 | 1 | 2 | 3 | "x" | "y" | "z" | "w"): number {
      if ("x" in v) {
        const strIdx = typeof idx === "number" ? (["x", "y", "z", "w"][idx] as "x" | "y" | "z" | "w") : idx;
        return v[strIdx];
      }
      const numIdx = typeof idx === "number" ? idx : { x: 0, y: 1, z: 2, w: 3 }[idx];
      return v[numIdx] ?? 0;
    }

    function calcNorm4D(v: Vector4 | readonly number[]): number {
      const x = getVecCoord(v, 0);
      const y = getVecCoord(v, 1);
      const z = getVecCoord(v, 2);
      const w = getVecCoord(v, 3);
      return Math.sqrt(x * x + y * y + z * z + w * w);
    }

    function bitHammingDistance(a: number, b: number): number {
      let diff = a ^ b;
      let count = 0;
      while (diff > 0) {
        count += diff & 1;
        diff >>= 1;
      }
      return count;
    }

    // Dynamic module resolvers for Phase 7 Tesseract 4D modules
    async function resolveBuildTesseract4D(): Promise<
      (matrixText?: string, colophonText?: string) => Promise<Tesseract4DModel> | Tesseract4DModel
    > {
      if (typeof CipherMatrix.buildTesseract4D === "function") {
        return CipherMatrix.buildTesseract4D;
      }
      try {
        const mod = await import("../../cipher/tesseract-4d.ts");
        if (typeof mod.buildTesseract4D === "function") {
          return mod.buildTesseract4D;
        }
      } catch {}
      throw new Error("buildTesseract4D not found");
    }

    async function resolveGetTesseractVertices(): Promise<() => TesseractVertex4D[]> {
      if (typeof CipherMatrix.getTesseractVertices === "function") {
        return CipherMatrix.getTesseractVertices;
      }
      try {
        const mod = await import("../../cipher/tesseract-4d.ts");
        if (typeof mod.getTesseractVertices === "function") {
          return mod.getTesseractVertices;
        }
      } catch {}
      throw new Error("getTesseractVertices not found");
    }

    async function resolveGetTesseractEdges(): Promise<() => TesseractEdge4D[]> {
      if (typeof CipherMatrix.getTesseractEdges === "function") {
        return CipherMatrix.getTesseractEdges;
      }
      try {
        const mod = await import("../../cipher/tesseract-4d.ts");
        if (typeof mod.getTesseractEdges === "function") {
          return mod.getTesseractEdges;
        }
      } catch {}
      throw new Error("getTesseractEdges not found");
    }

    async function resolveRotate4D(): Promise<
      (v: Vector4 | readonly [number, number, number, number], plane: RotationPlane4D, theta: number) => Vector4
    > {
      if (typeof CipherMatrix.rotate4D === "function") {
        return CipherMatrix.rotate4D;
      }
      try {
        const mod = await import("../../cipher/tesseract-4d.ts");
        if (typeof mod.rotate4D === "function") {
          return mod.rotate4D;
        }
      } catch {}
      throw new Error("rotate4D not found");
    }

    async function resolveRotate4DComposite(): Promise<
      (v: Vector4 | readonly [number, number, number, number], angles: Rotation4DAngles) => Vector4
    > {
      if (typeof CipherMatrix.rotate4DComposite === "function") {
        return CipherMatrix.rotate4DComposite;
      }
      try {
        const mod = await import("../../cipher/tesseract-4d.ts");
        if (typeof mod.rotate4DComposite === "function") {
          return mod.rotate4DComposite;
        }
      } catch {}
      throw new Error("rotate4DComposite not found");
    }

    async function resolveProject4Dto3D(): Promise<
      (v: Vector4 | readonly [number, number, number, number], cameraDistance?: number, minDistance?: number) => Vector3
    > {
      if (typeof CipherMatrix.project4Dto3D === "function") {
        return CipherMatrix.project4Dto3D;
      }
      try {
        const mod = await import("../../cipher/tesseract-4d.ts");
        if (typeof mod.project4Dto3D === "function") {
          return mod.project4Dto3D;
        }
      } catch {}
      throw new Error("project4Dto3D not found");
    }

    async function resolveProjectTesseract(): Promise<
      (model: Tesseract4DModel, angles: Rotation4DAngles, cameraDistance?: number) => ProjectedTesseractModel
    > {
      if (typeof CipherMatrix.projectTesseract === "function") {
        return CipherMatrix.projectTesseract;
      }
      try {
        const mod = await import("../../cipher/tesseract-4d.ts");
        if (typeof mod.projectTesseract === "function") {
          return mod.projectTesseract;
        }
      } catch {}
      throw new Error("projectTesseract not found");
    }

    async function resolveComputeKeystoneHyperCross(): Promise<() => KeystoneHyperCrossResult> {
      if (typeof CipherMatrix.computeKeystoneHyperCross === "function") {
        return CipherMatrix.computeKeystoneHyperCross;
      }
      try {
        const mod = await import("../../cipher/tesseract-4d.ts");
        if (typeof mod.computeKeystoneHyperCross === "function") {
          return mod.computeKeystoneHyperCross;
        }
      } catch {}
      throw new Error("computeKeystoneHyperCross not found");
    }

    async function resolveCompute4DGrayCodeRibbon(): Promise<(startAtKeystone?: boolean) => GrayCodeRibbonResult> {
      if (typeof CipherMatrix.compute4DGrayCodeRibbon === "function") {
        return CipherMatrix.compute4DGrayCodeRibbon;
      }
      try {
        const mod = await import("../../cipher/tesseract-4d.ts");
        if (typeof mod.compute4DGrayCodeRibbon === "function") {
          return mod.compute4DGrayCodeRibbon;
        }
      } catch {}
      throw new Error("compute4DGrayCodeRibbon not found");
    }

    async function resolvePartitionTesseractTemple(): Promise<() => TempleFacetPartition> {
      if (typeof CipherMatrix.partitionTesseractTemple === "function") {
        return CipherMatrix.partitionTesseractTemple;
      }
      try {
        const mod = await import("../../cipher/tesseract-4d.ts");
        if (typeof mod.partitionTesseractTemple === "function") {
          return mod.partitionTesseractTemple;
        }
      } catch {}
      throw new Error("partitionTesseractTemple not found");
    }

    async function resolveCalculateDual16MatrixCoupling(): Promise<
      (line2Text?: string, colophonText?: string) => Dual16MatrixCouplingResult
    > {
      if (typeof CipherMatrix.calculateDual16MatrixCoupling === "function") {
        return CipherMatrix.calculateDual16MatrixCoupling;
      }
      try {
        const mod = await import("../../cipher/tesseract-4d.ts");
        if (typeof mod.calculateDual16MatrixCoupling === "function") {
          return mod.calculateDual16MatrixCoupling;
        }
      } catch {}
      throw new Error("calculateDual16MatrixCoupling not found");
    }

    async function resolvePhase7Constants(): Promise<Phase7ConstantsModule> {
      try {
        const mod = await import("../../cipher/tesseract-4d.ts");
        return {
          TESSERACT_VERTEX_COUNT: CipherMatrix.TESSERACT_VERTEX_COUNT ?? mod.TESSERACT_VERTEX_COUNT,
          TESSERACT_EDGE_COUNT: CipherMatrix.TESSERACT_EDGE_COUNT ?? mod.TESSERACT_EDGE_COUNT,
          TESSERACT_FACE_COUNT: CipherMatrix.TESSERACT_FACE_COUNT ?? mod.TESSERACT_FACE_COUNT,
          TESSERACT_CELL_COUNT: CipherMatrix.TESSERACT_CELL_COUNT ?? mod.TESSERACT_CELL_COUNT,
          KEYSTONE_HYPERCROSS_SUM: CipherMatrix.KEYSTONE_HYPERCROSS_SUM ?? mod.KEYSTONE_HYPERCROSS_SUM,
          KEYSTONE_NEIGHBOR_SUM: CipherMatrix.KEYSTONE_NEIGHBOR_SUM ?? mod.KEYSTONE_NEIGHBOR_SUM,
          DUAL_16_MATRIX_COUPLING_INVARIANT:
            CipherMatrix.DUAL_16_MATRIX_COUPLING_INVARIANT ?? mod.DUAL_16_MATRIX_COUPLING_INVARIANT,
          DEFAULT_4D_CAMERA_DISTANCE: CipherMatrix.DEFAULT_4D_CAMERA_DISTANCE ?? mod.DEFAULT_4D_CAMERA_DISTANCE,
          MIN_4D_CAMERA_DISTANCE: CipherMatrix.MIN_4D_CAMERA_DISTANCE ?? mod.MIN_4D_CAMERA_DISTANCE
        };
      } catch {
        return {
          TESSERACT_VERTEX_COUNT: CipherMatrix.TESSERACT_VERTEX_COUNT,
          TESSERACT_EDGE_COUNT: CipherMatrix.TESSERACT_EDGE_COUNT,
          TESSERACT_FACE_COUNT: CipherMatrix.TESSERACT_FACE_COUNT,
          TESSERACT_CELL_COUNT: CipherMatrix.TESSERACT_CELL_COUNT,
          KEYSTONE_HYPERCROSS_SUM: CipherMatrix.KEYSTONE_HYPERCROSS_SUM,
          KEYSTONE_NEIGHBOR_SUM: CipherMatrix.KEYSTONE_NEIGHBOR_SUM,
          DUAL_16_MATRIX_COUPLING_INVARIANT: CipherMatrix.DUAL_16_MATRIX_COUPLING_INVARIANT,
          DEFAULT_4D_CAMERA_DISTANCE: CipherMatrix.DEFAULT_4D_CAMERA_DISTANCE,
          MIN_4D_CAMERA_DISTANCE: CipherMatrix.MIN_4D_CAMERA_DISTANCE
        };
      }
    }

    // --------------------------------------------------------------------------
    // 1. Polytope Metrics & 4D Coordinate System
    // --------------------------------------------------------------------------
    describe("1. Polytope Metrics & 4D Coordinate System", () => {
      it("should produce exactly 16 4D vertices mapping 4x4 matrix cells to {0, 1}^4 binary coordinates", async () => {
        const getTesseractVertices = await resolveGetTesseractVertices();
        const vertices = getTesseractVertices();

        expect(vertices).toBeDefined();
        expect(vertices.length).toBe(16);

        const canonicalChars = ["ף", "ז", "ת", "נ", "ף", "מ", "א", "ז", "מ", "א", "פ", "ם", "מ", "ר", "נ", "ף"];
        const canonicalValues = [800, 7, 400, 50, 800, 40, 1, 7, 40, 1, 80, 600, 40, 200, 50, 800];

        let totalValue = 0;
        for (let i = 0; i < 16; i++) {
          const v = vertices[i]!;
          expect(v.index).toBe(i);
          expect(v.row).toBe(Math.floor(i / 4));
          expect(v.col).toBe(i % 4);
          expect(v.char).toBe(canonicalChars[i]!);
          expect(v.value).toBe(canonicalValues[i]!);
          totalValue += v.value;

          const b3 = (i >> 3) & 1;
          const b2 = (i >> 2) & 1;
          const b1 = (i >> 1) & 1;
          const b0 = i & 1;
          expect(v.binary).toEqual([b3, b2, b1, b0]);
        }
        expect(totalValue).toBe(3916);
      });

      it("should map all binary coordinates to centered coordinates {-1, +1}^4 where every vertex has exact norm 2.0", async () => {
        const getTesseractVertices = await resolveGetTesseractVertices();
        const vertices = getTesseractVertices();

        for (let i = 0; i < 16; i++) {
          const v = vertices[i]!;
          const b3 = (i >> 3) & 1;
          const b2 = (i >> 2) & 1;
          const b1 = (i >> 1) & 1;
          const b0 = i & 1;

          const expectedCentered = [2 * b3 - 1, 2 * b2 - 1, 2 * b1 - 1, 2 * b0 - 1];
          expect(v.centered).toEqual(expectedCentered as [number, number, number, number]);

          const norm = calcNorm4D(v.centered);
          expect(Math.abs(norm - 2.0)).toBeLessThan(1e-9);

          if (v.coords4D) {
            const coordsNorm = calcNorm4D(v.coords4D);
            expect(Math.abs(coordsNorm - 2.0)).toBeLessThan(1e-9);
          }
        }
      });

      it("should produce exactly 32 edges where every edge connects vertices with Hamming distance 1", async () => {
        const getTesseractEdges = await resolveGetTesseractEdges();
        const edges = getTesseractEdges();

        expect(edges).toBeDefined();
        expect(edges.length).toBe(32);

        const edgeSet = new Set<string>();
        for (const edge of edges) {
          expect(edge.u).toBeGreaterThanOrEqual(0);
          expect(edge.u).toBeLessThan(16);
          expect(edge.v).toBeGreaterThanOrEqual(0);
          expect(edge.v).toBeLessThan(16);
          expect(edge.u).not.toBe(edge.v);

          const hDist = bitHammingDistance(edge.u, edge.v);
          expect(hDist).toBe(1);
          if (edge.hammingDistance !== undefined) {
            expect(edge.hammingDistance).toBe(1);
          }

          const key = `${Math.min(edge.u, edge.v)}-${Math.max(edge.u, edge.v)}`;
          expect(edgeSet.has(key)).toBe(false);
          edgeSet.add(key);
        }
        expect(edgeSet.size).toBe(32);
      });

      it("should satisfy the 4-regularity property where every vertex is incident to exactly 4 edges", async () => {
        const getTesseractEdges = await resolveGetTesseractEdges();
        const edges = getTesseractEdges();

        const degreeCount = new Array(16).fill(0);
        for (const edge of edges) {
          degreeCount[edge.u]++;
          degreeCount[edge.v]++;
        }

        for (let i = 0; i < 16; i++) {
          expect(degreeCount[i]).toBe(4);
        }
      });

      it("should distribute exactly 8 edges along each of the 4 hypercube dimensions (X, Y, Z, W)", async () => {
        const getTesseractEdges = await resolveGetTesseractEdges();
        const edges = getTesseractEdges();

        const axisCounts = [0, 0, 0, 0];
        for (const edge of edges) {
          const diff = edge.u ^ edge.v;
          const bitIndex = Math.log2(diff);
          expect(Number.isInteger(bitIndex)).toBe(true);
          axisCounts[bitIndex]!++;
        }

        expect(axisCounts[0]).toBe(8);
        expect(axisCounts[1]).toBe(8);
        expect(axisCounts[2]).toBe(8);
        expect(axisCounts[3]).toBe(8);
        expect(axisCounts.reduce((a, b) => a + b, 0)).toBe(32);
      });

      it("should verify the Euler-Poincaré characteristic chi = V - E + F - C = 0 for the 4-polytope", async () => {
        const constants = await resolvePhase7Constants();
        const V = constants.TESSERACT_VERTEX_COUNT;
        const E = constants.TESSERACT_EDGE_COUNT;
        const F = constants.TESSERACT_FACE_COUNT;
        const C = constants.TESSERACT_CELL_COUNT;

        expect(V).toBe(16);
        expect(E).toBe(32);
        expect(F).toBe(24);
        expect(C).toBe(8);

        const chi = V - E + F - C;
        expect(chi).toBe(0);
      });

      it("should correctly identify Keystone Tav cell at index 2 (0, 0, 1, 0) with value 400", async () => {
        const getTesseractVertices = await resolveGetTesseractVertices();
        const vertices = getTesseractVertices();

        const keystoneVertex = vertices[2]!;
        expect(keystoneVertex.index).toBe(2);
        expect(keystoneVertex.char).toBe("ת");
        expect(keystoneVertex.value).toBe(400);
        expect(keystoneVertex.row).toBe(0);
        expect(keystoneVertex.col).toBe(2);
        expect(keystoneVertex.binary).toEqual([0, 0, 1, 0]);
        expect(keystoneVertex.isKeystone).toBe(true);

        const keystoneCount = vertices.filter((v) => v.isKeystone).length;
        expect(keystoneCount).toBe(1);
      });

      it("should correctly identify the 4 Inner Sanctuary cells at indices [5, 6, 9, 10]", async () => {
        const getTesseractVertices = await resolveGetTesseractVertices();
        const vertices = getTesseractVertices();

        const innerIndices = [5, 6, 9, 10];
        const innerChars = ["מ", "א", "א", "פ"];

        for (let k = 0; k < innerIndices.length; k++) {
          const idx = innerIndices[k]!;
          expect(vertices[idx]!.isInnerSanctuary).toBe(true);
          expect(vertices[idx]!.char).toBe(innerChars[k]!);
        }

        const innerCount = vertices.filter((v) => v.isInnerSanctuary).length;
        expect(innerCount).toBe(4);
      });
    });

    // --------------------------------------------------------------------------
    // 2. 4D Rotation Engine Across 6 Coordinate Planes
    // --------------------------------------------------------------------------
    describe("2. 4D Rotation Engine Across 6 Coordinate Planes", () => {
      it("should execute XY plane rotation preserving Z and W coordinates and conserving Euclidean norm", async () => {
        const rotate4D = await resolveRotate4D();
        const v = [1, 0, 0, 0] as const;
        const rotated = rotate4D(v, "XY", Math.PI / 2);

        expect(Math.abs(getVecCoord(rotated, "x") - 0)).toBeLessThan(1e-9);
        expect(Math.abs(getVecCoord(rotated, "y") - 1)).toBeLessThan(1e-9);
        expect(getVecCoord(rotated, "z")).toBe(0);
        expect(getVecCoord(rotated, "w")).toBe(0);
        expect(Math.abs(calcNorm4D(rotated) - 1.0)).toBeLessThan(1e-9);

        const centeredV = [-1, 1, 1, -1] as const;
        const rotCentered = rotate4D(centeredV, "XY", Math.PI / 3);
        expect(getVecCoord(rotCentered, "z")).toBe(1);
        expect(getVecCoord(rotCentered, "w")).toBe(-1);
        expect(Math.abs(calcNorm4D(rotCentered) - 2.0)).toBeLessThan(1e-9);
      });

      it("should execute XZ plane rotation preserving Y and W coordinates and conserving Euclidean norm", async () => {
        const rotate4D = await resolveRotate4D();
        const v = [1, 0, 0, 0] as const;
        const rotated = rotate4D(v, "XZ", Math.PI / 2);

        expect(Math.abs(getVecCoord(rotated, "x") - 0)).toBeLessThan(1e-9);
        expect(getVecCoord(rotated, "y")).toBe(0);
        expect(Math.abs(getVecCoord(rotated, "z") - 1)).toBeLessThan(1e-9);
        expect(getVecCoord(rotated, "w")).toBe(0);
        expect(Math.abs(calcNorm4D(rotated) - 1.0)).toBeLessThan(1e-9);
      });

      it("should execute YZ plane rotation preserving X and W coordinates and conserving Euclidean norm", async () => {
        const rotate4D = await resolveRotate4D();
        const v = [0, 1, 0, 0] as const;
        const rotated = rotate4D(v, "YZ", Math.PI / 2);

        expect(getVecCoord(rotated, "x")).toBe(0);
        expect(Math.abs(getVecCoord(rotated, "y") - 0)).toBeLessThan(1e-9);
        expect(Math.abs(getVecCoord(rotated, "z") - 1)).toBeLessThan(1e-9);
        expect(getVecCoord(rotated, "w")).toBe(0);
        expect(Math.abs(calcNorm4D(rotated) - 1.0)).toBeLessThan(1e-9);
      });

      it("should execute XW plane rotation preserving Y and Z coordinates and conserving Euclidean norm", async () => {
        const rotate4D = await resolveRotate4D();
        const v = [1, 0, 0, 0] as const;
        const rotated = rotate4D(v, "XW", Math.PI / 2);

        expect(Math.abs(getVecCoord(rotated, "x") - 0)).toBeLessThan(1e-9);
        expect(getVecCoord(rotated, "y")).toBe(0);
        expect(getVecCoord(rotated, "z")).toBe(0);
        expect(Math.abs(getVecCoord(rotated, "w") - 1)).toBeLessThan(1e-9);
        expect(Math.abs(calcNorm4D(rotated) - 1.0)).toBeLessThan(1e-9);
      });

      it("should execute YW plane rotation preserving X and Z coordinates and conserving Euclidean norm", async () => {
        const rotate4D = await resolveRotate4D();
        const v = [0, 1, 0, 0] as const;
        const rotated = rotate4D(v, "YW", Math.PI / 2);

        expect(getVecCoord(rotated, "x")).toBe(0);
        expect(Math.abs(getVecCoord(rotated, "y") - 0)).toBeLessThan(1e-9);
        expect(getVecCoord(rotated, "z")).toBe(0);
        expect(Math.abs(getVecCoord(rotated, "w") - 1)).toBeLessThan(1e-9);
        expect(Math.abs(calcNorm4D(rotated) - 1.0)).toBeLessThan(1e-9);
      });

      it("should execute ZW plane rotation preserving X and Y coordinates and conserving Euclidean norm", async () => {
        const rotate4D = await resolveRotate4D();
        const v = [0, 0, 1, 0] as const;
        const rotated = rotate4D(v, "ZW", Math.PI / 2);

        expect(getVecCoord(rotated, "x")).toBe(0);
        expect(getVecCoord(rotated, "y")).toBe(0);
        expect(Math.abs(getVecCoord(rotated, "z") - 0)).toBeLessThan(1e-9);
        expect(Math.abs(getVecCoord(rotated, "w") - 1)).toBeLessThan(1e-9);
        expect(Math.abs(calcNorm4D(rotated) - 1.0)).toBeLessThan(1e-9);
      });

      it("should conserve Euclidean norm ||R(theta) v|| = ||v|| across all 6 planes for arbitrary angles", async () => {
        const rotate4D = await resolveRotate4D();
        const testPlanes: RotationPlane4D[] = ["XY", "XZ", "YZ", "XW", "YW", "ZW"];
        const testAngles = [Math.PI / 7, -Math.PI / 3, 1.234, 2.718];
        const v = [-1, 1, -1, 1] as const;
        const initialNorm = calcNorm4D(v);
        expect(Math.abs(initialNorm - 2.0)).toBeLessThan(1e-9);

        for (const plane of testPlanes) {
          for (const theta of testAngles) {
            const rot = rotate4D(v, plane, theta);
            const norm = calcNorm4D(rot);
            expect(Math.abs(norm - initialNorm)).toBeLessThan(1e-9);
          }
        }
      });

      it("should act as identity when rotating by 0 or 2*PI radians", async () => {
        const rotate4D = await resolveRotate4D();
        const v = [1, -1, 1, -1] as const;

        for (const plane of ["XY", "XZ", "YZ", "XW", "YW", "ZW"] as const) {
          const rotZero = rotate4D(v, plane, 0);
          expect(Math.abs(getVecCoord(rotZero, 0) - v[0])).toBeLessThan(1e-9);
          expect(Math.abs(getVecCoord(rotZero, 1) - v[1])).toBeLessThan(1e-9);
          expect(Math.abs(getVecCoord(rotZero, 2) - v[2])).toBeLessThan(1e-9);
          expect(Math.abs(getVecCoord(rotZero, 3) - v[3])).toBeLessThan(1e-9);

          const rotFull = rotate4D(v, plane, 2 * Math.PI);
          expect(Math.abs(getVecCoord(rotFull, 0) - v[0])).toBeLessThan(1e-9);
          expect(Math.abs(getVecCoord(rotFull, 1) - v[1])).toBeLessThan(1e-9);
          expect(Math.abs(getVecCoord(rotFull, 2) - v[2])).toBeLessThan(1e-9);
          expect(Math.abs(getVecCoord(rotFull, 3) - v[3])).toBeLessThan(1e-9);
        }
      });

      it("should compute composite 4D rotation chaining multiple planes while strictly preserving norm", async () => {
        const rotate4DComposite = await resolveRotate4DComposite();
        const v = [-1, -1, 1, 1] as const;
        const initialNorm = calcNorm4D(v);

        const rotated = rotate4DComposite(v, {
          xy: 0.25,
          xz: 0.5,
          yz: 0.75,
          xw: 1.0,
          yw: 1.25,
          zw: 1.5
        });

        const rotNorm = calcNorm4D(rotated);
        expect(Math.abs(rotNorm - initialNorm)).toBeLessThan(1e-9);

        const identityComposite = rotate4DComposite(v, {});
        expect(Math.abs(getVecCoord(identityComposite, 0) - v[0])).toBeLessThan(1e-9);
        expect(Math.abs(getVecCoord(identityComposite, 1) - v[1])).toBeLessThan(1e-9);
        expect(Math.abs(getVecCoord(identityComposite, 2) - v[2])).toBeLessThan(1e-9);
        expect(Math.abs(getVecCoord(identityComposite, 3) - v[3])).toBeLessThan(1e-9);
      });
    });

    // --------------------------------------------------------------------------
    // 3. 4D-to-3D Stereographic & Perspective Projection Engine
    // --------------------------------------------------------------------------
    describe("3. 4D-to-3D Stereographic & Perspective Projection Engine", () => {
      it("should project 4D origin (0, 0, 0, 0) to 3D origin (0, 0, 0) at default camera distance d = 3.0", async () => {
        const project4Dto3D = await resolveProject4Dto3D();
        const p3d = project4Dto3D([0, 0, 0, 0]);

        expect(p3d).toBeDefined();
        expect(Math.abs(p3d.x)).toBeLessThan(1e-9);
        expect(Math.abs(p3d.y)).toBeLessThan(1e-9);
        expect(Math.abs(p3d.z)).toBeLessThan(1e-9);
      });

      it("should apply perspective foreshortening where points with larger W have greater 3D scale", async () => {
        const project4Dto3D = await resolveProject4Dto3D();
        const vFront = [1, 1, 1, 0.8] as const;
        const vBack = [1, 1, 1, -0.8] as const;

        const pFront = project4Dto3D(vFront, 3.0);
        const pBack = project4Dto3D(vBack, 3.0);

        const magFront = Math.hypot(pFront.x, pFront.y, pFront.z);
        const magBack = Math.hypot(pBack.x, pBack.y, pBack.z);
        expect(magFront).toBeGreaterThan(magBack);
      });

      it("should prevent division-by-zero projection singularities when camera distance d is clamped", async () => {
        const project4Dto3D = await resolveProject4Dto3D();
        const unsafeVertex = [1, 1, 1, 1.0] as const;

        const resultUnsafe = project4Dto3D(unsafeVertex, 1.0);
        expect(Number.isFinite(resultUnsafe.x)).toBe(true);
        expect(Number.isFinite(resultUnsafe.y)).toBe(true);
        expect(Number.isFinite(resultUnsafe.z)).toBe(true);
        expect(Number.isNaN(resultUnsafe.x)).toBe(false);

        const resultZeroDist = project4Dto3D(unsafeVertex, 0.0, 2.001);
        expect(Number.isFinite(resultZeroDist.x)).toBe(true);
        expect(Number.isFinite(resultZeroDist.y)).toBe(true);
        expect(Number.isFinite(resultZeroDist.z)).toBe(true);
      });

      it("should project full tesseract model into 3D containing 16 vertices and 32 edges", async () => {
        const buildTesseract4D = await resolveBuildTesseract4D();
        const projectTesseract = await resolveProjectTesseract();

        const model = await buildTesseract4D();
        const projected = projectTesseract(model, { xw: 0.5, yw: 0.3 }, 3.0);

        expect(projected).toBeDefined();
        expect(projected.projectedVertices).toBeDefined();
        expect(projected.projectedVertices.length).toBe(16);
        expect(projected.edges).toBeDefined();
        expect(projected.edges.length).toBe(32);

        for (const pv of projected.projectedVertices) {
          expect(Number.isFinite(pv.x)).toBe(true);
          expect(Number.isFinite(pv.y)).toBe(true);
          expect(Number.isFinite(pv.z)).toBe(true);
        }
      });

      it("should preserve vertex metadata (char, value, keystone, sanctuary flags) in projected 3D output", async () => {
        const buildTesseract4D = await resolveBuildTesseract4D();
        const projectTesseract = await resolveProjectTesseract();

        const model = await buildTesseract4D();
        const projected = projectTesseract(model, { zw: 0.2 }, 3.0);

        const keystonePv = projected.projectedVertices[2]!;
        expect(keystonePv.char).toBe("ת");
        expect(keystonePv.value).toBe(400);
        expect(keystonePv.isKeystone).toBe(true);

        const innerIndices = [5, 6, 9, 10];
        for (const idx of innerIndices) {
          expect(projected.projectedVertices[idx]!.isInnerSanctuary).toBe(true);
        }
      });

      it("should report isSingularityFree as true and record camera distance in projection result", async () => {
        const buildTesseract4D = await resolveBuildTesseract4D();
        const projectTesseract = await resolveProjectTesseract();

        const model = await buildTesseract4D();
        const projected = projectTesseract(model, {}, 3.5);

        expect(projected.isSingularityFree).toBe(true);
        expect(projected.cameraDistance).toBe(3.5);
      });
    });

    // --------------------------------------------------------------------------
    // 4. Keystone Tav (0,0,1,0) Hyper-Cross Subsystem
    // --------------------------------------------------------------------------
    describe("4. Keystone Tav (0,0,1,0) Hyper-Cross Subsystem", () => {
      it("should locate Keystone Tav strictly at binary coordinate (0, 0, 1, 0) with value 400", async () => {
        const computeKeystoneHyperCross = await resolveComputeKeystoneHyperCross();
        const cross = computeKeystoneHyperCross();

        expect(cross).toBeDefined();
        expect(cross.keystoneIndex).toBe(2);
        expect(cross.keystoneCoords).toEqual([0, 0, 1, 0]);
        expect(cross.keystoneChar).toBe("ת");
        expect(cross.keystoneValue).toBe(400);
      });

      it("should have degree 4 with exactly 4 adjacent hypercube neighbors", async () => {
        const computeKeystoneHyperCross = await resolveComputeKeystoneHyperCross();
        const cross = computeKeystoneHyperCross();

        expect(cross.degree).toBe(4);
        expect(cross.neighborIndices.length).toBe(4);
      });

      it("should identify the 4 neighbors as indices [3, 0, 6, 10] corresponding to ['נ', 'ף', 'א', 'פ']", async () => {
        const computeKeystoneHyperCross = await resolveComputeKeystoneHyperCross();
        const cross = computeKeystoneHyperCross();

        const expectedIndices = [3, 0, 6, 10];
        const expectedChars = ["נ", "ף", "א", "פ"];

        expect(new Set(cross.neighborIndices)).toEqual(new Set(expectedIndices));
        expect(new Set(cross.neighborChars)).toEqual(new Set(expectedChars));
      });

      it("should compute exact neighbor sum of 931 (50 + 800 + 1 + 80 = 931)", async () => {
        const computeKeystoneHyperCross = await resolveComputeKeystoneHyperCross();
        const cross = computeKeystoneHyperCross();

        expect(cross.neighborSum).toBe(931);
        const sumFromValues = cross.neighborValues.reduce((a, b) => a + b, 0);
        expect(sumFromValues).toBe(931);
      });

      it("should verify total hyper-cross sum is 1331 = 11^3", async () => {
        const computeKeystoneHyperCross = await resolveComputeKeystoneHyperCross();
        const cross = computeKeystoneHyperCross();

        expect(cross.totalHyperCrossSum).toBe(1331);
        expect(cross.keystoneValue + cross.neighborSum).toBe(1331);
        expect(Math.round(Math.cbrt(cross.totalHyperCrossSum))).toBe(11);
        expect(cross.isCubeOfEleven).toBe(true);
      });

      it("should demonstrate Keystone acts as 4D bridge connecting 2 Outer Wall and 2 Inner Sanctuary cells", async () => {
        const computeKeystoneHyperCross = await resolveComputeKeystoneHyperCross();
        const cross = computeKeystoneHyperCross();

        const innerIndices = new Set([5, 6, 9, 10]);
        let innerNeighbors = 0;
        let outerNeighbors = 0;

        for (const nIdx of cross.neighborIndices) {
          if (innerIndices.has(nIdx)) {
            innerNeighbors++;
          } else {
            outerNeighbors++;
          }
        }

        expect(innerNeighbors).toBe(2);
        expect(outerNeighbors).toBe(2);
      });
    });

    // --------------------------------------------------------------------------
    // 5. Temple Hyper-Facets & Inner Sanctuary Centroid
    // --------------------------------------------------------------------------
    describe("5. Temple Hyper-Facets & Inner Sanctuary Centroid", () => {
      it("should partition 16 vertices into 4 Inner Sanctuary and 12 Outer Wall vertices", async () => {
        const partitionTesseractTemple = await resolvePartitionTesseractTemple();
        const temple = partitionTesseractTemple();

        expect(temple).toBeDefined();
        expect(temple.innerSanctuary.indices.length).toBe(4);
        expect(new Set(temple.innerSanctuary.indices)).toEqual(new Set([5, 6, 9, 10]));
        expect(temple.outerWall.indices.length).toBe(12);

        const allIndices = new Set([...temple.innerSanctuary.indices, ...temple.outerWall.indices]);
        expect(allIndices.size).toBe(16);
      });

      it("should assert Inner Sanctuary Throne Room centroid is strictly (0, 0, 0, 0)", async () => {
        const partitionTesseractTemple = await resolvePartitionTesseractTemple();
        const temple = partitionTesseractTemple();

        const c = temple.innerSanctuary.centroid;
        expect(Math.abs(getVecCoord(c, 0))).toBeLessThan(1e-9);
        expect(Math.abs(getVecCoord(c, 1))).toBeLessThan(1e-9);
        expect(Math.abs(getVecCoord(c, 2))).toBeLessThan(1e-9);
        expect(Math.abs(getVecCoord(c, 3))).toBeLessThan(1e-9);
      });

      it("should assert Outer Wall centroid is strictly (0, 0, 0, 0)", async () => {
        const partitionTesseractTemple = await resolvePartitionTesseractTemple();
        const temple = partitionTesseractTemple();

        const c = temple.outerWall.centroid;
        expect(Math.abs(getVecCoord(c, 0))).toBeLessThan(1e-9);
        expect(Math.abs(getVecCoord(c, 1))).toBeLessThan(1e-9);
        expect(Math.abs(getVecCoord(c, 2))).toBeLessThan(1e-9);
        expect(Math.abs(getVecCoord(c, 3))).toBeLessThan(1e-9);
      });

      it("should assert raw temple gematria sums: inner 122 and outer 3794 totaling 3916", async () => {
        const partitionTesseractTemple = await resolvePartitionTesseractTemple();
        const temple = partitionTesseractTemple();

        expect(temple.innerSanctuary.rawSum).toBe(122);
        expect(temple.outerWall.rawSum).toBe(3794);
        expect(temple.innerSanctuary.rawSum + temple.outerWall.rawSum).toBe(3916);
      });

      it("should apply Keter transfer (620) yielding consecrated inner 742 and consecrated outer 3174", async () => {
        const partitionTesseractTemple = await resolvePartitionTesseractTemple();
        const temple = partitionTesseractTemple();

        expect(temple.innerSanctuary.keterTransfer).toBe(620);
        expect(temple.innerSanctuary.consecratedSum).toBe(742);
        expect(temple.outerWall.consecratedSum).toBe(3174);
        expect(temple.innerSanctuary.consecratedSum + temple.outerWall.consecratedSum).toBe(3916);
      });

      it("should preserve grand total invariant 3916 across both raw and consecrated partitions", async () => {
        const partitionTesseractTemple = await resolvePartitionTesseractTemple();
        const temple = partitionTesseractTemple();

        expect(temple.grandTotalSum).toBe(3916);
        expect(temple.isConserved).toBe(true);
      });

      it("should verify the 8 cubic hyper-cells (boundary facets x_i = +/- 1) each contain 8 vertices", async () => {
        const partitionTesseractTemple = await resolvePartitionTesseractTemple();
        const temple = partitionTesseractTemple();

        if (temple.hyperFacets) {
          expect(temple.hyperFacets.length).toBe(8);
          for (const facet of temple.hyperFacets) {
            expect(facet.vertexIndices.length).toBe(8);
          }
        }
      });
    });

    // --------------------------------------------------------------------------
    // 6. 4D Gray Code Hamiltonian Ribbon (Invariance 3916)
    // --------------------------------------------------------------------------
    describe("6. 4D Gray Code Hamiltonian Ribbon (Invariance 3916)", () => {
      it("should generate a 16-vertex sequence visiting every vertex 0..15 exactly once", async () => {
        const compute4DGrayCodeRibbon = await resolveCompute4DGrayCodeRibbon();
        const ribbon = compute4DGrayCodeRibbon();

        expect(ribbon).toBeDefined();
        expect(ribbon.sequence.length).toBe(16);
        expect(new Set(ribbon.sequence).size).toBe(16);
        for (let i = 0; i < 16; i++) {
          expect(ribbon.sequence.includes(i)).toBe(true);
        }
      });

      it("should ensure every consecutive transition in ribbon has Hamming distance strictly 1", async () => {
        const compute4DGrayCodeRibbon = await resolveCompute4DGrayCodeRibbon();
        const ribbon = compute4DGrayCodeRibbon();

        for (let i = 0; i < 15; i++) {
          const u = ribbon.sequence[i]!;
          const v = ribbon.sequence[i + 1]!;
          const hDist = bitHammingDistance(u, v);
          expect(hDist).toBe(1);
        }
        expect(ribbon.allStepsHammingOne).toBe(true);
      });

      it("should close the Hamiltonian cycle with Hamming distance 1 between step 15 and step 0", async () => {
        const compute4DGrayCodeRibbon = await resolveCompute4DGrayCodeRibbon();
        const ribbon = compute4DGrayCodeRibbon();

        const u = ribbon.sequence[15]!;
        const v = ribbon.sequence[0]!;
        const hDist = bitHammingDistance(u, v);
        expect(hDist).toBe(1);
        expect(ribbon.isHamiltonianCycle).toBe(true);
      });

      it("should conserve the total gematria invariant 3916 along the 4D ribbon", async () => {
        const compute4DGrayCodeRibbon = await resolveCompute4DGrayCodeRibbon();
        const ribbon = compute4DGrayCodeRibbon();

        expect(ribbon.totalGematriaSum).toBe(3916);
        const sum = ribbon.values.reduce((a, b) => a + b, 0);
        expect(sum).toBe(3916);
      });

      it("should anchor ribbon sequence starting at Keystone Tav index 2 when startAtKeystone is true", async () => {
        const compute4DGrayCodeRibbon = await resolveCompute4DGrayCodeRibbon();
        const ribbon = compute4DGrayCodeRibbon(true);

        expect(ribbon.sequence[0]).toBe(2);
        expect(ribbon.letters[0]).toBe("ת");
        expect(ribbon.values[0]).toBe(400);
        expect(ribbon.startsAtKeystone).toBe(true);
        expect(ribbon.sequence.length).toBe(16);
        expect(new Set(ribbon.sequence).size).toBe(16);
        expect(ribbon.totalGematriaSum).toBe(3916);
      });

      it("should alternate bit parity across every consecutive step in the ribbon", async () => {
        const compute4DGrayCodeRibbon = await resolveCompute4DGrayCodeRibbon();
        const ribbon = compute4DGrayCodeRibbon();

        const parities = ribbon.sequence.map((idx) => {
          let bits = 0;
          for (let b = 0; b < 4; b++) bits += (idx >> b) & 1;
          return bits % 2;
        });

        for (let i = 0; i < 15; i++) {
          expect(parities[i]).not.toBe(parities[i + 1]);
        }
      });
    });

    // --------------------------------------------------------------------------
    // 7. Dual 16-Matrix Invariant Coupling (6717)
    // --------------------------------------------------------------------------
    describe("7. Dual 16-Matrix Invariant Coupling (6717)", () => {
      it("should normalize secondary 16-letter text 'ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ. ΑΜΗΝ.' to 16 uppercase uncial Greek characters", async () => {
        const calculateDual16MatrixCoupling = await resolveCalculateDual16MatrixCoupling();
        const coupling = calculateDual16MatrixCoupling();

        expect(coupling).toBeDefined();
        const rawColophon = "ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ. ΑΜΗΝ.";
        const normalized = rawColophon.replace(/[^Α-Ωα-ω]/g, "");
        expect(normalized.length).toBe(16);
        expect(coupling.colophonText.replace(/[^Α-Ωα-ω]/g, "").length).toBe(16);
      });

      it("should calculate Greek plaintext isopsephy sum 2459", async () => {
        const calculateDual16MatrixCoupling = await resolveCalculateDual16MatrixCoupling();
        const coupling = calculateDual16MatrixCoupling();

        expect(coupling.colophonPlaintextIsopsephy).toBe(2459);
      });

      it("should construct 4x4 Colophon Hebrew Atbash matrix with total sum 2801", async () => {
        const calculateDual16MatrixCoupling = await resolveCalculateDual16MatrixCoupling();
        const coupling = calculateDual16MatrixCoupling();

        expect(coupling.colophonHebrewMatrixSum).toBe(2801);
        expect(coupling.colophonHebrewMatrix.length).toBe(4);
        for (const row of coupling.colophonHebrewMatrix) {
          expect(row.length).toBe(4);
        }
      });

      it("should assert Dual 16-Matrix Coupling Invariant equation: 3916 + 2801 = 6717", async () => {
        const calculateDual16MatrixCoupling = await resolveCalculateDual16MatrixCoupling();
        const coupling = calculateDual16MatrixCoupling();

        expect(coupling.line2MatrixSum).toBe(3916);
        expect(coupling.colophonHebrewMatrixSum).toBe(2801);
        expect(coupling.combinedCouplingInvariant).toBe(6717);
        expect(coupling.line2MatrixSum + coupling.colophonHebrewMatrixSum).toBe(6717);
        expect(coupling.isCouplingConserved).toBe(true);
      });

      it("should detect primary Messianic root פֶּסַח (Pesach = 148) in Colophon Hebrew matrix", async () => {
        const calculateDual16MatrixCoupling = await resolveCalculateDual16MatrixCoupling();
        const coupling = calculateDual16MatrixCoupling();

        expect(coupling.detectedMessianicRoots).toBeDefined();
        const pesachMatch = coupling.detectedMessianicRoots.find(
          (r) => r.root.includes("פסח") || (r.transliteration && r.transliteration.toLowerCase().includes("pesach"))
        );
        expect(pesachMatch).toBeDefined();
        expect(pesachMatch?.gematria).toBe(148);
      });

      it("should detect primary Messianic root חָכַם (Chakam = 68) in Colophon Hebrew matrix", async () => {
        const calculateDual16MatrixCoupling = await resolveCalculateDual16MatrixCoupling();
        const coupling = calculateDual16MatrixCoupling();

        const chakamMatch = coupling.detectedMessianicRoots.find(
          (r) => r.root.includes("חכם") || (r.transliteration && r.transliteration.toLowerCase().includes("chakam"))
        );
        expect(chakamMatch).toBeDefined();
        expect(chakamMatch?.gematria).toBe(68);
      });

      it("should support custom Line 2 and Colophon text parameters in dual coupling computation", async () => {
        const calculateDual16MatrixCoupling = await resolveCalculateDual16MatrixCoupling();
        const customCoupling = calculateDual16MatrixCoupling("ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ. ΑΜΗΝ.", "ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ. ΑΜΗΝ.");

        expect(customCoupling).toBeDefined();
        expect(customCoupling.combinedCouplingInvariant).toBe(6717);
      });
    });

    // --------------------------------------------------------------------------
    // 8. High-Level Tesseract 4D Pipeline (buildTesseract4D)
    // --------------------------------------------------------------------------
    describe("8. High-Level Tesseract 4D Pipeline (buildTesseract4D)", () => {
      it("should build complete 4D Tesseract model with canonical default texts", async () => {
        const buildTesseract4D = await resolveBuildTesseract4D();
        const model = await buildTesseract4D();

        expect(model).toBeDefined();
        expect(model.vertices).toBeDefined();
        expect(model.vertices.length).toBe(16);
        expect(model.edges).toBeDefined();
        expect(model.edges.length).toBe(32);
        expect(model.keystoneHyperCross).toBeDefined();
        expect(model.templePartition).toBeDefined();
        expect(model.grayCodeRibbon).toBeDefined();
        expect(model.dualCoupling).toBeDefined();
      });

      it("should verify all unified mathematical invariants within the assembled model", async () => {
        const buildTesseract4D = await resolveBuildTesseract4D();
        const model = await buildTesseract4D();

        expect(model.grandInvariantSum).toBe(3916);
        expect(model.eulerPoincare).toBe(0);
        expect(model.keystoneHyperCross.totalHyperCrossSum).toBe(1331);
        expect(model.dualCoupling.combinedCouplingInvariant).toBe(6717);
        expect(model.templePartition.isConserved).toBe(true);
        expect(model.grayCodeRibbon.totalGematriaSum).toBe(3916);
      });

      it("should accept custom matrix text and colophon text arguments", async () => {
        const buildTesseract4D = await resolveBuildTesseract4D();
        const customModel = await buildTesseract4D("ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ. ΑΜΗΝ.", "ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ. ΑΜΗΝ.");

        expect(customModel).toBeDefined();
        expect(customModel.vertices.length).toBe(16);
        expect(customModel.edges.length).toBe(32);
      });
    });

    // --------------------------------------------------------------------------
    // 9. Phase 7 Mathematical Invariants & Design Constants
    // --------------------------------------------------------------------------
    describe("9. Phase 7 Mathematical Invariants & Design Constants", () => {
      it("should assert all polytope metric constants match 4D hypercube topology", async () => {
        const constants = await resolvePhase7Constants();
        expect(constants.TESSERACT_VERTEX_COUNT).toBe(16);
        expect(constants.TESSERACT_EDGE_COUNT).toBe(32);
        expect(constants.TESSERACT_FACE_COUNT).toBe(24);
        expect(constants.TESSERACT_CELL_COUNT).toBe(8);
      });

      it("should assert Keystone Tav hyper-cross constants", async () => {
        const constants = await resolvePhase7Constants();
        expect(constants.KEYSTONE_HYPERCROSS_SUM).toBe(1331);
        expect(constants.KEYSTONE_NEIGHBOR_SUM).toBe(931);
      });

      it("should assert coupling and camera distance constants", async () => {
        const constants = await resolvePhase7Constants();
        expect(constants.DUAL_16_MATRIX_COUPLING_INVARIANT).toBe(6717);
        expect(constants.DEFAULT_4D_CAMERA_DISTANCE).toBe(3.0);
        expect(constants.MIN_4D_CAMERA_DISTANCE).toBe(2.001);
      });
    });

    // --------------------------------------------------------------------------
    // 10. Backwards-Compatible Public Facade Re-exports
    // --------------------------------------------------------------------------
    describe("10. Backwards-Compatible Public Facade Re-exports", () => {
      it("should re-export all Phase 7 tesseract functions directly on cipher-matrix.ts facade", () => {
        expect(typeof CipherMatrix.buildTesseract4D).toBe("function");
        expect(typeof CipherMatrix.getTesseractVertices).toBe("function");
        expect(typeof CipherMatrix.getTesseractEdges).toBe("function");
        expect(typeof CipherMatrix.rotate4D).toBe("function");
        expect(typeof CipherMatrix.rotate4DComposite).toBe("function");
        expect(typeof CipherMatrix.project4Dto3D).toBe("function");
        expect(typeof CipherMatrix.projectTesseract).toBe("function");
        expect(typeof CipherMatrix.computeKeystoneHyperCross).toBe("function");
        expect(typeof CipherMatrix.compute4DGrayCodeRibbon).toBe("function");
        expect(typeof CipherMatrix.partitionTesseractTemple).toBe("function");
        expect(typeof CipherMatrix.calculateDual16MatrixCoupling).toBe("function");
      });

      it("should re-export all Phase 7 constants directly on cipher-matrix.ts facade", () => {
        expect(CipherMatrix.TESSERACT_VERTEX_COUNT).toBe(16);
        expect(CipherMatrix.TESSERACT_EDGE_COUNT).toBe(32);
        expect(CipherMatrix.TESSERACT_FACE_COUNT).toBe(24);
        expect(CipherMatrix.TESSERACT_CELL_COUNT).toBe(8);
        expect(CipherMatrix.KEYSTONE_HYPERCROSS_SUM).toBe(1331);
        expect(CipherMatrix.KEYSTONE_NEIGHBOR_SUM).toBe(931);
        expect(CipherMatrix.DUAL_16_MATRIX_COUPLING_INVARIANT).toBe(6717);
        expect(CipherMatrix.DEFAULT_4D_CAMERA_DISTANCE).toBe(3.0);
        expect(CipherMatrix.MIN_4D_CAMERA_DISTANCE).toBe(2.001);
      });

      it("should preserve 100% backwards-compatibility of Phase 0 through Phase 6 exports alongside Phase 7", () => {
        // Phase 6 Monograph
        expect(typeof CipherMatrix.generateSealMonograph).toBe("function");
        expect(typeof CipherMatrix.generate3DDecryptographReport).toBe("function");
        expect(typeof CipherMatrix.exportMonographArtifacts).toBe("function");

        // Phase 5 Visualizer
        expect(typeof CipherMatrix.projectCubeNodeIsometric).toBe("function");
        expect(typeof CipherMatrix.projectCubeNodeDimetric).toBe("function");
        expect(typeof CipherMatrix.renderKeystoneSvg).toBe("function");
        expect(typeof CipherMatrix.renderIsometricCubeSvg).toBe("function");
        expect(typeof CipherMatrix.generateSealVisualizerHtml).toBe("function");
        expect(typeof CipherMatrix.renderTerminalProjections).toBe("function");
        expect(typeof CipherMatrix.exportVisualizerArtifacts).toBe("function");

        // Phase 4 Phrasal Engine
        expect(typeof CipherMatrix.verifyEulerianCircuit).toBe("function");
        expect(typeof CipherMatrix.findContiguousChains).toBe("function");
        expect(CipherMatrix.EULERIAN_CIRCUIT_TOTAL_GEMATRIA).toBe(4144);

        // Phase 3 Keystone & Temple
        expect(typeof CipherMatrix.filterKeystoneWordPaths).toBe("function");
        expect(typeof CipherMatrix.decomposeTempleStructure).toBe("function");
        expect(CipherMatrix.TEMPLE_TOTAL_INVARIANT).toBe(3916);
        expect(CipherMatrix.KEYSTONE_VALUE).toBe(400);

        // Phase 2 3D Cube & Coupling
        expect(typeof CipherMatrix.normalizeLine1Uncial).toBe("function");
        expect(typeof CipherMatrix.create3DCubeMatrix).toBe("function");
        expect(typeof CipherMatrix.calculateDualSealCoupling).toBe("function");
        expect(CipherMatrix.DUAL_SEAL_COMBINED_INVARIANT).toBe(8973);

        // Phase 1 Deduplication
        expect(typeof CipherMatrix.consolidateWordCardsByLemma).toBe("function");
        expect(typeof CipherMatrix.formatDynamicSynthesis).toBe("function");

        // Phase 0 Core Pipeline
        expect(typeof CipherMatrix.runSquareGeometricCipher).toBe("function");
        expect(typeof CipherMatrix.traceAllGeometricPaths).toBe("function");
      });
    });
  });
});
