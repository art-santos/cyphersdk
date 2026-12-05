/**
 * @file Reproduce Codex Sinaiticus Revelation 22:21 Cryptanalysis
 * @description Executable declarative DecipheringRecipe pipeline utilizing native
 * @geometry/matrix-sdk methods to reproduce the dual-geometric cryptanalysis.
 *
 * Usage:
 *   bun run reproduce:rev22
 *   # or:
 *   bun run reproduce-revelation-22-21.ts
 */

import {
  // Master Deciphering Recipe Subsystem (Step 48 & 50)
  parseDecipheringRecipe,
  exportRecipeToEnvelope,
  RecipeExecutor,
  type DecipheringRecipe,
} from "../src/recipes/index.ts";

import {
  // Master SDK Client & Seam Verifiers
  cyphersdk,
  auditGrandInvariants,
} from "../src/index.ts";

import {
  // Native High-Resolution Visualizers & Domain Engines
  renderTerminalProjections,
  verifyEulerianCircuit,
  calculateDualSealCoupling,
} from "../cipher-matrix.ts";

/**
 * 24-letter classical Greek uncial Atbash reciprocal isopsephy mapping.
 * Encapsulates the bijective letter-reflection A (1) <-> Ω (800), E (5) <-> Y (400), etc.
 */
const GREEK_ATBASH_ISOPSEPHY_MAP: Readonly<Record<number, number>> = Object.freeze({
  1: 800,   // Α (1)   <-> Ω (800)
  2: 700,   // Β (2)   <-> Ψ (700)
  3: 600,   // Γ (3)   <-> Χ (600)
  4: 500,   // Δ (4)   <-> Φ (500)
  5: 400,   // Ε (5)   <-> Υ (400)
  7: 300,   // Ζ (7)   <-> Τ (300)
  8: 200,   // Η (8)   <-> Σ (200)
  9: 100,   // Θ (9)   <-> Ρ (100)
  10: 80,   // Ι (10)  <-> Π (80)
  20: 70,   // Κ (20)  <-> Ο (70)
  30: 60,   // Λ (30)  <-> Ξ (60)
  40: 50,   // Μ (40)  <-> Ν (50)
  50: 40,   // Ν (50)  <-> Μ (40)
  60: 30,   // Ξ (60)  <-> Λ (30)
  70: 20,   // Ο (70)  <-> Κ (20)
  80: 10,   // Π (80)  <-> Ι (10)
  100: 9,   // Ρ (100) <-> Θ (9)
  200: 8,   // Σ (200) <-> Η (8)
  300: 7,   // Τ (300) <-> Ζ (7)
  400: 5,   // Υ (400) <-> Ε (5)
  500: 4,   // Φ (500) <-> Δ (4)
  600: 3,   // Χ (600) <-> Γ (3)
  700: 2,   // Ψ (700) <-> Β (2)
  800: 1,   // Ω (800) <-> Α (1)
});

/**
 * 1. DECLARATIVE DECIPHERING RECIPE
 * Canonical DecipheringRecipe specification for Revelation 22:21 Line 2.
 */
const rawKeystoneRecipe = {
  schemaVersion: "1.0.0" as const,
  id: "recipe-revelation-22-21-keystone",
  name: "Codex Sinaiticus Revelation 22:21 Keystone Deciphering Pipeline",
  description:
    "Transforms 'ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ' (2459) via Classical Greek Atbash and Horizontal Reflection into the 3916 Hebrew Keystone Matrix.",
  targetCipherType: "geometric-matrix-atbash",
  steps: [
    {
      stepNumber: 1,
      operation: "greekAtbashSubstitution",
      description: "Classical 24-letter Greek Atbash reciprocal inversion (A<->Ω, E<->Y, T<->Z, M<->N)",
      parameters: {},
      targetAlphabet: "greek" as const,
    },
    {
      stepNumber: 2,
      operation: "horizontalReflection",
      description: "Horizontal spatial reflection (LTR -> RTL) to align with Semitic reading flow",
      parameters: {},
    },
  ],
  assertions: [
    {
      type: "grandTotal" as const,
      expectedValue: 3916,
      tolerance: 0,
    },
    {
      type: "trace" as const,
      expectedValue: 1720,
      tolerance: 0,
    },
  ],
};

/**
 * Initial 4x4 Greek Plaintext Isopsephy Matrix for 'ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ' (Sum = 2459)
 */
const GREEK_PLAINTEXT_MATRIX: readonly (readonly number[])[] = Object.freeze([
  Object.freeze([40, 5, 300, 1]),    // Μ, Ε, Τ, Α
  Object.freeze([300, 800, 50, 1]),  // Τ, Ω, Ν, Α
  Object.freeze([3, 10, 800, 50]),   // Γ, Ι, Ω, Ν
  Object.freeze([1, 40, 8, 50]),     // Α, Μ, Η, Ν
]);

async function main(): Promise<void> {
  // 0. Auto-import Bible Verses directly from Codex Sinaiticus via cyphersdk.importVerse
  const line1Verse = cyphersdk.importVerse("REV", 22, 21, 1);
  const line2Verse = cyphersdk.importVerse("REV", 22, 21, 2);

  console.log("================================================================================");
  console.log("          CODEX SINAITICUS AUTO-IMPORTED MANUSCRIPT VERSICLES");
  console.log("================================================================================");
  console.log(line1Verse.toString());
  console.log(line2Verse.toString());
  console.log("");

  // 1. Validate & Parse Declarative Recipe via Effect-TS Schema
  const recipe: DecipheringRecipe = parseDecipheringRecipe(rawKeystoneRecipe);

  // 2. Export to SHA-256 Tamper-Evident Cryptographic Envelope
  const envelope = exportRecipeToEnvelope(recipe);

  // 3. Initialize SDK RecipeExecutor and register domain transform
  const executor = new RecipeExecutor();
  executor.registerOperation("greekAtbashSubstitution", (matrix) =>
    matrix.map((row) => row.map((val) => GREEK_ATBASH_ISOPSEPHY_MAP[val] ?? val))
  );

  // 4. Execute Recipe against the Greek Plaintext Matrix
  const execution = await executor.execute(recipe, GREEK_PLAINTEXT_MATRIX);

  // 5. Output SDK Declarative Pipeline Audit Record
  console.log("================================================================================");
  console.log("          SDK DECLARATIVE DECIPHERING RECIPE PIPELINE EXECUTION");
  console.log("================================================================================");
  console.log(`Recipe ID:           ${recipe.id}`);
  console.log(`Recipe Name:         ${recipe.name}`);
  console.log(`Integrity Hash:      SHA-256 [${envelope.sha256}]`);
  console.log(`Total Duration:      ${execution.totalDurationMs.toFixed(3)} ms`);
  console.log(`Pipeline Status:     ${execution.assertionsPassed ? "ALL INVARIANTS PASSED (100% GREEN)" : "FAILED"}`);
  console.log("Executed Steps:");
  for (const step of execution.stepRecords) {
    console.log(`  Step ${step.stepNumber}: ${step.operation} (${step.durationMs.toFixed(3)} ms)`);
  }
  console.log("");

  // 6. Native SDK High-Resolution Terminal Projection (All Slices, Grids, & Temple Partition)
  const projections = renderTerminalProjections({ color: true });
  console.log(projections.fullReport);

  // 7. Native Continuous Phrasal Oracle Verification
  const circuit = verifyEulerianCircuit();
  console.log("================================================================================");
  console.log("         CONTINUOUS PHRASAL ORACLE & CLOSED EULERIAN CIRCUIT");
  console.log("================================================================================");
  console.log(`Circuit Status:      ${circuit.isClosedLoop ? "CLOSED VALID CIRCUIT" : "OPEN"}`);
  console.log(`Oracle Phrase:       ${circuit.fullPhraseHebrew}`);
  console.log(`Translation:         "${circuit.fullPhraseEnglish}"`);
  console.log(`Circuit Gematria:    ${circuit.totalGematria} (16 × 7 × 37 = F_19 - 37)`);
  console.log("");

  // 8. Native Dual-Seal Coupling Tensor Verification
  const coupling = calculateDualSealCoupling();
  console.log("================================================================================");
  console.log("              DUAL-SEAL INTERLOCK COUPLING TENSOR AUDIT");
  console.log("================================================================================");
  console.log(`Combined Invariant:  ${coupling.cubePlaintextSum} (Cube) + ${coupling.matrixAtbashSum} (Matrix) = ${coupling.combinedInvariant} [Valid: ${coupling.isInvariantSatisfied}]`);
  console.log(`Reciprocal Square:   ${coupling.cubeAtbashSum} (Atbash Cube) + ${coupling.matrixPlaintextSum} (Plain Matrix) = ${coupling.reciprocalEnergy} = 65² [Valid: ${coupling.isReciprocalSquare}]`);
  console.log(`Da'at Interlock:     ${coupling.cubeCentroid.value} (Centroid 'Ο') + ${coupling.matrixKeystone.value} (Keystone 'ת') = ${coupling.interlockEnergy} (דַּעַת, Da'at = 470)`);
  console.log("================================================================================\n");

  // 9. Master Mathematical Invariant Audit
  const audit = auditGrandInvariants(execution.finalMatrix);
  if (!audit.isGrandTotalValid || !audit.isCornerSumValid || !audit.isAntiDiagonalValid) {
    console.error("❌ Mathematical invariant failure detected.");
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("Fatal execution error:", err);
  process.exit(1);
});
