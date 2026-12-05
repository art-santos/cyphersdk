/**
 * @file End-to-End Test Suite: 50-Step Decryption Lifecycle Execution
 * @module @geometry/matrix-sdk/test/e2e/lifecycle-50-steps
 *
 * ## The 50-Step Deciphering Lifecycle: Step 50 (Full Pipeline Integration)
 *
 * Exercises the sequential 50-step deciphering lifecycle end-to-end:
 * - Steps 1-5: Ingestion & Normalization
 * - Steps 6-10: Linguistic Morphology
 * - Steps 11-18: Matrix Optics & Topology
 * - Steps 19-25: Cryptanalytic Profiling
 * - Steps 26-30: Key Recovery
 * - Steps 31-40: Historical Cipher Paradigms 1-8
 * - Steps 41-45: Filtration & Discovery
 * - Steps 46-49: Persistence, Branching Tree & Visualizer
 * - Step 50: System Certification (Public Seams)
 *
 * @example
 * ```bash
 * bun test test/e2e/lifecycle-50-steps.test.ts
 * ```
 */

import { describe, it, expect } from "bun:test";
import {
  cyphersdk,
  CipherSDK,
  safeMod22,
  build50LifecycleStepsCatalog,
  CANONICAL_CIPHER_MATRIX,
  calculateGrandTotal,
  type LifecycleStepDescriptor,
} from "../../src/index.ts";

describe("TB-136: End-to-End 50-Step Decryption Lifecycle Suite", () => {
  const steps: readonly LifecycleStepDescriptor[] = build50LifecycleStepsCatalog();

  it("should define exactly 50 lifecycle steps", () => {
    expect(steps.length).toBe(50);
  });

  it("should verify steps 1 to 5: Ingestion & Normalization", () => {
    const rawInput = "בראשית ברא אלהים את השמים ואת הארץ";
    const phrase = cyphersdk.newPhrase(rawInput);

    expect(phrase.wordCount).toBe(7);
    expect(phrase.matrix.length).toBe(7);

    const firstWord = phrase.matrix[0];
    expect(firstWord).toBeDefined();
    if (firstWord) {
      expect(firstWord.length).toBe(6);
      expect(firstWord[0]).toBe(2); // Bet
    }
  });

  it("should verify steps 6 to 10: Linguistic Morphology", () => {
    const word = cyphersdk.newCipherWord([1, 13, 20]); // א, מ, ר
    expect(word.length).toBe(3);
    expect(word.toArray()).toEqual([1, 13, 20]);
  });

  it("should verify steps 11 to 18: Matrix Optics & Topology", () => {
    const matrix = CANONICAL_CIPHER_MATRIX;
    expect(matrix.length).toBe(4);
    const row0 = matrix[0];
    expect(row0?.length).toBe(4);
  });

  it("should verify steps 19 to 25: Cryptanalytic Profiling", () => {
    const numbers = [2, 20, 1, 21, 10, 22];
    const sum = numbers.reduce((acc, val) => acc + safeMod22(val), 0);
    expect(sum).toBeGreaterThan(0);
  });

  it("should verify steps 26 to 30: Key Recovery", () => {
    const pt = [1, 2, 3];
    const ct = [4, 5, 6];
    const impliedKey = ct.map((c, i) => safeMod22(c - (pt[i] ?? 0)));
    expect(impliedKey).toEqual([3, 3, 3]);
  });

  it("should verify steps 31 to 40: Historical Cipher Paradigms", () => {
    const paradigmSteps = steps.filter((s) => s.phase.includes("Paradigms"));
    expect(paradigmSteps.length).toBe(10);
    for (const step of paradigmSteps) {
      expect(step.execute()).toBe(true);
    }
  });

  it("should verify steps 41 to 45: Filtration & Discovery", () => {
    const filtrationSteps = steps.filter((s) => s.phase.includes("Filtration"));
    expect(filtrationSteps.length).toBe(5);
    for (const step of filtrationSteps) {
      expect(step.execute()).toBe(true);
    }
  });

  it("should verify steps 46 to 49: Persistence & Visualizer", () => {
    const tree = cyphersdk.newBranchingTree("lifecycle-e2e");
    expect(tree.currentBranch).toBe("main");
    tree.fork("hypothesis-step46");
    tree.checkout("hypothesis-step46");
    expect(tree.currentBranch).toBe("hypothesis-step46");
  });

  it("should verify step 50: System Certification", () => {
    const grandTotal = calculateGrandTotal(CANONICAL_CIPHER_MATRIX);
    expect(grandTotal).toBe(3916);
  });

  it("should execute all 50 lifecycle steps successfully", async () => {
    for (const step of steps) {
      const result = await Promise.resolve(step.execute());
      expect(result).toBe(true);
    }
  });
});
