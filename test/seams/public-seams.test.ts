/**
 * @file BDD Outside-In Behavioral Specification: Exhaustive Public Seams End-to-End Suite
 * @module @geometry/matrix-sdk/test/seams/public-seams
 *
 * ## The 50-Step Deciphering Lifecycle: Step 50 (System Certification)
 *
 * Validates that all 60 historical ciphers across 8 paradigms, all 50 lifecycle steps,
 * and all 5 advanced cryptanalytic subsystems are accessible exclusively through the published
 * public seams of `@geometry/matrix-sdk`.
 *
 * ### Mathematical Invariants:
 * 1. **Grand Total:** $\sum M_{i,j} = 3916$
 * 2. **Corner Sum:** $M_{0,0} + M_{0,3} + M_{3,0} + M_{3,3} = 1690$
 * 3. **Anti-Diagonal:** $\sum_{i=0}^3 M_{i, 3-i} = 92$
 * 4. **Ring Closure:** $\text{mod}_{22}(n) \in [0, 21]$
 *
 * @example
 * ```bash
 * bun test test/seams/public-seams.test.ts
 * ```
 */

import { describe, it, expect } from "bun:test";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import {
  CipherSDK,
  cyphersdk,
  CipherWord,
  safeMod22,
  WordGroup,
  Phrase,
  newPhrase,
  Grid,
  RecipeExecutor,
  executeRecipe,
  BranchingHistoryEngine,
  provisionLibSqlSession,
  extractDifferentialKey,
  importVerse,
  importVersicle,
  CANONICAL_CIPHER_MATRIX,
  calculateGrandTotal,
  calculateCornerSum,
  calculateAntiDiagonal,
  calculateMainDiagonal,
  auditGrandInvariants,
  build60CipherCatalog,
  build50LifecycleStepsCatalog,
  build5AdvancedSystemsCatalog,
  verifyPublicSeams,
  type CipherTestDescriptor,
  type LifecycleStepDescriptor,
  type AdvancedSystemDescriptor,
  type GrandInvariantReport,
  type PublicSeamVerificationSummary,
} from "../../src/index.ts";

describe("TB-136: Exhaustive Public Seam End-to-End Integration Suite", () => {
  // Scenario 1: Public Seam Import Purity Scenario
  describe("Scenario 1: Public Seam Import Purity Scenario", () => {
    it("should export master facade entities without internal file path dependencies", () => {
      expect(CipherSDK).toBeDefined();
      expect(cyphersdk).toBeDefined();
      expect(CipherWord).toBeDefined();
      expect(safeMod22).toBeDefined();
      expect(WordGroup).toBeDefined();
      expect(Phrase).toBeDefined();
      expect(newPhrase).toBeDefined();
      expect(Grid).toBeDefined();
      expect(RecipeExecutor).toBeDefined();
      expect(executeRecipe).toBeDefined();
      expect(BranchingHistoryEngine).toBeDefined();
      expect(provisionLibSqlSession).toBeDefined();
      expect(extractDifferentialKey).toBeDefined();
      expect(importVerse).toBeDefined();
      expect(importVersicle).toBeDefined();
      expect(cyphersdk.importVerse).toBeDefined();
      expect(cyphersdk.importVersicle).toBeDefined();
      expect(verifyPublicSeams).toBeDefined();
    });

    it("should verify this test file only imports from the public entrypoint", () => {
      const thisFilePath = resolve(process.cwd(), "test/seams/public-seams.test.ts");
      expect(existsSync(thisFilePath)).toBe(true);

      const content = readFileSync(thisFilePath, "utf-8");
      const importMatches = [...content.matchAll(/from\s+["']([^"']+)["']/g)];
      expect(importMatches.length).toBeGreaterThan(0);

      for (const match of importMatches) {
        const specifier = match[1] ?? "";
        // Must only import from bun:test, node:*, or ../../src/index.ts
        const isBunTest = specifier === "bun:test";
        const isNode = specifier.startsWith("node:");
        const isPublicEntry = specifier === "../../src/index.ts";
        const isTypes = specifier.includes("public-seams.types.ts");

        expect(isBunTest || isNode || isPublicEntry || isTypes).toBe(true);
      }
    });
  });

  // Scenario 2: 60 Historical Ciphers Coverage Scenario
  describe("Scenario 2: 60 Historical Ciphers Coverage Scenario", () => {
    it("should execute all 60 historical ciphers across 8 paradigms without throwing", async () => {
      const catalog = build60CipherCatalog();
      expect(catalog.length).toBe(60);

      // Paradigms 1 through 8
      const paradigmCounts: Record<number, number> = {};
      for (const desc of catalog) {
        paradigmCounts[desc.paradigm] = (paradigmCounts[desc.paradigm] ?? 0) + 1;
        const result = await Promise.resolve(desc.verify());
        expect(result).toBe(true);
      }

      // Check paradigm coverage
      expect(paradigmCounts[1]).toBe(7);  // Monoalphabetic & Involutions
      expect(paradigmCounts[2]).toBe(3);  // Homophonic & Syllabic
      expect(paradigmCounts[3]).toBe(4);  // Polygraphic & Matrix
      expect(paradigmCounts[4]).toBe(8);  // Polyalphabetic & Stream
      expect(paradigmCounts[5]).toBe(8);  // Mechanical Rotors & Wheels
      expect(paradigmCounts[6]).toBe(10); // Fractionating & Coordinates
      expect(paradigmCounts[7]).toBe(8);  // Transposition & Permutation
      expect(paradigmCounts[8]).toBe(12); // Hermetic & Kabbalistic Mathematics

      const totalCount = Object.values(paradigmCounts).reduce((a, b) => a + b, 0);
      expect(totalCount).toBe(60);
    });
  });

  // Scenario 3: 50 Decryption Lifecycle Steps Scenario
  describe("Scenario 3: 50 Decryption Lifecycle Steps Scenario", () => {
    it("should validate all 50 lifecycle steps passing state forward smoothly", async () => {
      const steps = build50LifecycleStepsCatalog();
      expect(steps.length).toBe(50);

      // Test end-to-end chain from text ingestion to certification
      const rawText = "בראשית ברא אלהים";
      const phrase = cyphersdk.newPhrase(rawText);
      expect(phrase.wordCount).toBe(3);

      const word = cyphersdk.newCipherWord([2, 20, 1, 21, 10, 22]);
      expect(word.length).toBe(6);

      const group = cyphersdk.newWordGroup([[2, 20, 1], [2, 20, 1]]);
      expect(group.wordCount).toBe(2);

      for (let i = 0; i < steps.length; i++) {
        const step = steps[i];
        expect(step).toBeDefined();
        if (step) {
          expect(step.stepNumber).toBe(i + 1);
          const executed = await Promise.resolve(step.execute());
          expect(executed).toBe(true);
        }
      }
    });
  });

  // Scenario 4: The 5 Advanced Cryptanalytic Systems Scenario
  describe("Scenario 4: The 5 Advanced Cryptanalytic Systems Scenario", () => {
    it("should verify operational status of all 5 advanced subsystems", async () => {
      const systems = build5AdvancedSystemsCatalog();
      expect(systems.length).toBe(5);

      // (1) Ktiv Male / Kaser
      const ktivSys = systems.find((s) => s.id.includes("ktiv"));
      expect(ktivSys).toBeDefined();
      if (ktivSys) expect(await Promise.resolve(ktivSys.test())).toBe(true);

      // (2) Turing Crib Dragging
      const cribSys = systems.find((s) => s.id.includes("crib"));
      expect(cribSys).toBeDefined();
      if (cribSys) expect(await Promise.resolve(cribSys.test())).toBe(true);

      // (3) Autocorrelation / KL Divergence
      const autoSys = systems.find((s) => s.id.includes("autocorrelation"));
      expect(autoSys).toBeDefined();
      if (autoSys) expect(await Promise.resolve(autoSys.test())).toBe(true);

      // (4) Toroidal D4 Group
      const torSys = systems.find((s) => s.id.includes("toroidal"));
      expect(torSys).toBeDefined();
      if (torSys) expect(await Promise.resolve(torSys.test())).toBe(true);

      // (5) Branching DAG with SQLite
      const dagSys = systems.find((s) => s.id.includes("branching"));
      expect(dagSys).toBeDefined();
      if (dagSys) expect(await Promise.resolve(dagSys.test())).toBe(true);

      // Functional verification of BranchingHistoryEngine via public export
      const engine = cyphersdk.newBranchingTree("public-seam-test");
      expect(engine.currentBranch).toBe("main");
      engine.fork("seam-hypothesis");
      engine.checkout("seam-hypothesis");
      expect(engine.currentBranch).toBe("seam-hypothesis");
      const branchNames = engine.listBranches().map((b) => b.name);
      expect(branchNames).toContain("seam-hypothesis");
    });
  });

  // Scenario 5: Grand Invariant Verification (3916) Scenario
  describe("Scenario 5: Grand Invariant Verification (3916) Scenario", () => {
    it("should compute grand total sum matching 3916 exactly", () => {
      const total = calculateGrandTotal(CANONICAL_CIPHER_MATRIX);
      expect(total).toBe(3916);

      // Number-theoretic identity: 3916 = 44 * F_11 = T_88
      const F_11 = 89;
      expect(44 * F_11).toBe(3916);
      const T_88 = (88 * 89) / 2;
      expect(T_88).toBe(3916);
    });
  });

  // Scenario 6: Corner Sum Verification (1690) Scenario
  describe("Scenario 6: Corner Sum Verification (1690) Scenario", () => {
    it("should compute the sum of the four corner cells matching 1690 exactly", () => {
      const cornerSum = calculateCornerSum(CANONICAL_CIPHER_MATRIX);
      expect(cornerSum).toBe(1690);

      // Top-left: 800, Top-right: 50, Bottom-left: 40, Bottom-right: 800
      expect(800 + 50 + 40 + 800).toBe(1690);
    });
  });

  // Scenario 7: Anti-Diagonal Sum Verification (92) Scenario
  describe("Scenario 7: Anti-Diagonal Sum Verification (92) Scenario", () => {
    it("should compute the anti-diagonal sum matching 92 exactly", () => {
      const antiDiag = calculateAntiDiagonal(CANONICAL_CIPHER_MATRIX);
      expect(antiDiag).toBe(92);

      // Anti-diagonal cells: (0,3)=50, (1,2)=1, (2,1)=1, (3,0)=40 -> 50 + 1 + 1 + 40 = 92
      expect(50 + 1 + 1 + 40).toBe(92);

      // Corresponds to Hebrew words נאם (50+1+40 = 91? wait, נ=50, א=1, ם=40 -> 91, plus 1 = 92 or מאן 40+1+50=91)
    });
  });

  // Scenario 8: Ring Z/22Z Modulo Safety Scenario
  describe("Scenario 8: Ring Z/22Z Modulo Safety Scenario", () => {
    it("should maintain all residues strictly in [0, 21] across negative shifts", () => {
      for (let n = -100; n <= 100; n++) {
        const residue = safeMod22(n);
        expect(residue).toBeGreaterThanOrEqual(0);
        expect(residue).toBeLessThan(22);
        expect(Number.isInteger(residue)).toBe(true);
      }

      // Check involution safety: ((n + k) - k) mod 22 == n mod 22
      for (let n = 0; n < 22; n++) {
        for (let k = -30; k <= 30; k++) {
          const shifted = safeMod22(n + k);
          const unshifted = safeMod22(shifted - k);
          expect(unshifted).toBe(n);
        }
      }

      // Audit report verification
      const report: GrandInvariantReport = auditGrandInvariants(CANONICAL_CIPHER_MATRIX);
      expect(report.isGrandTotalValid).toBe(true);
      expect(report.isCornerSumValid).toBe(true);
      expect(report.isAntiDiagonalValid).toBe(true);
      expect(report.isModuloPreserved).toBe(true);
    });

    it("should verify public seam summary integration record", async () => {
      const summary: PublicSeamVerificationSummary = await verifyPublicSeams();
      expect(summary.totalCiphersTested).toBe(60);
      expect(summary.totalParadigmsCovered).toBe(8);
      expect(summary.lifecycleStepsValidated).toBe(50);
      expect(summary.advancedSystemsOperational).toBe(5);
      expect(summary.invariantsSatisfied).toBe(true);
    });

    it("should import biblical verses and lines from Codex Sinaiticus via master SDK method", () => {
      // 1. Line 2 of Revelation 22:21 (16 chars, 4x4 matrix)
      const line2 = cyphersdk.importVerse("REV", 22, 21, 2);
      expect(line2.codexId).toBe("sinaiticus");
      expect(line2.book).toBe("REV");
      expect(line2.chapter).toBe(22);
      expect(line2.verse).toBe(21);
      expect(line2.requestedLine).toBe(2);
      expect(line2.text).toBe("ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ");
      expect(line2.characterCount).toBe(16);
      expect(line2.isSquare16).toBe(true);

      // 2. Line 1 of Revelation 22:21 (27 chars, 3x3x3 cube)
      const line1 = cyphersdk.importVerse("REV", 22, 21, 1);
      expect(line1.text).toBe("ΗΧΑΡΙΣΤΟΥΚΥΡΙΟΥΙΗΣΟΥΧΡΙΣΤΟΥ");
      expect(line1.isCube27).toBe(true);
      expect(line1.characterCount).toBe(27);

      // 3. Composite versicle call via alias importVersicle
      const composite = cyphersdk.importVersicle("REV", "22:21", 2);
      expect(composite.text).toBe("ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ");
    });
  });
});
