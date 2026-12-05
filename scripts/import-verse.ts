#!/usr/bin/env bun
/**
 * @file import-verse.ts
 * @description Executable script and CLI tool for auto-importing biblical versicles
 * and physical manuscript lines across ancient codices (defaulting to Codex Sinaiticus).
 *
 * Usage:
 *   # Interactive demo across canonical codex verses:
 *   bun run import-verse.ts
 *
 *   # CLI query by Book and Versicle with optional Line:
 *   bun run import-verse.ts REV 22:21 2
 *   bun run import-verse.ts REV 22:21 1
 *   bun run import-verse.ts "Revelation 22:21" 2
 *   bun run import-verse.ts JHN 1:1
 *   bun run import-verse.ts REV 1:19 2
 *   bun run import-verse.ts REV 4:1 1
 *   bun run import-verse.ts JHN 1:1 --codex vaticanus
 */

import { cyphersdk, importVerse, type CodexSiglum } from "../src/index.ts";

function formatBanner(title: string): void {
  const width = 80;
  const fill = "=".repeat(width);
  console.log(`\n${fill}`);
  console.log(`  ${title}`);
  console.log(`${fill}`);
}

function displayImportedVerse(v: ReturnType<typeof importVerse>): void {
  console.log(`\n[Manuscript Citation]`);
  console.log(`  Codex:            ${v.codexId.toUpperCase()} (${v.codexId === "sinaiticus" ? "Codex Sinaiticus, א01" : v.codexId === "vaticanus" ? "Codex Vaticanus, B03" : "Codex Alexandrinus, A02"})`);
  console.log(`  Reference:        ${v.book} ${v.chapter}:${v.verse}${v.requestedLine !== undefined ? ` (Line ${v.requestedLine})` : " (Complete Verse)"}`);
  console.log(`  Total Lines:      ${v.lineCount}`);

  if (v.selectedLine) {
    console.log(`\n[Selected Physical Line]`);
    console.log(`  Line Number:      ${v.selectedLine.lineNumber} (Column ${v.selectedLine.columnNumber})`);
    console.log(`  Raw Diplomatic:   "${v.selectedLine.rawDiplomaticText}"`);
    console.log(`  Clean Uncial:     "${v.selectedLine.uncialClean}"`);
    console.log(`  Character Count:  ${v.selectedLine.characterCount}`);
  }

  console.log(`\n[Uncial & Geometric Metrics]`);
  console.log(`  Active Text:      "${v.text}"`);
  console.log(`  Character Count:  ${v.characterCount}`);
  console.log(`  Geometric Format: ${v.geometricFormat} ${v.isSquare16 ? "(4x4 Planar Matrix Candidate)" : v.isCube27 ? "(3x3x3 Volumetric Cube Candidate)" : v.isSquare25 ? "(5x5 Expanded Matrix Candidate)" : ""}`);
  console.log(`  Combined Uncial:  "${v.combinedUncial}"`);
  console.log(`  SDK Diagnostic:   ${v.toString()}`);
}

async function main(): Promise<void> {
  const rawArgs = process.argv.slice(2);

  // Parse optional --codex flag
  let codexId: CodexSiglum = "sinaiticus";
  const codexIdx = rawArgs.indexOf("--codex");
  if (codexIdx !== -1 && rawArgs[codexIdx + 1]) {
    const val = rawArgs[codexIdx + 1]!.toLowerCase();
    if (["sinaiticus", "alexandrinus", "vaticanus"].includes(val)) {
      codexId = val as CodexSiglum;
    }
    rawArgs.splice(codexIdx, 2);
  }

  // CLI Mode: User passed arguments e.g. "REV 22:21 2" or "REV" "22" "21" "2"
  if (rawArgs.length > 0) {
    formatBanner(`CODEX AUTO-IMPORT: ${rawArgs.join(" ").toUpperCase()}`);

    try {
      let result;
      if (rawArgs.length === 1) {
        // e.g. "REV 22:21"
        const parts = rawArgs[0]!.split(/\s+/);
        if (parts.length === 2) {
          result = cyphersdk.importVerse({ book: parts[0]!, verse: parts[1]!, codexId });
        } else {
          result = cyphersdk.importVerse({ book: rawArgs[0]!, codexId });
        }
      } else if (rawArgs.length === 2) {
        // e.g. "REV" "22:21" or "REV 22:21" "2"
        const secondArg = rawArgs[1]!;
        if (!isNaN(parseInt(secondArg, 10)) && !secondArg.includes(":")) {
          // "REV 22:21" 2
          const parts = rawArgs[0]!.split(/\s+/);
          result = cyphersdk.importVerse({ book: parts[0]!, verse: parts[1]!, line: parseInt(secondArg, 10), codexId });
        } else {
          // "REV" "22:21"
          result = cyphersdk.importVerse({ book: rawArgs[0]!, verse: secondArg, codexId });
        }
      } else if (rawArgs.length === 3) {
        // e.g. "REV" "22:21" "2" or "REV" "22" "21"
        const secondArg = rawArgs[1]!;
        const thirdArg = rawArgs[2]!;
        if (secondArg.includes(":")) {
          // "REV" "22:21" 2
          result = cyphersdk.importVerse({ book: rawArgs[0]!, verse: secondArg, line: parseInt(thirdArg, 10), codexId });
        } else {
          // "REV" 22 21
          result = cyphersdk.importVerse({
            book: rawArgs[0]!,
            chapter: parseInt(secondArg, 10),
            verse: parseInt(thirdArg, 10),
            codexId
          });
        }
      } else {
        // e.g. "REV" 22 21 2
        result = cyphersdk.importVerse({
          book: rawArgs[0]!,
          chapter: parseInt(rawArgs[1]!, 10),
          verse: parseInt(rawArgs[2]!, 10),
          line: parseInt(rawArgs[3]!, 10),
          codexId
        });
      }

      displayImportedVerse(result);
      console.log("\n✔ Successfully imported verse.\n");
      return;
    } catch (err) {
      console.error(`\n❌ Error importing verse: ${err instanceof Error ? err.message : String(err)}\n`);
      process.exit(1);
    }
  }

  // Demonstration Mode: Run canonical suite across Codex Sinaiticus
  formatBanner("CODEX SINAITICUS VERSE & VERSICLE AUTO-IMPORT DEMONSTRATION");
  console.log("The cyphersdk.importVerse() method auto-imports biblical versicles");
  console.log("and individual physical manuscript lines, defaulting to Codex Sinaiticus.");

  // Demo 1: Revelation 22:21 Line 2 (The 4x4 Keystone Matrix Seal)
  console.log("\n================================================================================");
  console.log("EXAMPLE 1: Revelation 22:21 Line 2 (4x4 Planar Keystone Matrix)");
  console.log("Code: cyphersdk.importVerse('REV', 22, 21, 2)");
  const rev22Line2 = cyphersdk.importVerse("REV", 22, 21, 2);
  displayImportedVerse(rev22Line2);

  // Demo 2: Revelation 22:21 Line 1 (The 3x3x3 Volumetric Cube of Grace)
  console.log("\n================================================================================");
  console.log("EXAMPLE 2: Revelation 22:21 Line 1 (3x3x3 Volumetric Cube of Grace)");
  console.log("Code: cyphersdk.importVerse('REV', 22, 21, 1)");
  const rev22Line1 = cyphersdk.importVerse("REV", 22, 21, 1);
  displayImportedVerse(rev22Line1);

  // Demo 3: Revelation 22:21 Complete Verse (All lines combined)
  console.log("\n================================================================================");
  console.log("EXAMPLE 3: Revelation 22:21 Complete Versicle (All Lines Combined)");
  console.log("Code: cyphersdk.importVerse('REV', '22:21')");
  const rev22Full = cyphersdk.importVerse("REV", "22:21");
  displayImportedVerse(rev22Full);

  // Demo 4: Revelation 1:19 Line 2 (Line 136 in Sinaiticus, starts with META)
  console.log("\n================================================================================");
  console.log("EXAMPLE 4: Revelation 1:19 Line 2 (Line 136 in Sinaiticus - 'ΜΕΤΑΤΑΥΤΑΤΟΜΥΣΤΗ')");
  console.log("Code: cyphersdk.importVersicle('Revelation 1:19', 2)");
  const rev1Line2 = cyphersdk.importVersicle("Revelation 1:19", 2);
  displayImportedVerse(rev1Line2);

  // Demo 5: John 1:1 from Codex Vaticanus
  console.log("\n================================================================================");
  console.log("EXAMPLE 5: John 1:1 from Codex Vaticanus (B03)");
  console.log("Code: cyphersdk.importVerse({ book: 'JHN', verse: '1:1', codexId: 'vaticanus' })");
  const jhnVat = cyphersdk.importVerse({ book: "JHN", verse: "1:1", codexId: "vaticanus" });
  displayImportedVerse(jhnVat);

  console.log("\n================================================================================");
  console.log("✔ ALL AUTO-IMPORT DEMONSTRATIONS COMPLETED SUCCESSFULLY.");
  console.log("================================================================================\n");
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
