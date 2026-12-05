#!/usr/bin/env bun
import { join } from "path";
import { calculate } from "./calculator.ts";
import {
  splitByZeroWords,
  saveReport,
  type ZeroSplitResult,
  type ZeroWordChunk,
  type BoundaryWordsResult
} from "./digit-converter.ts";
import {
  runSquareGeometricCipher,
  formatCipherReport,
  generateCipherFilename,
  saveCipherReport,
  calculateKeystoneRadiance,
  getCanonicalKeystoneWords,
  formatKeystoneReport,
  decomposeTempleStructure,
  formatTempleReport,
  renderTerminalProjections,
  exportVisualizerArtifacts,
  run3DCubeCipher,
  LINE_1_CANONICAL_UNCIAL,
  verifyEulerianCircuit,
  generateHamiltonianSentences,
  getCanonical46ChainedPhrases,
  exportPhrasesDocument,
  calculateDualSealCoupling,
  exportMonographArtifacts,
  buildTesseract4D,
  startVisualizerServer
} from "./cipher-matrix.ts";

function printHelp() {
  console.log(`
Usage:
  bun run cli.ts <number> [number2] ...
  bun run cli.ts --digits <number> [--output <file>] [--verbose] [--word <N>]
  bun run cli.ts --cipher [text] [--mirror <horizontal|vertical|both|none>] [--output <file>]
  bun run cli.ts --cube [text]
  bun run cli.ts --keystone [--output <file>]
  bun run cli.ts --temple [--output <file>]
  bun run cli.ts --phrases
  bun run cli.ts --dual-seal
  bun run cli.ts --monograph [--output <dir>]
  bun run cli.ts --plot [--output <dir>]
  bun run cli.ts --visualizer [--output <dir>]
  bun run cli.ts --tesseract
  bun run cli.ts --serve [port]
  bun run cli.ts --mathbox [port]
  
Examples:
  bun run cli.ts 25
  bun run cli.ts 1 15 25 666 777 999
  bun run cli.ts --digits 120340560
  bun run cli.ts --digits 3140150920780 --output analysis.txt
  bun run cli.ts --cipher "ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ. ΑΜΗΝ."
  bun run cli.ts --cipher
  bun run cli.ts --cube
  bun run cli.ts --keystone
  bun run cli.ts --temple
  bun run cli.ts --phrases
  bun run cli.ts --dual-seal
  bun run cli.ts --monograph
  bun run cli.ts --plot
  bun run cli.ts --visualizer
  bun run cli.ts --tesseract
  bun run cli.ts --serve 3000
  `);
}

function formatGloss(def: string, maxLen = 30): string {
  const clean = def.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
  const firstClause = clean.split(/[;,]/)[0] || clean;
  return firstClause.length > maxLen ? `${firstClause.slice(0, maxLen - 3)}...` : firstClause;
}

function formatCompactBoundary(b: BoundaryWordsResult | undefined): string {
  if (!b) return "none";
  const fwdStr = b.forward.matches.length > 0
    ? b.forward.matches.slice(0, 3).map(m => `${m.strong_number || ""} ${m.lemma} (${formatGloss(m.definition, 18)})`).join(", ") + (b.forward.totalMatches > 3 ? ` (+${b.forward.totalMatches - 3} more)` : "")
    : "none";
  const revStr = b.reverse.matches.length > 0
    ? b.reverse.matches.slice(0, 3).map(m => `${m.strong_number || ""} ${m.lemma} (${formatGloss(m.definition, 18)})`).join(", ") + (b.reverse.totalMatches > 3 ? ` (+${b.reverse.totalMatches - 3} more)` : "")
    : "none";
  return `[${b.forward.pattern}] ${fwdStr} | [${b.reverse.pattern}] ${revStr}`;
}

async function displayDigitResult(
  res: ZeroSplitResult,
  verbose = false,
  focusWord?: number,
  outputFile = "output.txt"
) {
  console.log(`======================================================================`);
  console.log(`Digit-Wise Zero-Interval Analysis (Hebrew, Aramaic, Greek, Latin)`);
  console.log(`Input: ${res.totalDigits} digits | Zeros Detected: ${res.totalZeros} -> Formed Words: ${res.totalWords}`);
  console.log(`----------------------------------------------------------------------`);
  console.log(`Interval Vector: [${res.intervalVector.join(", ")}]`);
  console.log(`Full Hebrew Sentence:  ${res.fullHebrewSentence}`);
  console.log(`Full Aramaic Sentence: ${res.fullAramaicSentence}`);
  console.log(`Full Greek Sentence:   ${res.fullGreekSentence}`);
  console.log(`Full Latin Sentence:   ${res.fullLatinSentence}`);
  if (res.trailingDigits) {
    console.log(`Unsealed Buffer: ${res.trailingDigits} (${res.trailingDigits.length} digits awaiting next zero)`);
  }
  console.log(`======================================================================\n`);

  if (res.totalWords === 0) {
    console.log(`No zeroes detected in input. No sealed words formed.\n`);
    await saveReport(res, outputFile);
    console.log(`[Output File]: Full analysis saved to "${outputFile}"\n`);
    return;
  }

  const wordsToDisplay = focusWord !== undefined
    ? res.words.filter(w => w.chunkIndex === focusWord)
    : res.words;

  if (focusWord !== undefined && wordsToDisplay.length === 0) {
    console.log(`Word index ${focusWord} out of range (1 to ${res.totalWords}).\n`);
    return;
  }

  for (const w of wordsToDisplay) {
    const note = w.distanceGematria.symbolicNote ? ` (${w.distanceGematria.symbolicNote})` : "";
    console.log(
      `[Word ${w.chunkIndex} of ${res.totalWords}] Sealed at index ${w.zeroIndex} | Distance: ${w.distance} (Hebrew: ${w.distanceGematria.hebrewNumeral}${note} | Greek: ${w.distanceGematria.greekNumeral})`
    );
    console.log(`  Raw Digits:    ${w.digits}`);
    console.log(`  Hebrew  (RTL): ${w.hebrew.word}  [${w.hebrew.spaced}]`);
    console.log(`  Aramaic (RTL): ${w.aramaic.word}  [${w.aramaic.spaced}]`);
    console.log(`  Greek   (LTR): ${w.greek.word}  [${w.greek.spaced}]`);
    console.log(`  Latin   (LTR): ${w.latin.word}  [${w.latin.spaced}]`);
    console.log(`  Digit Sum:     ${w.digitSum} | Digital Root: ${w.digitalRoot}`);

    // Exact matches
    if (w.hebrew.dictionaryMatches.length > 0) {
      const match = w.hebrew.dictionaryMatches[0]!;
      console.log(`  Hebrew Match:  ${match.strong_number || match.lemma} ${match.lemma} - ${formatGloss(match.definition, 50)}`);
    }
    if (w.aramaic.dictionaryMatches.length > 0) {
      const match = w.aramaic.dictionaryMatches[0]!;
      console.log(`  Aramaic Match: ${match.strong_number || match.lemma} ${match.lemma} - ${formatGloss(match.definition, 50)}`);
    }
    if (w.greek.dictionaryMatches.length > 0) {
      const match = w.greek.dictionaryMatches[0]!;
      console.log(`  Greek Match:   ${match.strong_number || match.lemma} ${match.lemma} - ${formatGloss(match.definition, 50)}`);
    }
    if (w.latin.dictionaryMatches.length > 0) {
      const match = w.latin.dictionaryMatches[0]!;
      console.log(`  Latin Match:   ${match.strong_number || match.lemma} ${match.lemma} - ${formatGloss(match.definition, 50)}`);
    }

    if (verbose) {
      // Detailed multi-line boundary words
      const langs = [
        { label: "Hebrew", data: w.hebrew },
        { label: "Aramaic", data: w.aramaic },
        { label: "Greek", data: w.greek },
        { label: "Latin", data: w.latin }
      ];
      for (const { label, data } of langs) {
        if (data.boundaryWords && (data.boundaryWords.forward.matches.length > 0 || data.boundaryWords.reverse.matches.length > 0)) {
          const bw = data.boundaryWords;
          console.log(`  ${label} Boundaries (${bw.forward.startLetter.name} [${bw.forward.startLetter.symbol}] & ${bw.forward.endLetter.name} [${bw.forward.endLetter.symbol}]):`);
          if (bw.forward.matches.length > 0) {
            console.log(`    Forward [${bw.forward.pattern}]:`);
            bw.forward.matches.slice(0, 4).forEach(m => {
              console.log(`      • ${m.strong_number || ""} ${m.lemma} - ${formatGloss(m.definition, 50)}`);
            });
          }
          if (bw.reverse.matches.length > 0) {
            console.log(`    Reverse [${bw.reverse.pattern}]:`);
            bw.reverse.matches.slice(0, 4).forEach(m => {
              console.log(`      • ${m.strong_number || ""} ${m.lemma} - ${formatGloss(m.definition, 50)}`);
            });
          }
        }
      }
    } else {
      // Compact one-line boundary summaries
      console.log(`  Hebrew Boundaries:  ${formatCompactBoundary(w.hebrew.boundaryWords)}`);
      console.log(`  Aramaic Boundaries: ${formatCompactBoundary(w.aramaic.boundaryWords)}`);
      console.log(`  Greek Boundaries:   ${formatCompactBoundary(w.greek.boundaryWords)}`);
      console.log(`  Latin Boundaries:   ${formatCompactBoundary(w.latin.boundaryWords)}`);
    }
    console.log();
  }

  // Save complete report file
  await saveReport(res, outputFile);

  // Summary footer
  console.log(`======================================================================`);
  console.log(`Full Hebrew Sentence:  ${res.fullHebrewSentence}`);
  console.log(`Full Aramaic Sentence: ${res.fullAramaicSentence}`);
  console.log(`Full Greek Sentence:   ${res.fullGreekSentence}`);
  console.log(`Full Latin Sentence:   ${res.fullLatinSentence}`);
  console.log(`Interval Vector (Distances): [${res.intervalVector.join(", ")}]`);
  console.log(`[Output File]: Complete unabridged analysis saved to "${outputFile}"`);
  console.log(`======================================================================\n`);
}

function displayStandardResult(num: number) {
  const result = calculate(num);

  console.log(`========================================`);
  console.log(`Number: ${result.number}`);
  console.log(`----------------------------------------`);
  console.log(`Hebrew: ${result.hebrew.numeral}  (plain: ${result.hebrew.plain})`);
  console.log(
    `  Breakdown: ${result.hebrew.breakdown
      .map(b => `${b.symbol} [${b.name}: ${b.value}]`)
      .join(" + ")}`
  );
  console.log(`Greek:  ${result.greek.numeral}  (plain: ${result.greek.plain})`);
  console.log(
    `  Breakdown: ${result.greek.breakdown
      .map(b => `${b.symbol} [${b.name}: ${b.value}]`)
      .join(" + ")}`
  );
  console.log(`========================================\n`);
}

async function main() {
  const rawArgs = process.argv.slice(2);

  if (rawArgs.length === 0 || rawArgs.includes("--help") || rawArgs.includes("-h")) {
    if (!process.stdin.isTTY) {
      const input = await Bun.stdin.text();
      const cleaned = input.trim();
      if (cleaned.length > 0) {
        await displayDigitResult(splitByZeroWords(cleaned));
        return;
      }
    }
    console.log("Showing demonstration examples:\n");
    for (const num of [1, 15, 16, 25, 42, 666, 777, 999, 2024]) {
      displayStandardResult(num);
    }
    printHelp();
    return;
  }

  const verbose = rawArgs.includes("--verbose") || rawArgs.includes("-v");
  const wordIdx = Math.max(rawArgs.indexOf("--word"), rawArgs.indexOf("-w"));
  const focusWord = wordIdx !== -1 && rawArgs[wordIdx + 1] ? parseInt(rawArgs[wordIdx + 1]!, 10) : undefined;

  const outputIdx = Math.max(rawArgs.indexOf("--output"), rawArgs.indexOf("-o"));
  const outputFile = outputIdx !== -1 && rawArgs[outputIdx + 1] ? rawArgs[outputIdx + 1]! : "output.txt";

  const cipherIdx = Math.max(rawArgs.indexOf("--cipher"), rawArgs.indexOf("-c"));
  if (cipherIdx !== -1) {
    let cipherInput = rawArgs[cipherIdx + 1];
    if (!cipherInput || cipherInput.startsWith("-")) {
      cipherInput = "ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ. ΑΜΗΝ."; // Default Sinaiticus Revelation 22:21 Line 2
    }
    const mirrorIdx = rawArgs.indexOf("--mirror");
    const mirrorAxis =
      mirrorIdx !== -1 && ["horizontal", "vertical", "both", "none"].includes(rawArgs[mirrorIdx + 1] || "")
        ? (rawArgs[mirrorIdx + 1] as "horizontal" | "vertical" | "both" | "none")
        : "horizontal";

    const cipherRes = runSquareGeometricCipher(cipherInput, { mirrorAxis });
    const reportStr = formatCipherReport(cipherRes);
    console.log(reportStr);

    // Generate output files: Primary (4 & 3 letters) and Secondary (2 letters)
    const targetFile =
      outputIdx !== -1 && rawArgs[outputIdx + 1]
        ? rawArgs[outputIdx + 1]!
        : generateCipherFilename(cipherInput);

    const savedFiles = await saveCipherReport(cipherRes, targetFile);
    console.log(`[Output File - Full Analysis]:           Automatically saved to "${savedFiles.primaryPath}"`);
    console.log(`[Output File - Direct Method Words]:     Automatically saved to "${savedFiles.directWordsPath}" (and direct_words.txt)`);
    console.log(`[Output File - Alpha-Omega Words]:       Automatically saved to "${savedFiles.alphaOmegaWordsPath}" (and alpha_omega_words.txt)`);
    console.log(`[Output File - 2-Letter Words]:          Automatically saved to "${savedFiles.twoLetterPath}"\n`);
    return;
  }

  let handled = false;

  const cubeIdx = rawArgs.indexOf("--cube");
  if (cubeIdx !== -1) {
    handled = true;
    let cubeInput = rawArgs[cubeIdx + 1];
    if (!cubeInput || cubeInput.startsWith("-")) {
      cubeInput = LINE_1_CANONICAL_UNCIAL;
    }
    const cubeRes = run3DCubeCipher(cubeInput);
    console.log("======================================================================");
    console.log("LINE 1 3D CUBE OF GRACE ANALYSIS (3x3x3 = 27 Cells)");
    console.log("======================================================================");
    console.log(`Input Text: "${cubeRes.rawText}"`);
    console.log(`Uncial Sequence: ${cubeRes.uncial} (Length: ${cubeRes.uncial.length})\n`);
    console.log("Layer Slices & Isopsephy Sums:");
    console.log(`  Layer 0 (Top Floor, z=0):        Sum: ${cubeRes.layerSums.layer0}`);
    console.log(`  Layer 1 (Centroid Floor, z=1):   Sum: ${cubeRes.layerSums.layer1}`);
    console.log(`  Layer 2 (Foundation Floor, z=2): Sum: ${cubeRes.layerSums.layer2}`);
    console.log("----------------------------------------------------------------------");
    console.log(`Grand Total Sum (Greek Plaintext): ${cubeRes.grandTotal}`);
    console.log(`Centroid Node: (1, 1, 1) '${cubeRes.centroid.char}' (Value: ${cubeRes.centroid.value})`);
    console.log("----------------------------------------------------------------------");
    console.log("Space Diagonals (Corner-to-Corner via Centroid):");
    for (const diag of cubeRes.spaceDiagonals.filter(d => d.direction === "FORWARD")) {
      console.log(`  Diagonal ${diag.axis}: ${diag.path} [${diag.numericalSequence}]`);
    }
    console.log(`\nTotal 3D Ray Trajectories Traced: ${cubeRes.rays.length}`);
    console.log("======================================================================\n");
  }

  if (rawArgs.includes("--keystone")) {
    handled = true;
    const radiance = calculateKeystoneRadiance();
    const words = getCanonicalKeystoneWords();
    const report = formatKeystoneReport(radiance, words);
    console.log(report);
    if (outputIdx !== -1 && rawArgs[outputIdx + 1]) {
      await Bun.write(rawArgs[outputIdx + 1]!, report);
      console.log(`[Output File]: Keystone report saved to "${rawArgs[outputIdx + 1]}"\n`);
    }
  }

  if (rawArgs.includes("--temple")) {
    handled = true;
    const temple = decomposeTempleStructure();
    const report = formatTempleReport(temple);
    console.log(report);
    if (outputIdx !== -1 && rawArgs[outputIdx + 1]) {
      await Bun.write(rawArgs[outputIdx + 1]!, report);
      console.log(`[Output File]: Temple report saved to "${rawArgs[outputIdx + 1]}"\n`);
    }
  }

  if (rawArgs.includes("--phrases")) {
    handled = true;
    const circuit = verifyEulerianCircuit();
    const sentences = generateHamiltonianSentences();
    const chained = getCanonical46ChainedPhrases();
    console.log("======================================================================");
    console.log("LINE 2 CONTINUOUS PHRASAL ORACLE & EULERIAN CIRCUIT");
    console.log("======================================================================");
    console.log(`Eulerian Circuit Status: ${circuit.isClosedLoop ? "CLOSED VALID CIRCUIT" : "INVALID"}`);
    console.log(`Circuit Node Count:      ${circuit.nodes.length}`);
    console.log(`Circuit Total Gematria:  ${circuit.totalGematria}`);
    console.log("----------------------------------------------------------------------");
    console.log("4 Continuous Hamiltonian Sentences (Boustrophedon):");
    console.log(`  1. Reverse Rows:       ${sentences.reverseRow.name}: ${sentences.reverseRow.letters}`);
    console.log(`  2. Reverse Columns:    ${sentences.reverseCol.name}: ${sentences.reverseCol.letters}`);
    console.log(`  3. Forward Columns:    ${sentences.forwardCol.name}: ${sentences.forwardCol.letters}`);
    console.log(`  4. Central Core:       ${sentences.centralCore.name}: ${sentences.centralCore.letters}`);
    console.log("----------------------------------------------------------------------");
    console.log(`Canonical Contiguous Chained Phrases: ${chained.length}`);
    console.log("======================================================================\n");
    const targetDir = outputIdx !== -1 && rawArgs[outputIdx + 1] ? rawArgs[outputIdx + 1]! : process.cwd();
    exportPhrasesDocument([
      join(targetDir, "phrases.txt"),
      join(targetDir, "ΜΕΤΑ_ΤΩΝ_ΑΓΙΩΝ_ΑΜΗΝ_phrases.txt")
    ]);
  }

  if (rawArgs.includes("--dual-seal")) {
    handled = true;
    const coupling = calculateDualSealCoupling();
    console.log("======================================================================");
    console.log("DUAL-SEAL INTERLOCK COUPLING TENSOR ANALYSIS (Revelation 22:21)");
    console.log("======================================================================");
    console.log(`Line 1 3D Cube Plaintext Sum:   ${coupling.cubePlaintextSum}`);
    console.log(`Line 2 2D Matrix Atbash Sum:     ${coupling.matrixAtbashSum}`);
    console.log(`Combined Master Invariant:       ${coupling.cubePlaintextSum} + ${coupling.matrixAtbashSum} = ${coupling.combinedInvariant}`);
    console.log(`Invariant Satisfied:             ${coupling.isInvariantSatisfied}`);
    console.log("----------------------------------------------------------------------");
    console.log(`Line 1 3D Cube Atbash Sum:       ${coupling.cubeAtbashSum}`);
    console.log(`Line 2 2D Matrix Plaintext Sum:  ${coupling.matrixPlaintextSum}`);
    console.log(`Reciprocal Square Energy:        ${coupling.cubeAtbashSum} + ${coupling.matrixPlaintextSum} = ${coupling.reciprocalEnergy} = 65^2`);
    console.log(`Reciprocal Square Satisfied:     ${coupling.isReciprocalSquare}`);
    console.log("----------------------------------------------------------------------");
    console.log(`Line 1 Centroid Node (1, 1, 1):  '${coupling.cubeCentroid.char}' (Value: ${coupling.cubeCentroid.value})`);
    console.log(`Line 2 Keystone Node (0, 2):     '${coupling.matrixKeystone.char}' (Value: ${coupling.matrixKeystone.value})`);
    console.log(`Da'at Interlock Energy:          ${coupling.cubeCentroid.value} + ${coupling.matrixKeystone.value} = ${coupling.interlockEnergy}`);
    console.log(`Coupling Vector:                 (${coupling.couplingVector.from.z}, ${coupling.couplingVector.from.y}, ${coupling.couplingVector.from.x}) -> (${coupling.couplingVector.to.row}, ${coupling.couplingVector.to.col})`);
    console.log("======================================================================\n");

    const targetDir = outputIdx !== -1 && rawArgs[outputIdx + 1] ? rawArgs[outputIdx + 1]! : process.cwd();
    await exportMonographArtifacts(targetDir);
    exportPhrasesDocument([
      join(targetDir, "phrases.txt"),
      join(targetDir, "ΜΕΤΑ_ΤΩΝ_ΑΓΙΩΝ_ΑΜΗΝ_phrases.txt")
    ]);
  }

  if (rawArgs.includes("--monograph")) {
    handled = true;
    const targetDir = outputIdx !== -1 && rawArgs[outputIdx + 1] ? rawArgs[outputIdx + 1]! : process.cwd();
    const artifacts = await exportMonographArtifacts(targetDir);
    console.log("======================================================================");
    console.log("ACADEMIC MONOGRAPH & 3D DECRYPTOGRAPH EXPORT COMPLETE");
    console.log("======================================================================");
    console.log(`Output Directory:           ${artifacts.outputDir}`);
    console.log(`Academic Monograph:         ${artifacts.monographPath}`);
    console.log(`3D Decryptograph Report:    ${artifacts.decryptographPath}`);
    console.log(`Combined Invariant (8973):  ${artifacts.combinedInvariant} (Valid: ${artifacts.isInvariantValid})`);
    console.log(`Line 1 Cube Sum (5057):     ${artifacts.line1CubeSum}`);
    console.log(`Line 2 Matrix Sum (3916):   ${artifacts.line2MatrixSum}`);
    console.log("======================================================================\n");
  }

  if (rawArgs.includes("--visualizer") || rawArgs.includes("--seal") || rawArgs.includes("--plot")) {
    handled = true;
    const termProj = renderTerminalProjections();
    console.log(termProj.fullReport);
    const targetDir = outputIdx !== -1 && rawArgs[outputIdx + 1] ? rawArgs[outputIdx + 1]! : process.cwd();
    const artifacts = exportVisualizerArtifacts(targetDir);
    console.log(`\n[Visualizer Artifacts Exported]:`);
    console.log(`  HTML Visualizer:  ${artifacts.htmlPath}`);
    console.log(`  Keystone 2D SVG:  ${artifacts.keystoneSvgPath}`);
    console.log(`  3D Cube SVG:      ${artifacts.cubeSvgPath}\n`);
  }

  if (rawArgs.includes("--tesseract")) {
    handled = true;
    const model = buildTesseract4D();
    console.log("======================================================================");
    console.log("4D TESSERACT (HYPERCUBE 2^4 = 16) ENGINE SPECIFICATION");
    console.log("======================================================================");
    console.log(`Geometric Configuration:       ${model.vertices.length} Vertices, ${model.edges.length} Edges, 24 Faces, 8 Cubic Cells`);
    console.log("Euler-Poincaré Characteristic: V - E + F - C = 16 - 32 + 24 - 8 = 0");
    console.log(`Keystone Hyper-Cross Sum:     ${model.keystoneHyperCross.totalHyperCrossSum} = 11³ (Neighbor Sum: ${model.keystoneHyperCross.neighborSum})`);
    console.log(`4D Gray Code Ribbon Sum:      ${model.grayCodeRibbon.totalGematriaSum} (Hamiltonian Cycle)`);
    console.log(`Temple Partition Invariant:   Outer ${model.templePartition.outerWall.consecratedSum} + Inner ${model.templePartition.innerSanctuary.consecratedSum} = ${model.templePartition.grandTotalSum}`);
    console.log(`Dual 16-Matrix Coupling:      Line 2 (${model.dualCoupling.line2MatrixSum}) + Colophon (${model.dualCoupling.colophonHebrewMatrixSum}) = ${model.dualCoupling.combinedCouplingInvariant}`);
    console.log("4D Rotation Planes:           XY, XZ, YZ, XW, YW, ZW");
    console.log("Stereographic / Perspective:  4D -> 3D -> 2D Projection Active");
    console.log("======================================================================\n");
  }

  if (rawArgs.includes("--serve") || rawArgs.includes("--mathbox")) {
    handled = true;
    const serveIdx = Math.max(rawArgs.indexOf("--serve"), rawArgs.indexOf("--mathbox"));
    let port: number | undefined = undefined;
    if (rawArgs[serveIdx + 1] && !rawArgs[serveIdx + 1]!.startsWith("-")) {
      const parsedPort = parseInt(rawArgs[serveIdx + 1]!, 10);
      if (!isNaN(parsedPort)) {
        port = parsedPort;
      }
    }
    const server = startVisualizerServer({ port });
    console.log("======================================================================");
    console.log("LOCAL VISUALIZER HTTP SERVER ACTIVE");
    console.log("======================================================================");
    console.log(`Server URL:          ${server.url}`);
    console.log(`Cipher Game Canvas:  ${server.url}game`);
    console.log(`MathBox Explorer:    ${server.url}`);
    console.log(`Three.js Visualizer: ${server.url}three`);
    console.log(`4D Tesseract SVG:    ${server.url}tesseract`);
    console.log(`Health Check:        ${server.url}health`);
    console.log("======================================================================\n");
    console.log("Press Ctrl+C to stop.\n");
  }

  if (handled) {
    return;
  }

  const digitsIdx = Math.max(rawArgs.indexOf("--digits"), rawArgs.indexOf("-d"));
  if (digitsIdx !== -1) {
    const digitInput = rawArgs[digitsIdx + 1];
    if (!digitInput) {
      console.error("Error: --digits requires a number or digit string");
      return;
    }
    await displayDigitResult(splitByZeroWords(digitInput), verbose, focusWord, outputFile);
    return;
  }

  const numbers = rawArgs.filter(arg => !arg.startsWith("-"));
  for (const arg of numbers) {
    if (arg.length > 15) {
      await displayDigitResult(splitByZeroWords(arg), verbose, focusWord, outputFile);
    } else {
      const num = parseInt(arg, 10);
      if (isNaN(num)) {
        console.error(`Invalid number: ${arg}`);
        continue;
      }
      displayStandardResult(num);
    }
  }
}

main().catch(console.error);
